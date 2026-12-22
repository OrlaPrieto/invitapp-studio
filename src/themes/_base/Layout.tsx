'use client';

import { useI18n } from '@/engine/i18n/I18nProvider';
import type { ThemeLayoutProps } from '@/themes/types';

export function BaseLayout({ manifest, bundleMarker, runtime, children }: ThemeLayoutProps) {
  const { t } = useI18n();
  return (
    <div
      data-theme={manifest.id}
      data-theme-js-marker={bundleMarker}
      className="min-h-dvh w-full overflow-x-hidden"
      style={{
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        fontFamily: 'var(--font-body)',
      }}
    >
      {runtime.isEventDay && (
        <div
          className="px-4 py-2.5 text-center text-xs font-medium tracking-wider uppercase"
          style={{ backgroundColor: 'var(--accent)', color: '#ffffff' }}
        >
          {t.invitation.eventDayBaseBanner}
        </div>
      )}
      <main className="mx-auto w-full max-w-md px-5 py-8">{children}</main>
    </div>
  );
}
