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
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.5 }}
      className="mt-6 rounded-[var(--radius)] border px-6 py-8 text-center"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
    >
      <p
        className="text-[11px] font-medium uppercase tracking-[0.26em]"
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

      {data.story && (
        <p className="mt-4 text-sm leading-7" style={{ color: 'var(--text-muted)' }}>
          {data.story}
        </p>
      )}

      {runtime.event.honorees.length > 0 && (
        <div className="mt-6 grid gap-3 text-left">
          {runtime.event.honorees.map((honoree, idx) => (
            <div
              key={honoree.id || idx}
              className="rounded-[var(--radius)] border p-4"
              style={{
                backgroundColor: 'var(--surface-elevated)',
                borderColor: 'var(--border)',
              }}
            >
              {honoree.roleLabel && (
                <p
                  className="text-[10px] font-semibold uppercase tracking-[0.22em]"
                  style={{ color: 'var(--accent)' }}
                >
                  {honoree.roleLabel}
                </p>
              )}
              <p className="mt-1 text-xl" style={{ fontFamily: 'var(--font-display)' }}>
                {honoree.name}
              </p>
              {honoree.bio && (
                <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {honoree.bio}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {data.dressCode && (
        <div
          className="mt-6 flex items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-xs"
          style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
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
