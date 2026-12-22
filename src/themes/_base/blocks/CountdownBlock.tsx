'use client';

import { useI18n } from '@/engine/i18n/I18nProvider';
import type { BlockPropsMap } from '@/themes/types';

export function BaseCountdownBlock({ title, data, runtime }: BlockPropsMap['countdown']) {
  const { t } = useI18n();
  const { countdown } = runtime;
  const cells = [
    { label: t.invitation.days, value: countdown.days },
    { label: t.invitation.hours, value: countdown.hours },
    { label: t.invitation.min, value: countdown.minutes },
    { label: t.invitation.sec, value: countdown.seconds },
  ];

  return (
    <section
      id="block-countdown"
      className="mt-8 rounded-[var(--radius)] border p-6 text-center"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      <p className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--text-muted)' }}>
        {data.label || title}
      </p>
      {countdown.isFinished ? (
        <p className="mt-3 text-xl" style={{ fontFamily: 'var(--font-display)', color: 'var(--accent)' }}>
          {data.finishedMessage || t.invitation.bigDayMessage}
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-4 gap-2">
          {cells.map((cell) => (
            <div
              key={cell.label}
              className="rounded-[var(--radius)] border py-3"
              style={{ backgroundColor: 'var(--surface-elevated)', borderColor: 'var(--border)' }}
            >
              <div className="text-2xl font-medium" style={{ fontFamily: 'var(--font-display)' }}>
                {String(cell.value).padStart(2, '0')}
              </div>
              <div className="mt-0.5 text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                {cell.label}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
