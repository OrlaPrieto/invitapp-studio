'use client';

import { CalendarPlus, Clock, MapPin } from 'lucide-react';
import { useI18n } from '@/engine/i18n/I18nProvider';
import type { BlockPropsMap } from '@/themes/types';

export function ClassicItineraryBlock({ title, data, runtime }: BlockPropsMap['itinerary']) {
  const { t } = useI18n();
  const items = data.items ?? [];

  return (
    <section
      id="block-itinerary"
      className="mt-6 rounded-[var(--radius)] border px-6 py-8"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
    >
      <p
        className="text-center text-[11px] font-medium uppercase tracking-[0.26em]"
        style={{ color: 'var(--accent)' }}
      >
        {t.invitation.scheduleEyebrow}
      </p>
      <h2
        className="mt-2 text-center text-3xl font-normal"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {title}
      </h2>

      <ol className="relative mt-7 space-y-5 border-l pl-5" style={{ borderColor: 'var(--border)' }}>
        {items.map((item, idx) => (
          <li key={item.id || idx} className="relative">
            <span
              className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--accent)',
              }}
            />
            <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--accent)' }}>
              <Clock className="h-3.5 w-3.5" />
              <span>{item.time}</span>
            </div>
            <h3 className="mt-1 text-xl font-normal" style={{ fontFamily: 'var(--font-display)' }}>
              {item.title}
            </h3>
            {item.venueName && (
              <p className="mt-0.5 text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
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
                className="mt-2.5 inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-opacity hover:opacity-80"
                style={{
                  borderColor: 'var(--border)',
                  color: 'var(--text-primary)',
                  backgroundColor: 'var(--surface-elevated)',
                }}
              >
                <MapPin className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                {t.invitation.viewOnMaps}
              </a>
            )}
          </li>
        ))}
      </ol>

      {data.enableAddToCalendar !== false && (
        <button
          type="button"
          onClick={runtime.actions.downloadCalendarIcs}
          className="mt-7 flex min-h-11 w-full items-center justify-center gap-2 rounded-full border text-xs font-medium uppercase tracking-[0.16em] transition-opacity hover:opacity-80"
          style={{
            borderColor: 'var(--accent)',
            color: 'var(--accent)',
          }}
        >
          <CalendarPlus className="h-4 w-4" />
          {t.invitation.addToCalendar}
        </button>
      )}
    </section>
  );
}
