import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminSession } from '@/engine/auth/requireAdminSession';
import { updateGuestTable } from '@/engine/services/event.service';

interface RouteContext {
  params: Promise<{ eventId: string; guestId: string }>;
}

const TablePatchSchema = z.object({
  tableName: z.string().max(50),
});

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { eventId, guestId } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'JSON inválido.' }, { status: 400 });
  }

  const parsed = TablePatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Nombre de mesa inválido.' }, { status: 400 });
  }

  const updated = await updateGuestTable(eventId, guestId, parsed.data.tableName);
  if (!updated) {
    return NextResponse.json({ error: 'Invitado no encontrado.' }, { status: 404 });
  }

  return NextResponse.json({ guest: updated });
}
