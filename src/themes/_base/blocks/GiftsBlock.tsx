'use client';

import { Gift, ExternalLink } from 'lucide-react';
import type { BlockPropsMap } from '@/themes/types';

export function BaseGiftsBlock({ title, data }: BlockPropsMap['gifts']) {
  const registries = data.registries ?? [];

  return (
    <section
      id="block-gifts"
      className="mt-6 rounded-[var(--radius)] border px-6 py-8"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      <div className="flex flex-col items-center text-center">
        <Gift className="h-5 w-5" style={{ color: 'var(--accent)' }} />
        <h2 className="mt-2 text-2xl font-normal" style={{ fontFamily: 'var(--font-display)' }}>
          {title}
        </h2>
        {data.introText && (
          <p className="mt-2 max-w-xs text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {data.introText}
          </p>
        )}
      </div>

      <div className="mt-5 space-y-3">
        {registries.map((reg, idx) => (
          <div
            key={reg.id || idx}
            className="rounded-[var(--radius)] border p-4"
            style={{ backgroundColor: 'var(--surface-elevated)', borderColor: 'var(--border)' }}
          >
            <p className="text-sm font-medium">{reg.label}</p>
            {reg.bankName && (
              <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                {reg.bankName} {reg.bankClabe ? `· CLABE: ${reg.bankClabe}` : ''}
              </p>
            )}
            {reg.url && (
              <a
                href={reg.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-flex min-h-11 items-center gap-1.5 text-xs font-medium underline"
                style={{ color: 'var(--accent)' }}
              >
                Abrir mesa de regalos
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
