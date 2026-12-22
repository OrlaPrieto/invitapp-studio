import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const REGISTRY_PATH = path.join(ROOT, 'src/themes/registry.ts');
const NEXT_STATIC_DIR = path.join(ROOT, '.next/static');

/**
 * Extracts only the actively registered theme IDs from THEME_REGISTRY
 * in src/themes/registry.ts (ignoring commented entries).
 */
function getRegisteredThemeIds() {
  if (!fs.existsSync(REGISTRY_PATH)) {
    return [];
  }

  const raw = fs.readFileSync(REGISTRY_PATH, 'utf8');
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
    console.error('[verify:bundles] .next/static not found. Run `npm run build` first.');
    process.exit(1);
  }

  const themeIds = getRegisteredThemeIds();
  if (themeIds.length === 0) {
    console.log('[verify:bundles] No themes registered yet in src/themes/registry.ts. OK.');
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
      errors.push(`Shared JS chunk across multiple themes (${matchedThemes.join(', ')}): ${rel}`);
    }

    if (matchedThemes.length > 0 && (rel.includes('/admin') || rel.includes('app/layout'))) {
      errors.push(`Theme JS marker leaked into /admin or root layout (${matchedThemes.join(', ')}): ${rel}`);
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
      errors.push(`Shared CSS chunk across multiple themes (${matchedThemes.join(', ')}): ${rel}`);
    }
  }

  for (const id of themeIds) {
    if (jsMarkerHits.get(id).length === 0) {
      errors.push(`JS marker "INVITAPP_JS_MARKER::${id}" not found in .next/static.`);
    }
    if (cssMarkerHits.get(id).length === 0) {
      errors.push(`CSS marker "INVITAPP_CSS_MARKER::${id}" not found in .next/static.`);
    }
  }

  if (errors.length > 0) {
    console.error('[verify:bundles] Theme bundle isolation check failed:');
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `[verify:bundles] JS and CSS isolation verified for ${themeIds.length} theme(s): ${themeIds.join(', ')}.`
  );
}

main();
