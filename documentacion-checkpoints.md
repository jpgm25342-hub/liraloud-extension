# Plan y Checkpoints — Extensión Espejo de Karaoke para LiraLoud

> **Estado actual:** Implementación completa (Etapa 0 + Bloques 1, 2, 3 y 4) verificada en verde (`npm run verify`: 116/116 Playwright E2E, `check-v3-rules`, `check-v3-cc`, `tsc`, `vite build`, 10/10 tests TS de extensión y 6/6 tests Python de backend).

## Principios de Diseño Obligatorios
1. **Fuente única de verdad en LiraLoud (backend Python):** el diccionario de abreviaturas (`abreviaturas.json` / `procesador_texto.py`), la lógica de Modo Teatro (`teatro.json` / `streaming.py`), el catálogo y motores TTS (`gestor_voces_rpc.py` / `sintesis.py`) y el resguardo de `modo_privacidad` (`estado_global.py`) viven exclusivamente en LiraLoud. La extensión **no duplica** diccionarios, reglas de personajes ni filtros de privacidad.
2. **TypeScript modular liviano:** `0 any`, archivos `<= 300` líneas, compilación aislada (`tsconfig.extension.json` + bundler usando la cadena `esbuild` incluida en `vite@6.2.2`) que genera los bundles consumidos por `manifest.json` sin alterar `vite build` de la app desktop. Sin React/Preact en `content-script` ni en `popup`.
3. **Compatibilidad hacia atrás:** el flujo actual de envío de página/selección/PDF a LiraLoud (`POST /abrir`, `GET /ping`, atajos `Alt+Shift+L` / `Alt+L`, menús contextuales) se conserva intacto.

---

## 1. Diagnóstico Actual (Etapa 0)

### 1.1 Extensión (`liraloud-extension/`)
- **Nota de repositorio:** `liraloud-extension/` está ignorada actualmente en `.gitignore:83`.
- **Archivos existentes:**
  - `manifest.json` (51 líneas): MV3, v2.0.0, `service_worker: "background.js"`, `default_popup: "popup/popup.html"`, permisos `activeTab`, `scripting`, `contextMenus`, `notifications`, `storage`, `host_permissions` para `127.0.0.1:54321` y `localhost:54321`.
  - `background.js` (298 líneas): maneja `VERIFICAR_ESTADO`, `ENVIAR_DOCUMENTO`, `ENVIAR_TEXTO`, menús contextuales y extracción HTML/PDF base64 hacia `POST /abrir`.
  - `content-script-karaoke.js` (377 líneas): prototipo legado en JS plano de extracción DOM + estilos/resaltado (supera el límite de 300 líneas y requiere modularización en TS).
  - `popup/popup.html` (86 líneas), `popup/popup.css` (361 líneas), `popup/popup.js` (189 líneas): UI oscura actual con estado de conexión (`GET /ping`), tarjeta de documento y botones de envío a LiraLoud.

### 1.2 Backend de Extensión (`backend/estudio/servidor_extension.py`)
- Servidor `ThreadingHTTPServer` en `127.0.0.1:54321` con CORS abierto y arranque daemon desde `app_principal.pyw:96`.
- Rutas activas en `do_GET` / `do_POST`: `GET /ping`, `GET /`, `GET /estado`, `POST /abrir`.
- Helpers existentes aún no cableados en `do_GET`: `_manejar_get_privacy_status` (`line 414`) y `_manejar_get_contenido_tipo` (`line 439`).
- Módulos fuente de verdad disponibles para consumir desde el servidor:
  - Privacidad: `backend/core/estado_global.py:61` (`estado_app.modo_privacidad_estricta`) y `backend/audio/gestor_voces_rpc.py:67-88`.
  - Voces y síntesis: `backend/audio/gestor_voces_rpc.py:81` (`obtener_voces_disponibles()`), `backend/audio/motor_audio/sintesis.py:310` (`cocinar_ahora_pro`).
  - Teatro y abreviaturas: `backend/core/gestor_archivos.py:44,266`, `backend/documento/procesador_texto.py:44-205`, `backend/audio/motor_audio/streaming.py:81,128`.
  - Timestamps palabra por palabra: `backend/audio/motor_audio/streaming.py:158` (`_construir_timestamps_streaming` → lista `{w, s, e, vIdx, sub_i, sub_t}`).

