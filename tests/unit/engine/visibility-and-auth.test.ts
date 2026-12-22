import { beforeEach, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { proxy } from '@/proxy';
import { ADMIN_SESSION_COOKIE, createAdminSessionToken } from '@/engine/auth/session';
import {
  checkRateLimit,
  RATE_LIMIT_POLICIES,
  resetRateLimitStoreForTests,
} from '@/engine/security/rate-limit';
import {
  createEventDraft,
  resetMemoryStoreForTests,
  resolvePublicInvitation,
  setEventStatus,
} from '@/engine/services/event.service';
import { createSignedDirectUpload } from '@/engine/services/media-sign.service';
import { exportGuestsToCsv } from '@/engine/services/csv.service';

describe('Draft, archived, and ?preview=1 visibility rules', () => {
  beforeEach(() => {
    resetMemoryStoreForTests();
    resetRateLimitStoreForTests();
  });

  it('hides draft events without an admin session (even with ?preview=1) and shows them with an admin session', async () => {
    await createEventDraft({
      slug: 'draft-event',
      title: 'Draft Event',
      eventDate: '2026-12-01T18:00:00.000Z',
    });

    const anon = await resolvePublicInvitation('draft-event', {
      hasAdminSession: false,
      previewRequested: true,
      eventDayRequested: true,
    });
    expect(anon).toBeNull();

    const admin = await resolvePublicInvitation('draft-event', {
      hasAdminSession: true,
      previewRequested: true,
      eventDayRequested: true,
    });
    expect(admin).not.toBeNull();
    expect(admin?.isPreviewMode).toBe(true);
    expect(admin?.isEventDay).toBe(true);
  });

  it('never exposes archived events on public routes', async () => {
    const created = await createEventDraft({
      slug: 'archived-event',
      title: 'Archived Event',
      eventDate: '2026-12-01T18:00:00.000Z',
    });
    await setEventStatus(created.id, 'archived');

    const anon = await resolvePublicInvitation('archived-event', {
      hasAdminSession: false,
      previewRequested: false,
      eventDayRequested: false,
    });
    expect(anon).toBeNull();

    const admin = await resolvePublicInvitation('archived-event', {
      hasAdminSession: true,
      previewRequested: true,
      eventDayRequested: true,
    });
    expect(admin).toBeNull();
  });

  it('ignores ?preview=1&eventDay=1 on active events when no admin session is present', async () => {
    const anon = await resolvePublicInvitation('elena-and-mateo', {
      hasAdminSession: false,
      previewRequested: true,
      eventDayRequested: true,
      now: new Date('2026-01-10T12:00:00.000Z'),
    });
    expect(anon).not.toBeNull();
    expect(anon?.isPreviewMode).toBe(false);
    expect(anon?.isEventDay).toBe(false);

    const admin = await resolvePublicInvitation('elena-and-mateo', {
      hasAdminSession: true,
      previewRequested: true,
      eventDayRequested: true,
      now: new Date('2026-01-10T12:00:00.000Z'),
    });
    expect(admin?.isPreviewMode).toBe(true);
    expect(admin?.isEventDay).toBe(true);
  });
});

describe('Security: src/proxy.ts and rate limiting', () => {
  beforeEach(() => {
    resetRateLimitStoreForTests();
  });

  it('blocks ALL HTTP methods (GET, POST, PATCH, DELETE) on /api/events/* without a session', async () => {
    for (const method of ['GET', 'POST', 'PATCH', 'DELETE'] as const) {
      const req = new NextRequest('http://localhost:3000/api/events/evt-1', { method });
      const res = await proxy(req);
      expect(res.status).toBe(401);
    }

    const getListReq = new NextRequest('http://localhost:3000/api/events', { method: 'GET' });
    expect((await proxy(getListReq)).status).toBe(401);
  });

  it('allows /api/events with a valid signed admin session cookie and redirects /admin without a session', async () => {
    const anonAdminReq = new NextRequest('http://localhost:3000/admin');
    const redirectRes = await proxy(anonAdminReq);
    expect(redirectRes.status).toBe(307);
    expect(redirectRes.headers.get('location')).toContain('/admin/login');

    const token = await createAdminSessionToken('admin@invitapp.local');
    const authedReq = new NextRequest('http://localhost:3000/api/events', {
      method: 'GET',
      headers: { cookie: `${ADMIN_SESSION_COOKIE}=${token}` },
    });
    const okRes = await proxy(authedReq);
    expect(okRes.status).toBe(200);
  });

  it('enforces login rate limiting and blocks requests once threshold is exceeded', async () => {
    for (let i = 0; i < RATE_LIMIT_POLICIES.login.limit; i += 1) {
      const r = await checkRateLimit(RATE_LIMIT_POLICIES.login, '10.0.0.1');
      expect(r.allowed).toBe(true);
    }
    const blocked = await checkRateLimit(RATE_LIMIT_POLICIES.login, '10.0.0.1');
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });

  it('generates direct Cloudinary upload signatures and guest CSV with invitation links', () => {
    const signed = createSignedDirectUpload({
      purpose: 'image',
      mimeType: 'image/webp',
      bytes: 102400,
    });
    expect(signed.provider).toBe('cloudinary');
    if (signed.provider === 'cloudinary') {
      expect(signed.fields.signature.length).toBeGreaterThan(10);
    }

    const csv = exportGuestsToCsv(
      [
        {
          id: 'g1',
          eventId: 'e1',
          token: 'tok-1',
          name: 'Lopez Family',
          maxPasses: 2,
          confirmedPasses: 2,
          partyMembers: ['Ana', 'Juan'],
          attendingMembers: ['Ana', 'Juan'],
          rsvpStatus: 'confirmed',
        },
      ],
      'https://invitapp.example',
      'elena-and-mateo'
    );
    expect(csv).toContain('Lopez Family');
    expect(csv).toContain('https://invitapp.example/elena-and-mateo?guest=tok-1');
  });
});
