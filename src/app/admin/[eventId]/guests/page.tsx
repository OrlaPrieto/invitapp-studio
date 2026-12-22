import { notFound } from 'next/navigation';
import { getEventById, listGuestsByEvent } from '@/engine/services/event.service';
import { GuestsManagerClient } from '@/components/admin/GuestsManagerClient';

interface PageProps {
  params: Promise<{ eventId: string }>;
}

export default async function AdminEventGuestsPage({ params }: PageProps) {
  const { eventId } = await params;
  const event = await getEventById(eventId);
  if (!event) {
    notFound();
  }

  const guests = await listGuestsByEvent(event.id);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  return <GuestsManagerClient event={event} initialGuests={guests} baseUrl={baseUrl} />;
}
