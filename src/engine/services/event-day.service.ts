export interface EventDayOptions {
  now?: Date;
  /** Solo true si existe sesión de admin válida + ?preview=1&eventDay=1 */
  previewEventDayOverride?: boolean;
}

function formatDateInTimezone(date: Date, timezone: string): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function computeIsEventDay(
  eventDateIso: string | undefined,
  timezone = 'America/Mexico_City',
  options: EventDayOptions = {}
): boolean {
  if (options.previewEventDayOverride) {
    return true;
  }
  if (!eventDateIso) {
    return false;
  }
  const eventDate = new Date(eventDateIso);
  if (Number.isNaN(eventDate.getTime())) {
    return false;
  }
  const now = options.now ?? new Date();
  return formatDateInTimezone(now, timezone) === formatDateInTimezone(eventDate, timezone);
}
