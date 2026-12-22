import { NextResponse } from 'next/server';
import { getAdminSession } from '@/engine/auth/requireAdminSession';
import { UploadSignRequestSchema } from '@/engine/schemas/upload.schema';
import {
  checkRateLimit,
  getClientIp,
  RATE_LIMIT_POLICIES,
} from '@/engine/security/rate-limit';
import { createSignedDirectUpload } from '@/engine/services/media-sign.service';

export async function POST(request: Request) {
  const session = await getAdminSession();
  const ip = getClientIp(request.headers);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'JSON inválido.' }, { status: 400 });
  }

  const parsed = UploadSignRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Solicitud de subida inválida.' },
      { status: 400 }
    );
  }

  const isGuestAudio = !session && parsed.data.purpose === 'audio' && Boolean(parsed.data.guestToken);
  if (!session && !isGuestAudio) {
    return NextResponse.json({ error: 'No autorizado para firmar subidas.' }, { status: 401 });
  }

  const policy = session ? RATE_LIMIT_POLICIES.uploadSignAdmin : RATE_LIMIT_POLICIES.uploadSignGuest;
  const limit = await checkRateLimit(policy, session ? session.email : `${ip}:${parsed.data.guestToken ?? ''}`);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Límite de subidas excedido.' }, { status: 429 });
  }

  const signed = createSignedDirectUpload(parsed.data);
  return NextResponse.json(signed);
}
