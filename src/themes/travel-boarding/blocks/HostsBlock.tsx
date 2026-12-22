'use client';

import { Compass, Sparkles } from 'lucide-react';
import type { BlockPropsMap } from '@/themes/types';

export function TravelHostsBlock({ title, data, runtime }: BlockPropsMap['hosts']) {
  return (
    <section
      id="block-hosts"
      className="mt-6 rounded-[var(--radius)] border p-6"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--border)' }}>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em]" style={{ color: 'var(--accent-secondary)' }}>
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

      {data.story && (
        <p className="mt-4 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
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
                <p className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
                  {honoree.roleLabel}
                </p>
              )}
              <p className="mt-0.5 text-lg font-medium" style={{ fontFamily: 'var(--font-display)' }}>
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
            <strong>Dress Code:</strong> {data.dressCode}
          </span>
        </div>
      )}
    </section>
  );
}
