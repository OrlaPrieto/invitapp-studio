---
name: create-theme-skin
description: Crea e integra un nuevo tema visual aislado bajo src/themes/<theme-id>/ cumpliendo ThemePlugin, lazy loading en registry.ts, marcadores únicos JS/CSS, EventPublicView y verificación móvil 390x844.
---

# Skill: Crear un Nuevo Theme Skin

## Objetivo
Construir un tema completo y aislado dentro de `src/themes/<theme-id>/` sin modificar `src/engine/` ni `/admin`, garantizando que su JS y CSS se separen en chunks independientes.

## Paso 1: Definir Identidad Visual
1. Elegir `theme-id` en `kebab-case` (ej. `travel-boarding`, `botanical-minimal`).
2. Definir una dirección estética curada:
   - Paleta con contraste WCAG AA para los tokens de `ThemeTokens`.
   - Pareja tipográfica con carácter (`--font-display` + `--font-body`).
   - Etiquetas temáticas para todos los `BLOCK_KEYS` en `manifest.blockLabels`.
   - Al menos 2 micro-interacciones táctiles pensadas para móvil (`390×844`).

## Paso 2: Crear Archivos Aislados en `src/themes/<theme-id>/`
- `manifest.ts`: **100% datos puros** (prohibido importar React, Framer Motion, `tokens.css` o escribir el marcador de bundle). Exporta `<camelId>Manifest: ThemeManifest`.
- `tokens.css`: Scope `[data-theme="<theme-id>"]` definiendo todas las variables de `ThemeTokens` y el marcador obligatorio:
  ```css
  [data-theme="<theme-id>"] {
    --theme-css-marker: "INVITAPP_CSS_MARKER::<theme-id>";
    /* ...tokens... */
  }
  ```
- `Layout.tsx`: Marco visual, atributo `data-theme-js-marker="INVITAPP_JS_MARKER::<theme-id>"`, control de audio (`runtime.audio`) y adaptación cuando `runtime.isEventDay` es `true`.
- `blocks/`: Implementar los bloques personalizados. Los bloques omitidos usarán automáticamente `src/themes/_base/blocks/`.
- `assets/`: SVGs o recursos locales ligeros del tema.
- `index.ts`: Importa `./tokens.css`, `manifest.ts`, `Layout.tsx` y los bloques; exporta `<camelId>Theme: ThemePlugin` con `bundleMarker: 'INVITAPP_JS_MARKER::<theme-id>'`.

## Paso 3: Reglas de Implementación
- **Solo presentacional:** Prohibido importar `mongoose`, `src/engine/db`, `src/engine/services` o usar `fetch`. Consumir únicamente `props.data` y `props.runtime` (`runtime.event` es `EventPublicView`).
- **Estilos por CSS Variables:** Usar `var(--bg-primary)`, `var(--accent)`, `var(--font-display)`, etc.
- **Sin `any`:** Tipar cada bloque con `BlockPropsMap['hero']`, `BlockPropsMap['rsvp']`, etc.

## Paso 4: Registrar el Tema en `src/themes/registry.ts`
1. Importar **solo** `<camelId>Manifest` de forma síncrona desde `./<theme-id>/manifest`.
2. Añadir la entrada en `THEME_REGISTRY` con loader dinámico:
   ```typescript
   '<theme-id>': {
     manifest: <camelId>Manifest,
     load: async () => (await import('./<theme-id>')).<camelId>Theme,
   },
   ```

## Paso 5: Verificación Obligatoria
1. `npx tsc --noEmit && npm run lint`
2. `npm run test -- tests/contracts/themes.contract.test.ts`
3. `npm run build && npm run verify:bundles` (verifica que `INVITAPP_JS_MARKER::<theme-id>` y `INVITAPP_CSS_MARKER::<theme-id>` viven en chunks separados y fuera de `/admin`).
4. Playwright en `390x844` (vista normal + `?preview=1&eventDay=1` autenticado): sin overflow horizontal y sin descargar marcadores de otros temas registrados.
