'use client';

import { CalendarPlus, MapPin, PlaneTakeoff } from 'lucide-react';
import { useI18n } from '@/engine/i18n/I18nProvider';
import type { BlockPropsMap } from '@/themes/types';

export function TravelItineraryBlock({ title, data, runtime }: BlockPropsMap['itinerary']) {
  const { t } = useI18n();
  const items = data.items ?? [];

  return (
    <section
      id="block-itinerary"
      className="tb-departure-board mt-6 overflow-hidden rounded-[var(--radius)] border shadow-md"
      style={{ borderColor: '#2e2e2e' }}
    >
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-2">
          <PlaneTakeoff className="h-4 w-4" style={{ color: 'var(--accent-secondary)' }} />
          <h2 className="text-sm font-semibold uppercase tracking-[0.22em]">
            {title || 'DEPARTURES'}
          </h2>
        </div>
        <span className="text-[10px] font-mono uppercase tracking-widest text-amber-300/80">
          LIVE BOARD
        </span>
      </div>

      <div className="grid grid-cols-[76px_1fr_76px] border-b border-white/10 px-5 py-2 text-[10px] font-mono uppercase tracking-wider text-stone-400">
        <span>Flight</span>
        <span>Event</span>
        <span className="text-right">Status</span>
      </div>

      <div className="divide-y divide-white/10">
        {items.map((item, idx) => (
          <div key={item.id || idx} className="px-5 py-3.5">
            <div className="grid grid-cols-[76px_1fr_76px] items-start gap-2">
              <div className="font-mono text-xs">
                <p className="font-semibold text-white">{item.code || `VA-${idx + 1}`}</p>
                <p className="text-amber-300/90">{item.time}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-white">
                  {item.title}
                </p>
                {item.venueName && (
                  <p className="mt-0.5 text-[11px] text-stone-400">{item.venueName}</p>
                )}
              </div>
              <div className="text-right">
                <span className="inline-block rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-emerald-300">
                  {item.statusLabel || 'ON TIME'}
                </span>
              </div>
            </div>
            {item.mapsUrl && (
              <a
                href={item.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex min-h-9 items-center gap-1 text-[11px] font-medium text-amber-300 underline"
              >
                <MapPin className="h-3 w-3" />
                {t.invitation.viewOnMaps}
              </a>
            )}
          </div>
        ))}
      </div>

      {data.enableAddToCalendar !== false && (
        <div className="border-t border-white/10 p-4">
          <button
            type="button"
            onClick={runtime.actions.downloadCalendarIcs}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-amber-300/40 text-xs font-semibold uppercase tracking-wider text-amber-200 hover:bg-white/5"
          >
            <CalendarPlus className="h-4 w-4" />
            {t.invitation.addFlightToCalendar}
          </button>
        </div>
      )}
    </section>
  );
}
