import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  checkInGuestByQr,
  computeEventMetrics,
  getEventBySlug,
  listGuestsByEvent,
  resetMemoryStoreForTests,
  updateGuestTable,
} from '@/engine/services/event.service';
import { signGuestQrToken, verifyGuestQrToken } from '@/engine/services/qr.service';
import { processRsvpSubmission } from '@/engine/services/rsvp.service';
import { dispatchSignedWebhook, signWebhookPayload } from '@/engine/services/webhook.service';
import { UploadSignRequestSchema } from '@/engine/schemas/upload.schema';

describe('Fase 3: QR HMAC, Check-in, Mesas, Webhooks y Audio', () => {
  beforeEach(() => {
    resetMemoryStoreForTests();
  });

  it('firma y verifica tokens QR HMAC y rechaza tokens manipulados', () => {
    const token = signGuestQrToken('evt-demo-elena-mateo', 'demo-martinez');
    expect(verifyGuestQrToken(token)).toEqual({
      eventId: 'evt-demo-elena-mateo',
      guestToken: 'demo-martinez',
    });

    // Manipular 1 carácter invalida la firma
    const tampered = `${token.slice(0, -1)}${token.endsWith('a') ? 'b' : 'a'}`;
    expect(verifyGuestQrToken(tampered)).toBeNull();
  });

  it('permite check-in único por QR tras confirmar RSVP y rechaza escaneo duplicado', async () => {
    const rsvp = await processRsvpSubmission({
      slug: 'boda-elena-y-mateo',
      guestToken: 'demo-martinez',
      status: 'confirmed',
      confirmedPasses: 2,
      attendingMembers: ['Carlos Martínez', 'Laura Gómez'],
    });
    expect(rsvp.ok).toBe(true);

    const event = await getEventBySlug('boda-elena-y-mateo');
    const qrToken = signGuestQrToken(event!.id, 'demo-martinez');

    const firstScan = await checkInGuestByQr(qrToken);
    expect(firstScan.ok).toBe(true);

    const secondScan = await checkInGuestByQr(qrToken);
    expect(secondScan.ok).toBe(false);
    if (!secondScan.ok) {
      expect(secondScan.alreadyCheckedIn).toBe(true);
    }

    const metrics = computeEventMetrics(await listGuestsByEvent(event!.id));
    expect(metrics.checkedInGuests).toBe(1);
    expect(metrics.checkedInPasses).toBe(2);
  });

  it('asigna y persiste mesas para invitados', async () => {
    const event = await getEventBySlug('boda-elena-y-mateo');
    const guests = await listGuestsByEvent(event!.id);
    const firstGuest = guests[0]!;

    const updated = await updateGuestTable(event!.id, firstGuest.id, 'Mesa 1 · VIP');
    expect(updated?.tableName).toBe('Mesa 1 · VIP');
  });

  it('firma y despacha webhooks RSVP con header HMAC-SHA256', async () => {
    const mockFetch = vi.fn(async () => new Response('ok', { status: 200 }));
    const payload = {
      event: 'rsvp.updated' as const,
      timestamp: '2026-10-01T12:00:00.000Z',
      data: {
        eventId: 'evt-1',
        slug: 'boda-elena-y-mateo',
        eventTitle: 'Boda Elena & Mateo',
        guestName: 'Familia Martínez',
        guestToken: 'demo-martinez',
        status: 'confirmed' as const,
        confirmedPasses: 2,
        attendingMembers: ['Carlos Martínez', 'Laura Gómez'],
      },
    };

    const result = await dispatchSignedWebhook({
      url: 'https://n8n.example.com/webhook/rsvp',
      secretHeaderName: 'x-invitapp-signature',
      payload,
      fetchImpl: mockFetch as unknown as typeof fetch,
    });

    expect(result.delivered).toBe(true);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    const callInit = (mockFetch.mock.calls[0] as unknown as [string, RequestInit])[1];
    const headers = callInit.headers as Record<string, string>;
    expect(headers['x-invitapp-signature']).toBe(signWebhookPayload(JSON.stringify(payload)));
  });

  it('valida tipo MIME y tamaño máximo para notas de voz en UploadSignRequestSchema', () => {
    expect(
      UploadSignRequestSchema.safeParse({
        purpose: 'audio',
        mimeType: 'audio/webm',
        bytes: 2 * 1024 * 1024,
        guestToken: 'demo-martinez',
      }).success
    ).toBe(true);

    expect(
      UploadSignRequestSchema.safeParse({
        purpose: 'audio',
        mimeType: 'application/pdf',
        bytes: 1024,
      }).success
    ).toBe(false);

    expect(
      UploadSignRequestSchema.safeParse({
        purpose: 'audio',
        mimeType: 'audio/mpeg',
        bytes: 25 * 1024 * 1024, // > 10 MB
      }).success
    ).toBe(false);
  });
});
