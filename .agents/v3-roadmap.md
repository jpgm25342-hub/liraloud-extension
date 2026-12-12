## Fase 3 — Extinción del Modelo Híbrido y Transición a SPA Completa
**Objetivo:** Eliminar la arquitectura dual (`web/js/` + `web/componentes/` + `web/src/compat/`) y consolidar todo el frontend en una SPA pura en Preact + TypeScript + Nano Stores, servida desde `web/dist/` con cero scripts legados y cero cargador XHR de fragmentos HTML.

- [x] **3.1 Purga de `<script>` zombis de Fase 1 en `web/index.html`** (`migrador-ui-v3` + `auditor-v3`):
  Absorber en `web/src/` cualquier helper residual de `diccionario.js`, `teatro.js`, `tiendaVoces.js`, `notas.js`, `notasEditor.js`, `notasDictado.js`, `voiceLab.js`, `privacidad.js`, `ducking.js` y `traduccionUI.js`, y retirar sus `<script>` de `web/index.html`.
- [x] **3.2 Núcleo de arranque, estado, puente e i18n en TS** (`migrador-motor-v3` + `auditor-v3`):
  Migrar `webview_bridge.js`, `estado.js`, `i18n.js` + `js/i18n/*.js`, `dialogos.js`, `componentes.js`, `bootstrap.js`, `bootstrapInicio.js`, `bootstrapAjustesUI.js` e `init.js` a `web/src/core/` y `web/src/i18n/`.
- [x] **3.3 Control de audio en vivo, filtros y exportación MP3 (+ HTML)** (`migrador-ui-v3` + `migrador-motor-v3` + `auditor-v3`):
  Migrar `ui.js`, `gestorVoces.js`, `combosLive.js`, `filtrosLectura.js`, `exportadorMP3.js` (+ `descarga-mp3.html`) y `soloLecturaRapida.js` a `web/src/engines/audio/` y componentes `.tsx`.
- [x] **3.4 Herramientas del visor, edición PDF, captura, OCR y Zen (+ HTML)** (`migrador-ui-v3` + `migrador-motor-v3` + `auditor-v3`):
  Migrar `atajos.js`, `zen-mode.js`, `ocrManager.js` (+ `ocr-*.html`), `buscadorPDF.js` (+ `buscador.html`), `pdfEditorUtils.js`, `pdfEditorCursores.js`, `cuadroTexto.js`, `menuContextualElementos.js` (+ `menus-contextuales.html`), `moverElementos.js`, `moverElementosAcciones.js`, `figurasPdf.js`, `figurasPdfDibujo.js`, `capturaExtraccion.js` (+ `captura-*.html`), `webReader.js`, `creditosModal.js` (+ `creditos.html`) y paneles minimalistas (`panel-menu.html`, `panel-voz.html`, `ducking.html`, `subrayador.html`, `toolbar-formato.html`, `segmentacion-manual.html`).
- [x] **3.5 Shell principal en Preact y retiro de `web/componentes/`** (`migrador-ui-v3` + `auditor-v3`):
  Migrar `pantalla-bienvenida.html`, `barra-superior.html`, `cuerpo-principal.html` y `lanzador.html` a componentes `.tsx` sin handlers `onclick`/`onchange` inline en `window.*`, reduciendo `web/index.html` a `<div id="app"></div>` + script de Vite y eliminando `web/componentes/`.
- [ ] **3.6 Sistema de tutorial tipado** (`migrador-motor-v3` + `auditor-v3`):
  Migrar `js/tutorial/*.js` (motor, demos, pasos y datos) a `web/src/engines/tutorial/`, adaptado al ciclo de vida del DOM de Preact (`tour-guia.html` incluido).
- [ ] **3.7 Cierre SPA: migración de `tests/js/` y eliminación final de `web/js/` y `web/src/compat/`** (`auditor-v3` + `revisor-cierre-v3`):
  Portar las aserciones de `tests/js/*.test.mjs` a `tests/test_*_pure.mjs` y `tests/e2e/*.spec.ts`, eliminar `web/js/` y `web/src/compat/`, limpiar la copia de estáticos obsoletos en Vite/build y cerrar con `/thermos`.