import { notFound } from 'next/navigation';
import {
  computeEventMetrics,
  getEventById,
  listGuestsByEvent,
} from '@/engine/services/event.service';
import { listThemeManifests } from '@/themes/registry';
import { EventDashboardClient } from '@/components/admin/EventDashboardClient';

interface PageProps {
  params: Promise<{ eventId: string }>;
}

export default async function AdminEventDashboardPage({ params }: PageProps) {
  const { eventId } = await params;
  const event = await getEventById(eventId);
  if (!event) {
    notFound();
  }

  const guests = await listGuestsByEvent(event.id);
  const metrics = computeEventMetrics(guests);
  const manifests = listThemeManifests();

  return (
    <EventDashboardClient
      initialEvent={event}
      initialGuests={guests}
      metrics={metrics}
      manifests={manifests}
    />
  );
}
