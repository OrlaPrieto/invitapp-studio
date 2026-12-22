import { listEvents } from '@/engine/services/event.service';
import { EventsListClient } from '@/components/admin/EventsListClient';

export default async function AdminHomePage() {
  const events = await listEvents();
  return <EventsListClient initialEvents={events} />;
}
