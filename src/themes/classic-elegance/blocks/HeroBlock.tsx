'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useI18n } from '@/engine/i18n/I18nProvider';
import type { BlockPropsMap } from '@/themes/types';

export function ClassicHeroBlock({ data, runtime }: BlockPropsMap['hero']) {
  const { t } = useI18n();
  const reducedMotion = useReducedMotion();
  const headline = data.headline || runtime.event.title;
  const hasPhoto = Boolean(data.coverImageUrl);

  return (
    <motion.section
      id="block-hero"
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex min-h-[86dvh] flex-col items-center justify-end overflow-hidden rounded-[22px] border text-center shadow-lg"
      style={{
        backgroundColor: hasPhoto ? '#1c1917' : 'var(--surface)',
        borderColor: 'var(--border)',
      }}
    >
      {/* Full-bleed professional portrait background with subtle Ken Burns zoom */}
      {hasPhoto && (
        <motion.div
          initial={reducedMotion ? false : { scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 8, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.coverImageUrl}
            alt={headline}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15" />
        </motion.div>
      )}

      {/* Editorial overlay content */}
      <div className="relative z-10 flex w-full flex-col items-center px-6 pb-10 pt-24">
        {data.eyebrow && (
          <p
            className="text-[11px] font-medium uppercase tracking-[0.34em]"
            style={{ color: hasPhoto ? '#f3e5c8' : 'var(--accent)' }}
          >
            {data.eyebrow}
          </p>
        )}

        <h1
          className="mt-4 text-5xl leading-[1.08] font-normal sm:text-6xl"
          style={{
            fontFamily: 'var(--font-script)',
            color: hasPhoto ? '#ffffff' : 'var(--text-primary)',
          }}
        >
          {headline}
        </h1>

        <div
          className="my-5 h-px w-20"
          style={{
            background: hasPhoto
              ? 'linear-gradient(90deg, transparent, rgba(243,229,200,0.8), transparent)'
              : 'linear-gradient(90deg, transparent, var(--accent), transparent)',
          }}
        />

        {data.subheadline && (
          <p
            className="max-w-xs text-xs uppercase tracking-[0.22em] leading-relaxed"
            style={{ color: hasPhoto ? 'rgba(255,255,255,0.88)' : 'var(--text-muted)' }}
          >
            {data.subheadline}
          </p>
        )}

        {runtime.guest && (
          <div
            className="mt-6 rounded-full border px-4 py-2 text-xs backdrop-blur-md"
            style={{
              backgroundColor: hasPhoto ? 'rgba(255,255,255,0.14)' : 'var(--surface-elevated)',
              borderColor: hasPhoto ? 'rgba(255,255,255,0.3)' : 'var(--border)',
              color: hasPhoto ? '#ffffff' : 'var(--text-primary)',
            }}
          >
            {t.invitation.reservedFor} <strong>{runtime.guest.name}</strong> ·{' '}
            {runtime.guest.maxPasses}{' '}
            {runtime.guest.maxPasses === 1 ? t.invitation.passSingular : t.invitation.passPlural}
          </div>
        )}

        <motion.a
          href="#block-hosts"
          animate={reducedMotion ? undefined : { y: [0, 5, 0] }}
          transition={reducedMotion ? undefined : { repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
          className="mt-8 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-7 text-[11px] font-medium uppercase tracking-[0.22em] backdrop-blur-md"
          style={{
            backgroundColor: hasPhoto ? 'rgba(255,255,255,0.16)' : 'var(--accent)',
            borderColor: hasPhoto ? 'rgba(255,255,255,0.45)' : 'var(--accent)',
            color: '#ffffff',
          }}
        >
          {data.ctaLabel || t.invitation.viewDetails}
          <ChevronDown className="h-3.5 w-3.5" />
        </motion.a>
      </div>
    </motion.section>
  );
}
