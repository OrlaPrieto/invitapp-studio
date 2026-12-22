# InvitApp Studio

Single-admin interactive digital invitation platform for **Weddings and Sweet 15 / Quinceañera** celebrations, built on a **Headless Engine + Theme Plugins** architecture with Next.js 16 (App Router), strict TypeScript, Tailwind CSS, Framer Motion, MongoDB (Mongoose), and Zod.

---

## Architecture

- **`src/engine/` (Headless):** Single-admin auth, sliding-window rate limiting, Mongoose models, Zod schemas (`EventDraftSchema`, `EventPublishSchema`, `EventPublicViewSchema`), services (RSVP, HMAC QR passes, signed webhooks, `.ics` calendar, CSV export, direct upload signing), headless hooks, and `InvitationRenderer`.
- **`src/themes/` (100% Presentational):**
  - `registry.ts`: Imports each theme's `manifest.ts` synchronously for `/admin` and lazy-loads theme code/CSS via `() => import(...)`.
  - `_base/`: Automatic fallback blocks styled strictly via CSS Variables.
  - `classic-elegance/` (default) and `travel-boarding/`.
- **`src/proxy.ts` (Next.js 16):** Protects `/admin/*` (except `/admin/login`), **all** HTTP methods (`GET`, `POST`, `PATCH`, `DELETE`) of `/api/events/*`, and `/api/qr/verify`.
- **Bundle Isolation:** Each theme embeds unique JS/CSS markers (`INVITAPP_JS_MARKER::<id>` and `--theme-css-marker: "INVITAPP_CSS_MARKER::<id>"`) verified post-build via `npm run verify:bundles`.

---

## Local Setup

1. Copy the environment template:
   ```bash
   cp .env.example .env.local
   ```
2. Configure MongoDB, single-admin credentials (`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `AUTH_SESSION_SECRET`), and your media provider (`cloudinary` or `r2`).
3. Install dependencies and start the development server:
   ```bash
   npm install
   npm run dev
   ```

---

## Available Scripts

| Script | Purpose |
| :--- | :--- |
| `npm run dev` | Starts the Next.js 16 development server |
| `npm run build` | Builds the production bundle |
| `npm run verify:bundles` | Audits `.next/static/` to verify JS/CSS isolation for all registered themes |
| `npm run lint` | Runs ESLint |
| `npm run typecheck` | Runs `tsc --noEmit` in strict mode |
| `npm run test` | Runs Vitest (engine unit tests + theme contract suite) |
| `npm run test:e2e` | Runs Playwright E2E tests on mobile viewport `390×844` |

---

## Recommended MCP Servers

### 1. Playwright / Browser (Mobile `390×844` Audit & E2E)
```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["-y", "@playwright/mcp@latest"]
    }
  }
}
```

### 2. MongoDB (Collections & Indexes Inspection)
```json
{
  "mcpServers": {
    "mongodb": {
      "command": "npx",
      "args": ["-y", "mongodb-mcp-server@latest"],
      "env": {
        "MDB_MCP_CONNECTION_STRING": "${MONGODB_URI}"
      }
    }
  }
}
```

### 3. GitHub & Vercel
- **GitHub MCP:** Manage pull requests, issues, and automated reviews.
- **Vercel MCP:** Inspect production logs, environment variables, and Next.js 16 preview deployments.

---

## Repository Governance

- Read [`AGENTS.md`](./AGENTS.md) before making any changes.
- Follow [`.agents/skills/create-theme-skin/SKILL.md`](./.agents/skills/create-theme-skin/SKILL.md) to add a new visual theme.
- Follow [`.agents/skills/create-event-block/SKILL.md`](./.agents/skills/create-event-block/SKILL.md) to add a new event block.
