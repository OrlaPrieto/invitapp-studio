'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { useI18n } from '@/engine/i18n/I18nProvider';
import type { BlockPropsMap } from '@/themes/types';

export function TravelCountdownBlock({ title, data, runtime }: BlockPropsMap['countdown']) {
  const { t } = useI18n();
  const reducedMotion = useReducedMotion();
  const { countdown } = runtime;

  const units = [
    { key: 'days', label: t.invitation.days, value: String(countdown.days).padStart(2, '0') },
    { key: 'hours', label: t.invitation.hours, value: String(countdown.hours).padStart(2, '0') },
    { key: 'minutes', label: t.invitation.min, value: String(countdown.minutes).padStart(2, '0') },
    { key: 'seconds', label: t.invitation.sec, value: String(countdown.seconds).padStart(2, '0') },
  ];

  return (
    <motion.section
      id="block-countdown"
      initial={reducedMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55 }}
      className="tb-departure-board mt-6 overflow-hidden rounded-[var(--radius)] border px-5 py-6 text-center shadow-md"
      style={{ borderColor: '#2e2e2e' }}
    >
      <div className="flex items-center justify-center gap-2">
        <Clock className="h-3.5 w-3.5" style={{ color: 'var(--accent-secondary)' }} />
        <p
          className="font-mono text-[10px] font-semibold uppercase tracking-[0.26em]"
          style={{ color: 'var(--accent-secondary)' }}
        >
          {data.label || title}
        </p>
      </div>

      {countdown.isFinished ? (
        <p className="mt-4 font-mono text-lg font-bold tracking-widest text-emerald-300 uppercase">
          {data.finishedMessage || t.invitation.bigDayMessage}
        </p>
      ) : (
        <div className="mt-5 grid grid-cols-4 gap-2.5">
          {units.map((unit) => (
            <div key={unit.key} className="flex flex-col items-center">
              {/* Mechanical split-flap tile */}
              <div className="relative flex h-16 w-full items-center justify-center overflow-hidden rounded-lg border border-white/15 bg-[#121212] shadow-inner">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-white/[0.04]" />
                <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/80" />
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={unit.value}
                    initial={reducedMotion ? false : { rotateX: -65, opacity: 0 }}
                    animate={{ rotateX: 0, opacity: 1 }}
                    exit={reducedMotion ? undefined : { rotateX: 65, opacity: 0 }}
                    transition={{ duration: 0.28 }}
                    className="font-mono text-2xl font-bold tracking-wider text-amber-100 tabular-nums sm:text-3xl"
                  >
                    {unit.value}
                  </motion.span>
                </AnimatePresence>
              </div>
              <span className="mt-2 font-mono text-[9px] uppercase tracking-[0.2em] text-stone-400">
                {unit.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </motion.section>
  );
}
