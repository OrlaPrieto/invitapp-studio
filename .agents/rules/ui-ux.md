# Reglas de UI/UX — Mobile-First y Estética Curada

## 1. Mobile-First Real (WhatsApp Traffic)
- El 95% de los invitados abre la invitación desde el navegador embebido de WhatsApp en celular.
- Diseñar y probar siempre primero en **`390×844`** (iPhone 14) antes de escalar a escritorio.
- Cero overflow horizontal (`document.documentElement.scrollWidth <= window.innerWidth`).
- Objetivos táctiles mínimos de `44×44px` para botones, toggles y controles de formulario.
- Usar `100dvh` en lugar de `100vh` para pantallas de bienvenida (`HeroBlock`) en navegadores móviles.

## 2. CSS Variables Obligatorias
- Todos los bloques (tanto en `src/themes/_base/` como en `src/themes/<id>/`) deben consumir las CSS Variables declaradas en `ThemeTokens`:
  - `--bg-primary`, `--surface`, `--surface-elevated`
  - `--text-primary`, `--text-muted`
  - `--accent`, `--accent-secondary`, `--border`
  - `--font-display`, `--font-body`, `--radius`
- Esto garantiza que los overrides de paleta y tipografía hechos en `/admin` (Theme Studio) se reflejen en tiempo real en `LivePreviewPane` y en producción.

## 3. Estética Curada (Anti-Plantilla Genérica)
- Prohibido el look genérico de plantilla de IA (tarjetas grises/blancas planas sin ritmo, gradientes morados/azules por defecto, exceso de badges o emojis decorativos sin coherencia).
- Cada tema debe definir:
  - Jerarquía tipográfica clara (`--font-display` con carácter + `--font-body` altamente legible).
  - Contraste mínimo WCAG AA en textos y botones.
  - Al menos 2 micro-interacciones táctiles con Framer Motion respetando `prefers-reduced-motion`.
- **Tema `classic-elegance`:** Editorial sobrio y atemporal para bodas y XV años (marfil/crema cálido, tinta carbón, acento oro champaña/salvia, serif display con amplio espacio negativo y líneas finas).
- **Tema `travel-boarding` (Fase 2):** Boarding pass táctil, pasaporte con sellos, tablero de salidas (split-flap) y check-in online.

## 4. Modo Día del Evento (`runtime.isEventDay`)
- Cuando `runtime.isEventDay` es `true` (en la fecha del evento o vía `?preview=1&eventDay=1` con sesión admin), la vista prioriza información accionable inmediata: ubicación con enlace directo a Maps, horario actual/próximo y (en Fase 3) pase QR y mesa asignada.
