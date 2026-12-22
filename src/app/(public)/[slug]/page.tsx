import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAdminSession } from '@/engine/auth/requireAdminSession';
import { InvitationRenderer } from '@/engine/renderer/InvitationRenderer';
import { buildOpenGraphMetadata } from '@/engine/seo/buildOpenGraphMetadata';
import { getEventBySlug, resolvePublicInvitation } from '@/engine/services/event.service';
import { listApprovedGuestbookEntries } from '@/engine/services/social.service';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    guest?: string;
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
    guestToken: query.guest ?? query.invitado ?? null,
    hasAdminSession: Boolean(adminSession),
    previewRequested: query.preview === '1',
    eventDayRequested: query.eventDay === '1',
  });

  if (!resolved) {
    return { title: 'Invitation Not Found' };
  }

  return buildOpenGraphMetadata(resolved.event, resolved.guest?.name);
}

export default async function PublicInvitationPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const adminSession = await getAdminSession();

  const resolved = await resolvePublicInvitation(slug, {
    guestToken: query.guest ?? query.invitado ?? null,
    hasAdminSession: Boolean(adminSession),
    previewRequested: query.preview === '1',
    eventDayRequested: query.eventDay === '1',
  });

  if (!resolved) {
    notFound();
  }

  const rawEvent = await getEventBySlug(slug);
  const guestbookEnabled = resolved.event.blocksOrder.some((b) => b.key === 'guestbook');
  const guestbookEntries =
    rawEvent && guestbookEnabled ? await listApprovedGuestbookEntries(rawEvent.id) : [];

  return (
    <InvitationRenderer
      event={resolved.event}
      guest={resolved.guest}
      guestbookEntries={guestbookEntries}
      isEventDay={resolved.isEventDay}
      isPreviewMode={resolved.isPreviewMode}
    />
  );
}
