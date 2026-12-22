import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const REGISTRY_PATH = path.join(ROOT, 'src/themes/registry.ts');
const NEXT_STATIC_DIR = path.join(ROOT, '.next/static');

/**
 * Extrae únicamente los IDs de temas registrados activamente en THEME_REGISTRY
 * dentro de src/themes/registry.ts (ignorando comentarios).
 */
function getRegisteredThemeIds() {
  if (!fs.existsSync(REGISTRY_PATH)) {
    return [];
  }

  const raw = fs.readFileSync(REGISTRY_PATH, 'utf8');
  // Elimina comentarios de línea y bloque antes de leer claves
  const withoutComments = raw
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');

  const registryBlockMatch = withoutComments.match(/THEME_REGISTRY[\s\S]*?=\s*\{([\s\S]*?)\};/);
  if (!registryBlockMatch) {
    return [];
  }

  const ids = [];
  const keyRegex = /['"]([a-z0-9-]+)['"]\s*:\s*\{/g;
  let match = keyRegex.exec(registryBlockMatch[1]);
  while (match !== null) {
    ids.push(match[1]);
    match = keyRegex.exec(registryBlockMatch[1]);
  }
  return ids;
}

function collectFiles(dir, ext) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(fullPath, ext));
    } else if (entry.isFile() && entry.name.endsWith(ext)) {
      results.push(fullPath);
    }
  }
  return results;
}

function main() {
  if (!fs.existsSync(NEXT_STATIC_DIR)) {
    console.error('[verify:bundles] No se encontró .next/static. Ejecuta `npm run build` primero.');
    process.exit(1);
  }

  const themeIds = getRegisteredThemeIds();
  if (themeIds.length === 0) {
    console.log('[verify:bundles] No hay temas registrados aún en src/themes/registry.ts (Fase 0). OK.');
    process.exit(0);
  }

  const jsFiles = collectFiles(NEXT_STATIC_DIR, '.js');
  const cssFiles = collectFiles(NEXT_STATIC_DIR, '.css');

  const errors = [];

  const jsMarkerHits = new Map();
  const cssMarkerHits = new Map();

  for (const id of themeIds) {
    jsMarkerHits.set(id, []);
    cssMarkerHits.set(id, []);
  }

  for (const file of jsFiles) {
    const content = fs.readFileSync(file, 'utf8');
    const rel = path.relative(ROOT, file);
    const matchedThemes = [];

    for (const id of themeIds) {
      const marker = `INVITAPP_JS_MARKER::${id}`;
      if (content.includes(marker)) {
        jsMarkerHits.get(id).push(rel);
        matchedThemes.push(id);
      }
    }

    if (matchedThemes.length > 1) {
      errors.push(`Chunk JS compartido entre múltiples temas (${matchedThemes.join(', ')}): ${rel}`);
    }

    if (matchedThemes.length > 0 && (rel.includes('/admin') || rel.includes('app/layout'))) {
      errors.push(`Marcador JS de tema filtrado en chunk de /admin o layout raíz (${matchedThemes.join(', ')}): ${rel}`);
    }
  }

  for (const file of cssFiles) {
    const content = fs.readFileSync(file, 'utf8');
    const rel = path.relative(ROOT, file);
    const matchedThemes = [];

    for (const id of themeIds) {
      const marker = `INVITAPP_CSS_MARKER::${id}`;
      if (content.includes(marker)) {
        cssMarkerHits.get(id).push(rel);
        matchedThemes.push(id);
      }
    }

    if (matchedThemes.length > 1) {
      errors.push(`Chunk CSS compartido entre múltiples temas (${matchedThemes.join(', ')}): ${rel}`);
    }
  }

  for (const id of themeIds) {
    if (jsMarkerHits.get(id).length === 0) {
      errors.push(`No se encontró el marcador JS "INVITAPP_JS_MARKER::${id}" en .next/static.`);
    }
    if (cssMarkerHits.get(id).length === 0) {
      errors.push(`No se encontró el marcador CSS "INVITAPP_CSS_MARKER::${id}" en .next/static.`);
    }
  }

  if (errors.length > 0) {
    console.error('[verify:bundles] Falló la verificación de aislamiento de temas:');
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(`[verify:bundles] Aislamiento JS y CSS verificado para ${themeIds.length} tema(s): ${themeIds.join(', ')}.`);
}

main();