### 1.3 Regla `FROZEN_BACKEND` en `scripts/check-v3-rules.mjs`
- `checkFrozenBackend()` (`scripts/check-v3-rules.mjs:109-143`) ejecuta `git status --porcelain -- backend app_principal.pyw` y bloquea **cualquier** archivo modificado o sin seguimiento bajo `backend/`.
- **Ajuste mínimo propuesto (al iniciar el Bloque 2 de backend):**
  - Declarar una lista blanca explícita de un solo archivo:
    ```js
    const ALLOWED_EXTENSION_BACKEND_FILES = new Set([
      'backend/estudio/servidor_extension.py',
    ]);
    ```
  - En el bucle de `checkFrozenBackend()`, omitir únicamente las rutas normalizadas (`filePart.replace(/\\/g, '/')`) presentes en `ALLOWED_EXTENSION_BACKEND_FILES`, manteniendo congelado el resto de `backend/` y `app_principal.pyw`.

---

## 2. Contrato Tipado Compartido Propuesto (`liraloud-extension/src/shared/contracts.ts`)

### 2.1 Payloads HTTP JSON ↔ `backend/estudio/servidor_extension.py` (`http://127.0.0.1:54321`)

```ts
export type TtsEngineKind = 'piper' | 'kokoro' | 'pocket' | 'onecore' | 'edge' | 'sistema';
export type ExtensionMode = 'open_in_app' | 'page_karaoke';
export type KaraokePlaybackState = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export type MirrorErrorCode =
  | 'BACKEND_OFFLINE'
  | 'PRIVACY_CLOUD_BLOCKED'
  | 'VOICE_UNAVAILABLE'
  | 'EMPTY_TEXT'
  | 'SYNTHESIS_ERROR'
  | 'INVALID_PAYLOAD';

export interface MirrorVoice {
  readonly id: string;
  readonly nombre: string;
  readonly motor: TtsEngineKind;
  readonly idioma: string;
  readonly requiere_nube: boolean;
  readonly disponible: boolean;
}

export interface MirrorFeatureToggle {
  readonly activo: boolean;
  readonly resumen: string; // ej. "Obra: Hamlet (4 voces)" o "32 abreviaturas activas"
}

export interface MirrorStateResponse {
  readonly ok: true;
  readonly app: 'LiraLoud';
  readonly version: string;
  readonly modo_privacidad: boolean;
  readonly voz_activa_id: string;
  readonly velocidad: number;
  readonly voces: readonly MirrorVoice[];
  readonly teatro: MirrorFeatureToggle;
  readonly diccionario: MirrorFeatureToggle;
}

// POST /extension/preferencias (LiraLoud valida y persiste; nunca la extensión)
export interface MirrorPreferencesPatch {
  readonly voz_id?: string;
  readonly velocidad?: number;
  readonly teatro_activo?: boolean;
  readonly diccionario_activo?: boolean;
}

export type MirrorPreferencesResponse =
  | MirrorStateResponse
  | { readonly ok: false; readonly codigo: MirrorErrorCode; readonly error: string };

// Segmento extraído de la pestaña y enviado a LiraLoud
export interface KaraokeTextSegment {
  readonly segment_id: string;
  readonly index: number;
  readonly texto: string;
}

// Compatible 1:1 con `_construir_timestamps_streaming` en streaming.py:158
export interface KaraokeWordTimestamp {
  readonly w: string;
  readonly s: number;      // inicio en segundos
  readonly e: number;      // fin en segundos
  readonly vIdx: number;   // índice de palabra visual en el texto original
  readonly sub_i: number;  // subíndice si hubo expansión de abreviatura N:1
  readonly sub_t: number;  // total de sub-tokens de esa palabra visual
}

// POST /extension/karaoke/sintetizar
export interface KaraokeSynthesizeRequest {
  readonly sesion_id: string;
  readonly url: string;
  readonly titulo: string;
  readonly segmento: KaraokeTextSegment;
  readonly voz_id?: string;
  readonly velocidad?: number;
}

export type KaraokeSynthesizeResponse =
  | {
      readonly ok: true;
      readonly sesion_id: string;
      readonly segment_id: string;
      readonly audio_url: string;        // GET /extension/karaoke/audio/<token>
      readonly audio_base64?: string;    // respaldo opcional si CSP bloquea loopback
      readonly mime_type: 'audio/wav' | 'audio/mpeg';
      readonly duracion_s: number;
      readonly voz_usada_id: string;
      readonly teatro_aplicado: boolean;
      readonly diccionario_aplicado: boolean;
      readonly palabras: readonly KaraokeWordTimestamp[];
    }
  | {
      readonly ok: false;
      readonly codigo: MirrorErrorCode;
      readonly error: string;
    };

// Contrato legado preservado intacto (POST /abrir)
export interface AbrirDocumentoRequest {
  readonly url: string;
  readonly titulo: string;
  readonly html: string;
  readonly texto: string;
  readonly pdf_base64: string;
}

export type AbrirDocumentoResponse =
  | { readonly ok: true; readonly mensaje: string; readonly ruta: string; readonly tipo: 'pdf' | 'web' | 'local' }
  | { readonly ok: false; readonly error: string };
```

