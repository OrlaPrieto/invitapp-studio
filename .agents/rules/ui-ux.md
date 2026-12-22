# UI/UX Rules — Mobile-First & Curated Aesthetics

## 1. True Mobile-First (WhatsApp Traffic)
- 95% of guests open invitations inside WhatsApp's in-app mobile browser.
- Design and verify first at **`390×844`** (iPhone 14) before scaling to desktop.
- Zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`).
- Minimum touch target size of `44×44px` for buttons, switches, and form controls.
- Use `100dvh` instead of `100vh` for full-bleed mobile hero sections.

## 2. Mandatory CSS Variables
- Every block (both in `src/themes/_base/` and `src/themes/<id>/`) must consume CSS Variables declared in `ThemeTokens`:
  - `--bg-primary`, `--surface`, `--surface-elevated`
  - `--text-primary`, `--text-muted`
  - `--accent`, `--accent-secondary`, `--border`
  - `--font-display`, `--font-body`, `--radius`
- This ensures color and typography overrides in `/admin` (Theme Studio) update `LivePreviewPane` and production views automatically.

## 3. Curated Aesthetics (Anti-Generic Template)
- Generic AI template aesthetics are forbidden (flat white/gray cards without hierarchy, default purple/blue gradients, cluttered badges).
- Every theme must define:
  - Clear typographic hierarchy (`--font-display` with character + highly legible `--font-body`).
  - WCAG AA minimum contrast on text and interactive controls.
  - At least 2 tactile mobile micro-interactions with Framer Motion respecting `prefers-reduced-motion`.
- **`classic-elegance` theme:** Timeless editorial design for weddings and Sweet 15 / Quinceañera celebrations (warm ivory, charcoal ink, champagne gold/sage accents, serif display, hairline borders).
- **`travel-boarding` theme:** Tactile boarding pass, passport & destination stamps, split-flap departure board, and online check-in.

## 4. Event Day Mode (`runtime.isEventDay`)
- When `runtime.isEventDay` is `true` (on the event date or via `?preview=1&eventDay=1` with an admin session), the layout prioritizes immediately actionable details: next venue & Maps link, assigned table, and QR pass token.
