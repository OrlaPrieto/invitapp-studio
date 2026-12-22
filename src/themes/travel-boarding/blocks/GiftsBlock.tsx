'use client';

import { ExternalLink, Gift } from 'lucide-react';
import { useI18n } from '@/engine/i18n/I18nProvider';
import type { BlockPropsMap } from '@/themes/types';

export function TravelGiftsBlock({ title, data }: BlockPropsMap['gifts']) {
  const { t } = useI18n();
  const registries = data.registries ?? [];

  return (
    <section
      id="block-gifts"
      className="mt-6 rounded-[var(--radius)] border p-6"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      <div className="flex items-center gap-2">
        <Gift className="h-4 w-4" style={{ color: 'var(--accent-secondary)' }} />
        <h2 className="text-sm font-bold uppercase tracking-[0.16em]" style={{ color: 'var(--accent)' }}>
          {title || t.invitation.honeymoonFund}
        </h2>
      </div>
      {data.introText && (
        <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          {data.introText}
        </p>
      )}
      <div className="mt-4 space-y-2.5">
        {registries.map((reg, idx) => (
          <div
            key={reg.id || idx}
            className="rounded-xl border p-3.5"
            style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border)' }}
          >
            <p className="text-sm font-semibold">{reg.label}</p>
            {reg.bankName && (
              <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                {reg.bankName} {reg.bankClabe ? `· CLABE ${reg.bankClabe}` : ''}
              </p>
            )}
            {reg.url && (
              <a
                href={reg.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex min-h-10 items-center gap-1 text-xs font-semibold underline"
                style={{ color: 'var(--accent)' }}
              >
                {t.invitation.giftMiles}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
