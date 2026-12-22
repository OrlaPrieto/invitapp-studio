# InvitApp Studio

Plataforma **single-admin** de invitaciones digitales interactivas para **Bodas y XV Años**, diseñada bajo una arquitectura **Headless Engine + Theme Plugins** con Next.js 16 (App Router), TypeScript estricto, Tailwind CSS, Framer Motion, MongoDB (Mongoose) y Zod.

---

## Arquitectura

- **`src/engine/` (Headless):** Autenticación de administrador único, rate limiting, modelos Mongoose, esquemas Zod (`EventDraftSchema`, `EventPublishSchema`, `EventPublicViewSchema`), servicios (RSVP, QR, webhooks, `.ics`, CSV, firma de subidas directas), hooks headless y `InvitationRenderer`.
- **`src/themes/` (100% Presentacional):**
  - `registry.ts`: Importa los `manifest.ts` síncronamente para `/admin` y carga el código/CSS de cada tema de forma lazy (`() => import(...)`).
  - `_base/`: Bloques de fallback automático estilizados con CSS Variables.
  - `classic-elegance/` (Fase 1, predeterminado) y `travel-boarding/` (Fase 2).
- **`src/proxy.ts` (Next.js 16):** Protege `/admin/*` (salvo `/admin/login`), **todos** los métodos (`GET`, `POST`, `PATCH`, `DELETE`) de `/api/events/*` y `/api/qr/verify`.
- **Aislamiento de bundles:** Cada tema incluye marcadores únicos (`INVITAPP_JS_MARKER::<id>` y `--theme-css-marker: "INVITAPP_CSS_MARKER::<id>"`) validados tras el build con `npm run verify:bundles`.

---

## Configuración Local

1. Copia el archivo de variables de entorno:
   ```bash
   cp .env.example .env.local
   ```
2. Completa los valores de MongoDB, credenciales de administrador (`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `AUTH_SESSION_SECRET`) y tu proveedor de media (`cloudinary` o `r2`).
3. Instala dependencias y arranca el entorno de desarrollo:
   ```bash
   npm install
   npm run dev
   ```

---

## Scripts Disponibles

| Script | Propósito |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo de Next.js 16 |
| `npm run build` | Compila la aplicación para producción |
| `npm run verify:bundles` | Audita `.next/static/` para confirmar separación JS/CSS de los temas registrados |
| `npm run lint` | Ejecuta ESLint |
| `npm run typecheck` | Ejecuta `tsc --noEmit` en modo estricto |
| `npm run test` | Ejecuta Vitest (engine + contratos de temas) |
| `npm run test:e2e` | Ejecuta Playwright en viewport móvil `390×844` |

---

## Servidores MCP Recomendados

Para acelerar el desarrollo, pruebas visuales y despliegue con Antigravity, se recomiendan los siguientes servidores MCP:

### 1. Playwright / Browser (Auditoría Móvil `390×844` y E2E)
Permite inspeccionar en vivo las invitaciones en viewport móvil, verificar ausencias de overflow horizontal y validar respuestas de red por tema.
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

### 2. MongoDB (Inspección de Colecciones e Índices)
Útil para auditar documentos `events`, `guests`, `guestbookentries` y `songsuggestions` durante desarrollo y depuración.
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

### 3. GitHub / Vercel (Despliegue y Previews)
- **GitHub MCP:** Para gestionar PRs, issues y revisiones automatizadas.
- **Vercel MCP:** Para revisar logs de producción, variables de entorno y despliegues de preview de Next.js 16.
  *(En Antigravity puedes instalar el plugin oficial de Vercel desde el Marketplace).*

---

## Gobernanza del Repositorio

- Lee [`AGENTS.md`](./AGENTS.md) antes de iniciar cualquier cambio.
- Usa [`.agents/skills/create-theme-skin/SKILL.md`](./.agents/skills/create-theme-skin/SKILL.md) para agregar nuevos temas visuales.
- Usa [`.agents/skills/create-event-block/SKILL.md`](./.agents/skills/create-event-block/SKILL.md) para agregar nuevos bloques funcionales.
