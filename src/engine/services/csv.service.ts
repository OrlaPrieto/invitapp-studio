import type { GuestRecord } from './event.service';

function escapeCsvCell(value: string | number | undefined): string {
  const str = value === undefined ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportGuestsToCsv(guests: readonly GuestRecord[], baseUrl: string, eventSlug: string): string {
  const headers = [
    'Invitado',
    'Teléfono',
    'Estatus RSVP',
    'Pases Asignados',
    'Pases Confirmados',
    'Asistentes',
    'Restricciones Alimentarias',
    'Enlace Invitación',
  ];

  const rows = guests.map((guest) => {
    const inviteUrl = `${baseUrl.replace(/\/$/, '')}/${eventSlug}?invitado=${encodeURIComponent(guest.token)}`;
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
  const text = `Hola ${params.guestName}, te compartimos la invitación digital para ${params.eventTitle}: ${params.inviteUrl}`;
  const digits = params.phone?.replace(/[^\d]/g, '') ?? '';
  if (digits.length >= 10) {
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
