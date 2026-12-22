'use client';

import { MapPin, Plane, Volume2, VolumeX } from 'lucide-react';
import { useI18n } from '@/engine/i18n/I18nProvider';
import type { ThemeLayoutProps } from '@/themes/types';

export function TravelBoardingLayout({
  manifest,
  bundleMarker,
  runtime,
  children,
}: ThemeLayoutProps) {
  const { t } = useI18n();
  const firstLeg = runtime.event.blockData.itinerary?.items?.[0];

  return (
    <div
      data-theme={manifest.id}
      data-theme-js-marker={bundleMarker}
      className="min-h-dvh w-full overflow-x-hidden"
      style={{
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        fontFamily: 'var(--font-body)',
      }}
    >
      {runtime.isEventDay && (
        <aside
          role="status"
          className="sticky top-0 z-30 border-b px-4 py-3 text-center text-white"
          style={{ backgroundColor: 'var(--accent)', borderColor: 'var(--accent-secondary)' }}
        >
          <p
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em]"
            style={{ color: 'var(--accent-secondary)' }}
          >
            <Plane className="h-3.5 w-3.5" />
            {t.invitation.eventDayTravelBanner}
          </p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-3 text-xs">
            {firstLeg?.time && (
              <span>
                {firstLeg.time} · {firstLeg.title}
              </span>
            )}
            {runtime.guest?.tableName && (
              <span className="rounded bg-white/15 px-2 py-0.5 font-semibold">
                {t.invitation.seatTableLabel}: {runtime.guest.tableName}
              </span>
            )}
            {firstLeg?.mapsUrl && (
              <a
                href={firstLeg.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline"
                style={{ color: 'var(--accent-secondary)' }}
              >
                <MapPin className="h-3.5 w-3.5" />
                {t.invitation.goToGate}
              </a>
            )}
          </div>
          {runtime.guest?.qrCodeToken && (
            <p className="mt-1.5 font-mono text-[10px] tracking-wider text-amber-200/90">
              {t.invitation.boardingQrLabel}: {runtime.guest.qrCodeToken}
            </p>
          )}
        </aside>
      )}

      {runtime.audio.isAvailable && (
        <button
          type="button"
          onClick={runtime.audio.toggle}
          aria-label={runtime.audio.isPlaying ? t.invitation.pauseMusic : t.invitation.playMusic}
          className="fixed right-4 bottom-5 z-30 flex h-11 w-11 items-center justify-center rounded-full border shadow-sm"
          style={{
            backgroundColor: 'var(--accent)',
            borderColor: 'var(--accent-secondary)',
            color: 'var(--accent-secondary)',
          }}
        >
          {runtime.audio.isPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      )}

      <main className="mx-auto w-full max-w-[440px] px-4 py-6 sm:py-10">{children}</main>

      <footer
        className="pb-10 pt-6 text-center text-[11px] uppercase tracking-[0.22em]"
        style={{ color: 'var(--text-muted)' }}
      >
        {runtime.event.title} · Boarding Suite
      </footer>
    </div>
  );
}
