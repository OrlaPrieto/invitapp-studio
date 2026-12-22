import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminSession } from '@/engine/auth/requireAdminSession';
import { checkInGuestByQr } from '@/engine/services/event.service';

const QrVerifySchema = z.object({
  qrToken: z.string().min(6).max(200),
});

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = QrVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid QR token.' }, { status: 400 });
  }

  const result = await checkInGuestByQr(parsed.data.qrToken);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, alreadyCheckedIn: result.alreadyCheckedIn },
      { status: result.status }
    );
  }

  return NextResponse.json({ ok: true, guest: result.guest });
}
