import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/engine/auth/requireAdminSession';
import { GuestCreateSchema } from '@/engine/schemas/guest.schema';
import {
  createGuest,
  getEventById,
  listGuestsByEvent,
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

  const guests = await listGuestsByEvent(eventId);
  return NextResponse.json({ guests });
}

export async function POST(request: Request, context: RouteContext) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { eventId } = await context.params;
  const event = await getEventById(eventId);
  if (!event) {
    return NextResponse.json({ error: 'Evento no encontrado.' }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'JSON inválido.' }, { status: 400 });
  }

  const parsed = GuestCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Datos de invitado inválidos.', issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const guest = await createGuest(eventId, parsed.data);
  return NextResponse.json({ guest }, { status: 201 });
}
