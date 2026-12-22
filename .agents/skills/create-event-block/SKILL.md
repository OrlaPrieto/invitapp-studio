---
name: create-event-block
description: Adds a new functional event block to the Headless Engine and src/themes/_base/ guaranteeing automatic compatibility with all registered themes.
---

# Skill: Add a New Event Block

## Goal
Introduce a new functional block in the engine and `_base/` so it works automatically across `/admin` and all registered themes without breaking existing skins.

## Step 1: Register Key & Zod Schemas
1. Add the key to `BLOCK_KEYS` and `AVAILABLE_BLOCK_KEYS` in `src/engine/schemas/block-keys.ts`.
2. Define its strict schema in `BlockDataSchemas` (publishing), relaxed schema in `DraftBlockDataSchema` (allowing empty strings, empty arrays, and incomplete nested items), and optional field in `EventPublicViewSchema`.
3. Ensure `toEventPublicView()` omits the block's data whenever `enabled: false`.
4. If the block requires mutations or media uploads, expose the action on `InvitationRuntimeContext['actions']` with rate limiting in its Route Handler and signed direct uploads (`/api/upload/sign`) for files.

## Step 2: Implement Fallback in `src/themes/_base/`
1. Create `src/themes/_base/blocks/<NewBlock>.tsx` typed with `BlockPropsMap['<key>']`, styled exclusively with `ThemeTokens` CSS Variables.
2. Register it in `BlockResolver.tsx`.

## Step 3: Update Manifests & Event Builder
1. Add English `blockLabels['<key>']` to every registered theme's `manifest.ts` (TypeScript will flag any missing theme).
2. Add any required editor controls in `EventBuilder`, preserving incomplete draft saves and strict publish validation.

## Step 4: Mandatory Verification
1. `npm run typecheck && npm run lint`
2. Add unit tests under `tests/unit/engine/` covering incomplete drafts, strict publishing, and disabled-block exclusion in `EventPublicView`.
3. Run `npm run test` and `npm run build && npm run verify:bundles`.
