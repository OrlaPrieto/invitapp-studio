# Reglas de Arquitectura — Headless Engine + Theme Plugins

## 1. Separación Estricta de Carpetas
- `src/engine/`: Concentra toda la lógica de negocio (auth, rate limiting, Mongoose, Zod, servicios, hooks headless, renderer y Open Graph). Nunca importa componentes visuales concretos de un tema; solo interactúa con `src/themes/registry.ts` y `src/themes/_base/` desde `src/engine/renderer/`.
- `src/themes/`: 100% presentacional.
  - Prohibido importar `mongoose`, `src/engine/db/**`, `src/engine/services/**`, `src/engine/auth/**` o `src/engine/security/**`.
  - Prohibido llamar a `fetch()` directamente. Toda mutación se dispara mediante `runtime.actions`.
  - Prohibido importar archivos de otro tema hermano (ej. `classic-elegance` nunca importa de `travel-boarding`).
- `src/components/admin/`: UI exclusiva del Panel Administrativo (`/admin`). Nunca importa componentes de `src/themes/<id>/blocks/` ni `tokens.css`; solo consume `listThemeManifests()` y `getThemeManifest()` desde `src/themes/registry.ts`.

## 2. Grafo Acíclico
- `BLOCK_KEYS`, `BlockKey` y `AVAILABLE_BLOCK_KEYS` residen en `src/engine/schemas/block-keys.ts`.
- Dirección permitida: `src/themes/types.ts` → `src/engine/schemas/**`.
- `src/engine/schemas/**` **jamás** importa desde `src/themes/**`.

## 3. Lazy Loading y Marcadores de Bundle
- `src/themes/<id>/manifest.ts` debe ser 100% datos serializables: sin imports de React, Framer Motion, CSS ni marcadores de bundle.
- `src/themes/<id>/index.ts` importa `./tokens.css`, `Layout.tsx` y `blocks/*`, y exporta el `ThemePlugin` con `bundleMarker: 'INVITAPP_JS_MARKER::<id>'`.
- `src/themes/<id>/tokens.css` declara `--theme-css-marker: "INVITAPP_CSS_MARKER::<id>";` bajo `[data-theme="<id>"]`.
- `src/themes/registry.ts` importa `manifest` de forma síncrona y el plugin mediante `load: async () => (await import('./<id>')).<camelId>Theme`.

## 4. Seguridad, Visibilidad y Datos
- **Un solo administrador:** Autenticación basada en variables de entorno (`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `AUTH_SESSION_SECRET`) y cookie `HttpOnly` firmada.
- **Next.js 16 (`src/proxy.ts`):** Protege `/admin/:path*` (excepto `/admin/login`), **todos** los métodos (`GET`, `POST`, `PATCH`, `DELETE`) de `/api/events/:path*` y `/api/qr/verify`.
- **Proyección pública (`EventPublicView`):** Toda respuesta pública (`/[slug]`, `GET /api/invitations/[slug]`, `runtime.event`) se construye mediante `toEventPublicView()`, omitiendo `webhooks`, datos internos y cualquier bloque con `enabled: false`.
- **Visibilidad por estado:**
  - `active`: público. `?preview=1` y `&eventDay=1` se ignoran si no hay sesión admin.
  - `draft`: visible únicamente con sesión admin; sin sesión devuelve `404`.
  - `archived`: nunca público (`404` en rutas públicas).
- **Borradores vs. Publicación:** Guardar en `draft` valida con `EventDraftSchema` (tolera cadenas vacías, listas vacías y objetos anidados a medias). Publicar valida con `EventPublishSchema` (estricto solo en bloques con `enabled: true` y presentes en `AVAILABLE_BLOCK_KEYS`).
- **Subidas directas:** Los archivos binarios nunca pasan por Route Handlers de Next.js. Usar `POST /api/upload/sign` para subir directamente a Cloudinary o Cloudflare R2.
- **TypeScript estricto:** Cero `any`. Validar toda entrada externa con Zod.
