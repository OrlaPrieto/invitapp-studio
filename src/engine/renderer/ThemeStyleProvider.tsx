'use client';

import type { CSSProperties, ReactNode } from 'react';
import type { ThemeOverride } from '@/engine/schemas/event.schema';
import type { ThemeManifest } from '@/themes/types';

interface ThemeStyleProviderProps {
  manifest: ThemeManifest;
  overrides: ThemeOverride;
  children: ReactNode;
}

export function ThemeStyleProvider({ manifest, overrides, children }: ThemeStyleProviderProps) {
  const selectedFont = manifest.fontPresets.find((f) => f.id === overrides.fontPresetId);

  const cssVars: Record<string, string> = {
    ...manifest.defaultTokens,
  };

  for (const [key, value] of Object.entries(overrides.colorOverrides)) {
    if (value) {
      cssVars[key] = value;
    }
  }

  if (selectedFont) {
    cssVars['--font-display'] = selectedFont.displayFont;
    cssVars['--font-body'] = selectedFont.bodyFont;
  }

  return <div style={cssVars as CSSProperties}>{children}</div>;
}
