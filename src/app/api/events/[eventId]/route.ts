import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/engine/auth/requireAdminSession';
import { EventDraftSchema } from '@/engine/schemas/event.schema';
import {
  deleteEvent,
  getEventById,
  updateEventDraft,
} from '@/engine/services/event.service';

interface RouteContext {
  params: Promise<{ eventId: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { eventId } = await context.params;
  const event = await getEventById(eventId);
  if (!event) {
    return NextResponse.json({ error: 'Evento no encontrado.' }, { status: 404 });
  }
  return NextResponse.json({ event });
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { eventId } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'JSON inválido.' }, { status: 400 });
  }

  const parsed = EventDraftSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Datos inválidos.', issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const updated = await updateEventDraft(eventId, parsed.data);
  if (!updated) {
    return NextResponse.json({ error: 'Evento no encontrado.' }, { status: 404 });
  }
  return NextResponse.json({ event: updated });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { eventId } = await context.params;
  const deleted = await deleteEvent(eventId);
  if (!deleted) {
    return NextResponse.json({ error: 'Evento no encontrado.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
