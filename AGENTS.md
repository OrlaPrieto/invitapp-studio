# AGENTS.md — InvitApp Studio (Headless Engine + Theme Plugins)

## 1. Flujo de Trabajo Obligatorio
Toda tarea no trivial en este repositorio debe seguir estrictamente este ciclo:
1. **Explorar:** Leer archivos relevantes, contratos (`src/engine/schemas/block-keys.ts`, `src/themes/types.ts`, `src/engine/schemas/event.schema.ts`) y reglas en `.agents/rules/`.
2. **Planear:** Proponer los cambios exactos, archivos afectados y estrategia de pruebas.
3. **Esperar aprobación:** Detenerse y pedir confirmación antes de modificar código estructural o añadir dependencias.
4. **Ejecutar:** Implementar cambios mínimos, estrictamente tipados y respetando la frontera `src/engine/` vs. `src/themes/`.
5. **Verificar:** Ejecutar y reportar resultados reales de:
   - `npm run lint`
   - `npx tsc --noEmit`
   - `npm run test` (Vitest + contratos de temas)
   - `npm run build && npm run verify:bundles` (separación JS/CSS por marcadores únicos)
   - `npm run test:e2e` (Playwright en viewport móvil `390x844`)
6. **Registrar en Git:** Realizar commits claros y atómicos tras cada cambio importante o hito verificado (y hacer `push` cuando exista remoto configurado).

## 2. Invariantes Arquitectónicos (No Negociables)
- **Single-admin:** Existe un único administrador configurado por variables de entorno (`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `AUTH_SESSION_SECRET`). No introducir tablas de usuarios, registro público ni roles multi-tenant.
- **Grafo acíclico (`themes → engine`):** `src/engine/schemas/*` nunca importa desde `src/themes/*`. `BLOCK_KEYS`, `BlockKey` y `AVAILABLE_BLOCK_KEYS` viven en `src/engine/schemas/block-keys.ts`.
- **Aislamiento estricto:** `src/themes/**` es 100% presentacional. Nunca importa `mongoose`, `src/engine/db/**`, `src/engine/services/**` ni llama a `fetch()`. Toda interacción ocurre vía `runtime.actions`.
- **Proyección pública estricta:** El navegador del invitado y `GET /api/invitations/[slug]` reciben únicamente `EventPublicView` (sin `webhooks`, sin datos internos y **sin datos de bloques apagados**).
- **Visibilidad y seguridad (Next.js 16):** `src/proxy.ts` + `requireAdminSession()` protegen `/admin/*` (salvo `/admin/login`), **todos** los métodos (`GET`, `POST`, `PATCH`, `DELETE`) de `/api/events/*` y `/api/qr/verify`. `?preview=1` (incluyendo `&eventDay=1`) y eventos en `draft` solo son visibles con sesión de admin; `archived` nunca es público (`404`).
- **Rate limiting y moderación:** Todo endpoint público (`login`, `rsvp`, `songs`, `guestbook`, `upload/sign`) aplica rate limiting. Las firmas en `guestbook` nacen pendientes de moderación por defecto (`requireModeration: true`).
- **Borradores vs. Publicación:** `EventDraftSchema` acepta textos vacíos, listas vacías y datos anidados incompletos; `EventPublishSchema` valida estrictamente solo los bloques activos al publicar.
- **Subidas directas:** Ningún archivo binario pasa por el servidor Next.js; se firma en `/api/upload/sign` y se sube directo a Cloudinary o Cloudflare R2.
- **Lazy loading y marcadores de bundle:** `src/themes/registry.ts` importa solo `manifest` de forma síncrona (sin CSS ni marcadores) y carga cada tema con `() => import(...)`. Cada tema incluye `INVITAPP_JS_MARKER::<id>` en `index.ts`/`Layout.tsx` y `--theme-css-marker: "INVITAPP_CSS_MARKER::<id>"` en `tokens.css`.
- **TypeScript estricto y estética curada:** Cero `any`, cero `@ts-ignore` sin justificación, mobile-first real (`390x844`), prohibido el look genérico de plantilla de IA.

## 3. Reglas y Skills del Repositorio
- Reglas:
  - `.agents/rules/architecture.md`
  - `.agents/rules/ui-ux.md`
  - `.agents/rules/testing.md`
- Skills:
  - Crear tema nuevo: `.agents/skills/create-theme-skin/SKILL.md`
  - Añadir bloque funcional nuevo: `.agents/skills/create-event-block/SKILL.md`
