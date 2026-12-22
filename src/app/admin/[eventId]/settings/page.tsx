import { notFound } from 'next/navigation';
import { getEventById } from '@/engine/services/event.service';
import { EventSettingsClient } from '@/components/admin/EventSettingsClient';

interface PageProps {
  params: Promise<{ eventId: string }>;
}

export default async function AdminEventSettingsPage({ params }: PageProps) {
  const { eventId } = await params;
  const event = await getEventById(eventId);
  if (!event) notFound();

  return <EventSettingsClient initialEvent={event} />;
}
