'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useI18n } from '@/engine/i18n/I18nProvider';
import type { BlockPropsMap } from '@/themes/types';

function getMonogram(headline: string): string {
  const words = headline
    .replace(/[&+]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 0);
  if (words.length >= 2) {
    return `${words[0]?.[0] ?? ''} · ${words[1]?.[0] ?? ''}`.toUpperCase();
  }
  return (words[0]?.slice(0, 2) ?? 'IE').toUpperCase();
}

export function ClassicHeroBlock({ data, runtime }: BlockPropsMap['hero']) {
  const { t } = useI18n();
  const reducedMotion = useReducedMotion();
  const headline = data.headline || runtime.event.title;
  const monogram = getMonogram(headline);

  return (
    <motion.section
      id="block-hero"
      initial={reducedMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: 'easeOut' }}
      className="relative flex min-h-[78dvh] flex-col items-center justify-between overflow-hidden rounded-[var(--radius)] border px-6 py-10 text-center"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="flex flex-col items-center">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-full border text-xs tracking-[0.18em]"
          style={{
            borderColor: 'var(--accent)',
            color: 'var(--accent)',
            fontFamily: 'var(--font-display)',
          }}
        >
          {monogram}
        </div>
        {data.eyebrow && (
          <p
            className="mt-5 text-[11px] font-medium uppercase tracking-[0.28em]"
            style={{ color: 'var(--accent)' }}
          >
            {data.eyebrow}
          </p>
        )}
      </div>

      <div className="my-8 flex flex-col items-center">
        <h1
          className="text-4xl leading-[1.12] font-normal tracking-tight sm:text-5xl"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}
        >
          {headline}
        </h1>
        <div className="ce-hairline my-5 w-20" />
        {data.subheadline && (
          <p className="max-w-xs text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {data.subheadline}
          </p>
        )}

        {runtime.guest && (
          <div
            className="mt-6 rounded-full border px-4 py-2 text-xs"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--border)',
              color: 'var(--text-primary)',
            }}
          >
            {t.invitation.reservedFor} <strong>{runtime.guest.name}</strong> ·{' '}
            {runtime.guest.maxPasses}{' '}
            {runtime.guest.maxPasses === 1 ? t.invitation.passSingular : t.invitation.passPlural}
          </div>
        )}
      </div>

      <motion.a
        href="#block-itinerary"
        whileTap={reducedMotion ? undefined : { scale: 0.97 }}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-7 text-xs font-medium uppercase tracking-[0.2em] text-white shadow-xs"
        style={{ backgroundColor: 'var(--accent)' }}
      >
        {data.ctaLabel || t.invitation.viewDetails}
        <ChevronDown className="h-3.5 w-3.5" />
      </motion.a>
    </motion.section>
  );
}
