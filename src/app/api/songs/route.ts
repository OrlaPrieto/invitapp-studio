import { NextResponse } from 'next/server';
import {
  checkRateLimit,
  getClientIp,
  RATE_LIMIT_POLICIES,
} from '@/engine/security/rate-limit';
import { submitSongSuggestion } from '@/engine/services/social.service';
import type { SongSuggestionInput } from '@/engine/schemas/social.schema';

export async function POST(request: Request) {
  let body: Partial<SongSuggestionInput>;
  try {
    body = (await request.json()) as Partial<SongSuggestionInput>;
  } catch {
    return NextResponse.json({ error: 'JSON inválido.' }, { status: 400 });
  }

  const ip = getClientIp(request.headers);
  const limit = await checkRateLimit(
    RATE_LIMIT_POLICIES.songs,
    `${ip}:${typeof body.guestToken === 'string' ? body.guestToken : 'anon'}`
  );
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Demasiadas sugerencias de canciones. Intenta más tarde.' },
      { status: 429 }
    );
  }

  const result = await submitSongSuggestion(body as SongSuggestionInput);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ ok: true, song: result.song }, { status: 201 });
}
