import { NextResponse } from 'next/server';
import { getAdminSession } from '@/engine/auth/requireAdminSession';
import { resolvePublicInvitation } from '@/engine/services/event.service';

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const url = new URL(request.url);
  const guestToken = url.searchParams.get('guest') ?? url.searchParams.get('invitado');
  const previewRequested = url.searchParams.get('preview') === '1';
  const eventDayRequested = url.searchParams.get('eventDay') === '1';

  const adminSession = await getAdminSession();
  const resolved = await resolvePublicInvitation(slug, {
    guestToken,
    hasAdminSession: Boolean(adminSession),
    previewRequested,
    eventDayRequested,
  });

  if (!resolved) {
    return NextResponse.json({ error: 'Invitation not found.' }, { status: 404 });
  }

  return NextResponse.json(resolved);
}
