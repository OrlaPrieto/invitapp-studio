import type { GuestRecord } from './event.service';

function escapeCsvCell(value: string | number | undefined): string {
  const str = value === undefined ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportGuestsToCsv(
  guests: readonly GuestRecord[],
  baseUrl: string,
  eventSlug: string
): string {
  const headers = [
    'Guest',
    'Phone',
    'RSVP Status',
    'Assigned Passes',
    'Confirmed Passes',
    'Attending Members',
    'Dietary Notes',
    'Invitation Link',
  ];

  const rows = guests.map((guest) => {
    const inviteUrl = `${baseUrl.replace(/\/$/, '')}/${eventSlug}?guest=${encodeURIComponent(guest.token)}`;
    return [
      escapeCsvCell(guest.name),
      escapeCsvCell(guest.phone),
      escapeCsvCell(guest.rsvpStatus),
      escapeCsvCell(guest.maxPasses),
      escapeCsvCell(guest.confirmedPasses),
      escapeCsvCell(guest.attendingMembers.join(' | ')),
      escapeCsvCell(guest.dietaryNotes),
      escapeCsvCell(inviteUrl),
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

export function buildWhatsAppShareUrl(params: {
  phone?: string;
  guestName: string;
  eventTitle: string;
  inviteUrl: string;
}): string {
  const text = `Hi ${params.guestName}, here is your digital invitation for ${params.eventTitle}: ${params.inviteUrl}`;
  const digits = params.phone?.replace(/[^\d]/g, '') ?? '';
  if (digits.length >= 10) {
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
