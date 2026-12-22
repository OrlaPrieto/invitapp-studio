# AGENTS.md — InvitApp Studio (Headless Engine + Theme Plugins)

## 1. Mandatory Workflow
Every non-trivial task in this repository must strictly follow this cycle:
1. **Explore:** Read relevant files, contracts (`src/engine/schemas/block-keys.ts`, `src/themes/types.ts`, `src/engine/schemas/event.schema.ts`), and rules in `.agents/rules/`.
2. **Plan:** Propose exact changes, affected files, and testing strategy.
3. **Wait for Approval:** Stop and ask for confirmation before modifying core architecture or adding dependencies.
4. **Execute:** Implement minimal, strictly typed changes respecting the `src/engine/` vs. `src/themes/` boundary.
5. **Verify:** Run and report actual results of:
   - `npm run typecheck`
   - `npm run lint`
   - `npm run test` (Vitest + theme contracts)
   - `npm run build && npm run verify:bundles` (JS/CSS separation via unique markers)
   - `npm run test:e2e` (Playwright on mobile viewport `390x844`)
6. **Commit to Git:** Create clear, atomic English commits after every verified milestone and push when a remote is configured.

## 2. Language Standard (Mandatory)
- **Code & docs in English:** All source code, comments, identifiers, documentation, rules, skills, tests, and Git commit messages MUST always be written in English.
- **Bilingual UI (Spanish default):** All user-facing UI strings live in `src/engine/i18n/messages.ts` with Spanish (`es`) as the default locale and English (`en`) selectable via `LanguageSwitcher` (`ES | EN`).

## 3. Architectural Invariants (Non-Negotiable)
- **Single-admin:** One administrator configured via environment variables (`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `AUTH_SESSION_SECRET`). Do not introduce user tables, public registration, or multi-tenant roles.
- **Acyclic dependency graph (`themes → engine`):** `src/engine/schemas/*` must never import from `src/themes/*`. `BLOCK_KEYS`, `BlockKey`, and `AVAILABLE_BLOCK_KEYS` live in `src/engine/schemas/block-keys.ts`.
- **Strict isolation:** `src/themes/**` is 100% presentational. Never import `mongoose`, `src/engine/db/**`, `src/engine/services/**`, or call `fetch()`. All interactions go through `runtime.actions`.
- **Strict public projection:** The guest browser and `GET /api/invitations/[slug]` receive exclusively `EventPublicView` (no `webhooks`, no internal fields, and **no data for disabled blocks**).
- **Visibility & security (Next.js 16):** `src/proxy.ts` + `requireAdminSession()` protect `/admin/*` (except `/admin/login`), **all** HTTP methods (`GET`, `POST`, `PATCH`, `DELETE`) of `/api/events/*`, and `/api/qr/verify`. `?preview=1` (including `&eventDay=1`) and `draft` events are only visible with an admin session; `archived` events are never public (`404`).
- **Rate limiting & moderation:** All public endpoints (`login`, `rsvp`, `songs`, `guestbook`, `upload/sign`) enforce rate limiting. Guestbook entries default to pending moderation (`requireModeration: true`).
- **Drafts vs. Publishing:** `EventDraftSchema` allows empty strings, empty arrays, and incomplete nested items; `EventPublishSchema` strictly validates only active blocks when publishing.
- **Direct uploads:** Binary files never pass through Next.js Route Handlers; sign via `/api/upload/sign` and upload directly to Cloudinary or Cloudflare R2.
- **Lazy loading & bundle markers:** `src/themes/registry.ts` imports only `manifest` synchronously (no CSS or markers) and lazy-loads each theme via `() => import(...)`. Every theme includes `INVITAPP_JS_MARKER::<id>` in `index.ts`/`Layout.tsx` and `--theme-css-marker: "INVITAPP_CSS_MARKER::<id>"` in `tokens.css`.
- **Strict TypeScript & curated aesthetics:** Zero `any`, mobile-first (`390x844`), no generic AI template look.

## 4. Repository Rules & Skills
- Rules:
  - `.agents/rules/architecture.md`
  - `.agents/rules/ui-ux.md`
  - `.agents/rules/testing.md`
- Skills:
  - Create a new theme: `.agents/skills/create-theme-skin/SKILL.md`
  - Add a new event block: `.agents/skills/create-event-block/SKILL.md`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