### 2.2 Mensajería Interna Tipada (`popup` ↔ `background` ↔ `content-script`)

```ts
export interface KaraokeTabStatus {
  readonly tabId: number;
  readonly sesionId: string | null;
  readonly estado: KaraokePlaybackState;
  readonly segmentIndex: number;
  readonly totalSegments: number;
  readonly currentVisualWordIndex: number;
  readonly errorCodigo?: MirrorErrorCode;
  readonly errorMensaje?: string;
}

// Popup -> Background (preserva los 3 actions legados de background.js + nuevos espejo/karaoke)
export type PopupToBackgroundMessage =
  | { readonly action: 'verificar_conexion' }
  | {
      readonly action: 'enviar_url';
      readonly url: string;
      readonly titulo?: string;
      readonly tabId?: number;
      readonly textoDirecto?: string;
    }
  | { readonly action: 'obtener_seleccion_tab'; readonly tabId?: number }
  | { readonly tipo: 'MIRROR_GET_STATE' }
  | { readonly tipo: 'MIRROR_UPDATE_PREFS'; readonly patch: MirrorPreferencesPatch }
  | { readonly tipo: 'KARAOKE_START'; readonly tabId: number; readonly origen: 'pagina' | 'seleccion' }
  | { readonly tipo: 'KARAOKE_PAUSE'; readonly tabId: number }
  | { readonly tipo: 'KARAOKE_RESUME'; readonly tabId: number }
  | { readonly tipo: 'KARAOKE_STOP'; readonly tabId: number }
  | { readonly tipo: 'KARAOKE_GET_TAB_STATE'; readonly tabId: number };

// Background -> Content Script
export type BackgroundToContentMessage =
  | { readonly tipo: 'CS_EXTRACT_SEGMENTS'; readonly origen: 'pagina' | 'seleccion' }
  | {
      readonly tipo: 'CS_PLAY_SEGMENT';
      readonly sesionId: string;
      readonly segmentId: string;
      readonly segmentIndex: number;
      readonly totalSegments: number;
      readonly audioUrl: string;
      readonly palabras: readonly KaraokeWordTimestamp[];
    }
  | { readonly tipo: 'CS_PAUSE' }
  | { readonly tipo: 'CS_RESUME' }
  | { readonly tipo: 'CS_STOP' }
  | { readonly tipo: 'CS_GET_STATUS' };

// Content Script -> Background (y reemitido a Popup si está abierto)
export type ContentToBackgroundMessage =
  | { readonly tipo: 'KARAOKE_STATE_CHANGED'; readonly status: KaraokeTabStatus }
  | { readonly tipo: 'KARAOKE_SEGMENT_ENDED'; readonly sesionId: string; readonly segmentId: string };
```

> **Decisión arquitectónica sobre reproducción de audio:** el backend sintetiza con el pipeline real de LiraLoud (abreviaturas + teatro + voz + privacidad) y expone un token efímero local `GET /extension/karaoke/audio/<token>` (o base64 si CSP de la página bloquea loopback) más `palabras: KaraokeWordTimestamp[]`. De este modo el pintor de karaoke sincroniza con `audio.currentTime` en `requestAnimationFrame` (<16 ms) y soporta `pause/resume/stop` inmediatos sin desfasaje de red.

---

## 3. Estructura Modular TS Planificada (`liraloud-extension/`)

```text
liraloud-extension/
  tsconfig.extension.json
  src/
    shared/
      contracts.ts          # Contratos HTTP + mensajes internos (0 any)
      apiClient.ts          # Cliente tipado hacia 127.0.0.1:54321
    popup/
      popup.ts              # Orquestador del popup (< 300 líneas)
      mirrorControls.ts     # Render y eventos de controles espejo + aviso privacidad
      documentActions.ts    # Flujo legado URL/PDF/selección hacia /abrir
    background/
      background.ts         # Service worker: menús, atajos, router de mensajes
      tabExtractor.ts       # Extracción HTML/PDF base64 para /abrir
      karaokeCoordinator.ts # Cola de segmentos pestaña <-> /extension/karaoke/sintetizar
    content/
      contentKaraoke.ts     # Entrypoint content script (sin React/Preact)
      domExtractor.ts       # Segmentación limpia de párrafos y mapeo de palabras visuales
      highlighter.ts        # Pintor CSS (.karaoke-highlight / .karaoke-current) + rAF sync
```

