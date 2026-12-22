import { notFound } from 'next/navigation';
import {
  computeEventMetrics,
  getEventById,
  listGuestsByEvent,
} from '@/engine/services/event.service';
import { QrScannerClient } from '@/components/admin/QrScannerClient';

interface PageProps {
  params: Promise<{ eventId: string }>;
}

export default async function AdminQrPage({ params }: PageProps) {
  const { eventId } = await params;
  const event = await getEventById(eventId);
  if (!event) notFound();

  const guests = await listGuestsByEvent(event.id);
  const metrics = computeEventMetrics(guests);

  return <QrScannerClient event={event} initialGuests={guests} initialMetrics={metrics} />;
}
