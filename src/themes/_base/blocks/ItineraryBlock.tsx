'use client';

import type { BlockPropsMap } from '@/themes/types';

export function BaseItineraryBlock({ title, data, runtime }: BlockPropsMap['itinerary']) {
  const items = data.items ?? [];

  return (
    <section
      id="block-itinerary"
      className="mt-8 rounded-[var(--radius)] border p-6"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      <h2 className="text-center text-2xl" style={{ fontFamily: 'var(--font-display)' }}>
        {title}
      </h2>
      <ol className="mt-5 space-y-4">
        {items.map((item, idx) => (
          <li
            key={item.id || idx}
            className="rounded-[var(--radius)] border p-4"
            style={{ backgroundColor: 'var(--surface-elevated)', borderColor: 'var(--border)' }}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-medium">{item.title}</span>
              <span className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
                {item.time}
              </span>
            </div>
            {item.venueName && (
              <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                {item.venueName}
              </p>
            )}
            {item.address && (
              <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                {item.address}
              </p>
            )}
            {item.mapsUrl && (
              <a
                href={item.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-11 items-center text-xs font-medium underline"
                style={{ color: 'var(--accent)' }}
              >
                Ver ubicación en Maps
              </a>
            )}
          </li>
        ))}
      </ol>
      {data.enableAddToCalendar !== false && (
        <button
          type="button"
          onClick={runtime.actions.downloadCalendarIcs}
          className="mt-5 flex min-h-11 w-full items-center justify-center rounded-full border text-sm font-medium"
          style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}
        >
          Añadir al calendario (.ics)
        </button>
      )}
    </section>
  );
}
