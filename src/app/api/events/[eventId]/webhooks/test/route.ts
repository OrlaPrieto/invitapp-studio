import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/engine/auth/requireAdminSession';
import { getEventById } from '@/engine/services/event.service';
import { dispatchSignedWebhook } from '@/engine/services/webhook.service';

interface RouteContext {
  params: Promise<{ eventId: string }>;
}

export async function POST(_request: Request, context: RouteContext) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { eventId } = await context.params;
  const event = await getEventById(eventId);
  if (!event) {
    return NextResponse.json({ error: 'Event not found.' }, { status: 404 });
  }

  if (!event.webhooks.rsvpConfirmedUrl) {
    return NextResponse.json(
      { error: 'Configure a webhook URL before sending a test request.' },
      { status: 400 }
    );
  }

  const result = await dispatchSignedWebhook({
    url: event.webhooks.rsvpConfirmedUrl,
    secretHeaderName: event.webhooks.secretHeaderName,
    payload: {
      event: 'rsvp.updated',
      timestamp: new Date().toISOString(),
      data: {
        eventId: event.id,
        slug: event.slug,
        eventTitle: event.title || event.slug,
        guestName: 'Test Guest',
        guestToken: 'test-webhook-token',
        status: 'confirmed',
        confirmedPasses: 2,
        attendingMembers: ['Guest 1', 'Guest 2'],
      },
    },
  });

  return NextResponse.json(result, { status: result.delivered ? 200 : 502 });
}
