import { notFound } from 'next/navigation';
import { getEventById, listGuestsByEvent } from '@/engine/services/event.service';
import { SeatingManagerClient } from '@/components/admin/SeatingManagerClient';

interface PageProps {
  params: Promise<{ eventId: string }>;
}

export default async function AdminSeatingPage({ params }: PageProps) {
  const { eventId } = await params;
  const event = await getEventById(eventId);
  if (!event) notFound();

  const guests = await listGuestsByEvent(event.id);
  return <SeatingManagerClient event={event} initialGuests={guests} />;
}
