'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useI18n } from '@/engine/i18n/I18nProvider';
import type { BlockPropsMap } from '@/themes/types';

function formatEditorialDate(iso: string, locale: 'es' | 'en'): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(locale === 'es' ? 'es-MX' : 'en-US', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
    .format(date)
    .toUpperCase();
}

export function ClassicCountdownBlock({ title, data, runtime }: BlockPropsMap['countdown']) {
  const { locale, t } = useI18n();
  const reducedMotion = useReducedMotion();
  const { countdown } = runtime;
  const backdropPhoto =
    runtime.event.blockData.hosts?.couplePhotoUrl || runtime.event.blockData.hero?.coverImageUrl;
  const formattedDate = formatEditorialDate(runtime.event.eventDate, locale);

  const units = [
    { key: 'days', label: t.invitation.days, value: String(countdown.days).padStart(2, '0') },
    { key: 'hours', label: t.invitation.hours, value: String(countdown.hours).padStart(2, '0') },
    { key: 'minutes', label: t.invitation.min, value: String(countdown.minutes).padStart(2, '0') },
    { key: 'seconds', label: t.invitation.sec, value: String(countdown.seconds).padStart(2, '0') },
  ];

  return (
    <motion.section
      id="block-countdown"
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="relative mt-6 overflow-hidden rounded-[22px] border p-2.5 shadow-md"
      style={{
        backgroundColor: backdropPhoto ? '#1c1917' : 'var(--surface)',
        borderColor: 'var(--border)',
      }}
    >
      {/* Subtle atmospheric photographic backdrop */}
      {backdropPhoto && (
        <div aria-hidden="true" className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={backdropPhoto}
            alt=""
            className="h-full w-full scale-105 object-cover opacity-35 blur-[2px]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(24,20,17,0.72) 0%, rgba(24,20,17,0.82) 55%, rgba(24,20,17,0.9) 100%)',
            }}
          />
        </div>
      )}

      {/* Inner double-hairline architectural frame */}
      <div
        className="relative z-10 rounded-[16px] border px-4 py-8 text-center"
        style={{
          borderColor: backdropPhoto
            ? 'rgba(227, 206, 166, 0.32)'
            : 'color-mix(in srgb, var(--accent) 35%, var(--border))',
        }}
      >
        {/* Top ornament */}
        <div className="mx-auto mb-3 flex items-center justify-center gap-2">
          <span
            className="h-px w-8"
            style={{
              backgroundColor: backdropPhoto ? 'rgba(227, 206, 166, 0.5)' : 'var(--accent)',
            }}
          />
          <span
            className="h-1.5 w-1.5 rotate-45"
            style={{ backgroundColor: backdropPhoto ? '#e3cea6' : 'var(--accent)' }}
          />
          <span
            className="h-px w-8"
            style={{
              backgroundColor: backdropPhoto ? 'rgba(227, 206, 166, 0.5)' : 'var(--accent)',
            }}
          />
        </div>

        <p
          className="text-[10px] font-medium uppercase tracking-[0.3em]"
          style={{ color: backdropPhoto ? '#e3cea6' : 'var(--accent)' }}
        >
          {data.label || title}
        </p>

        {countdown.isFinished ? (
          <p
            className="mt-5 text-3xl font-normal"
            style={{
              fontFamily: 'var(--font-script)',
              color: backdropPhoto ? '#ffffff' : 'var(--text-primary)',
            }}
          >
            {data.finishedMessage || t.invitation.bigDayMessage}
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-4 items-center gap-2">
            {units.map((unit, idx) => (
              <div key={unit.key} className="relative flex flex-col items-center">
                {/* Sculpted glassmorphic arch tile */}
                <div
                  className="relative flex w-full flex-col items-center justify-center overflow-hidden rounded-t-[26px] rounded-b-[12px] border px-1 py-4 backdrop-blur-md"
                  style={{
                    backgroundColor: backdropPhoto
                      ? 'rgba(255, 255, 255, 0.08)'
                      : 'var(--surface-elevated)',
                    borderColor: backdropPhoto
                      ? 'rgba(227, 206, 166, 0.28)'
                      : 'var(--border)',
                    boxShadow: backdropPhoto
                      ? 'inset 0 1px 0 rgba(255,255,255,0.16), 0 8px 20px -10px rgba(0,0,0,0.6)'
                      : 'inset 0 1px 0 rgba(255,255,255,0.8)',
                  }}
                >
                  <div className="relative flex h-10 w-full items-center justify-center overflow-hidden">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={unit.value}
                        initial={reducedMotion ? false : { y: 14, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={reducedMotion ? undefined : { y: -14, opacity: 0 }}
                        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                        className="text-3xl leading-none font-normal tabular-nums sm:text-[34px]"
                        style={{
                          fontFamily: 'var(--font-display)',
                          color: backdropPhoto ? '#ffffff' : 'var(--text-primary)',
                        }}
                      >
                        {unit.value}
                      </motion.span>
                    </AnimatePresence>
                  </div>

                  <span
                    className="my-2 h-px w-6"
                    style={{
                      backgroundColor: backdropPhoto
                        ? 'rgba(227, 206, 166, 0.45)'
                        : 'var(--border)',
                    }}
                  />

                  <span
                    className="text-[9px] font-medium uppercase tracking-[0.22em]"
                    style={{
                      color: backdropPhoto ? 'rgba(243, 229, 200, 0.85)' : 'var(--text-muted)',
                    }}
                  >
                    {unit.label}
                  </span>
                </div>

                {/* Subtle colon dot separator between tiles */}
                {idx < units.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-7 -right-1.5 text-xs opacity-50"
                    style={{ color: backdropPhoto ? '#e3cea6' : 'var(--accent)' }}
                  >
                    ·
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {formattedDate && (
          <p
            className="mt-6 text-[10px] tracking-[0.28em]"
            style={{
              color: backdropPhoto ? 'rgba(255, 255, 255, 0.65)' : 'var(--text-muted)',
            }}
          >
            {formattedDate}
          </p>
        )}
      </div>
    </motion.section>
  );
}
