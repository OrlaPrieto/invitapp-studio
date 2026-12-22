'use client';

import { Building2, ExternalLink } from 'lucide-react';
import { useI18n } from '@/engine/i18n/I18nProvider';
import type { BlockPropsMap } from '@/themes/types';

export function BaseHotelsBlock({ title, data }: BlockPropsMap['hotels']) {
  const { t } = useI18n();
  const hotels = data.hotels ?? [];

  return (
    <section
      id="block-hotels"
      className="mt-6 rounded-[var(--radius)] border px-6 py-8"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      <div className="flex flex-col items-center text-center">
        <Building2 className="h-5 w-5" style={{ color: 'var(--accent)' }} />
        <h2 className="mt-2 text-2xl font-normal" style={{ fontFamily: 'var(--font-display)' }}>
          {title}
        </h2>
      </div>

      <div className="mt-5 space-y-3">
        {hotels.map((hotel, idx) => (
          <div
            key={hotel.id || idx}
            className="rounded-[var(--radius)] border p-4"
            style={{ backgroundColor: 'var(--surface-elevated)', borderColor: 'var(--border)' }}
          >
            <p className="text-sm font-medium">{hotel.name}</p>
            {hotel.distanceNote && (
              <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                {hotel.distanceNote}
              </p>
            )}
            {hotel.promoCode && (
              <p className="mt-1 text-xs">
                {t.invitation.promoCode}{' '}
                <strong style={{ color: 'var(--accent)' }}>{hotel.promoCode}</strong>
              </p>
            )}
            {hotel.bookingUrl && (
              <a
                href={hotel.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-xs font-medium underline"
                style={{ color: 'var(--accent)' }}
              >
                {t.invitation.bookStay}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        ))}
      </div>

      {data.travelGuideUrl && (
        <a
          href={data.travelGuideUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex min-h-11 w-full items-center justify-center rounded-full border text-xs font-medium uppercase tracking-wider"
          style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
        >
          {t.invitation.viewTravelGuide}
        </a>
      )}
    </section>
  );
}
