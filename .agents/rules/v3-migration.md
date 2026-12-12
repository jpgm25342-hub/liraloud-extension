# Reglas de Migración — LiraLoud v3 (SPA)

## 1. Zonas Prohibidas (Backend Congelado)
- PROHIBIDO modificar archivos dentro de `backend/` o `app_principal.pyw`.
- PROHIBIDO cambiar nombres, parámetros o estructuras de respuesta de las funciones expuestas en `eel.*` ni alterar firmas en `web/src/types/bridge.d.ts`.
- El contrato Python↔JS es inmutable durante esta migración. En Fase 3 (ítem `3.2`) se permite migrar la implementación cliente de `web/js/core/webview_bridge.js` a `web/src/core/` únicamente si el contrato `eel.*` y `bridge.d.ts` permanecen 100 % intactos.

## 2. Frontera estricta: UI vs. Motor de Tiempo Real
- **Framework de UI (Preact + TypeScript en `web/src/components/`):** Úsalo para modales, paneles, chat IA, tiendas (`tiendaOllama`, `tiendaVoces`), notas, diccionario, configuración, paneles minimalistas, modales restantes (`descarga-mp3`, `creditos`, `ocr-*`, `captura-*`, `buscador`, `ducking`) y el shell principal (`pantalla-bienvenida`, `barra-superior`, `cuerpo-principal`, `lanzador`).
- **TypeScript Puro (SIN framework DOM en `web/src/core/`, `web/src/i18n/` y `web/src/engines/`):** El visor PDF en canvas (`pdfManager`, `canvasRenderer`, `canvasEventos`, `editorTexto`, `subrayador`), el motor de audio/karaoke (`dspAudio`, `karaoke`), el núcleo de arranque/estado/puente/i18n, las herramientas de visor/edición/atajos/Zen/captura y el motor de tutorial DEBEN permanecer en módulos `.ts` puros montados por `ref`. Nunca metas loops de `requestAnimationFrame` ni decodificación PCM en el ciclo de renderizado de componentes.

## 3. Estado, Tipado y Extinción Híbrida
- Cero variables nuevas en `window.*` (salvo compatibilidad temporal documentada mientras sigan activos consumidores legados en `web/js/`).
- **Extinción progresiva de `web/src/compat/`:** Prohibido crecer la capa de compatibilidad. Cada ítem de Fase 3 debe eliminar handlers inline (`onclick`/`onchange`), retirar puentes globales que queden sin consumidor y desconectar el legado en el mismo lote hasta eliminar `web/js/`, `web/componentes/` y `web/src/compat/` en `3.7`.
- Todo estado compartido entre la UI y los motores en TS puro vive en el store central tipado (Nano Stores en `web/src/store/`).
- Cero `any` implícitos o explícitos en `web/src/` y en el contrato `bridge.d.ts`.

## 4. Alcance y Control de Tokens
- **Regla de 1 módulo por sesión:** Nunca migres más de un panel, bloque o subcomponente en la misma tarea.
- **Archivos monolíticos (>500 líneas, ej. `liraAI.js`, `tutorial/`):** Antes de escribir código, divide el archivo en subcomponentes pequeños en un plan y migra uno por uno.
- **Selectores intactos:** Todo elemento interactivo migrado debe conservar su `data-testid` y sus `id` críticos (especialmente los referenciados por `web/css/` y el tutorial).

## 5. Harness Obligatorio (Criterio de Terminado)
Ninguna subtarea se considera terminada hasta ejecutar y pasar en verde (`npm run verify`):
1. `node scripts/check-v3-rules.mjs` (reglas v3, grafo acíclico y backend congelado).
2. `node scripts/check-v3-cc.mjs` (reporte diagnóstico en `web/src/` con tolerancia/aviso `<= 15` para código existente/legado; usar `npm run check:cc:strict` o `--strict` para exigir `CC < 10` —máximo 9— en código nuevo o modificado).
3. `npx tsc --noEmit` (cero errores de tipos).
4. `npm run build` (empaquetado limpio en `web/dist/`, verificando existencia de `web/dist/assets/v3-main.js`).
5. `npx playwright test` (flujos E2E pasando contra el mock de `window.eel`, con cero errores en consola y cero `404`).
- En la corrida unificada del módulo, ejecutar también `npm run check:cc:strict` (sobre archivos nuevos o modificados), los tests legados relevantes del módulo y `npm run check:logs -- --last-session` (sin leer logs manualmente).
- **Retiro efectivo en Fase 3:** Ningún ítem aprobado puede dejar su `<script src="js/...">` viejo cargando en `web/index.html` ni su fragmento huérfano en `web/componentes/` (solo se conserva un `.js` físico en disco si `tests/js/` aún lo importa hasta `3.7`). Al cerrar la SPA (`3.7`), la app debe arrancar con **0 peticiones a `/js/*` y `/componentes/*`**.
- El cierre del ítem requiere doble validación en solo lectura con contexto limpio: `auditor-v3` (`APROBADO`) seguido de `revisor-cierre-v3` (`APROBADO_CIERRE` en fase `REVISIÓN_CIERRE`) antes de marcar `LISTO_PARA_COMMIT`.
- **Regla de triaje:** detener de inmediato ante **bloqueadores duros** (zonas congeladas, fallo de compilación o ausencia de `web/dist/assets/v3-main.js`, o violaciones críticas de seguridad/`modo_privacidad`/tokens); acumular hallazgos de calidad, duplicación, `CC >= 10` en código nuevo/modificado o fallos puntuales de pruebas para corregirlos consolidados en lote al final de la pasada.

## 6. Calidad de Código, Complejidad (CC < 10 / Legado 15) y Tiempos
- **Código limpio y sin duplicación relevante:** archivos `<= 500` líneas, funciones pequeñas y cohesivas; extraer helpers o subcomponentes cuando aparezca lógica repetida.
- **Complejidad ciclomática (`CC < 10` en nuevo/modificado; `15` en legado):** toda función o método nuevo o modificado en `web/src/` debe cumplir el límite estricto **CC < 10** (máximo 9), mientras que el código existente/legado mantiene un límite de tolerancia/aviso de **15** (verificado con `npm run check:cc` para diagnóstico global y `npm run check:cc:strict` sobre archivos nuevos o modificados).
- **Tiempos de apertura y respuesta ágiles (`< 1000 ms` / `< 1 s`):** apertura inmediata de paneles/modales y respuesta interactiva fluida, sin bloqueos síncronos pesados en el hilo principal.
```[cite: 2]