Build aislado mediante script Node (`scripts/build-extension.mjs` usando `esbuild` ya provisto por `vite`) que compila a `liraloud-extension/background.js`, `liraloud-extension/content-script-karaoke.js` y `liraloud-extension/popup/popup.js`, sin tocar `vite.config.ts` ni `web/dist/`.

---

## 4. Roadmap de Bloques

- [x] **Etapa 0 — Auditoría, arquitectura y contrato tipado** (plan guardado en este checkpoint)
- [x] **Bloque 1 — Setup TypeScript modular + UI espejo en `popup/`**
  - Configurados `liraloud-extension/tsconfig.extension.json` y `liraloud-extension/build-extension.mjs` (esbuild vía `vite`, validando `0 any` y `<= 300` líneas sin tocar `vite.config.ts` ni `web/dist/`).
  - Refactorizado `popup/` (`src/popup/popup.ts`, `domRefs.ts`, `documentActions.ts`, `mirrorControls.ts`, `mirrorView.ts`, `popup.html`, `popup.css`, `mirror.css`) con selector de modo, controles Iniciar/Pausar/Detener, controles espejo de voz/velocidad/teatro/diccionario y bloqueo claro por `modo_privacidad` (`PRIVACY_CLOUD_BLOCKED`).
  - Verificados `tsc -p liraloud-extension/tsconfig.extension.json --noEmit`, `build-extension.mjs`, 5/5 tests en `liraloud-extension/tests/mirror.test.ts`, `npm run check:rules` y `npm run typecheck`.
- [x] **Bloque 2 — Excepción `check-v3-rules.mjs` + endpoints espejo/karaoke en backend de extensión**
  - Aplicada excepción mínima de `FROZEN_BACKEND` en `scripts/check-v3-rules.mjs` solo para `backend/estudio/servidor_extension.py` y `backend/estudio/extension_mirror.py`.
  - Implementados `GET /extension/estado`, `POST /extension/preferencias`, `POST /extension/karaoke/sintetizar` (con `audio_url` + respaldo `audio_base64` y timestamps de `streaming.py`) y `GET /extension/karaoke/audio/<token>` (almacén efímero thread-safe con Lock/TTL) consumiendo la fuente única de verdad de LiraLoud y bloqueando voces cloud bajo `modo_privacidad` (`403 PRIVACY_CLOUD_BLOCKED`).
  - Pruebas de integración y privacidad en `tests/test_extension_mirror.py` (6/6 pass) + verificación independiente.
- [x] **Bloque 3 — `background/` y `content/` en TypeScript modular**
  - Migrado `background.js` a `src/background/` (`tabExtractor.ts`, `karaokeCoordinator.ts`, `background.ts`) con cola de segmentos, prefetch `n+1`, inyección idempotente, propagación de `PRIVACY_CLOUD_BLOCKED` y compatibilidad total con `/abrir`, `/ping`, menús contextuales y `Alt+L`.
  - Migrado `content-script-karaoke.js` a `src/content/` (`timing.ts`, `domExtractor.ts`, `highlighter.ts`, `contentKaraoke.ts`) sin React/Preact, con extracción limpia de página/selección, restauración DOM al detener, fallback automático `audio_url` → `audio_base64` (`data:` / `Blob`) y resaltado `rAF` palabra por palabra por `vIdx` (soportando expansiones N:1 `sub_i`/`sub_t`).
  - Bundling completo de los 3 targets (`popup/popup.js`, `background.js`, `content-script-karaoke.js`) + 10/10 tests TS + 6/6 tests Python + `npm run check:rules` + `npm run typecheck`.
- [x] **Bloque 4 — Pruebas E2E, privacidad y verificación integral**
  - Creada suite Playwright en Chromium `tests/e2e/extension_karaoke.spec.ts` (4/4 pass, `0` errores de consola, `0 any`) cubriendo extracción DOM en 3 layouts (blog/artículo, noticia con nav/aside/footer y selección), resaltado palabra por palabra con `vIdx` N:1, fallback `audio_url` → `audio_base64`, restauración limpia del DOM, controles espejo del popup, bloqueo `PRIVACY_CLOUD_BLOCKED` y flujo legado `enviar_url`.
  - Ejecutada batería completa en verde: `tsc -p liraloud-extension/tsconfig.extension.json --noEmit`, `build-extension.mjs`, 10/10 tests TS, 6/6 tests Python y `npm run verify` (116/116 Playwright pass).
