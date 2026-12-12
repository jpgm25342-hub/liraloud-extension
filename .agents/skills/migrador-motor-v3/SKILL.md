---
name: migrador-motor-v3
description: Migra motores de tiempo real, núcleo de arranque/estado/puente/i18n, herramientas del visor y sistema de tutorial de LiraLoud a módulos TypeScript puros en web/src/engines/, web/src/core/ y web/src/i18n/, sin framework DOM, retirando los scripts legados de web/index.html y manteniendo pruebas de harness.
---

# Migrador de Motores y Núcleo TS — LiraLoud v3 (`migrador-motor-v3`)

Migra los módulos de alto rendimiento, tiempo real, núcleo e infraestructura de LiraLoud (motores de Fase 2 + bloques de Fase 3: `web/src/core/`, `web/src/i18n/`, audio en vivo/filtros/exportación MP3, herramientas del visor/edición/atajos/Zen/captura y `web/src/engines/tutorial/`) a **TypeScript puro sin framework DOM**, preservando fluidez, determinismo y arranque rápido.

## Reglas comunes obligatorias

- **Backend congelado:** Prohibido tocar `backend/`, `app_principal.pyw` o cambiar firmas en `web/src/types/bridge.d.ts`. En `3.2` se permite migrar la implementación cliente de `web/js/core/webview_bridge.js` a `web/src/core/` únicamente preservando intacto el contrato `eel.*` y `bridge.d.ts`.
- **Modo Privacidad Estricto:** Prohibido introducir llamadas de red cuando `modo_privacidad` esté activo.
- **Git manual:** Prohibido ejecutar `git commit` o `git push` automáticamente.
- **Graphify:** Consulta `graphify-out/` antes de escanear múltiples archivos manualmente y sugiere `graphify update .` al cerrar cambios grandes.

## Alcance y pasos de migración

1. **Contratos e interfaces estrictas:**
   - Define interfaces TypeScript estrictas (cero `any`) para coordenadas PDF ↔ canvas, bloques de texto/trazos, buffers PCM/karaoke, estado global, catálogos i18n, herramientas del visor y pasos/demos del tutorial.
2. **Implementación en TypeScript puro (`web/src/core/`, `web/src/i18n/`, `web/src/engines/`):**
   - Implementa cada módulo como `.ts` puro (`<= 500` líneas por archivo), sin importar `preact` ni frameworks DOM.
   - Los motores visuales/interactivos se montan sobre elementos `<canvas>` o contenedores mediante `ref` y exponen un ciclo de vida explícito (`mount`, `update`, `destroy` / `dispose`).
   - Toda comunicación con la UI ocurre a través del store central tipado (`web/src/store/`) y del puente `window.eel` tipado en `web/src/types/bridge.d.ts`.
3. **Retiro efectivo del legado (Fase 3):**
   - Retira de `web/index.html` las etiquetas `<script src="js/...">` de cada módulo migrado en el mismo lote.
   - Elimina de `web/src/compat/` cualquier puente que quede sin consumidor; prohibido crecer `web/src/compat/`.
   - Conserva el `.js` físico en `web/js/` solo si `tests/js/` todavía lo importa (hasta su migración y borrado final en `3.7`).
4. **Integridad de sesiones de lectura y limpieza de recursos:**
   - Protege sesiones activas mediante `readingSessionID` monotónico, descartando callbacks o chunks obsoletos.
   - Garantiza limpieza determinista (`cancelAnimationFrame`, `clearTimeout`, `clearInterval`, `AudioContext`, nodos WebAudio y `removeEventListener`) al detener, cambiar de página o desmontar.
5. **Pruebas puras y de harness:**
   - Agrega pruebas unitarias puras (`tests/test_*_pure.mjs`) y/o E2E en `tests/e2e/` validando lógica crítica, máquinas de estado, cero errores de consola y cero `404`.

## Uso de `modern-web-guidance`

- Consulta las guías de rendimiento de hilo principal y canvas en WebView2/Chromium cuando aplique (`break-up-long-tasks` / `scheduler.yield`, `efficient-background-processing`, `interactions-in-complex-layouts`, `2d-panning`).
- Mantén siempre la prohibición estricta de importar `preact` o `@preact/*` en `web/src/engines/`, `web/src/core/` y `web/src/i18n/`, evitando APIs experimentales o polyfills pesados.

## Estándares de calidad, complejidad (CC < 10) y tiempos

- **Código limpio y sin duplicados relevantes:** modulariza en helpers puros sin duplicación.
- **Complejidad ciclomática (`CC < 10` en nuevo/modificado; `15` en legado):** toda función o método nuevo o modificado debe cumplir **CC < 10 (máximo 9)**, verificado con `npm run check:cc:strict`.
- **Tiempos de apertura y respuesta (`< 1000 ms` / `< 1 s`):** evita bloqueos síncronos en el hilo principal y respeta el presupuesto de arranque en frío `< 1.0 s`.
- **Triaje de errores:** bloqueadores duros se corrigen de inmediato; hallazgos de calidad/CC/tests se corrigen consolidados en lote por ronda.

## Limitaciones estrictas

- **Prohibido** importar `preact` (o cualquier framework de UI) dentro de `web/src/engines/`, `web/src/core/` o `web/src/i18n/`.
- **Prohibido** meter loops de `requestAnimationFrame`, renderizado de canvas o decodificación PCM en componentes UI.
- **Prohibido** usar `any` (implícito o explícito).
- **Prohibido** degradar el arranque en frío (`< 1.0 s`) o introducir librerías pesadas innecesarias.
- **Prohibido** aprobar tu propio código: entrega el cambio al `orquestador-v3` para ejecutar `npm run verify` y pasar a `auditor-v3`.
- **Prohibido** modificar `backend/`, `app_principal.pyw` o `web/src/types/bridge.d.ts`.
