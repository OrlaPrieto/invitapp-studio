import { notFound } from 'next/navigation';
import { getEventById } from '@/engine/services/event.service';
import {
  listAllGuestbookEntriesForAdmin,
  listSongsByEvent,
} from '@/engine/services/social.service';
import { GuestbookModerationClient } from '@/components/admin/GuestbookModerationClient';

interface PageProps {
  params: Promise<{ eventId: string }>;
}

export default async function AdminGuestbookPage({ params }: PageProps) {
  const { eventId } = await params;
  const event = await getEventById(eventId);
  if (!event) {
    notFound();
  }

  const [entries, songs] = await Promise.all([
    listAllGuestbookEntriesForAdmin(event.id),
    listSongsByEvent(event.id),
  ]);

  return (
    <GuestbookModerationClient
      event={event}
      initialEntries={entries}
      initialSongs={songs}
    />
  );
}
