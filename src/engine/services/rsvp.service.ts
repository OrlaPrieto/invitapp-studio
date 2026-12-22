import {
  RsvpSubmissionSchema,
  type RsvpSubmissionInput,
  type RsvpSubmissionResult,
} from '@/engine/schemas/rsvp.schema';
import {
  findGuestByToken,
  getEventBySlug,
  updateGuestRsvpRecord,
} from './event.service';
import { signGuestQrToken } from './qr.service';
import { dispatchSignedWebhook } from './webhook.service';

export type RsvpServiceResult =
  | { ok: true; data: RsvpSubmissionResult }
  | { ok: false; status: number; error: string };

export async function processRsvpSubmission(rawInput: RsvpSubmissionInput): Promise<RsvpServiceResult> {
  const parsed = RsvpSubmissionSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      error: parsed.error.issues[0]?.message ?? 'Datos de RSVP inválidos.',
    };
  }

  const input = parsed.data;
  const event = await getEventBySlug(input.slug);
  if (!event || event.status !== 'active') {
    return { ok: false, status: 404, error: 'Evento no disponible para confirmación.' };
  }

  const rsvpEnabled = event.blocksOrder.some((b) => b.key === 'rsvp' && b.enabled);
  if (!rsvpEnabled) {
    return { ok: false, status: 400, error: 'La confirmación RSVP está deshabilitada para este evento.' };
  }

  const guest = await findGuestByToken(event.id, input.guestToken);
  if (!guest) {
    return { ok: false, status: 404, error: 'Invitado no encontrado.' };
  }

  const confirmedPasses = input.status === 'declined' ? 0 : input.confirmedPasses;
  if (confirmedPasses > guest.maxPasses) {
    return {
      ok: false,
      status: 400,
      error: `Solo tienes ${guest.maxPasses} pase(s) asignado(s).`,
    };
  }

  const attendingMembers =
    input.status === 'declined'
      ? []
      : input.attendingMembers.slice(0, guest.maxPasses);

  const shouldGenerateQr =
    input.status === 'confirmed' && (event.blockData.rsvp?.generateQrPass ?? true);
  const qrCodeToken = shouldGenerateQr
    ? signGuestQrToken(event.id, guest.token)
    : undefined;

  await updateGuestRsvpRecord(guest.id, {
    rsvpStatus: input.status,
    confirmedPasses,
    attendingMembers,
    dietaryNotes: input.dietaryNotes?.trim() || undefined,
    qrCodeToken,
  });

  if (event.webhooks.enabled && event.webhooks.rsvpConfirmedUrl) {
    void dispatchSignedWebhook({
      url: event.webhooks.rsvpConfirmedUrl,
      secretHeaderName: event.webhooks.secretHeaderName,
      payload: {
        event: 'rsvp.updated',
        timestamp: new Date().toISOString(),
        data: {
          eventId: event.id,
          slug: event.slug,
          eventTitle: event.title,
          guestName: guest.name,
          guestToken: guest.token,
          status: input.status,
          confirmedPasses,
          attendingMembers,
          dietaryNotes: input.dietaryNotes?.trim() || undefined,
          qrCodeToken,
        },
      },
    });
  }

  return {
    ok: true,
    data: {
      ok: true,
      status: input.status,
      confirmedPasses,
      qrCodeToken,
    },
  };
}
