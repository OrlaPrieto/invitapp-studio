import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/engine/auth/requireAdminSession';
import { publishEvent } from '@/engine/services/event.service';

interface RouteContext {
  params: Promise<{ eventId: string }>;
}

export async function POST(_request: Request, context: RouteContext) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { eventId } = await context.params;
  const result = await publishEvent(eventId);
  if (!result.ok) {
    return NextResponse.json(
      { error: 'El evento tiene bloques activos incompletos.', issues: result.issues },
      { status: 422 }
    );
  }

  return NextResponse.json({ event: result.event });
}
