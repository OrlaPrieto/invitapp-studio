---
name: create-theme-skin
description: Creates and integrates a new isolated visual theme under src/themes/<theme-id>/ implementing ThemePlugin, lazy loading in registry.ts, unique JS/CSS bundle markers, EventPublicView, and 390x844 mobile verification.
---

# Skill: Create a New Theme Skin

## Goal
Build a complete, isolated theme inside `src/themes/<theme-id>/` without modifying `src/engine/` or `/admin`, guaranteeing its JS and CSS compile into independent chunks.

## Step 1: Define Visual Identity
1. Choose a `kebab-case` `theme-id` (e.g., `travel-boarding`, `botanical-minimal`).
2. Define a curated aesthetic direction:
   - WCAG AA compliant palette for all `ThemeTokens`.
   - Distinct display and body font pairing (`--font-display` + `--font-body`).
   - Thematic English `blockLabels` for all `BLOCK_KEYS` in `manifest.ts`.
   - At least 2 tactile mobile micro-interactions (`390×844`).

## Step 2: Create Isolated Files in `src/themes/<theme-id>/`
- `manifest.ts`: **100% pure serializable data** (never import React, Framer Motion, `tokens.css`, or write bundle marker strings). Exports `<camelId>Manifest: ThemeManifest`.
- `tokens.css`: Scope `[data-theme="<theme-id>"]` defining all `ThemeTokens` variables and the required CSS marker:
  ```css
  [data-theme="<theme-id>"] {
    --theme-css-marker: "INVITAPP_CSS_MARKER::<theme-id>";
    /* ...tokens... */
  }
  ```
- `Layout.tsx`: Visual shell with `data-theme-js-marker="INVITAPP_JS_MARKER::<theme-id>"`, audio control (`runtime.audio`), and Event Day Mode presentation when `runtime.isEventDay` is `true`.
- `blocks/`: Implement custom blocks. Omitted blocks automatically fall back to `src/themes/_base/blocks/`.
- `assets/`: Lightweight local SVGs or visual assets.
- `index.ts`: Imports `./tokens.css`, `manifest.ts`, `Layout.tsx`, and blocks; exports `<camelId>Theme: ThemePlugin` with `bundleMarker: 'INVITAPP_JS_MARKER::<theme-id>'`.

## Step 3: Implementation Rules
- **English only:** All code, comments, and UI strings must be in English.
- **Presentational only:** Never import `mongoose`, `src/engine/db`, `src/engine/services`, or call `fetch()`. Consume only `props.data` and `props.runtime` (`runtime.event` is `EventPublicView`).
- **Token-driven styling:** Use `var(--bg-primary)`, `var(--accent)`, `var(--font-display)`, etc.
- **Zero `any`:** Type every block with `BlockPropsMap['hero']`, `BlockPropsMap['rsvp']`, etc.

## Step 4: Register in `src/themes/registry.ts`
1. Import **only** `<camelId>Manifest` synchronously from `./<theme-id>/manifest`.
2. Add the lazy entry in `THEME_REGISTRY`:
   ```typescript
   '<theme-id>': {
     manifest: <camelId>Manifest,
     load: async () => (await import('./<theme-id>')).<camelId>Theme,
   },
   ```

## Step 5: Mandatory Verification
1. `npm run typecheck && npm run lint`
2. `npm run test -- tests/contracts/themes.contract.test.ts`
3. `npm run build && npm run verify:bundles` (verifies `INVITAPP_JS_MARKER::<theme-id>` and `INVITAPP_CSS_MARKER::<theme-id>` live in separate chunks outside `/admin`).
4. Playwright at `390x844` (normal + authenticated `?preview=1&eventDay=1`): zero horizontal overflow and zero downloaded markers from other registered themes.
