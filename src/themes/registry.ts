import type { ThemeManifest, ThemePlugin, ThemeRegistryEntry } from './types';
import { classicEleganceManifest } from './classic-elegance/manifest';
import { travelBoardingManifest } from './travel-boarding/manifest';

export const DEFAULT_THEME_ID = 'classic-elegance';

/**
 * Single theme registry.
 * - `manifest` is imported synchronously for /admin (pure serializable data).
 * - `load` dynamically imports Layout, blocks, and tokens.css to keep mobile bundles isolated.
 */
export const THEME_REGISTRY: Readonly<Record<string, ThemeRegistryEntry>> = {
  'classic-elegance': {
    manifest: classicEleganceManifest,
    load: async () => (await import('./classic-elegance')).classicEleganceTheme,
  },
  'travel-boarding': {
    manifest: travelBoardingManifest,
    load: async () => (await import('./travel-boarding')).travelBoardingTheme,
  },
};

export function listThemeManifests(): ThemeManifest[] {
  return Object.values(THEME_REGISTRY).map((entry) => entry.manifest);
}

export function getThemeManifest(themeId: string): ThemeManifest {
  const entry = THEME_REGISTRY[themeId] ?? THEME_REGISTRY[DEFAULT_THEME_ID];
  if (!entry) {
    throw new Error(`No registered theme found for "${themeId}".`);
  }
  return entry.manifest;
}

export async function loadThemePlugin(themeId: string): Promise<ThemePlugin> {
  const entry = THEME_REGISTRY[themeId] ?? THEME_REGISTRY[DEFAULT_THEME_ID];
  if (!entry) {
    throw new Error(`No registered theme found for "${themeId}".`);
  }
  return entry.load();
}
