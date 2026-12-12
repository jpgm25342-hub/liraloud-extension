# Reglas de Proyecto y Guía para Agentes: LiraLoud

## 1. Arquitectura Modular del Backend (`backend/`)
El backend está dividido en **5 subpaquetes de dominio** (no dejes archivos `.py` sueltos en la raíz de `backend/`):
- **`backend/core/`**: `estado_global.py` (`estado_app`), `webview_bridge.py` (`eel`, `puente_webview`), `logger_config.py`, `gestor_archivos.py`, `utils.py`.
- **`backend/audio/`**: `motor_audio.py`, `gestor_voces_rpc.py`, `kokoro_engine.py`, `pocket_engine.py`, `voice_catalogue.py`, `exportador_audio.py`, `media_control.py`.
- **`backend/documento/`**: `gestor_documento_rpc.py`, `elementos_pdf/` (`comun.py`, `stream_xobjects.py`, `imagenes.py`, `anotaciones.py`, `capas.py`), `edicion_pdf.py`, `historial_pdf.py`, `gestor_fuentes.py`, `procesador_texto.py`, `buscador_pdf.py`, `ocr_engine.py`, `ocr_modelos.py`, `layout_engine.py`, `docx_engine.py`.
- **`backend/ia/`**: `rag_module.py`, `fts_store.py`, `traductor.py`, `ollama_store.py`, `llm_providers/`.
- **`backend/estudio/`**: `servicios_rpc.py`, `gestor_notas.py`, `gestor_extracciones.py`, `captura_pantalla.py`, `web_reader.py`, `playwright_worker.py`, `servidor_extension.py`.

### Reglas críticas del Backend
1. **`app_principal.pyw` es un lanzador puro (~140 líneas):** No agregues lógica de negocio ni endpoints `@eel.expose` en `app_principal.pyw`. Colócalos en el módulo RPC correspondiente (`gestor_documento_rpc.py`, `gestor_voces_rpc.py`, `servicios_rpc.py`, `motor_audio.py` o `gestor_archivos.py`) e impórtalos antes de `webview.create_window`.
2. **Estado global unificado en `estado_app` (`backend.core.estado_global`):** Nunca uses `global doc` ni variables globales locales para documentos o snapshots de página. Lee y modifica siempre `estado_app.doc`, `estado_app.pagina_actual_global`, `estado_app.snapshot_oraciones_raw`, `estado_app.snapshot_palabras_raw`, `estado_app.voces_cargadas`, etc.
3. **Rutas de proyecto:** Usa `estado_app.base_dir` para referenciar archivos en la raíz del proyecto (funciona tanto en desarrollo como en `.exe` congelado con PyInstaller).
4. **Thread-safety en PyMuPDF (`fitz.Document`):** Cualquier lectura/escritura concurrente sobre `estado_app.doc` (vistas rápidas, pre-caché, edición) debe protegerse con `estado_app.lock_edicion_pdf`.

---

## 2. Arquitectura Modular del Frontend (`web/js/`)
- **`web/js/core/`**: `estado.js`, `init.js`, `componentes.js`, `webview_bridge.js`, `i18n.js`, `dialogos.js`.
- **`web/js/motorAudio/`**: `bootstrap.js` (guardado/restauración de ajustes y arranque), `dspAudio.js`, `filtrosLectura.js`.
- **`web/js/audio/`**: `gestorVoces.js`, `voiceLab.js`.
- **`web/js/visor/`**: `canvasRenderer.js`, `canvasEventos.js`, `zonasExcluidas.js`.
- **`web/js/navegacion/`**: `pdfManager.js`, `soloLecturaRapida.js`, `atajos.js`, `buscadorPDF.js`, `subrayador.js`, `cuadroTexto.js`, `editorTexto.js`, `figurasPdf.js`, `moverElementos.js`, `menuContextualElementos.js`, `capturaExtraccion.js`, `webReader.js`.
- **`web/js/graficos/`**: `karaoke.js`.
- **`web/js/modulos/`**: `ocrManager.js`, `teatro.js`, `diccionario.js`, `notas.js`, `exportadorMP3.js`, `tiendaVoces.js`, `traduccionUI.js`, `privacidad.js`, `ducking.js`, `combosLive.js`, `creditosModal.js`, `ui.js`.
- **`web/js/ia/`**: `liraAI.js`, `tiendaOllama.js`.
- **`web/js/tutorial/`**: `tutorial_motor.js`, `tutorial_datos.js`, `tutorial_demos.js`, `tutorial_audio.js`, `pasos_lectura.js`, `pasos_herramientas.js`.
- **`web/js/zen-mode.js`**: Modo minimalista / Zen.

---

## 3. Persistencia de Configuración (Guardar estado de botones y opciones)
Para garantizar que un nuevo estado (checkbox, slider, toggle, select, etc.) tenga memoria y se guarde al cerrar la aplicación, el agente siempre debe realizar los siguientes 3 pasos obligatorios:

1. **Modificar el HTML (`web/componentes/...` o `web/index.html`)**
   - Asegurarse de que el elemento tenga un `id` único.
   - En su evento de cambio (`onchange` / `oninput`), además de llamar a la función visual, **añadir explícitamente `guardarTodosAjustes()`** (o llamarlo dentro de la función toggle).

2. **Añadir el estado al Guardado (`web/js/motorAudio/bootstrap.js`)**
   - Buscar la función `guardarTodosAjustes()`.
   - Dentro del objeto `config` que se envía a Python, inyectar el valor actual extraído del DOM o estado global.

3. **Restaurar el estado al Cargar (`web/js/motorAudio/bootstrap.js`)**
   - Buscar la inicialización (donde se leen propiedades de `ajustes?.`).
   - Aplicar el estado visual usando `safeCheck` / `safeUI` o la función de sincronización correspondiente.
   - **Muy importante:** Llamar programáticamente a la función lógica, ya que cambiar `.checked` o `.value` desde JavaScript no dispara eventos.

---

## 4. Mapa de Conocimiento Local (Graphify)
- Si existe `graphify-out/GRAPH_REPORT.md` o `graphify-out/graph.json`, consúltalo primero para preguntas arquitectónicas o búsquedas transversales entre módulos antes de escanear múltiples archivos manualmente.
- Tras refactors grandes, regenera el grafo local (instalado de forma aislada en `%USERPROFILE%\.graphify_venv` para no engordar `entorno_lira` ni el instalador `.exe`).
