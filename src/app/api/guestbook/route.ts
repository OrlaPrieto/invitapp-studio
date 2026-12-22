import { NextResponse } from 'next/server';
import {
  checkRateLimit,
  getClientIp,
  RATE_LIMIT_POLICIES,
} from '@/engine/security/rate-limit';
import { getEventBySlug } from '@/engine/services/event.service';
import {
  listApprovedGuestbookEntries,
  submitGuestbookEntry,
} from '@/engine/services/social.service';
import type { GuestbookEntryInput } from '@/engine/schemas/social.schema';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const slug = url.searchParams.get('slug');
  if (!slug) {
    return NextResponse.json({ error: 'Missing slug query parameter.' }, { status: 400 });
  }

  const event = await getEventBySlug(slug);
  if (!event || event.status !== 'active') {
    return NextResponse.json({ error: 'Event not found.' }, { status: 404 });
  }

  const entries = await listApprovedGuestbookEntries(event.id);
  return NextResponse.json({ entries });
}

export async function POST(request: Request) {
  let body: Partial<GuestbookEntryInput>;
  try {
    body = (await request.json()) as Partial<GuestbookEntryInput>;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const ip = getClientIp(request.headers);
  const limit = await checkRateLimit(
    RATE_LIMIT_POLICIES.guestbook,
    `${ip}:${typeof body.guestToken === 'string' ? body.guestToken : 'anon'}`
  );
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many guestbook submissions. Please try again later.' },
      { status: 429 }
    );
  }

  const result = await submitGuestbookEntry(body as GuestbookEntryInput);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json(
    { ok: true, pendingModeration: result.pendingModeration },
    { status: 201 }
  );
}
