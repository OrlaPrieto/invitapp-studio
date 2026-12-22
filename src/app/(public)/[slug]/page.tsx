import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAdminSession } from '@/engine/auth/requireAdminSession';
import { InvitationRenderer } from '@/engine/renderer/InvitationRenderer';
import { buildOpenGraphMetadata } from '@/engine/seo/buildOpenGraphMetadata';
import { resolvePublicInvitation } from '@/engine/services/event.service';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    invitado?: string;
    preview?: string;
    eventDay?: string;
  }>;
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const query = await searchParams;
  const adminSession = await getAdminSession();

  const resolved = await resolvePublicInvitation(slug, {
    guestToken: query.invitado ?? null,
    hasAdminSession: Boolean(adminSession),
    previewRequested: query.preview === '1',
    eventDayRequested: query.eventDay === '1',
  });

  if (!resolved) {
    return { title: 'Invitación no encontrada' };
  }

  return buildOpenGraphMetadata(resolved.event, resolved.guest?.name);
}

export default async function PublicInvitationPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const adminSession = await getAdminSession();

  const resolved = await resolvePublicInvitation(slug, {
    guestToken: query.invitado ?? null,
    hasAdminSession: Boolean(adminSession),
    previewRequested: query.preview === '1',
    eventDayRequested: query.eventDay === '1',
  });

  if (!resolved) {
    notFound();
  }

  return (
    <InvitationRenderer
      event={resolved.event}
      guest={resolved.guest}
      isEventDay={resolved.isEventDay}
      isPreviewMode={resolved.isPreviewMode}
    />
  );
}
