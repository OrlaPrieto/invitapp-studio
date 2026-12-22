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
    return NextResponse.json({ error: 'Falta el parámetro slug.' }, { status: 400 });
  }

  const event = await getEventBySlug(slug);
  if (!event || event.status !== 'active') {
    return NextResponse.json({ error: 'Evento no encontrado.' }, { status: 404 });
  }

  const entries = await listApprovedGuestbookEntries(event.id);
  return NextResponse.json({ entries });
}

export async function POST(request: Request) {
  let body: Partial<GuestbookEntryInput>;
  try {
    body = (await request.json()) as Partial<GuestbookEntryInput>;
  } catch {
    return NextResponse.json({ error: 'JSON inválido.' }, { status: 400 });
  }

  const ip = getClientIp(request.headers);
  const limit = await checkRateLimit(
    RATE_LIMIT_POLICIES.guestbook,
    `${ip}:${typeof body.guestToken === 'string' ? body.guestToken : 'anon'}`
  );
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Demasiados mensajes enviados. Intenta más tarde.' },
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
