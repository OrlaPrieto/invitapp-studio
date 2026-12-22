# Architecture Rules — Headless Engine + Theme Plugins

## 1. Language Standard
- Code, comments, identifiers, docs, tests, and Git commits must always be written in **English**.
- User-facing UI copy must use `src/engine/i18n/messages.ts` with **Spanish (`es`) as default** and **English (`en`)** available via the `ES | EN` switcher.

## 2. Strict Folder Separation
- `src/engine/`: Contains all business logic (auth, rate limiting, Mongoose models, Zod schemas, services, headless hooks, renderer, and Open Graph). Never imports concrete theme UI components directly; only interacts with `src/themes/registry.ts` and `src/themes/_base/` inside `src/engine/renderer/`.
- `src/themes/`: 100% presentational.
  - Forbidden imports: `mongoose`, `src/engine/db/**`, `src/engine/services/**`, `src/engine/auth/**`, `src/engine/security/**`.
  - Forbidden: calling `fetch()` directly. All mutations go through `runtime.actions`.
  - Forbidden: importing from sibling themes (e.g., `classic-elegance` must never import from `travel-boarding`).
- `src/components/admin/`: Exclusive UI for the Admin Panel (`/admin`). Never imports theme components or `tokens.css`; only reads `listThemeManifests()` and `getThemeManifest()` from `src/themes/registry.ts`.

## 3. Acyclic Dependency Graph
- `BLOCK_KEYS`, `BlockKey`, and `AVAILABLE_BLOCK_KEYS` live in `src/engine/schemas/block-keys.ts`.
- Allowed direction: `src/themes/types.ts` → `src/engine/schemas/**`.
- `src/engine/schemas/**` must **never** import from `src/themes/**`.

## 4. Lazy Loading & Bundle Markers
- `src/themes/<id>/manifest.ts` must be 100% serializable data: no React, no Framer Motion, no CSS, and no bundle markers.
- `src/themes/<id>/index.ts` imports `./tokens.css`, `Layout.tsx`, and `blocks/*`, exporting the `ThemePlugin` with `bundleMarker: 'INVITAPP_JS_MARKER::<id>'`.
- `src/themes/<id>/tokens.css` defines `--theme-css-marker: "INVITAPP_CSS_MARKER::<id>";` inside `[data-theme="<id>"]`.
- `src/themes/registry.ts` imports `manifest` synchronously and loads the plugin dynamically via `load: async () => (await import('./<id>')).<camelId>Theme`.

## 5. Security, Visibility & Data
- **Single-admin:** Environment-based credentials (`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `AUTH_SESSION_SECRET`) with a signed `HttpOnly` cookie.
- **Next.js 16 (`src/proxy.ts`):** Protects `/admin/:path*` (except `/admin/login`), **all** methods (`GET`, `POST`, `PATCH`, `DELETE`) of `/api/events/:path*`, and `/api/qr/verify`.
- **Public projection (`EventPublicView`):** Built via `toEventPublicView()`, omitting `webhooks`, internal fields, and any block with `enabled: false`.
- **Visibility rules:**
  - `active`: public. `?preview=1` and `&eventDay=1` are ignored without an admin session.
  - `draft`: visible only with an admin session; returns `404` otherwise.
  - `archived`: never public (`404` on public routes).
- **Drafts vs. Publishing:** Drafts validate with `EventDraftSchema` (allows empty strings, empty arrays, and incomplete nested objects). Publishing validates with `EventPublishSchema` (strict only for blocks with `enabled: true` in `AVAILABLE_BLOCK_KEYS`).
- **Direct uploads:** Binary files never pass through Next.js Route Handlers. Use `POST /api/upload/sign` for direct uploads to Cloudinary or Cloudflare R2.
- **Strict TypeScript:** Zero `any`. Validate all external input with Zod.
