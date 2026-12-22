'use client';

import { MapPin, Plane, Volume2, VolumeX } from 'lucide-react';
import type { ThemeLayoutProps } from '@/themes/types';

export function TravelBoardingLayout({
  manifest,
  bundleMarker,
  runtime,
  children,
}: ThemeLayoutProps) {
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
            BOARDING NOW · HOY ES EL GRAN DÍA
          </p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-3 text-xs">
            {firstLeg?.time && (
              <span>
                {firstLeg.time} · {firstLeg.title}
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
                Ir a puerta de embarque
              </a>
            )}
          </div>
        </aside>
      )}

      {runtime.audio.isAvailable && (
        <button
          type="button"
          onClick={runtime.audio.toggle}
          aria-label={runtime.audio.isPlaying ? 'Pausar música' : 'Reproducir música'}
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
