'use client';

import { Calendar, MapPin, Volume2, VolumeX } from 'lucide-react';
import { useI18n } from '@/engine/i18n/I18nProvider';
import type { ThemeLayoutProps } from '@/themes/types';

export function ClassicEleganceLayout({
  manifest,
  bundleMarker,
  runtime,
  children,
}: ThemeLayoutProps) {
  const { t } = useI18n();
  const firstVenue = runtime.event.blockData.itinerary?.items?.[0];

  return (
    <div
      data-theme={manifest.id}
      data-theme-js-marker={bundleMarker}
      className="min-h-dvh w-full overflow-x-hidden selection:bg-amber-200/40"
      style={{
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        fontFamily: 'var(--font-body)',
      }}
    >
      {runtime.isEventDay && (
        <aside
          role="status"
          className="sticky top-0 z-30 border-b px-4 py-3 text-center backdrop-blur-md"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--surface) 92%, transparent)',
            borderColor: 'var(--border)',
          }}
        >
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.22em]"
            style={{ color: 'var(--accent)' }}
          >
            {t.invitation.eventDayBanner}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center justify-center gap-3 text-xs">
            {firstVenue?.time && (
              <span className="inline-flex items-center gap-1" style={{ color: 'var(--text-primary)' }}>
                <Calendar className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                {firstVenue.time} · {firstVenue.title}
              </span>
            )}
            {runtime.guest?.tableName && (
              <span className="rounded-full border px-2.5 py-0.5 font-medium" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
                {t.invitation.tableLabel}: {runtime.guest.tableName}
              </span>
            )}
            {firstVenue?.mapsUrl && (
              <a
                href={firstVenue.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium underline"
                style={{ color: 'var(--accent)' }}
              >
                <MapPin className="h-3.5 w-3.5" />
                {t.invitation.directions}
              </a>
            )}
          </div>
          {runtime.guest?.qrCodeToken && (
            <p className="mt-2 font-mono text-[10px] tracking-wider" style={{ color: 'var(--text-muted)' }}>
              {t.invitation.qrPassLabel}: {runtime.guest.qrCodeToken}
            </p>
          )}
        </aside>
      )}

      {runtime.audio.isAvailable && (
        <button
          type="button"
          onClick={runtime.audio.toggle}
          aria-label={runtime.audio.isPlaying ? t.invitation.pauseMusic : t.invitation.playMusic}
          className="fixed right-4 bottom-5 z-30 flex h-11 w-11 items-center justify-center rounded-full border shadow-sm backdrop-blur"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
            color: 'var(--accent)',
          }}
        >
          {runtime.audio.isPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      )}

      <main className="mx-auto w-full max-w-[440px] px-4 py-6 sm:py-10">{children}</main>

      <footer className="pb-10 pt-6 text-center text-[11px] tracking-[0.2em] uppercase" style={{ color: 'var(--text-muted)' }}>
        <div className="ce-hairline mx-auto mb-5 w-24" />
        {runtime.event.title}
      </footer>
    </div>
  );
}
