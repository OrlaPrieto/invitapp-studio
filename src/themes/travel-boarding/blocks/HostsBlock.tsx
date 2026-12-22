'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Compass, Sparkles } from 'lucide-react';
import { useI18n } from '@/engine/i18n/I18nProvider';
import type { BlockPropsMap } from '@/themes/types';

export function TravelHostsBlock({ title, data, runtime }: BlockPropsMap['hosts']) {
  const { t } = useI18n();
  const reducedMotion = useReducedMotion();

  return (
    <motion.section
      id="block-hosts"
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6 }}
      className="mt-6 rounded-[var(--radius)] border p-6 shadow-sm"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      <div
        className="flex items-center justify-between border-b pb-3"
        style={{ borderColor: 'var(--border)' }}
      >
        <div>
          <p
            className="text-[10px] font-semibold uppercase tracking-[0.22em]"
            style={{ color: 'var(--accent-secondary)' }}
          >
            Passport & Destination
          </p>
          <h2 className="mt-0.5 text-2xl" style={{ fontFamily: 'var(--font-display)' }}>
            {data.sectionTitle || title}
          </h2>
        </div>
        <div
          className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-dashed"
          style={{ borderColor: 'var(--accent-secondary)', color: 'var(--accent)' }}
        >
          <Compass className="h-5 w-5" />
        </div>
      </div>

      {/* Passport photo with decorative tilted travel stamps */}
      {data.couplePhotoUrl && (
        <div className="relative mx-auto mt-5 max-w-[280px]">
          <div
            className="overflow-hidden rounded-xl border-4 border-white shadow-md"
            style={{ backgroundColor: 'var(--bg-primary)' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={data.couplePhotoUrl}
              alt={data.sectionTitle || title}
              loading="lazy"
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 -right-3 rotate-12 rounded-full border-2 border-dashed px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-widest backdrop-blur-xs"
            style={{
              borderColor: 'var(--accent-secondary)',
              color: 'var(--accent)',
              backgroundColor: 'rgba(247,243,235,0.88)',
            }}
          >
            APPROVED · VIP
          </span>
        </div>
      )}

      {data.story && (
        <p className="mt-5 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          {data.story}
        </p>
      )}

      {runtime.event.honorees.length > 0 && (
        <div className="mt-5 grid gap-3">
          {runtime.event.honorees.map((honoree, idx) => (
            <div
              key={honoree.id || idx}
              className="rounded-xl border p-3.5"
              style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border)' }}
            >
              {honoree.roleLabel && (
                <p
                  className="text-[10px] font-semibold uppercase tracking-widest"
                  style={{ color: 'var(--accent)' }}
                >
                  {honoree.roleLabel}
                </p>
              )}
              <p
                className="mt-0.5 text-lg font-medium"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {honoree.name}
              </p>
              {honoree.bio && (
                <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                  {honoree.bio}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {data.dressCode && (
        <div
          className="mt-5 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs"
          style={{ backgroundColor: 'var(--surface-elevated)', borderColor: 'var(--border)' }}
        >
          <Sparkles className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
          <span>
            <strong>{t.invitation.dressCode}:</strong> {data.dressCode}
          </span>
        </div>
      )}
    </motion.section>
  );
}
