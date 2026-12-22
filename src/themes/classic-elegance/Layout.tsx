'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Calendar, MapPin, Volume2, VolumeX } from 'lucide-react';
import { useI18n } from '@/engine/i18n/I18nProvider';
import type { ThemeLayoutProps } from '@/themes/types';

function getMonogram(title: string): string {
  const clean = title
    .replace(/\b(boda|wedding|xv|años|sweet|15)\b/gi, '')
    .replace(/[&+]/g, ' ')
    .trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0]?.[0] ?? ''}&${words[1]?.[0] ?? ''}`.toUpperCase();
  }
  return (words[0]?.slice(0, 2) ?? 'IE').toUpperCase();
}

export function ClassicEleganceLayout({
  manifest,
  bundleMarker,
  runtime,
  children,
}: ThemeLayoutProps) {
  const { t } = useI18n();
  const reducedMotion = useReducedMotion();
  const [envelopeOpen, setEnvelopeOpen] = useState(runtime.isPreviewMode);
  const firstVenue = runtime.event.blockData.itinerary?.items?.[0];
  const headline = runtime.event.blockData.hero?.headline || runtime.event.title;
  const monogram = getMonogram(headline);

  function handleOpenEnvelope() {
    setEnvelopeOpen(true);
    if (runtime.audio.isAvailable && !runtime.audio.isPlaying) {
      runtime.audio.toggle();
    }
  }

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
      {/* Interactive Wax-Seal Envelope Reveal */}
      <AnimatePresence>
        {!envelopeOpen && (
          <motion.div
            key="envelope-curtain"
            initial={{ opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -30, scale: 1.03 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center"
            style={{ backgroundColor: 'var(--bg-primary)' }}
          >
            <div
              className="relative flex w-full max-w-[360px] flex-col items-center rounded-[24px] border px-7 py-12 shadow-xl"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <p
                className="text-[10px] font-medium uppercase tracking-[0.32em]"
                style={{ color: 'var(--accent)' }}
              >
                {t.invitation.envelopeSubtitle}
              </p>

              <p
                className="mt-4 text-4xl leading-tight"
                style={{ fontFamily: 'var(--font-script)', color: 'var(--text-primary)' }}
              >
                {headline}
              </p>

              <div className="ce-hairline my-6 w-28" />

              {runtime.guest && (
                <p className="mb-6 text-xs" style={{ color: 'var(--text-muted)' }}>
                  {t.invitation.reservedFor}{' '}
                  <strong style={{ color: 'var(--text-primary)' }}>{runtime.guest.name}</strong>
                </p>
              )}

              <motion.button
                type="button"
                onClick={handleOpenEnvelope}
                whileHover={reducedMotion ? undefined : { scale: 1.06 }}
                whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                className="ce-wax-seal flex h-20 w-20 items-center justify-center rounded-full text-lg font-medium tracking-widest text-white"
                style={{ fontFamily: 'var(--font-display)' }}
                aria-label={t.invitation.openEnvelope}
              >
                {monogram}
              </motion.button>

              <button
                type="button"
                onClick={handleOpenEnvelope}
                className="mt-6 min-h-11 rounded-full border px-6 text-[11px] font-medium uppercase tracking-[0.24em] transition-colors hover:opacity-80"
                style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
              >
                {t.invitation.openEnvelope}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
              <span
                className="inline-flex items-center gap-1"
                style={{ color: 'var(--text-primary)' }}
              >
                <Calendar className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                {firstVenue.time} · {firstVenue.title}
              </span>
            )}
            {runtime.guest?.tableName && (
              <span
                className="rounded-full border px-2.5 py-0.5 font-medium"
                style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
              >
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
            <p
              className="mt-2 font-mono text-[10px] tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              {t.invitation.qrPassLabel}: {runtime.guest.qrCodeToken}
            </p>
          )}
        </aside>
      )}

      {runtime.audio.isAvailable && (
        <motion.button
          type="button"
          onClick={runtime.audio.toggle}
          animate={
            runtime.audio.isPlaying && !reducedMotion
              ? { rotate: 360 }
              : { rotate: 0 }
          }
          transition={
            runtime.audio.isPlaying && !reducedMotion
              ? { repeat: Infinity, duration: 8, ease: 'linear' }
              : { duration: 0.3 }
          }
          aria-label={runtime.audio.isPlaying ? t.invitation.pauseMusic : t.invitation.playMusic}
          className="fixed right-4 bottom-5 z-30 flex h-12 w-12 items-center justify-center rounded-full border shadow-md backdrop-blur"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--accent)',
            color: 'var(--accent)',
          }}
        >
          {runtime.audio.isPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </motion.button>
      )}

      <main className="mx-auto w-full max-w-[440px] px-4 py-5 sm:py-8">{children}</main>

      <footer
        className="pb-12 pt-8 text-center text-[11px] uppercase tracking-[0.22em]"
        style={{ color: 'var(--text-muted)' }}
      >
        <div className="ce-hairline mx-auto mb-5 w-24" />
        <p className="text-2xl normal-case tracking-normal" style={{ fontFamily: 'var(--font-script)', color: 'var(--accent)' }}>
          {headline}
        </p>
        <p className="mt-2 text-[10px]">{runtime.event.title}</p>
      </footer>
    </div>
  );
}
