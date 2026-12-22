'use client';

import type { BlockPropsMap } from '@/themes/types';

export function ClassicCountdownBlock({ title, data, runtime }: BlockPropsMap['countdown']) {
  const { countdown } = runtime;
  const units = [
    { label: 'Days', value: countdown.days },
    { label: 'Hours', value: countdown.hours },
    { label: 'Min', value: countdown.minutes },
    { label: 'Sec', value: countdown.seconds },
  ];

  return (
    <section
      id="block-countdown"
      className="mt-6 rounded-[var(--radius)] border px-5 py-7 text-center"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
    >
      <p
        className="text-[11px] font-medium uppercase tracking-[0.24em]"
        style={{ color: 'var(--accent)' }}
      >
        {data.label || title}
      </p>

      {countdown.isFinished ? (
        <p
          className="mt-4 text-2xl"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}
        >
          {data.finishedMessage || 'Today is the big day!'}
        </p>
      ) : (
        <div className="mt-5 grid grid-cols-4 gap-2">
          {units.map((unit) => (
            <div
              key={unit.label}
              className="rounded-[var(--radius)] border py-3.5"
              style={{
                backgroundColor: 'var(--surface-elevated)',
                borderColor: 'var(--border)',
              }}
            >
              <div
                className="text-2xl leading-none font-normal sm:text-3xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {String(unit.value).padStart(2, '0')}
              </div>
              <div
                className="mt-1.5 text-[10px] uppercase tracking-[0.18em]"
                style={{ color: 'var(--text-muted)' }}
              >
                {unit.label}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
