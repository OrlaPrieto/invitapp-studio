import type { ThemeManifest, ThemePlugin, ThemeRegistryEntry } from './types';
import { classicEleganceManifest } from './classic-elegance/manifest';
import { travelBoardingManifest } from './travel-boarding/manifest';

export const DEFAULT_THEME_ID = 'classic-elegance';

/**
 * Registro único de temas (Fase 2).
 * - `manifest` se importa síncronamente para /admin (100% datos).
 * - `load` importa dinámicamente Layout, blocks y tokens.css para aislar el bundle móvil.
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
    throw new Error(`No existe ningún tema registrado para "${themeId}".`);
  }
  return entry.manifest;
}

export async function loadThemePlugin(themeId: string): Promise<ThemePlugin> {
  const entry = THEME_REGISTRY[themeId] ?? THEME_REGISTRY[DEFAULT_THEME_ID];
  if (!entry) {
    throw new Error(`No existe ningún tema registrado para "${themeId}".`);
  }
  return entry.load();
}
