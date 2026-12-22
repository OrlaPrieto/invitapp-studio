'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ChevronUp, Plane } from 'lucide-react';
import { useI18n } from '@/engine/i18n/I18nProvider';
import type { BlockPropsMap } from '@/themes/types';

function formatEventDateShort(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'COMING SOON';
  return new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
    .format(date)
    .toUpperCase();
}

export function TravelHeroBlock({ data, runtime }: BlockPropsMap['hero']) {
  const { t } = useI18n();
  const reducedMotion = useReducedMotion();
  const passengerName = runtime.guest?.name?.toUpperCase() || t.invitation.specialGuest;
  const flightCode = data.eventCode || 'VA-2026';
  const origin = data.originLabel || 'CDMX';
  const destination = data.destinationLabel || 'DESTINATION';
  const gateTime = runtime.event.blockData.itinerary?.items?.[0]?.time || '16:00';

  return (
    <motion.section
      id="block-hero"
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55 }}
      className="overflow-hidden rounded-[var(--radius)] border shadow-md"
      style={{ backgroundColor: 'var(--accent)', borderColor: 'var(--accent)' }}
    >
      <div className="p-3.5">
        <div
          className="overflow-hidden rounded-xl border"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          {/* Airline Gold Header */}
          <div
            className="px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-white"
            style={{ backgroundColor: 'var(--accent-secondary)' }}
          >
            {data.eyebrow || 'WEDDING AIRLINES · BOARDING PASS'}
          </div>

          {/* Decorative Barcode */}
          <div className="px-5 pt-4">
            <svg
              aria-hidden="true"
              viewBox="0 0 280 42"
              className="h-10 w-full"
              fill="currentColor"
            >
              {[
                0, 6, 10, 18, 22, 27, 35, 39, 46, 52, 56, 63, 70, 74, 82, 88, 94, 102, 106, 114,
                122, 126, 134, 140, 145, 154, 160, 166, 173, 179, 186, 194, 198, 206, 212, 219,
                226, 232, 240, 246, 253, 260, 268, 274,
              ].map((x, idx) => (
                <rect key={x} x={x} y={0} width={idx % 3 === 0 ? 4 : 2} height={42} />
              ))}
            </svg>
          </div>

          {/* Ticket Details */}
          <div className="space-y-4 px-5 py-5">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em]" style={{ color: 'var(--text-muted)' }}>
                Passenger Name
              </p>
              <p className="mt-0.5 text-lg font-semibold tracking-wide">{passengerName}</p>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em]" style={{ color: 'var(--text-muted)' }}>
                  Flight
                </p>
                <p className="mt-0.5 text-sm font-semibold">{flightCode}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-[0.18em]" style={{ color: 'var(--text-muted)' }}>
                  Celebration
                </p>
                <p className="mt-0.5 text-sm font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
                  {data.headline || runtime.event.title}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-lg p-3" style={{ backgroundColor: 'var(--bg-primary)' }}>
              <div>
                <p className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  From
                </p>
                <p className="text-base font-bold tracking-tight">{origin}</p>
              </div>
              <Plane className="h-4 w-4" style={{ color: 'var(--accent-secondary)' }} />
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  To
                </p>
                <p className="text-base font-bold tracking-tight">{destination}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em]" style={{ color: 'var(--text-muted)' }}>
                  Date
                </p>
                <p className="mt-0.5 font-semibold">{formatEventDateShort(runtime.event.eventDate)}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-[0.18em]" style={{ color: 'var(--text-muted)' }}>
                  Gate Open
                </p>
                <p className="mt-0.5 font-semibold">{gateTime}</p>
              </div>
            </div>
          </div>

          {/* Perforated CTA */}
          <div className="tb-perforation px-5 py-4 text-center">
            <motion.a
              href="#block-itinerary"
              whileTap={reducedMotion ? undefined : { scale: 0.97 }}
              className="inline-flex min-h-11 w-full flex-col items-center justify-center rounded-lg py-2 text-xs font-semibold uppercase tracking-[0.18em]"
              style={{ color: 'var(--accent)' }}
            >
              <ChevronUp className="h-4 w-4" style={{ color: 'var(--accent-secondary)' }} />
              <span>{data.ctaLabel || t.invitation.swipeToBoard}</span>
            </motion.a>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
