'use client';

import type { BlockPropsMap } from '@/themes/types';

export function BaseHeroBlock({ data, runtime }: BlockPropsMap['hero']) {
  return (
    <section
      className="flex min-h-[72dvh] flex-col items-center justify-center rounded-[var(--radius)] border px-6 py-12 text-center"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
    >
      {data.eyebrow && (
        <p className="text-xs tracking-[0.25em] uppercase" style={{ color: 'var(--accent)' }}>
          {data.eyebrow}
        </p>
      )}
      <h1
        className="mt-4 text-4xl font-normal tracking-tight"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {data.headline || runtime.event.title}
      </h1>
      {data.subheadline && (
        <p className="mt-3 text-sm" style={{ color: 'var(--text-muted)' }}>
          {data.subheadline}
        </p>
      )}
      {runtime.guest && (
        <p
          className="mt-6 rounded-full border px-4 py-1.5 text-xs"
          style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}
        >
          Invitation for: <strong>{runtime.guest.name}</strong> ({runtime.guest.maxPasses} passes)
        </p>
      )}
      <a
        href="#block-itinerary"
        className="mt-8 inline-flex min-h-11 items-center justify-center rounded-full px-6 text-sm font-medium text-white"
        style={{ backgroundColor: 'var(--accent)' }}
      >
        {data.ctaLabel || 'View Details'}
      </a>
    </section>
  );
}
