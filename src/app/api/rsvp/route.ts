import { NextResponse } from 'next/server';
import {
  checkRateLimit,
  getClientIp,
  RATE_LIMIT_POLICIES,
} from '@/engine/security/rate-limit';
import { processRsvpSubmission } from '@/engine/services/rsvp.service';
import type { RsvpSubmissionInput } from '@/engine/schemas/rsvp.schema';

export async function POST(request: Request) {
  let body: Partial<RsvpSubmissionInput>;
  try {
    body = (await request.json()) as Partial<RsvpSubmissionInput>;
  } catch {
    return NextResponse.json({ error: 'JSON inválido.' }, { status: 400 });
  }

  const ip = getClientIp(request.headers);
  const limit = await checkRateLimit(
    RATE_LIMIT_POLICIES.rsvp,
    `${ip}:${typeof body.guestToken === 'string' ? body.guestToken : 'anon'}`
  );
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Demasiadas solicitudes de confirmación. Intenta en unos minutos.' },
      { status: 429 }
    );
  }

  const result = await processRsvpSubmission(body as RsvpSubmissionInput);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json(result.data);
}
