import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/engine/auth/requireAdminSession';
import { GuestbookModerationSchema } from '@/engine/schemas/social.schema';
import { getEventById } from '@/engine/services/event.service';
import {
  listAllGuestbookEntriesForAdmin,
  moderateGuestbookEntry,
} from '@/engine/services/social.service';

interface RouteContext {
  params: Promise<{ eventId: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { eventId } = await context.params;
  const event = await getEventById(eventId);
  if (!event) {
    return NextResponse.json({ error: 'Event not found.' }, { status: 404 });
  }

  const entries = await listAllGuestbookEntriesForAdmin(eventId);
  return NextResponse.json({ entries });
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { eventId } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = GuestbookModerationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid moderation payload.' }, { status: 400 });
  }

  const updated = await moderateGuestbookEntry(eventId, parsed.data.entryId, parsed.data.approved);
  if (!updated) {
    return NextResponse.json({ error: 'Guestbook entry not found.' }, { status: 404 });
  }

  return NextResponse.json({ entry: updated });
}
