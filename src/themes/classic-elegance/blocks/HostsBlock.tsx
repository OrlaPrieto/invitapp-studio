'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useI18n } from '@/engine/i18n/I18nProvider';
import type { BlockPropsMap } from '@/themes/types';

export function ClassicHostsBlock({ title, data, runtime }: BlockPropsMap['hosts']) {
  const { t } = useI18n();
  const reducedMotion = useReducedMotion();

  return (
    <motion.section
      id="block-hosts"
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="mt-6 overflow-hidden rounded-[22px] border px-6 py-9 text-center"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
    >
      {/* Subtle botanical SVG ornament */}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 24"
        className="mx-auto mb-3 h-5 w-24 opacity-60"
        fill="none"
        stroke="currentColor"
        style={{ color: 'var(--accent)' }}
      >
        <path d="M4 12h40M76 12h40" strokeWidth="1" />
        <path d="M60 4c4 4 4 12 0 16-4-4-4-12 0-16Z" strokeWidth="1.2" />
        <circle cx="50" cy="12" r="2" fill="currentColor" />
        <circle cx="70" cy="12" r="2" fill="currentColor" />
      </svg>

      <p
        className="text-[11px] font-medium uppercase tracking-[0.28em]"
        style={{ color: 'var(--accent)' }}
      >
        {runtime.event.eventType === 'quinceanera' ? t.invitation.theHonoree : t.invitation.theCouple}
      </p>
      <h2
        className="mt-2 text-3xl font-normal"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {data.sectionTitle || title}
      </h2>

      {data.couplePhotoUrl && (
        <div
          className="mx-auto mt-6 overflow-hidden rounded-[18px] border p-1.5 shadow-sm"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-primary)' }}
        >
          <div className="aspect-[4/5] overflow-hidden rounded-[13px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={data.couplePhotoUrl}
              alt={data.sectionTitle || title}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      )}

      {data.story && (
        <p className="mt-6 text-sm leading-7" style={{ color: 'var(--text-muted)' }}>
          {data.story}
        </p>
      )}

      {runtime.event.honorees.length > 0 && (
        <div className="mt-6 grid gap-3 text-left">
          {runtime.event.honorees.map((honoree, idx) => (
            <div
              key={honoree.id || idx}
              className="flex items-center gap-3.5 rounded-[var(--radius)] border p-4"
              style={{
                backgroundColor: 'var(--surface-elevated)',
                borderColor: 'var(--border)',
              }}
            >
              {honoree.avatarUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={honoree.avatarUrl}
                  alt={honoree.name || ''}
                  className="h-14 w-14 shrink-0 rounded-full border object-cover"
                  style={{ borderColor: 'var(--accent)' }}
                />
              )}
              <div>
                {honoree.roleLabel && (
                  <p
                    className="text-[10px] font-semibold uppercase tracking-[0.22em]"
                    style={{ color: 'var(--accent)' }}
                  >
                    {honoree.roleLabel}
                  </p>
                )}
                <p className="mt-0.5 text-xl" style={{ fontFamily: 'var(--font-display)' }}>
                  {honoree.name}
                </p>
                {honoree.bio && (
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {honoree.bio}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {data.dressCode && (
        <div
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-xs"
          style={{ borderColor: 'var(--accent)', color: 'var(--text-muted)' }}
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
          <span>
            {t.invitation.dressCode}:{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{data.dressCode}</strong>
          </span>
        </div>
      )}
    </motion.section>
  );
}
