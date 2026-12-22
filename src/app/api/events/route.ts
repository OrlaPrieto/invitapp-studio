import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/engine/auth/requireAdminSession';
import { EventDraftSchema } from '@/engine/schemas/event.schema';
import { createEventDraft, listEvents } from '@/engine/services/event.service';

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const events = await listEvents();
  return NextResponse.json({ events });
}

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'JSON inválido.' }, { status: 400 });
  }

  const parsed = EventDraftSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Datos de borrador inválidos.', issues: parsed.error.issues },
      { status: 400 }
    );
  }

  try {
    const event = await createEventDraft(parsed.data);
    return NextResponse.json({ event }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'No se pudo crear el evento.' },
      { status: 409 }
    );
  }
}
