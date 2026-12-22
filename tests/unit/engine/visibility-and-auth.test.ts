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

describe('Visibilidad de borradores, archivados y ?preview=1 (Punto 3)', () => {
  beforeEach(() => {
    resetMemoryStoreForTests();
    resetRateLimitStoreForTests();
  });

  it('oculta eventos en draft sin sesión admin (incluso con ?preview=1) y los muestra con sesión admin', async () => {
    await createEventDraft({
      slug: 'evento-borrador',
      title: 'Evento en Borrador',
      eventDate: '2026-12-01T18:00:00.000Z',
    });

    const anon = await resolvePublicInvitation('evento-borrador', {
      hasAdminSession: false,
      previewRequested: true,
      eventDayRequested: true,
    });
    expect(anon).toBeNull();

    const admin = await resolvePublicInvitation('evento-borrador', {
      hasAdminSession: true,
      previewRequested: true,
      eventDayRequested: true,
    });
    expect(admin).not.toBeNull();
    expect(admin?.isPreviewMode).toBe(true);
    expect(admin?.isEventDay).toBe(true);
  });

  it('nunca expone eventos archived en rutas públicas', async () => {
    const created = await createEventDraft({
      slug: 'evento-archivado',
      title: 'Evento Archivado',
      eventDate: '2026-12-01T18:00:00.000Z',
    });
    await setEventStatus(created.id, 'archived');

    const anon = await resolvePublicInvitation('evento-archivado', {
      hasAdminSession: false,
      previewRequested: false,
      eventDayRequested: false,
    });
    expect(anon).toBeNull();

    const admin = await resolvePublicInvitation('evento-archivado', {
      hasAdminSession: true,
      previewRequested: true,
      eventDayRequested: true,
    });
    expect(admin).toBeNull();
  });

  it('ignora ?preview=1&eventDay=1 en eventos active si no hay sesión admin', async () => {
    const anon = await resolvePublicInvitation('boda-elena-y-mateo', {
      hasAdminSession: false,
      previewRequested: true,
      eventDayRequested: true,
      now: new Date('2026-01-10T12:00:00.000Z'),
    });
    expect(anon).not.toBeNull();
    expect(anon?.isPreviewMode).toBe(false);
    expect(anon?.isEventDay).toBe(false);

    const admin = await resolvePublicInvitation('boda-elena-y-mateo', {
      hasAdminSession: true,
      previewRequested: true,
      eventDayRequested: true,
      now: new Date('2026-01-10T12:00:00.000Z'),
    });
    expect(admin?.isPreviewMode).toBe(true);
    expect(admin?.isEventDay).toBe(true);
  });
});

describe('Seguridad: src/proxy.ts y Rate Limiting', () => {
  beforeEach(() => {
    resetRateLimitStoreForTests();
  });

  it('bloquea TODOS los métodos (GET, POST, PATCH, DELETE) de /api/events/* sin sesión', async () => {
    for (const method of ['GET', 'POST', 'PATCH', 'DELETE'] as const) {
      const req = new NextRequest('http://localhost:3000/api/events/evt-1', { method });
      const res = await proxy(req);
      expect(res.status).toBe(401);
    }

    const getListReq = new NextRequest('http://localhost:3000/api/events', { method: 'GET' });
    expect((await proxy(getListReq)).status).toBe(401);
  });

  it('permite /api/events con cookie de sesión admin firmada y redirige /admin sin sesión', async () => {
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

  it('aplica rate limiting en login y devuelve allowed: false al exceder el límite', async () => {
    for (let i = 0; i < RATE_LIMIT_POLICIES.login.limit; i += 1) {
      const r = await checkRateLimit(RATE_LIMIT_POLICIES.login, '10.0.0.1');
      expect(r.allowed).toBe(true);
    }
    const blocked = await checkRateLimit(RATE_LIMIT_POLICIES.login, '10.0.0.1');
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });

  it('genera firma directa para Cloudinary y CSV con enlace de invitación', () => {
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
          name: 'Familia López',
          maxPasses: 2,
          confirmedPasses: 2,
          partyMembers: ['Ana', 'Juan'],
          attendingMembers: ['Ana', 'Juan'],
          rsvpStatus: 'confirmed',
        },
      ],
      'https://invitapp.example',
      'boda-elena-y-mateo'
    );
    expect(csv).toContain('Familia López');
    expect(csv).toContain('https://invitapp.example/boda-elena-y-mateo?invitado=tok-1');
  });
});
