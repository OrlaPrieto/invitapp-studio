# Testing & Verification Rules

## 1. Mandatory Verification Pyramid
No phase or PR is complete without passing all 4 verification layers:
1. **Types & Lint:** `npm run typecheck` (`tsc --noEmit`) and `npm run lint`.
2. **Unit Tests (Vitest):** Engine logic under `tests/unit/engine/`.
3. **Contract Tests (Vitest):** `tests/contracts/themes.contract.test.ts` across every registered theme in `src/themes/registry.ts`.
4. **Build + Bundle Isolation + E2E (Playwright):** `npm run build && npm run verify:bundles` and `npm run test:e2e` at `390×844`.

## 2. Mandatory Engine Test Cases
- **Drafts vs. Publishing:**
  - `EventDraftSchema` accepts empty strings (`""`), empty arrays (`[]`), and incomplete nested items.
  - `EventPublishSchema` rejects publishing if any active block (`enabled: true`) is incomplete or outside `AVAILABLE_BLOCK_KEYS`, and ignores disabled blocks.
- **Visibility & Security:**
  - Without admin session: `GET/POST/PATCH/DELETE /api/events/*` return `401`; `draft` events return `404`; `archived` events return `404`; `?preview=1&eventDay=1` on `active` events is ignored.
  - With admin session: `draft` and `?preview=1&eventDay=1` work; `archived` is never public on `/[slug]`.
  - Rate limiter returns `429` when thresholds are exceeded on login and public endpoints.
- **`EventPublicView` Projection:**
  - Never exposes `webhooks` or internal fields.
  - Never includes `blockData` or `blocksOrder` entries for blocks with `enabled: false`.
- **Guestbook Moderation:**
  - `requireModeration` defaults to `true`, and pending entries stay hidden from public responses until approved.
- **QR & Webhooks:**
  - HMAC QR signing/verification rejects tampered or already-checked-in passes; webhooks sign payloads with HMAC-SHA256.

## 3. Automated Theme Contract (`tests/contracts/themes.contract.test.ts`)
For **every theme registered** in `THEME_REGISTRY`:
- Validates synchronous `manifest` (kebab-case id, complete tokens, `blockLabels` for all `BLOCK_KEYS`, no `INVITAPP_JS_MARKER::`, `INVITAPP_CSS_MARKER::`, or CSS imports).
- Validates lazy loading via `loadThemePlugin(id)` and `bundleMarker === 'INVITAPP_JS_MARKER::<id>'`.
- Statically verifies no file under `src/themes/<id>/` imports `mongoose`, `src/engine/db`, `src/engine/services`, or calls `fetch(`.
- Verifies rendering of all active blocks (custom + `_base/` fallback).

## 4. JS/CSS Bundle Separation Verification
- `scripts/verify-theme-bundles.mjs` reads only registered themes from `registry.ts` and verifies in `.next/static/` that:
  - `INVITAPP_JS_MARKER::<id>` and `INVITAPP_CSS_MARKER::<id>` exist in their own chunks.
  - No theme marker leaks into `/admin` or root layout chunks.
  - When 2+ themes are registered, no JS or CSS chunk contains markers from more than one theme.
- Playwright verifies at runtime (`390×844`) that a public page downloads zero markers from inactive themes.
