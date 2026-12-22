import type { Metadata } from 'next';
import type { EventPublicView } from '@/engine/schemas/event.schema';

export function buildOpenGraphMetadata(event: EventPublicView, guestName?: string): Metadata {
  const title = event.seo.ogTitle || event.title;
  const baseDescription =
    event.seo.ogDescription ||
    event.blockData.hero?.subheadline ||
    `Invitación digital para ${event.title}`;
  const description = guestName
    ? `${guestName}, ${baseDescription}`
    : baseDescription;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      images: event.seo.ogImageUrl ? [{ url: event.seo.ogImageUrl }] : undefined,
    },
  };
}
