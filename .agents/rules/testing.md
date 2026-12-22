# Reglas de Testing y Verificación

## 1. Pirámide de Pruebas Obligatoria
Ninguna fase o PR se considera completo sin pasar las 4 capas de verificación:
1. **Tipos y Lint:** `npx tsc --noEmit` y `npm run lint`.
2. **Unit Tests (Vitest):** Lógica del engine en `tests/unit/engine/`.
3. **Contract Tests (Vitest):** `tests/contracts/themes.contract.test.ts` sobre todos los temas registrados en `src/themes/registry.ts`.
4. **Build + Bundle Isolation + E2E (Playwright):** `npm run build && npm run verify:bundles` y `npm run test:e2e` en viewport `390×844`.

## 2. Casos de Prueba Obligatorios del Engine
- **Borradores vs. Publicación:**
  - `EventDraftSchema` acepta textos vacíos (`""`), listas vacías (`[]`) y elementos anidados incompletos.
  - `EventPublishSchema` rechaza publicar si algún bloque activo (`enabled: true`) tiene datos incompletos o no está en `AVAILABLE_BLOCK_KEYS`, e ignora bloques apagados.
- **Visibilidad y Seguridad:**
  - Sin sesión admin: `GET/POST/PATCH/DELETE /api/events/*` devuelven `401`; eventos `draft` devuelven `404`; eventos `archived` devuelven `404`; `?preview=1&eventDay=1` en un evento `active` es ignorado.
  - Con sesión admin: `draft` y `?preview=1&eventDay=1` funcionan; `archived` nunca es público en `/[slug]`.
  - Rate limiter responde `429` al superar el umbral en login y endpoints públicos.
- **Proyección `EventPublicView`:**
  - Nunca expone `webhooks` ni campos internos.
  - Nunca incluye datos ni entradas en `blockData` / `blocksOrder` para bloques con `enabled: false`.
- **Moderación de Firmas (Fase 2+):**
  - `requireModeration` es `true` por defecto y las firmas pendientes no aparecen en respuestas públicas hasta ser aprobadas.

## 3. Contrato Automático de Temas (`tests/contracts/themes.contract.test.ts`)
Para **cada tema registrado** en `THEME_REGISTRY`:
- Valida `manifest` síncrono (id kebab-case, tokens completos, `blockLabels` para todo `BLOCK_KEYS`, sin referencias a `INVITAPP_JS_MARKER::` ni `INVITAPP_CSS_MARKER::`).
- Valida carga lazy mediante `loadThemePlugin(id)` y presencia de `bundleMarker === 'INVITAPP_JS_MARKER::<id>'`.
- Verifica por análisis estático que ningún archivo bajo `src/themes/<id>/` importa `mongoose`, `src/engine/db`, `src/engine/services` ni llama a `fetch(`.
- Verifica renderizado de todos los bloques habilitados (propios + fallback automático a `_base/`).

## 4. Verificación de Separación de Bundles JS/CSS
- `scripts/verify-theme-bundles.mjs` lee únicamente los temas registrados en `registry.ts` y valida en `.next/static/` que:
  - `INVITAPP_JS_MARKER::<id>` y `INVITAPP_CSS_MARKER::<id>` existen en sus chunks propios.
  - Ningún marcador de tema aparece en los chunks de `/admin` ni en el layout raíz.
  - Si hay 2+ temas registrados, los marcadores de un tema no coexisten en el mismo chunk JS o CSS que los de otro tema.
- Playwright valida en tiempo de ejecución (`390×844`) que una página pública solo descarga los marcadores del tema activo.
