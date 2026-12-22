---
name: create-event-block
description: Añade un nuevo bloque funcional al Headless Engine y a src/themes/_base/ garantizando compatibilidad automática con todos los temas registrados.
---

# Skill: Añadir un Nuevo Bloque de Evento

## Objetivo
Incorporar un nuevo bloque funcional en el engine y en `_base/` para que funcione automáticamente en `/admin` y en todos los temas registrados sin romper ninguno existente.

## Paso 1: Registrar la Clave y Esquemas Zod
1. Añadir la clave en `BLOCK_KEYS` y en `AVAILABLE_BLOCK_KEYS` dentro de `src/engine/schemas/block-keys.ts`.
2. Definir su esquema estricto en `BlockDataSchemas` (para publicación), su esquema relajado en `DraftBlockDataSchema` (aceptando textos vacíos, listas vacías y campos anidados incompletos) y su campo opcional en `EventPublicViewSchema`.
3. Verificar que `toEventPublicView()` omita los datos del nuevo bloque cuando `enabled: false`.
4. Si el bloque requiere escritura o subida de media, exponer la acción en `InvitationRuntimeContext['actions']` con rate limit en su Route Handler y subida directa firmada (`/api/upload/sign`) si maneja archivos.

## Paso 2: Implementar el Fallback en `src/themes/_base/`
1. Crear `src/themes/_base/blocks/<NewBlock>.tsx` tipado con `BlockPropsMap['<key>']`, estilizado exclusivamente mediante las CSS Variables de `ThemeTokens`.
2. Registrarlo en `BlockResolver.tsx`.

## Paso 3: Actualizar Manifests y Event Builder
1. Añadir `blockLabels['<key>']` en cada `manifest.ts` de los temas registrados (TypeScript marcará automáticamente cualquier tema faltante).
2. Añadir el editor de campos del bloque en `EventBuilder.tsx` respetando guardado en `draft` y validación estricta al publicar.

## Paso 4: Verificación Obligatoria
1. `npx tsc --noEmit && npm run lint`
2. Añadir tests unitarios en `tests/unit/engine/` cubriendo borrador incompleto, publicación estricta y exclusión del bloque apagado en `EventPublicView`.
3. Ejecutar `npm run test` y `npm run build && npm run verify:bundles`.
