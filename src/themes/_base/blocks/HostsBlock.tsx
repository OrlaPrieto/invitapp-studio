'use client';

import type { BlockPropsMap } from '@/themes/types';

export function BaseHostsBlock({ title, data, runtime }: BlockPropsMap['hosts']) {
  return (
    <section
      id="block-hosts"
      className="mt-8 rounded-[var(--radius)] border p-6"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      <h2 className="text-center text-2xl" style={{ fontFamily: 'var(--font-display)' }}>
        {data.sectionTitle || title}
      </h2>
      {data.story && (
        <p className="mt-3 text-center text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          {data.story}
        </p>
      )}
      {runtime.event.honorees.length > 0 && (
        <div className="mt-5 grid gap-3">
          {runtime.event.honorees.map((honoree, idx) => (
            <div
              key={honoree.id || idx}
              className="rounded-[var(--radius)] border p-4"
              style={{ backgroundColor: 'var(--surface-elevated)', borderColor: 'var(--border)' }}
            >
              {honoree.roleLabel && (
                <p className="text-[11px] uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
                  {honoree.roleLabel}
                </p>
              )}
              <p className="mt-1 text-lg" style={{ fontFamily: 'var(--font-display)' }}>
                {honoree.name}
              </p>
              {honoree.bio && (
                <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {honoree.bio}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
      {data.dressCode && (
        <p className="mt-5 text-center text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          Código de vestimenta: <strong style={{ color: 'var(--text-primary)' }}>{data.dressCode}</strong>
        </p>
      )}
    </section>
  );
}
