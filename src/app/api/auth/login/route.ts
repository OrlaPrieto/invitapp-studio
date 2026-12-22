import { NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminCredentials } from '@/engine/auth/admin-auth';
import { createAdminSessionToken, getSessionCookieOptions } from '@/engine/auth/session';
import {
  checkRateLimit,
  getClientIp,
  RATE_LIMIT_POLICIES,
} from '@/engine/security/rate-limit';

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = await checkRateLimit(RATE_LIMIT_POLICIES.login, ip);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many login attempts. Please try again later.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid credentials.' }, { status: 400 });
  }

  if (!verifyAdminCredentials(parsed.data.email, parsed.data.password)) {
    return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
  }

  const token = await createAdminSessionToken(parsed.data.email.trim().toLowerCase());
  const response = NextResponse.json({ ok: true });
  response.cookies.set({ ...getSessionCookieOptions(), value: token });
  return response;
}
