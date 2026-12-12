# 1-Overview

# Overview
Relevant source files
- [LiraLoud.spec](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/LiraLoud.spec)
- [README.md](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/README.md?plain=1)
- [app_principal.pyw](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw)
- [backend/audio/motor_audio_tutorial.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/audio/motor_audio_tutorial.py)
- [backend/core/logger_config.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/logger_config.py)
- [backend/core/utils.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/utils.py)
- [backend/documento/docx_engine.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/docx_engine.py)
- [backend/documento/layout_engine.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/layout_engine.py)
- [backend/documento/ocr_engine.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/ocr_engine.py)
- [web/componentes/modales/config-tabs/tab-audio.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/modales/config-tabs/tab-audio.html)
- [web/index.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/index.html)

LiraLoud is an offline-first, open-source hybrid desktop document reader designed for PDF, EPUB, Word, and web articles. It integrates multi-engine Text-to-Speech (TTS) with word-by-word karaoke synchronization, an OCR engine powered by RapidOCR and ONNX Runtime, direct PDF editing tools, local AI assistance via Ollama (RAG), and extensive study/annotation utilities [README.md1-29](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/README.md?plain=1#L1-L29)

This wiki page serves as the parent overview of the LiraLoud codebase architecture. For deep technical details on specific subsystems, consult the designated child pages.

---

## What LiraLoud Is

LiraLoud provides an immersive reading and study environment operating completely offline. Its primary functional pillars include:

- **Multi-Engine TTS**: Supports Edge TTS, Piper TTS, Kokoro (StyleTTS 2), and Pocket engines for flexible neural speech synthesis [README.md9-13](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/README.md?plain=1#L9-L13)
- **Karaoke Synchronization**: Real-time word-level tracking linked to audio playback [README.md14-15](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/README.md?plain=1#L14-L15)
- **Advanced Document Pipeline**: Parses and renders PDFs, Word (`.docx`), and scanned documents using PyMuPDF (`fitz`) and RapidOCR [README.md19-22](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/README.md?plain=1#L19-L22)
- **Local AI & RAG**: Connects with local LLMs via Ollama for document-contextual querying and knowledge retrieval [README.md23-24](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/README.md?plain=1#L23-L24)
- **Study & Annotation**: Notes systems, text extractions, screen captures, and direct in-place PDF editing [README.md19-22](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/README.md?plain=1#L19-L22)

Sources: [README.md1-29](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/README.md?plain=1#L1-L29)

---

## High-Level Architecture

The application adopts a hybrid desktop architecture separating the Python core backend from a web-based frontend rendered through `pywebview` utilizing the Edge WebView2 runtime [README.md32-35](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/README.md?plain=1#L32-L35) Communication between the Python backend and the JavaScript frontend is handled via an RPC bridge leveraging `eel` and `puente_webview`[app_principal.pyw35-37](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw#L35-L37)

```

```

*Diagram 1: High-Level Bridge Architecture connecting Python RPC modules to the web frontend.*

Sources: [README.md32-35](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/README.md?plain=1#L32-L35)[app_principal.pyw35-37](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw#L35-L37)

---

## Repository Layout

The codebase is organized into a modular file structure dividing core initialization, backend processing engines, and frontend view components [README.md37-47](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/README.md?plain=1#L37-L47):

```
LiraLoud/
├── app_principal.pyw          # Main desktop application entry point
├── backend/                   # Python business logic & processing engines
│   ├── audio/                 # TTS motors, media control, DSP, and voice management
│   ├── core/                  # Global state, webview bridge, logging, and utilities
│   ├── documento/             # PDF rendering, OCR, Docx engine, layout analysis
│   └── estudio/               # RAG module, notes management, web reader, extractions
├── web/                       # Frontend HTML/CSS/JS interface
│   ├── componentes/           # Modals, layout fragments, toolbars, sidebars
│   ├── css/                   # Stylesheets categorized by core, ui, and features
│   └── js/                    # Client-side controllers, audio sync, PDF viewer logic
├── LiraLoud.spec              # PyInstaller bundling configuration
└── requirements.txt           # Python package dependencies
```

Sources: [README.md37-47](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/README.md?plain=1#L37-L47)

---

## Subsystem Overviews and Child Pages

The core subsystems of LiraLoud are detailed across dedicated child pages:

### 1.1 Application Startup and Packaging

Covers the bootstrap procedure executed by `app_principal.pyw`, global logging configuration in `logger_config.py`, PyInstaller packaging rules defined in `LiraLoud.spec` (bundling ONNX models, OCR weights, and assets), and runtime environment validation [app_principal.pyw1-166](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw#L1-L166)[LiraLoud.spec1-141](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/LiraLoud.spec#L1-L141)

- For details, see [Application Startup and Packaging](/jpgm25342-hub/LiraLoud/1.1-application-startup-and-packaging).

### 1.2 Frontend Shell and Component Loading

Details the layout structure hosted in `web/index.html`, the custom `data-componente` dynamic loading pipeline, and the CSS stylesheet architecture separating core variables, UI controls, and feature panels [web/index.html1-152](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/index.html#L1-L152)

- For details, see [Frontend Shell and Component Loading](/jpgm25342-hub/LiraLoud/1.2-frontend-shell-and-component-loading).

[Flowchart Diagram]

*Diagram 2: Relationship between Python startup/packaging entities and frontend shell components.*

Sources: [app_principal.pyw1-166](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw#L1-L166)[LiraLoud.spec1-141](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/LiraLoud.spec#L1-L141)[web/index.html1-152](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/index.html#L1-L152)

---

# 1.1-Application-Startup-and-Packaging

# Application Startup and Packaging
Relevant source files
- [LiraLoud.spec](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/LiraLoud.spec)
- [app_principal.pyw](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw)
- [backend/audio/motor_audio_tutorial.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/audio/motor_audio_tutorial.py)
- [backend/core/logger_config.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/logger_config.py)
- [backend/core/utils.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/utils.py)
- [backend/documento/docx_engine.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/docx_engine.py)
- [backend/documento/layout_engine.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/layout_engine.py)
- [backend/documento/ocr_engine.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/ocr_engine.py)
- [web/componentes/modales/config-tabs/tab-audio.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/modales/config-tabs/tab-audio.html)
- [web/index.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/index.html)

## Purpose and Scope

This page documents the application lifecycle, initialization sequence, fault-tolerant logging subsystem, and PyInstaller bundling configuration for LiraLoud. It covers the Python execution entrypoint (`app_principal.pyw`), the diagnostic logger configuration (`logger_config.py`), and the packaging specification (`LiraLoud.spec`).

Sources: [app_principal.pyw1-166](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw#L1-L166), [backend/core/logger_config.py1-118](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/logger_config.py#L1-L118)[LiraLoud.spec1-141](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/LiraLoud.spec#L1-L141)

---

## 1. Application Entrypoint (`app_principal.pyw`)

The application execution begins in `app_principal.pyw`, which configures the desktop window environment, injects SSL certificates, manages single-instance process inter-communication, and bootstraps the `pywebview` runtime.

[Flowchart Diagram]

### Key Initialization Steps

1. **Global Diagnostics**: Invokes `configurar_captura_global()` to capture `stdout`, `stderr`, and unhandled exceptions [app_principal.pyw12-15](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw#L12-L15)
2. **Windows Shell Integration**: Assigns an explicit AppUserModelID (`liraloud.reader.desktop.v1`) and hides the CLI console window if running on Windows [app_principal.pyw17-26](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw#L17-L26)
3. **SSL Context Patching**: Replaces the default HTTPS context using `certifi` bundle paths for secure network operations [app_principal.pyw28-33](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw#L28-L33)
4. **Single-Instance Enforcement**: If `sys.argv` contains a file path, it attempts to contact an existing background instance over `http://127.0.0.1:54321/ping`. If responsive, it delegates file loading via an HTTP `POST` request to `/abrir` and terminates immediately (`sys.exit(0)`) [app_principal.pyw39-55](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw#L39-L55)
5. **Environment Resolution**: Detects `sys.frozen` to establish binary bundles vs script execution directories, setting `ESPEAK_DATA_PATH` for TTS phonemization [app_principal.pyw57-62](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw#L57-L62)
6. **RPC & Worker Registration**: Imports core backend RPC modules and initializes background audio workers and browser extension servers [app_principal.pyw66-83](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw#L66-L83)
7. **Window Creation**: Instantiates the native window via `webview.create_window()` bound to `puente_webview.api_container`[app_principal.pyw104-112](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw#L104-L112)
8. **Event Handlers**: Binds window events (`shown`, `closed`) to handle Win32 taskbar icon overrides (`al_mostrar_ventana_webview`) and cleanup routines (`al_cerrar_ventana_webview`) [app_principal.pyw115-150](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw#L115-L150)

Sources: [app_principal.pyw1-166](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw#L1-L166)

---

## 2. Centralized Logging and Diagnostics (`logger_config.py`)

The logging subsystem (`backend/core/logger_config.py`) ensures robust error tracing, sensitive data redaction, and Windows file-lock resilience.

[Flowchart Diagram]

### Key Components

- **Secret Redaction**: `redactar_secretos()` and `RedactingApiKeyFilter` parse log messages and arguments to strip sensitive URL parameters (e.g., `?key=...`, `token=...`) [backend/core/logger_config.py15-41](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/logger_config.py#L15-L41)
- **Log Path Fallback**: Targets `app.log` in the application root directory, falling back to `%LOCALAPPDATA%/LiraLoud/app.log` if write permissions are restricted [backend/core/logger_config.py61-76](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/logger_config.py#L61-L76)
- **Safe Rotating Handler**: `SafeRotatingFileHandler` inherits from `RotatingFileHandler`. During `doRollover()`, it catches Windows file locking (`PermissionError` [WinError 32]) caused by child workers and recovers safely by truncating the file instead of crashing [backend/core/logger_config.py80-101](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/logger_config.py#L80-L101)
- **Stream Redirection**: `SafeStreamToLogger` safely proxies `sys.stdout` and `sys.stderr` into the logging pipeline with robust encoding fallback (`backslashreplace`) [backend/core/logger_config.py119-174](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/logger_config.py#L119-L174)

Sources: [backend/core/logger_config.py1-174](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/logger_config.py#L1-L174)

---

## 3. Packaging and Distribution (`LiraLoud.spec`)

LiraLoud uses PyInstaller to generate a standalone `onedir` distribution package (`dist\LiraLoud\`) containing all required Python binaries, ONNX model weights, and frontend assets.

[Flowchart Diagram]

### Bundling Configuration (`LiraLoud.spec`)

- **Static Asset Collection**: Packages the frontend web root (`web`), structural OCR/layout models (`layout_models`), cached tutorial audio (`cache_tutorial_audio`), application icons (`recursos`), and the Playwright automation worker (`backend/estudio/playwright_worker.py`) [LiraLoud.spec12-21](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/LiraLoud.spec#L12-L21)
- **ML & Inference Frameworks**: Utilizes `collect_all` to automatically bundle binaries, data, and metadata for heavy runtime dependencies like `onnxruntime`, `rapidocr_onnxruntime`, `kokoro_onnx`, `chromadb`, `argostranslate`, `winsdk`, and `pycaw`[LiraLoud.spec37-54](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/LiraLoud.spec#L37-L54)
- **Asset Submodules**: Specifically collects internal binary assets for `faster_whisper` (`silero_vad_v6.onnx`) and `piper` (`espeak-ng-data/**`) [LiraLoud.spec56-72](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/LiraLoud.spec#L56-L72)
- **Hidden Imports**: Explicitly declares dynamic modules and internal packages (`webview`, `bottle`, `sqlite3`, `backend.documento.elementos_pdf`, etc.) to prevent import failures at runtime [LiraLoud.spec73-97](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/LiraLoud.spec#L73-L97)
- **Executable Flags**: Configures `EXE` with `console=False` to suppress terminal windows on Windows platforms and binds the application icon `LiraLoud.ico`[LiraLoud.spec115-131](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/LiraLoud.spec#L115-L131)

Sources: [LiraLoud.spec1-141](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/LiraLoud.spec#L1-L141)

---

## 4. Runtime Directories and Environment Bootstrapping

During startup, LiraLoud initializes several persistent and temporary local directories to handle caching, user profiles, and document conversions:

| Directory / Variable | Code Path Reference | Purpose |
| --- | --- | --- |
| **User Profile Storage** | `os.path.join(os.environ.get("LOCALAPPDATA", ""), "LiraLoudProfile")` | Persistent storage path for `pywebview` local storage and cookies [app_principal.pyw153-160](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw#L153-L160) |
| **OCR Cache Directory** | `os.path.join(BASE_PROYECTO, "lira_db", "ocr_cache")` | Stores cached RapidOCR results per document page and hash [backend/documento/ocr_engine.py64-66](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/ocr_engine.py#L64-L66) |
| **Tutorial Audio Cache** | `os.path.join(estado_app.base_dir, "cache_tutorial_audio")` | Caches pre-synthesized Edge-TTS MP3 files for onboarding tutorials [backend/audio/motor_audio_tutorial.py13-17](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/audio/motor_audio_tutorial.py#L13-L17) |
| **Converted Docs Cache** | `os.path.join(BASE_PROYECTO, "temp_converted")` | Temporary storage for Word-to-PDF conversions generated by `docx_engine.py`[backend/documento/docx_engine.py31-34](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/docx_engine.py#L31-L34) |

Sources: [app_principal.pyw153-160](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw#L153-L160)[backend/documento/ocr_engine.py64-66](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/ocr_engine.py#L64-L66)[backend/audio/motor_audio_tutorial.py13-17](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/audio/motor_audio_tutorial.py#L13-L17)[backend/documento/docx_engine.py31-34](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/docx_engine.py#L31-L34)

---

# 1.2-Frontend-Shell-and-Component-Loading

# Frontend Shell and Component Loading
Relevant source files
- [LiraLoud.spec](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/LiraLoud.spec)
- [backend/core/utils.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/utils.py)
- [backend/estudio/servidor_extension.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servidor_extension.py)
- [backend/estudio/web_reader.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/web_reader.py)
- [web/componentes/layout/barra-superior.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/layout/barra-superior.html)
- [web/componentes/modales/config-tabs/tab-audio.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/modales/config-tabs/tab-audio.html)
- [web/css/core/base.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/core/base.css)
- [web/css/features/modals.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/modals.css)
- [web/css/ui/controls.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/ui/controls.css)
- [web/css/ui/toolbar-sidebar.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/ui/toolbar-sidebar.css)
- [web/index.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/index.html)

## Purpose and Scope

This page documents the architecture of the frontend shell and component loading pipeline in LiraLoud. It covers how `web/index.html` serves as the single-page application (SPA) container, the custom `data-componente` dynamic template inclusion mechanism, the hierarchical CSS organization spanning core styles, UI controls, and feature overlays, and the structure of top-level layout components and toolbars.

---

## 1. HTML Shell and Dynamic Component Pipeline

The frontend application entry point is defined in `web/index.html`. It establishes the DOM structure, loads global style sheets across core layers, UI, and feature modules, and implements a blocking initialization screen (`#pantalla-carga`) shown while the Python backend and webview bridge synchronize.

Rather than bundling templates statically or relying on a heavy frontend framework, LiraLoud uses declarative placeholders with custom `data-componente` attributes (e.g., `<div data-componente="componentes/layout/pantalla-bienvenida.html"></div>`). These nodes are parsed and asynchronously injected at runtime, reducing initial parsing overhead and compartmentalizing feature views (such as modals, sidebars, and toolbars).

[Flowchart Diagram]

**Sources:**

- `web/index.html:1-152` ()

---

## 2. CSS Organization: Core, UI, and Features

LiraLoud structures its stylesheets into distinct functional directories to maintain separation between layout primitives, reusable UI components, and complex feature modules. All styles are imported directly in the document `<head>` of `web/index.html`.

### Directory Layout & Responsibilities

- **`css/core/`**: Contains foundational rules, CSS variables, base resets, animations, and global dark mode themes (`variables.css`, `base.css`, `layout.css`, `animations.css`, `theme-dark.css`).
- **`css/ui/`**: Houses layout-agnostic control components, buttons, navigation toolbars, sidebar panels, and custom dropdown menus (`controls.css`, `toolbar-sidebar.css`, `menus-overlays.css`, `zen-mode.css`).
- **`css/features/`**: Dedicated styles for isolated domain features like modals, the launcher, tutorials, PDF editor overlays, OCR progress views, configuration panels, and AI assistants (`modals.css`, `lanzador.css`, `tutorial.css`, `pdf-editor-ocr.css`, `ia-panel.css`, `notas.css`).

[Flowchart Diagram]

**Sources:**

- `web/index.html:15-32` ()
- `web/css/core/base.css:45-258` ()
- `web/css/features/modals.css:1-110` ()
- `web/css/ui/controls.css:10-72` ()
- `web/css/ui/toolbar-sidebar.css:1-57` ()

---

## 3. Layout Components and Toolbars

The primary user workspace layout is assembled via injected components, notably `barra-superior.html` and `cuerpo-principal.html`.

### The Top Banner (`barra-superior.html`)

The top banner (`#banner-container`) serves as the global control hub containing:

- The Read-Only / TTS toggle button (`#btn-solo-lectura`) [web/componentes/layout/barra-superior.html3-17](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/layout/barra-superior.html#L3-L17)
- Theater mode status indicators (`#btn-zen-teatro-aviso`) [web/componentes/layout/barra-superior.html18-24](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/layout/barra-superior.html#L18-L24)
- Document loader trigger (`#btn-pdf`) [web/componentes/layout/barra-superior.html25-46](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/layout/barra-superior.html#L25-L46)
- Document pagination inputs and navigation buttons (`#input-pagina-actual`, `#total-paginas-texto`) [web/componentes/layout/barra-superior.html47-69](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/layout/barra-superior.html#L47-L69)
- Vertical and horizontal column cutting controls (`#box-limites-toolbar`) [web/componentes/layout/barra-superior.html70-73](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/layout/barra-superior.html#L70-L73)

[Flowchart Diagram]

**Sources:**

- `web/componentes/layout/barra-superior.html:1-73` ()
- `web/css/core/base.css:56-86` ()

---

# 2-Python↔JavaScript-Bridge-and-Global-State

# Python↔JavaScript Bridge and Global State
Relevant source files
- [backend/core/estado_global.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/estado_global.py)
- [backend/core/webview_bridge.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/webview_bridge.py)
- [web/componentes/herramientas/nota-rapida.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/herramientas/nota-rapida.html)
- [web/componentes/modales/notas.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/modales/notas.html)
- [web/componentes/modales/teatro.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/modales/teatro.html)
- [web/css/features/notas.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/notas.css)

The purpose of this page is to provide a high-level overview of the Remote Procedure Call (RPC) layer that connects the Python backend to the JavaScript frontend, alongside the global state containers maintained on both sides of the application.

LiraLoud relies on an asynchronous bridge (`PuenteWebview`) to facilitate bidirectional communication between native Python services (such as document rendering, TTS, and AI engines) and the `pywebview`-powered web frontend, replacing legacy Eel bindings while preserving full API compatibility [backend/core/webview_bridge.py6-10](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/webview_bridge.py#L6-L10) Concurrently, centralized state containers (`EstadoApp` in Python and global state modules in JavaScript) manage active document pointers, zoom scales, page indices, rendering snapshots, and thread locks.

For deep technical specifications, implementation details, and functional code patterns, please refer to the designated child pages:

- [PuenteWebview / Eel Bridge](/jpgm25342-hub/LiraLoud/2.1-puentewebview-eel-bridge)
- [State Management (estado_app / estado.js)](/jpgm25342-hub/LiraLoud/2.2-state-management-(estado_app-estado.js))

---

## 1. High-Level RPC Architecture and Bridge Design

The communication layer is engineered to handle high concurrency requests during startup and runtime. Because modern desktop applications load numerous components, scripts, and stylesheets concurrently, the underlying HTTP server socket queue (`request_queue_size`) is explicitly expanded to prevent connection refusals (`net::ERR_CONNECTION_REFUSED`) [backend/core/webview_bridge.py17-20](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/webview_bridge.py#L17-L20)

The `PuenteWebview` class serves as the central router. Functions exposed via decorators are dynamically mapped into an internal API container (`_ContenedorApiJS`) injected directly into the webview window [backend/core/webview_bridge.py24-53](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/webview_bridge.py#L24-L53) Furthermore, Python can invoke asynchronous JavaScript functions safely through `evaluar_js_seguro`, which guards against obsolete callbacks following DOM reloads or component unmounting [backend/core/webview_bridge.py55-103](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/webview_bridge.py#L55-L103)

### Diagram: PuenteWebview RPC Bridge Flow

Title: PuenteWebview RPC Communication Architecture

[Flowchart Diagram]

Sources: `backend/core/webview_bridge.py:1-124`

---

## 2. Distributed State Management

State synchronization between the Python backend and the JavaScript frontend is decoupled into two primary containers. On the backend, `EstadoApp` (instantiated as global `estado_app`) provides a thread-safe singleton (`threading.RLock`) governing core execution parameters, active PDF handles (`doc`), current page indices, raw layout snapshots (`snapshot_oraciones_raw`, `snapshot_cortes_v`), audio streaming queues, and privacy flags [backend/core/estado_global.py7-71](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/estado_global.py#L7-L71)

On the frontend, state variables (such as active view configurations, zoom multipliers, and UI interaction states) are managed via corresponding global state containers and core utilities. Changes in the backend state trigger RPC updates or UI refreshes across the DOM components.

### Diagram: Distributed Global State Containers

Title: Distributed State Containers in LiraLoud

[Flowchart Diagram]

Sources: `backend/core/estado_global.py:1-72`

---

## Child Pages

- [PuenteWebview / Eel Bridge](/jpgm25342-hub/LiraLoud/2.1-puentewebview-eel-bridge) — Detailed breakdown of `backend/core/webview_bridge.py` and `web/js/core/webview_bridge.js`, exposing decorators, TCP socket backlog tuning, safe JavaScript evaluation, and Eel compatibility layers.
- [State Management (estado_app / estado.js)](/jpgm25342-hub/LiraLoud/2.2-state-management-(estado_app-estado.js)) — Detailed breakdown of `backend/core/estado_global.py` and `web/js/core/estado.js`, covering active document pointers, zoom states, page indices, layout snapshots, thread safety locks, and file manager hooks.

---

# 2.1-PuenteWebview-Eel-Bridge

# PuenteWebview / Eel Bridge
Relevant source files
- [backend/core/webview_bridge.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/webview_bridge.py)
- [web/componentes/herramientas/nota-rapida.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/herramientas/nota-rapida.html)
- [web/componentes/modales/notas.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/modales/notas.html)
- [web/componentes/modales/teatro.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/modales/teatro.html)
- [web/css/features/notas.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/notas.css)
- [web/js/core/webview_bridge.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/webview_bridge.js)

## Purpose and Scope

This page documents the core bidirectional Inter-Process Communication (IPC) layer implemented in LiraLoud, which connects the Python backend (`backend/core/webview_bridge.py`) and the JavaScript frontend (`web/js/core/webview_bridge.js`). LiraLoud replaces the traditional `Eel` library with a high-performance native bridge built on top of `pywebview` and WebView2. This architecture handles function exposure, asynchronous RPC invocation, safe JavaScript evaluation, TCP connection backlog tuning, and full backwards-compatibility with legacy Eel calling patterns (`eel.func()`, `eel.func()()`, and callbacks).

Sources: `backend/core/webview_bridge.py:1-124`(), `web/js/core/webview_bridge.js:1-174`()

---

## 1. Python-Side Bridge Architecture (`webview_bridge.py`)

The backend IPC engine revolves around the `PuenteWebview` class and its global singleton instance `eel` (aliased as `puente_webview`).

### TCP Backlog Tuning

To prevent connection starvation during application startup when numerous static assets, scripts, and synchronous XHR component requests occur simultaneously in Windows (`net::ERR_CONNECTION_REFUSED`), the bridge forcibly expands the TCP request queue size (`backlog`) to `256` for both `socketserver.TCPServer` and `wsgiref.simple_server.WSGIServer`:

```
socketserver.TCPServer.request_queue_size = 256
wsgiref.simple_server.WSGIServer.request_queue_size = 256
```

Sources: `backend/core/webview_bridge.py:17-20`()

### Key Classes and Methods

- **`_ContenedorApiJS`**: A dynamic container class whose attributes are bound to exposed Python functions so `pywebview` can register them inside `js_api`. Sources: `backend/core/webview_bridge.py:24-26`()
- **`PuenteWebview.expose(func_or_name)`**: Decorator that registers Python functions, maps them into `self._funciones_expuestas`, and exposes them via `self.api_container`. Sources: `backend/core/webview_bridge.py:40-53`()
- **`PuenteWebview.vincular_ventana(ventana)`**: Associates the active `pywebview` window instance and safely wraps `ventana.evaluate_js` into `_evaluate_js_seguro()`. This wrapper intercepts and suppresses obsolete `_returnValuesCallbacks` exceptions that occur during hot-reloads or delayed callback resolutions. Sources: `backend/core/webview_bridge.py:55-80`()
- **`PuenteWebview.evaluar_js_seguro(nombre_fn, *args)`**: Executes a global JavaScript function asynchronously from Python by checking `window[nombre_json]` or `window.eel._exposed_functions`. Sources: `backend/core/webview_bridge.py:81-103`()
- **`PuenteWebview.__getattr__(nombre)`**: Intercepts attribute access on the `eel` singleton when Python invokes a frontend function (e.g., `eel.actualizar_log_carga(...)`), returning a callable proxy that triggers `evaluar_js_seguro`. Sources: `backend/core/webview_bridge.py:105-118`()

[Flowchart Diagram]

Sources: `backend/core/webview_bridge.py:1-124`()

---

## 2. JavaScript-Side Bridge Architecture (`webview_bridge.js`)

The frontend bridge replaces `eel.js` and establishes a zero-latency native binding to WebView2 via `window.pywebview.api`.

### Key Mechanisms

- **`_exposedFunctions`**: Dictionary storing JavaScript functions exposed to the Python backend via `eel.expose()`. Sources: `web/js/core/webview_bridge.js:8-115`()
- **Callback Protection (`_protegerReturnValuesCallbacks`)**: Utilizes JavaScript `Proxy` objects (`_envolverMapaCallbacks` and `_crearProxyReturnValuesRoot`) to prevent runtime crashes when `pywebview` invokes callback maps whose properties or functions are undefined. Sources: `web/js/core/webview_bridge.js:12-67`()
- **Async API Resolution (`obtenerApiAsync`)**: Listens for the `pywebviewready` event or polls `window.pywebview.api`, queueing pending RPC calls until the native C++/WebView2 channel is fully active. Sources: `web/js/core/webview_bridge.js:70-101`()
- **Smart Proxy (`window.eel`)**: Intercepts any property access on `window.eel` to route calls directly to Python backend methods exposed in `window.pywebview.api`. Supports standard calls, Promises, and legacy double-invocations (`()()`). Sources: `web/js/core/webview_bridge.js:120-174`()

[Flowchart Diagram]

Sources: `web/js/core/webview_bridge.js:1-174`()

---

## 3. Bidirectional Data Flow & Eel Compatibility

The bridge provides transparent bidirectional routing, allowing Python to drive the UI and JavaScript to query backend services seamlessly.

### Execution Path Matrix

| Direction | Trigger Mechanism | Underlying Code Entity | Execution Flow |
| --- | --- | --- | --- |
| **JS to Python** | `await eel.mi_funcion_py(arg)` | `window.eel` proxy & `obtenerApiAsync()` | JS intercepts call $\rightarrow$ resolves `window.pywebview.api` $\rightarrow$ executes Python exposed function $\rightarrow$ returns Promise. |
| **Python to JS** | `eel.mi_funcion_js(arg)()` | `PuenteWebview.__getattr__()` & `evaluar_js_seguro()` | Python calls attribute on `eel` $\rightarrow$ serializes args to JSON $\rightarrow$ calls `ventana.evaluate_js()` $\rightarrow$ executes global JS function. |
| **Python to JS (Expose)** | `@eel.expose` | `PuenteWebview.expose()` | Decorator registers function in `self._funciones_expuestas` and attaches it to `self.api_container`. |

Sources: `backend/core/webview_bridge.py:40-118`(), `web/js/core/webview_bridge.js:104-174`()

Sources: `backend/core/webview_bridge.py:1-124`(), `web/js/core/webview_bridge.js:1-174`()

---

# 2.2-State-Management-(estado_app-estado.js)

# State Management (estado_app / estado.js)
Relevant source files
- [LiraLoud.spec](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/LiraLoud.spec)
- [backend/audio/exportador_audio.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/audio/exportador_audio.py)
- [backend/audio/pistas_exporter.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/audio/pistas_exporter.py)
- [backend/core/estado_global.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/estado_global.py)
- [backend/core/gestor_archivos.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/gestor_archivos.py)
- [backend/core/utils.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/utils.py)
- [web/componentes/modales/config-tabs/tab-audio.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/modales/config-tabs/tab-audio.html)
- [web/index.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/index.html)
- [web/js/core/estado.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/estado.js)

## Purpose and Scope

This page details the centralized state management architecture of LiraLoud across both the Python backend (`backend/core/estado_global.py`) and the web frontend (`web/js/core/estado.js`). It covers how active documents, zoom levels, page indices, real-time rendering snapshots, synchronization locks, and JSON persistence (`backend/core/gestor_archivos.py`) are maintained, protected against race conditions, and shared across threads and IPC bridges.

---

## 1. Python-Side Global State: `EstadoApp` (`estado_global.py`)

The backend singleton `EstadoApp` provides a centralized, thread-safe repository for all core document attributes, rendering states, threading synchronization primitives, and speech synthesis buffers [backend/core/estado_global.py7-71](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/estado_global.py#L7-L71)

### Core Attributes and Fields

- **Path & Platform Routing:** Determines execution context (`sys.frozen`) to locate bundle directories (`_MEIPASS`), base paths, and local assets like icon files and Piper voices [backend/core/estado_global.py11-22](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/estado_global.py#L11-L22)
- **Document Context:** Manages the active PyMuPDF (`fitz`) document object (`doc`), file path (`ruta_pdf_actual`), document type (`tipo_documento`), and global page pointer (`pagina_actual_global`) [backend/core/estado_global.py24-29](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/estado_global.py#L24-L29)
- **Snapshot Buffers:** Caches structural analysis data for the active page, including raw sentences, words, vertical cuts (`snapshot_cortes_v`), horizontal limits (`snapshot_limites_h`), excluded censorship/omission zones (`snapshot_zonas_excluidas`), and layout structures [backend/core/estado_global.py31-38](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/estado_global.py#L31-L38)
- **Concurrency & Synchronization:** Employs a reentrant lock (`lock_edicion_pdf`) to safeguard concurrent mutations to PDF objects, alongside background worker queues (`audio_queue`, `cola_horno`, `cola_de_trabajo`) for audio streaming and text generation pipelines [backend/core/estado_global.py23-46](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/estado_global.py#L23-L46)

```
# Extract from backend/core/estado_global.py showing singleton instantiation
class EstadoApp:
    def __init__(self):
        ...
        self.lock_edicion_pdf = threading.RLock()
        self.doc = None
        self.ruta_pdf_actual = ""
        self.pagina_actual_global = 0
        ...
estado_app = EstadoApp()
```

Sources: [backend/core/estado_global.py7-71](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/estado_global.py#L7-L71)

---

## 2. JavaScript-Side Global State (`estado.js`)

The frontend state container (`web/js/core/estado.js`) declares client-side window and module-scoped variables that track viewport positioning, text playback sessions, karaoke timing parameters, and dictionary data [web/js/core/estado.js8-51](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/estado.js#L8-L51)

### Key State Categories

- **Viewport & Rendering:** Tracks `paginaActual`, `totalPaginas`, `nivelZoomPDF` (default 1.0), and active canvas context references (`canvas`, `ctx`, `window.panel`) [web/js/core/estado.js8-13](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/estado.js#L8-L13)
- **Playback & Karaoke:** Maintains session flags (`leyendo`, `isPlayingPiper`), audio context (`audioCtx`), active karaoke elements (`window.palabraKaraoke`, `oracionActiva`), and latency compensation variables (`window.latenciaGlobalMs`, `window.multiplicadorKaraoke`) [web/js/core/estado.js15-37](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/estado.js#L15-L37)[web/js/core/estado.js80-90](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/estado.js#L80-L90)
- **Dictionaries and Layout Memory:** Stores `memoriaLayout` for per-book positioning cache, `dbDiccionario` for abbreviations/replacements, and censorship boundaries (`zonasExcluidas`) [web/js/core/estado.js47-58](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/estado.js#L47-L58)

Sources: [web/js/core/estado.js8-51](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/estado.js#L8-L51)

---

## 3. Core Utilities (`backend/core/utils.py`)

The utility module (`backend/core/utils.py`) provides text sanitization, safe execution wrappers for asynchronous coroutines, and native Win32 file dialog bindings [backend/core/utils.py16-195](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/utils.py#L16-L195)

### Key Utility Functions

- `safe_async_run(coro)`: Safely executes an `asyncio` coroutine synchronously from any execution thread, spinning up a fallback `ThreadPoolExecutor` if an event loop is already running in the current thread [backend/core/utils.py22-41](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/utils.py#L22-L41)
- `normalizar_texto(t)`: Cleans strings or list structures into lowercase alphanumeric identifiers suitable for mapping and indexing [backend/core/utils.py43-53](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/utils.py#L43-L53)
- `resolver_nombre_voz_unico(nombre_base, nombres_existentes)`: Prevents voice name collisions by appending incremental suffixes like ` copia 1`[backend/core/utils.py55-81](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/utils.py#L55-L81)
- `dialogo_archivo_win32(...)`: Low-latency native Win32 `GetOpenFileNameW` / `GetSaveFileNameW` dialog implementation with pywebview fallbacks [backend/core/utils.py91-182](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/utils.py#L91-L182)

Sources: [backend/core/utils.py16-195](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/utils.py#L16-L195)

---

## 4. File Management and Persistence (`backend/core/gestor_archivos.py`)

Persistent configuration, user settings, dictionaries, shortcuts, and library indexes are managed via `backend/core/gestor_archivos.py`[backend/core/gestor_archivos.py1-170](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/gestor_archivos.py#L1-L170)

### Persistence Mechanics

- **JSON Validation (`validar_json`):** Safely reads JSON configuration files, automatically instantiating default schemas if files are missing or corrupted due to invalid formatting [backend/core/gestor_archivos.py27-42](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/gestor_archivos.py#L27-L42)
- **Exposed RPC endpoints:** Integrates with Eel to expose configuration loaders and savers directly to the frontend [backend/core/gestor_archivos.py43-170](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/gestor_archivos.py#L43-L170)

Sources: [backend/core/gestor_archivos.py1-170](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/gestor_archivos.py#L1-L170)

---

## 5. System Architecture and State Flow Diagrams

### State Bridge Architecture (Natural Language to Code Entity Space)

This diagram maps abstract architectural concepts to concrete code classes and state containers across the Python and JavaScript boundaries.

[Flowchart Diagram]

Sources: [backend/core/estado_global.py7-71](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/estado_global.py#L7-L71)[web/js/core/estado.js8-51](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/estado.js#L8-L51)[backend/core/gestor_archivos.py1-42](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/gestor_archivos.py#L1-L42)

### Configuration and Persistence Pipeline

Illustrates how configuration settings flow from persistent disk storage through validation handlers to runtime components.

[Flowchart Diagram]

Sources: [backend/core/gestor_archivos.py27-46](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/gestor_archivos.py#L27-L46)[backend/core/gestor_archivos.py144-170](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/gestor_archivos.py#L144-L170)

---

# 3-Document-Pipeline

# Document Pipeline
Relevant source files
- [backend/documento/gestor_documento_rpc.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py)
- [web/js/navegacion/editorTexto.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTexto.js)

The Document Pipeline subsystem manages the end-to-end ingestion, conversion, rendering, OCR, layout analysis, and text segmentation for diverse file formats including PDFs, EPUBs, Word documents (`.docx`), and scanned images. It bridges backend parsing engines (PyMuPDF, RapidOCR, custom layout analyzers) with frontend canvas renderers and interactive editing overlays.

As a parent page, this section provides a high-level architectural overview. Detailed mechanics are documented in the respective child pages:

- [Document Loading and Page Rendering RPCs](/jpgm25342-hub/LiraLoud/3.1-document-loading-and-page-rendering-rpcs)
- [OCR and Layout Analysis](/jpgm25342-hub/LiraLoud/3.2-ocr-and-layout-analysis)
- [Text Processing and Sentence Segmentation](/jpgm25342-hub/LiraLoud/3.3-text-processing-and-sentence-segmentation)
- [Search and Import Sources](/jpgm25342-hub/LiraLoud/3.4-search-and-import-sources)

---

## 3.1 Document Loading and Page Rendering RPCs

The document ingestion entrypoint resides in `backend/documento/gestor_documento_rpc.py`, which exposes high-frequency remote procedure calls (RPCs) to the frontend via the `eel` bridge [backend/documento/gestor_documento_rpc.py80-123](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L80-L123)

When a user selects or passes a document, `cargar_documento` inspects the file type. Non-PDF formats (such as Word `.docx` or EPUBs) are intercepted by conversion engines like `backend/documento/docx_engine.py` to normalize them into standard PDF structures before `fitz.open()` instantiates the document object in `estado_app`[backend/documento/gestor_documento_rpc.py91-122](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L91-L122) Page views, thumbnail generation, and rapid layout lookups are handled asynchronously to maintain UI responsiveness.

[Flowchart Diagram]

*Sources: [backend/documento/gestor_documento_rpc.py80-123](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L80-L123)*

For details on file dialog fallbacks, caching layers, and page rendering RPCs, see [Document Loading and Page Rendering RPCs](/jpgm25342-hub/LiraLoud/3.1-document-loading-and-page-rendering-rpcs).

Sources: [backend/documento/gestor_documento_rpc.py80-123](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L80-L123)

---

## 3.2 OCR and Layout Analysis

When dealing with scanned documents or complex multi-column publications, LiraLoud triggers its OCR and layout analysis pipeline. The backend uses RapidOCR through modules located under `backend/documento/ocr_engine/`, `ocr_layout/`, and `ocr_modelos` to extract text blocks and bounding boxes when native text layers are missing or corrupted [backend/documento/gestor_documento_rpc.py18-28](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L18-L28)

Concurrently, `analizar_layout_pagina` (`backend/documento/layout_engine.py`) inspects geometric distributions to partition the page into reading columns, paragraphs, and excluded zones (such as figures or marginalia). On the frontend, the `ocrManager` HUD provides visual feedback and batch processing controls.

[Flowchart Diagram]

*Sources: [backend/documento/gestor_documento_rpc.py39-49](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L39-L49)[web/js/navegacion/editorTexto.js90-138](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTexto.js#L90-L138)*

For details on OCR model weights, layout cuts (`layout_cortes`), and batch processing, see [OCR and Layout Analysis](/jpgm25342-hub/LiraLoud/3.2-ocr-and-layout-analysis).

Sources: [backend/documento/gestor_documento_rpc.py18-49](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L18-L49)[web/js/navegacion/editorTexto.js90-138](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTexto.js#L90-L138)

---

## 3.3 Text Processing and Sentence Segmentation

Once raw text or OCR output is retrieved, it flows into the text processing subsystem (`backend/documento/procesador_texto.py`, `procesador_segmentacion.py`, and `procesador_columnas.py`). This layer is responsible for:

- Applying dictionary replacements and reading filter masks [backend/documento/gestor_documento_rpc.py34-38](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L34-L38)
- Parsing theatrical or multi-speaker structures.
- Enforcing sentence boundaries for Text-to-Speech (TTS) synchronization and karaoke timing.
- Re-filtering snapshots when users modify text chunks or adjust reading parameters.

For deep dives into token normalization, column sorting algorithms, and sentence boundary heuristics, see [Text Processing and Sentence Segmentation](/jpgm25342-hub/LiraLoud/3.3-text-processing-and-sentence-segmentation).

Sources: [backend/documento/gestor_documento_rpc.py34-38](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L34-L38)

---

## 3.4 Search and Import Sources

LiraLoud supplements file-based reading with comprehensive search and external ingestion capabilities. The search subsystem (`backend/documento/buscador_pdf.py` paired with `buscadorPDF.js`) indexes document text for rapid querying across pages. Additionally, the web reader module leverages Playwright to import remote URLs, raw text, and screen captures, feeding them back into the standard document pipeline.

For implementation details on fuzzy search matching, web scraping engines, and the browser extension server, see [Search and Import Sources](/jpgm25342-hub/LiraLoud/3.4-search-and-import-sources).

Sources: [backend/documento/gestor_documento_rpc.py1-185](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L1-L185)

---

# 3.1-Document-Loading-and-Page-Rendering-RPCs

# Document Loading and Page Rendering RPCs
Relevant source files
- [app_principal.pyw](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw)
- [backend/audio/motor_audio_tutorial.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/audio/motor_audio_tutorial.py)
- [backend/core/logger_config.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/logger_config.py)
- [backend/documento/docx_engine.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/docx_engine.py)
- [backend/documento/gestor_documento_rpc.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py)
- [backend/documento/layout_engine.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/layout_engine.py)
- [backend/documento/ocr_engine.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/ocr_engine.py)
- [web/js/navegacion/editorTexto.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTexto.js)

## Purpose and Scope

This page documents the backend Python RPC endpoints and supporting layout engines responsible for document ingestion, file conversion, page rendering data extraction, and document edit history management in LiraLoud. It details how the frontend interacts with PyMuPDF (`fitz`), Word conversion engines, and state containers via the `pywebview`/Eel bridge.

Sources: [backend/documento/gestor_documento_rpc.py1-76](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L1-L76)[backend/documento/docx_engine.py1-35](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/docx_engine.py#L1-L35)

---

## 1. Initial Launch and Document Ingestion RPCs

The backend exposes several `@eel.expose` decorated functions in `gestor_documento_rpc.py` to handle cold-start file arguments, native file dialogs, and document initialization.

### Startup and Command-Line File Resolution

When LiraLoud is launched via command-line arguments (such as double-clicking a file registered to the application), `obtener_archivo_inicial` retrieves and consumes the file path stored in the global state container.

- `obtener_archivo_inicial()`: Reads `estado_app.archivo_inicial`, clears it to prevent duplicate loads, and returns the absolute path string.

Sources: [backend/documento/gestor_documento_rpc.py80-86](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L80-L86)

### Document Loading Pipelines

Documents are loaded directly through `cargar_documento` or via the OS native file picker `seleccionar_archivo`.

- `cargar_documento(ruta, tipo_documento=None)`: Enforces thread safety via `estado_app.lock_edicion_pdf`, purges edit history via `limpiar_historial_pdf()`, closes any existing `fitz.Document` instance, and re-initializes it. It preprocesses Word documents (`.docx`, `.doc`) into temporary PDFs via `preparar_documento_como_pdf` before opening them with `fitz.open(ruta)`.
- `_dialogo_archivo_nativo()`: Triggers a fast Win32 or cross-platform native file dialog filtered for compatible extensions (`*.pdf`, `*.epub`, `*.docx`, `*.jpg`, `*.png`, etc.).
- `seleccionar_archivo()`: Combines the native dialog popup with document closing, write-permission verification, and PyMuPDF opening.

Sources: [backend/documento/gestor_documento_rpc.py91-179](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L91-L179)

```

```

Sources: [backend/documento/gestor_documento_rpc.py91-178](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L91-L178)[backend/documento/docx_engine.py114-176](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/docx_engine.py#L114-L176)

---

## 2. Page Rendering and Quick-View RPCs

To populate the canvas viewer without incurring heavy full-page latencies, LiraLoud separates fast structural layout inspection from deep page payload extraction.

- `obtener_vista_rapida_pagina(num, incluir_palabras=False)`: Extracts rapid layout metadata, bounding boxes, and basic text blocks for page index `num` using PyMuPDF and structural layout caches.

Sources: [backend/documento/gestor_documento_rpc.py184-186](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L184-L186)

```

```

Sources: [backend/documento/gestor_documento_rpc.py184-186](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L184-L186)

---

## 3. Word Conversion Pipeline (`docx_engine`)

When non-PDF documents such as Microsoft Word files (`.docx`) are ingested, `backend/documento/docx_engine.py` converts them into fully searchable, maqueted PDF structures.

- `_obtener_hash_archivo(ruta_archivo)`: Computes an MD5 hash based on path, size, and modification timestamp to manage cached conversions.
- `_extraer_parrafos_docx_nativo(ruta_docx)`: Parses paragraphs using `python-docx` if available, falling back to a pure Python ZIP and XML parser (`word/document.xml`) via `xml.etree.ElementTree`.
- `_generar_pdf_desde_parrafos(elementos, ruta_pdf_salida, titulo_doc)`: Maquettes A4 pages using PyMuPDF (`fitz`), computing line heights and word wrapping to guarantee synchronization compatibility.

Sources: [backend/documento/docx_engine.py37-176](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/docx_engine.py#L37-L176)

[Flowchart Diagram]

Sources: [backend/documento/docx_engine.py60-176](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/docx_engine.py#L60-L176)

---

## 4. Edit History and Snapshot Management (`historial_pdf`)

To support non-destructive editing, annotations, and in-place text modifications, `gestor_documento_rpc.py` integrates directly with `backend/documento/historial_pdf.py`.

- `registrar_snapshot()`: Captures state checkpoints before mutations occur.
- `descartar_ultimo_snapshot()`: Discards the most recent history entry.
- `puede_deshacer()`: Checks if an undo operation is valid.
- `deshacer_snapshot()`: Reverts the document to its prior state.
- `limpiar_historial_pdf()`: Purges all snapshots on document close or reload.

Sources: [backend/documento/gestor_documento_rpc.py69-75](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L69-L75)[backend/documento/historial_pdf.py1-50](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/historial_pdf.py#L1-L50)

```

```

Sources: [backend/documento/gestor_documento_rpc.py69-75](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L69-L75)

---

# 3.2-OCR-and-Layout-Analysis

# OCR and Layout Analysis
Relevant source files
- [app_principal.pyw](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw)
- [backend/audio/motor_audio_tutorial.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/audio/motor_audio_tutorial.py)
- [backend/core/logger_config.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/logger_config.py)
- [backend/documento/docx_engine.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/docx_engine.py)
- [backend/documento/layout_engine.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/layout_engine.py)
- [backend/documento/ocr_engine.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/ocr_engine.py)
- [web/js/audio/voiceLab.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/audio/voiceLab.js)
- [web/js/core/dialogos.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/dialogos.js)
- [web/js/modulos/exportadorMP3.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/exportadorMP3.js)
- [web/js/modulos/ocrManager.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ocrManager.js)
- [web/js/modulos/privacidad.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/privacidad.js)

This page details the Optical Character Recognition (OCR) and layout analysis subsystem in LiraLoud. This subsystem handles scanned documents, pure-image PDFs, and complex multi-column layouts by leveraging RapidOCR (backed by ONNX Runtime) and DocLayout-YOLO. It extracts precise bounding coordinates `[x0, y0, x1, y1]` for words to maintain synchronized visual karaoke and text-to-speech tracking, while exposing a responsive frontend HUD (`ocrManager.js`) for batch processing and user controls.

---

## 1. Architecture and Pipeline Overview

The document processing pipeline bridges raw document images or scanned pages with structured text tokens, separating page visual regions into reading blocks, tables, figures, and excluded zones.

[Flowchart Diagram]

Sources: `backend/documento/ocr_engine.py:109-174()`, `backend/documento/layout_engine.py:35-50()`, `web/js/modulos/ocrManager.js:20-61()`

---

## 2. Backend OCR Engine (`ocr_engine.py` & `ocr_modelos`)

The OCR engine (`backend/documento/ocr_engine.py`) provides high-performance text recognition using RapidOCR. It supports lazy loading of models per language and precision mode, caches results on disk, and adjusts rendering DPI based on the active precision setting.

### Key Functions and Configuration

- **Precision and DPI Control**: `es_ocr_alta_precision()` and `obtener_dpi_ocr()` determine whether to render page pixmaps at `165` DPI (fast mode) or `220` DPI (high precision mode) [backend/documento/ocr_engine.py76-107](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/ocr_engine.py#L76-L107)
- **Lazy Initialization**: `_get_ocr_engine()` maintains an in-memory dictionary of RapidOCR instances keyed by `(clave_modo, idioma_norm)`, ensuring thread-safe lazy instantiation via `_ocr_lock`[backend/documento/ocr_engine.py142-174](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/ocr_engine.py#L142-L174)
- **Image Preprocessing**: `_preparar_imagen_ocr()` resizes and scales input arrays using `cv2.resize` with `cv2.INTER_AREA` interpolation, respecting dimension ceilings (`2600` for high precision, `2200` for standard) [backend/documento/ocr_engine.py177-193](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/ocr_engine.py#L177-L193)
- **Caching**: `DIR_OCR_CACHE` stores serialized JSON files in `lira_db/ocr_cache/` to avoid redundant inferencing across application sessions [backend/documento/ocr_engine.py64-66](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/ocr_engine.py#L64-L66)

[Flowchart Diagram]

Sources: `backend/documento/ocr_engine.py:76-111()`, `backend/documento/ocr_engine.py:142-174()`

---

## 3. Layout Analysis & DocLayout-YOLO (`layout_engine.py` & `layout_cortes`)

Layout analysis is powered by DocLayout-YOLO (`backend/documento/layout_engine.py`) and spatial heuristics (`backend/documento/layout_cortes.py`). It detects semantic blocks such as titles, plain text, figures, and tables, and computes vertical/horizontal reading gutters for multi-column documents.

### Key Functions and Processing Steps

- **ONNX Session Management**: `get_session()` loads `doclayout_yolo_docstructbench_imgsz1024.onnx` via `onnxruntime.InferenceSession` with optimized CPU intra-op thread configurations [backend/documento/layout_engine.py35-50](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/layout_engine.py#L35-L50)
- **Image Resizing and Padding**: `resize_and_pad_image()` resizes input images to fit `1024x1024` with stride constraints using `cv2.copyMakeBorder`[backend/documento/layout_engine.py52-65](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/layout_engine.py#L52-L65)
- **Bounding Box Scaling**: `scale_boxes()` projects normalized model detections back into original page coordinates with clipping [backend/documento/layout_engine.py67-73](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/layout_engine.py#L67-L73)
- **Zonas Excluidas and Reading Blocks**: `_filtrar_zonas_y_bloques_yolo()` classifies figure and abandon boxes into excluded interaction zones while extracting clean reading blocks for text extraction [backend/documento/layout_engine.py118-147](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/layout_engine.py#L118-L147)
- **Column Solapamiento Detection**: `_detectar_pares_columnas_solapadas()` evaluates left and right column candidates to determine gutter separators and multi-column flow [backend/documento/layout_engine.py92-115](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/layout_engine.py#L92-L115)

[Flowchart Diagram]

Sources: `backend/documento/layout_engine.py:35-50()`, `backend/documento/layout_engine.py:118-168()`

---

## 4. Frontend Integration: ocrManager HUD and Batch Processing

The frontend manages user interaction, OCR status overlays, and batch processing preferences via `web/js/modulos/ocrManager.js`.

### Key Functions and UI Elements

- **HUD Scanner Overlay**: `mostrarHUDScannerOCR()` displays an animated scanning HUD overlay with rotating status messages sourced from `obtenerMensajesRotativosOCR()`[web/js/modulos/ocrManager.js8-61](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ocrManager.js#L8-L61)
- **Dismissal**: `ocultarHUDScannerOCR()` clears animation intervals and smoothly fades out the scanner overlay [web/js/modulos/ocrManager.js63-77](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ocrManager.js#L63-L77)
- **Language Management**: `cambiarIdiomaOCR()` updates the active OCR language state and synchronizes it with the backend via `eel.establecer_idioma_ocr_rpc`[web/js/modulos/ocrManager.js127-147](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ocrManager.js#L127-L147)
- **Precision Toggle**: `toggleOcrAltaPrecision()` toggles high-precision OCR mode across UI checkboxes/buttons and notifies the backend via `eel.establecer_modo_ocr_precision`[web/js/modulos/ocrManager.js161-187](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ocrManager.js#L161-L187)

[Flowchart Diagram]

Sources: `web/js/modulos/ocrManager.js:8-61()`, `web/js/modulos/ocrManager.js:127-147()`, `web/js/modulos/ocrManager.js:161-187()`

---

# 3.3-Text-Processing-and-Sentence-Segmentation

# Text Processing and Sentence Segmentation
Relevant source files
- [backend/documento/procesador_columnas.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_columnas.py)
- [backend/documento/procesador_segmentacion.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_segmentacion.py)
- [backend/documento/procesador_texto.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_texto.py)
- [web/js/motorAudio/filtrosLectura.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/filtrosLectura.js)
- [web/js/navegacion/cuadroTexto.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/cuadroTexto.js)
- [web/js/visor/canvasEventos.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasEventos.js)
- [web/js/visor/canvasRenderer.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasRenderer.js)

## Purpose and Scope

This section details the backend and frontend text-handling pipeline responsible for transforming raw PDF/EPUB/OCR word bounding boxes into structured reading sequences, natural language sentence boundaries, structural filter masks, and theatrical character voice assignments. The architecture spans three primary Python modules (`procesador_columnas.py`, `procesador_segmentacion.py`, `procesador_texto.py`) and corresponding frontend audio masking components (`filtrosLectura.js`), bridging raw geometric layout extraction with text-to-speech synthesis and visual karaoke alignment.

---

## 1. Column Ordering and Geometric Layout (`procesador_columnas.py`)

Raw words extracted from OCR or native PDF text layers arrive unordered or ordered purely by byte streams. `procesador_columnas.py` maps spatial coordinates (`x0, y0, x1, y1`) into structured text lines and columns using vertical cut guides (`cortesV`) and horizontal boundary boxes (`limitesH`).

### Key Functions and Data Flow

- **`fusionar_rectangulos(rects)`**: Merges fragmented bounding boxes sharing a vertical tolerance of less than `8px` to generate unified highlights for audio karaoke sync [backend/documento/procesador_columnas.py4-20](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_columnas.py#L4-L20)
- **`ordenar_palabras_por_lineas_top_down(palabras_col)`**: Groups words into lines by evaluating vertical centroid overlap relative to active baselines, avoiding fixed-grid rounding collapses [backend/documento/procesador_columnas.py51-80](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_columnas.py#L51-L80)
- **`organizar_palabras_con_cortes_y_limites(...)`**: Partitions the page into horizontal strips defined by vertical cuts (`yMin`/`yMax`) and sorts words within each column zone top-down and left-to-right [backend/documento/procesador_columnas.py173-175](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_columnas.py#L173-L175)

[Flowchart Diagram]

Sources: `backend/documento/procesador_columnas.py:4-175`

---

## 2. Pre-tokenization and Sentence Segmentation (`procesador_segmentacion.py`)

To prevent text-to-speech engine stuttering and ensure precise sentence boundaries, `procesador_segmentacion.py` processes raw word sequences to split fused punctuation tokens, evaluate local font geometry, and detect editorial paragraph breaks.

### Key Functions and Data Flow

- **`_pretokenizar_palabras(palabras)`**: Splits concatenated punctuation tokens (e.g., `"(2003).Treven"`) proportionally across their bounding boxes while protecting decimals, abbreviations (`No.`, `Fig.`), and acronyms [backend/documento/procesador_segmentacion.py5-31](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_segmentacion.py#L5-L31)
- **`_es_titulo_aislado_linea(...)`**: Evaluates whether an isolated short line or all-caps phrase constitutes a centered heading or title block based on vertical gaps and typography height [backend/documento/procesador_segmentacion.py33-46](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_segmentacion.py#L33-L46)
- **`_detectar_senales_salto_editorial(...)`**: Determines editorial jumps by assessing hybrid indentation, leader bullet patterns (`patron_lista_vineta`), drop caps, and character name cues for theater mode [backend/documento/procesador_segmentacion.py48-98](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_segmentacion.py#L48-L98)

[Flowchart Diagram]

Sources: `backend/documento/procesador_segmentacion.py:5-135`

---

## 3. Text Replacements, Theater Parsing, and Structural Filters (`procesador_texto.py`)

`procesador_texto.py` executes global text sanitization, regular expression dictionary substitution, book-specific override merging, and theatrical multi-voice script parsing.

### Key Functions and Data Flow

- **`_obtener_reparto_teatro_activo(obra_actual)`**: Combines active character definitions from `teatro.json` with per-book overrides in `libros_reglas.json`[backend/documento/procesador_texto.py43-56](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_texto.py#L43-L56)
- **`_aplicar_teatro_a_texto(texto, obra_actual)`**: Scans text for sniper regex patterns matching character cues (e.g., `ROMEO:`), assigns designated voice identifiers, and injects persistent thread state [backend/documento/procesador_texto.py59-84](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_texto.py#L59-L84)
- **`aplicar_reemplazos(...)`**: Master orchestration function merging dictionaries, applying structural filters (parentheses, brackets, URLs, super/subscripts), and managing decimal reading protection [backend/documento/procesador_texto.py129-169](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_texto.py#L129-L169)

| Filter Flag | Target Regex / Rule | Description |
| --- | --- | --- |
| `chk-paren` | `r'\(.*?\)'` | Removes parenthetical content. |
| `chk-corch` | `r'\[.*?\]'` | Removes bracketed citations and notes. |
| `chk-urls` | `https?://\S+ ...` | Strips web addresses and domains. |
| Decimal Protection | `r'(\d)\.(\d)'` | Converts `36.5` to `36 punto 5` for TTS engines. |
| Superscripts | `r'[⁰¹²³⁴⁵⁶⁷⁸⁹]'` | Removes reference index superscripts. |

Sources: `backend/documento/procesador_texto.py:43-169`

---

## 4. Frontend Audio Filtering and Masking (`filtrosLectura.js`)

The frontend audio controller (`filtrosLectura.js`) applies real-time masking rules to skip parenthetical phrases, brackets, and URLs dynamically during playback without altering the underlying document state.

### Key Functions and Data Flow

- **`_leerFlagsMascaraParentesis()`**: Reads current UI checkbox states for URL, parenthesis, bracket, brace, and superscript filtering [web/js/motorAudio/filtrosLectura.js1-11](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/filtrosLectura.js#L1-L11)
- **`aplicarMascaraParentesis(listaOriginalPalabras)`**: Iterates through the word array, maintaining nesting depth counters for parentheses/brackets (`_abrirBloquesEnTexto` / `_cerrarBloquesEnTexto`), marking ignored tokens as `yaLeida = true`, and compiling the clean text string for audio rendering [web/js/motorAudio/filtrosLectura.js39-72](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/filtrosLectura.js#L39-L72)

[Flowchart Diagram]

Sources: `backend/documento/procesador_texto.py:129-169`, `web/js/motorAudio/filtrosLectura.js:39-72`

---

## 5. End-to-End Processing Architecture

The following diagram bridges the high-level natural language space with concrete code entities across the processing pipeline.

[Flowchart Diagram]

Sources: `backend/documento/procesador_columnas.py:173-175()`, `backend/documento/procesador_segmentacion.py:5-31()`, `backend/documento/procesador_texto.py:59-84()`, `backend/documento/procesador_texto.py:129-169()`, `web/js/motorAudio/filtrosLectura.js:39-72()`, `web/js/visor/canvasRenderer.js:26-44()`

---

# 3.4-Search-and-Import-Sources

# Search and Import Sources
Relevant source files
- [backend/documento/gestor_fuentes.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_fuentes.py)
- [backend/estudio/servidor_extension.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servidor_extension.py)
- [backend/estudio/web_reader.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/web_reader.py)
- [web/componentes/modales/lanzador.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/modales/lanzador.html)
- [web/css/core/base.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/core/base.css)
- [web/css/features/pdf-editor-ocr.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/pdf-editor-ocr.css)
- [web/css/ui/controls.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/ui/controls.css)
- [web/js/ia/tiendaOllama.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/ia/tiendaOllama.js)
- [web/js/modulos/diccionario.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/diccionario.js)
- [web/js/modulos/teatro.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/teatro.js)
- [web/js/modulos/tiendaVoces.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/tiendaVoces.js)
- [web/js/navegacion/buscadorPDF.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/buscadorPDF.js)
- [web/js/navegacion/webReader.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/webReader.js)

This page covers the technical architecture and implementation details for finding content within documents, importing web pages and text via the Web Reader, communicating with browser extensions, and capturing screen data.

---

### 3.4.1 PDF Text Search Engine and Highlighting

The text search subsystem bridges the frontend search UI (`buscadorPDF.js`) with backend text matching routines. When a user enters a query, `ejecutarBusquedaPDF()` validates the query length and invokes the Python backend RPC function `eel.buscar_texto_avanzado(query)`[web/js/navegacion/buscadorPDF.js51-67](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/buscadorPDF.js#L51-L67)

Once results are returned, the client builds a global match list `window._busquedaListaGlobal`, indexes matches by page in `window.busquedaResultadosPorPagina`, and populates the sidebar item list with click handlers that trigger direct page navigation and smooth scrolling via `_scrollAResultadoBusqueda()`[web/js/navegacion/buscadorPDF.js82-117](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/buscadorPDF.js#L82-L117)

```

```

Sources: [web/js/navegacion/buscadorPDF.js1-144](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/buscadorPDF.js#L1-L144)

---

### 3.4.2 Web Reader and URL/Text Import Pipeline

The Web Reader subsystem enables users to import live web pages or raw text snippets into LiraLoud as generated PDF documents.

The frontend controller `webReader.js` handles user interaction inside the Launcher modal (`lanzador.html`), capturing target URLs via `ejecutarImportarURL()` and invoking the Python RPC bridge function `eel.importar_url_como_pdf(url)`[web/js/navegacion/webReader.js156-173](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/webReader.js#L156-L173)

On the backend, `backend/estudio/web_reader.py` processes the request. It attempts extraction using Playwright in an isolated subprocess, falling back to a custom `_ExtractorHTML` HTML parser and converting structured paragraphs into a clean PDF document using PyMuPDF (`fitz`) [backend/estudio/web_reader.py51-184](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/web_reader.py#L51-L184)

```

```

Sources: [web/js/navegacion/webReader.js1-184](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/webReader.js#L1-L184)[backend/estudio/web_reader.py1-207](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/web_reader.py#L1-L207)

---

### 3.4.3 Browser Extension Server

To support direct import actions from external browsers (Chrome and Edge), `backend/estudio/servidor_extension.py` implements a concurrent local HTTP server (`ThreadingHTTPServer`) listening on port `54321` (`PUERTO_EXTENSION`) [backend/estudio/servidor_extension.py19-30](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servidor_extension.py#L19-L30)

The server receives POST requests containing URL payloads or PDF binary streams, saves them into the temporary conversion directory (`TEMP_DIR`), and calls `enfocar_ventana_liraloud()` using Win32 API calls (`ctypes.windll.user32`) to bring the pywebview window to the foreground [backend/estudio/servidor_extension.py34-114](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servidor_extension.py#L34-L114)

```

```

Sources: [backend/estudio/servidor_extension.py1-172](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servidor_extension.py#L1-L172)

---

### 3.4.4 Screen Capture and Extrusion

LiraLoud allows region screen captures to extract text and graphics directly into notes or search buffers. The capture engine coordinates with frontend UI handlers (`capturaExtraccion.js`) and backend capture scripts (`captura_pantalla.py`) via RPC handlers (`dictado_rpc.py` / extraction manager) to snap active display regions and feed OCR pipelines.

Sources: [backend/estudio/servidor_extension.py1-30](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servidor_extension.py#L1-L30)

---

# 4-PDF-Viewer-and-Editor

# PDF Viewer and Editor
Relevant source files
- [backend/documento/procesador_texto.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_texto.py)
- [web/js/motorAudio/filtrosLectura.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/filtrosLectura.js)
- [web/js/navegacion/cuadroTexto.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/cuadroTexto.js)
- [web/js/navegacion/figurasPdf.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/figurasPdf.js)
- [web/js/navegacion/moverElementos.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/moverElementos.js)
- [web/js/navegacion/pdfEditorUtils.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfEditorUtils.js)
- [web/js/navegacion/soloLecturaRapida.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js)
- [web/js/visor/canvasEventos.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasEventos.js)
- [web/js/visor/canvasRenderer.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasRenderer.js)

## Purpose and Scope

The PDF Viewer and Editor subsystem provides the core visual interaction surface for LiraLoud. It handles high-performance page rendering via HTML5 `<canvas>`, a lightweight Edge-style read-only mode ([web/js/navegacion/soloLecturaRapida.js1-5](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js#L1-L5)), and an Acrobat-style in-place editing toolset for text boxes ([web/js/navegacion/cuadroTexto.js1-3](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/cuadroTexto.js#L1-L3)), vector shapes ([web/js/navegacion/figurasPdf.js1-3](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/figurasPdf.js#L1-L3)), element manipulation ([web/js/navegacion/moverElementos.js1-3](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/moverElementos.js#L1-L3)), and geometry coordinate projection ([web/js/navegacion/pdfEditorUtils.js1-3](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfEditorUtils.js#L1-L3)).

This parent page provides a high-level architectural overview of how the rendering, event handling, and editing modules cooperate. Detailed technical specifications are documented in the respective child pages.

---

## 4.1 Canvas Rendering and Events

The canvas rendering pipeline scales documents based on active zoom levels ([web/js/visor/canvasRenderer.js8-12](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasRenderer.js#L8-L12)), manages dynamic crops ([web/js/visor/canvasRenderer.js14-18](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasRenderer.js#L14-L18)), and draws active reading guides, karaoke highlights, vertical/horizontal layout cuts, and user-defined excluded zones ([web/js/visor/canvasRenderer.js26-155](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasRenderer.js#L26-L155)). Mouse event listeners ([web/js/visor/canvasEventos.js163-172](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasEventos.js#L163-L172)) intercept interactions to handle column resizing ([web/js/visor/canvasEventos.js49-62](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasEventos.js#L49-L62)), margin limit dragging ([web/js/visor/canvasEventos.js64-92](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasEventos.js#L64-L92)), and exclusion boundary manipulation ([web/js/visor/canvasEventos.js106-138](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasEventos.js#L106-L138)).

Title: Canvas Rendering and Mouse Event Architecture

[Flowchart Diagram]

Sources: `[web/js/visor/canvasRenderer.js:8-24]`, [web/js/visor/canvasEventos.js49-138](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasEventos.js#L49-L138)

For full implementation details, see [Canvas Rendering and Events](/jpgm25342-hub/LiraLoud/4.1-canvas-rendering-and-events).

---

## 4.2 Fast Read-Only Mode

Fast Read-Only Mode ([web/js/navegacion/soloLecturaRapida.js1-5](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js#L1-L5)) offers a lightweight, Edge-style reading experience that displays native text layers over the rendered canvas. It dynamically generates transparent word span overlays ([web/js/navegacion/soloLecturaRapida.js79-99](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js#L79-L99)) while maintaining strict synchronization with `datosPagina` and memory layouts. The layer automatically adjusts its interactivity based on whether editing tools are active (`[web/js/navegacion/soloLecturaRapida.js:12-21]`, [web/js/navegacion/soloLecturaRapida.js29-35](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js#L29-L35)), ensuring smooth transitions into text selection or zen reading modes.

Sources: [web/js/navegacion/soloLecturaRapida.js1-140](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js#L1-L140)

For full implementation details, see [Fast Read-Only Mode](/jpgm25342-hub/LiraLoud/4.2-fast-read-only-mode).

---

## 4.3 In-Place Text Editing

In-place text editing bridges visual canvas coordinates with backend layout definitions. Projection utilities ([web/js/navegacion/pdfEditorUtils.js36-68](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfEditorUtils.js#L36-L68)) convert between PDF coordinate spaces and visual canvas pixels to position floating text boxes ([web/js/navegacion/cuadroTexto.js100-118](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/cuadroTexto.js#L100-L118)) and edit annotations. The system manages state transitions across popups and toolbars while committing modifications back to the document layout pipeline.

Sources: `[web/js/navegacion/pdfEditorUtils.js:25-80]`, [web/js/navegacion/cuadroTexto.js100-135](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/cuadroTexto.js#L100-L135)

For full implementation details, see [In-Place Text Editing](/jpgm25342-hub/LiraLoud/4.3-in-place-text-editing).

---

## 4.4 Shapes, Images and Element Manipulation

The shapes and element manipulation subsystem allows users to draw vector graphics (rectangles, circles, ovals, and arrows) ([web/js/navegacion/figurasPdf.js1-3](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/figurasPdf.js#L1-L3)) and reposition floating images or text blocks ([web/js/navegacion/moverElementos.js1-3](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/moverElementos.js#L1-L3)). It implements interactive resize handles ([web/js/navegacion/pdfEditorUtils.js142-169](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfEditorUtils.js#L142-L169)), rotation tracking, and context menus to mutate element bounds persistently.

Title: PDF Editor Tools and Coordinate Projection

[Flowchart Diagram]

Sources: `[web/js/navegacion/figurasPdf.js:138-152]`, [web/js/navegacion/pdfEditorUtils.js36-80](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfEditorUtils.js#L36-L80)

For full implementation details, see [Shapes, Images and Element Manipulation](/jpgm25342-hub/LiraLoud/4.4-shapes-images-and-element-manipulation).

---

## 4.5 Fonts and Editor Styling

Visual presentation across overlays, floating toolbars, resize handles, and text selection layers is governed by dedicated style sheets (`pdf-editor-ocr.css`). Concurrently, the backend font management engine (`gestor_fuentes.py`) handles font cataloging, remote downloading, and validation to ensure fidelity when rendering edited text layers.

Sources: `[web/js/navegacion/soloLecturaRapida.js:50-77]`, [web/js/navegacion/cuadroTexto.js108-116](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/cuadroTexto.js#L108-L116)

For full implementation details, see [Fonts and Editor Styling](/jpgm25342-hub/LiraLoud/4.5-fonts-and-editor-styling).

---

# 4.1-Canvas-Rendering-and-Events

# Canvas Rendering and Events
Relevant source files
- [backend/documento/procesador_texto.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_texto.py)
- [web/js/motorAudio/filtrosLectura.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/filtrosLectura.js)
- [web/js/navegacion/cuadroTexto.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/cuadroTexto.js)
- [web/js/navegacion/pdfCargaPagina.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfCargaPagina.js)
- [web/js/navegacion/pdfLayoutCortes.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfLayoutCortes.js)
- [web/js/navegacion/pdfManager.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfManager.js)
- [web/js/visor/canvasEventos.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasEventos.js)
- [web/js/visor/canvasRenderer.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasRenderer.js)
- [web/js/visor/zonasExcluidas.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/zonasExcluidas.js)

## Purpose and Scope

This section details the core HTML5 Canvas rendering engine and event-handling architecture used to display and interact with PDF documents in LiraLoud. It covers the primary rendering loop (`canvasRenderer.js`), coordinate projection, layout cutting tools (vertical/horizontal cuts), user-defined excluded zones (`zonasExcluidas.js`), and document pipeline managers (`pdfManager.js`, `pdfCargaPagina.js`, `pdfLayoutCortes.js`).

Sources: `web/js/visor/canvasRenderer.js`[web/js/visor/canvasRenderer.js1-270](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasRenderer.js#L1-L270)`web/js/visor/canvasEventos.js`[web/js/visor/canvasEventos.js1-619](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasEventos.js#L1-L619)`web/js/navegacion/pdfManager.js`[web/js/navegacion/pdfManager.js1-217](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfManager.js#L1-L217)`web/js/navegacion/pdfCargaPagina.js`[web/js/navegacion/pdfCargaPagina.js1-430](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfCargaPagina.js#L1-L430)`web/js/navegacion/pdfLayoutCortes.js`[web/js/navegacion/pdfLayoutCortes.js1-222](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfLayoutCortes.js#L1-L222)`web/js/visor/zonasExcluidas.js`[web/js/visor/zonasExcluidas.js1-208](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/zonasExcluidas.js#L1-L208)

---

## 1. Canvas Rendering Engine (`canvasRenderer.js`)

The rendering engine is responsible for painting the document image retrieved from the Python backend, along with overlay indicators such as active reading guides, karaoke sync blocks, tutorial markers, and interactive layout elements (vertical/horizontal cutting lines).

### Core Rendering Pipeline

- **Canvas Sizing and Scaling**: `_configurarDimensionesYRecorteCanvas()` sets the HTML canvas dimensions (`canvas.width`, `canvas.height`) based on `datosPagina.ancho_img` and `datosPagina.alto_img`, applying the active user zoom scale (`nivelZoomPDF`) via CSS styles [web/js/visor/canvasRenderer.js8-24](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasRenderer.js#L8-L24)
- **Reading Guides & Karaoke**: `_dibujarGuiaOracionCanvas()` renders semi-transparent background boxes over active sentences or bounding boxes [web/js/visor/canvasRenderer.js26-44](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasRenderer.js#L26-L44)`_dibujarKaraokeCanvas()` handles real-time word-level or CJK character-level progress highlighting based on `_obtenerProgresoKaraoke()`[web/js/visor/canvasRenderer.js46-78](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasRenderer.js#L46-L78)
- **Layout Overlays**: `_dibujarCortesVerticalesCanvas()` draws vertical column dividers and interactive selection handles (`V`, `V_TOP`, `V_BOTTOM`) scaled by zoom factor `z`[web/js/visor/canvasRenderer.js140-155](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasRenderer.js#L140-L155)

```

```

Sources: `web/js/visor/canvasRenderer.js`[web/js/visor/canvasRenderer.js1-270](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasRenderer.js#L1-L270)

---

## 2. Document Pipeline and Page Lifecycle Management

Document loading, layout state persistence, and pagination are controlled across three specialized manager scripts.

### Document Initialization (`pdfManager.js`)

When a document is opened via `abrirDocumentoDesdeRuta(ruta)`, the backend initializes a `fitz.open` context, clears search highlights, and resets layout state containers (`cortesV`, `limitesH`, `zonasExcluidas`) [web/js/navegacion/pdfManager.js41-84](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfManager.js#L41-L84) It then retrieves persisted user progress and layout overrides from local storage or backend state [web/js/navegacion/pdfManager.js89-124](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfManager.js#L89-L124)

### Page Loading and Fast Quick-View (`pdfCargaPagina.js`)

Page transitions use an incrementing token counter (`tokenCargaActual`) to prevent race conditions during rapid page flipping:

- `_iniciarVistaRapidaPagina()` requests a low-latency rasterized thumbnail preview from Python via `eel.obtener_vista_rapida_pagina()`[web/js/navegacion/pdfCargaPagina.js93-108](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfCargaPagina.js#L93-L108)
- `_iniciarLayoutIAPagina()` asynchronously queries `eel.autodetectar_layout_pagina()` to auto-segment columns and margins using RapidOCR/layout models [web/js/navegacion/pdfCargaPagina.js110-133](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfCargaPagina.js#L110-L133)

### Layout Cutting and Adjustments (`pdfLayoutCortes.js`)

Users can dynamically modify document structures:

- **Vertical Cuts**: `agregarCorteV()` introduces new column separators, triggering `_aplicarMutacionCortesV()` to re-initialize horizontal boundaries and request a layout recalculation (`recalcularLayoutPaginaActual()`) [web/js/navegacion/pdfLayoutCortes.js83-92](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfLayoutCortes.js#L83-L92)
- **Horizontal Limits**: `restablecerLimitesHorizontales()` resets row clipping boundaries per column segment [web/js/navegacion/pdfLayoutCortes.js129-154](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfLayoutCortes.js#L129-L154)

```

```

Sources: `web/js/navegacion/pdfManager.js`[web/js/navegacion/pdfManager.js41-124](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfManager.js#L41-L124)`web/js/navegacion/pdfCargaPagina.js`[web/js/navegacion/pdfCargaPagina.js5-133](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfCargaPagina.js#L5-L133)`web/js/navegacion/pdfLayoutCortes.js`[web/js/navegacion/pdfLayoutCortes.js41-154](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfLayoutCortes.js#L41-L154)

---

## 3. Mouse Handling and Event Routing (`canvasEventos.js`, `zonasExcluidas.js`)

All interactions on the PDF viewer canvas are managed by mouse event listeners (`mousedown`, `mousemove`, `mouseup`) bound in `canvasEventos.js`.

### Coordinate Projection

`_obtenerCoordsCanvasEvento(e)` maps screen client coordinates (`e.clientX`, `e.clientY`) relative to the canvas DOM bounding rect back into internal PDF coordinate space (`pdfX`, `pdfY`) factoring in zoom scaling `z`[web/js/visor/canvasEventos.js10-16](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasEventos.js#L10-L16)

### Hit Detection and Dragging

- **Vertical Cut Hits**: `_detectarHitCorteV(x, y, z, vis)` evaluates proximity to vertical cut coordinates and top/bottom handles (`V_TOP`, `V_BOTTOM`, `V`), returning the correct cursor style (`col-resize` or `row-resize`) [web/js/visor/canvasEventos.js49-62](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasEventos.js#L49-L62)
- **Horizontal Limit Hits**: `_detectarHitLimiteH(x, y, z, vis)` scans column boundaries to detect top and bottom horizontal row limits [web/js/visor/canvasEventos.js64-92](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasEventos.js#L64-L92)
- **Excluded Zones (`zonasExcluidas.js`)**: `_manejarMouseDownZonaExcluida()` captures `Alt + Click` gestures to create new exclusion regions, or delegates to `_evaluarInteraccionZonaIndividual()` to handle resizing, moving, or deleting existing exclusion boxes [web/js/visor/canvasEventos.js106-138](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasEventos.js#L106-L138)[web/js/visor/zonasExcluidas.js148-187](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/zonasExcluidas.js#L148-L187)
- **Visual Rendering**: `dibujarRecuadroExclusion()` paints exclusion regions with a 45-degree striped pattern, dashed borders, interactive handles, and a delete button (`_dibujarBotonEliminarExclusion`) [web/js/visor/zonasExcluidas.js127-143](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/zonasExcluidas.js#L127-L143)

Sources: `web/js/visor/canvasEventos.js`[web/js/visor/canvasEventos.js1-172](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasEventos.js#L1-L172)`web/js/visor/zonasExcluidas.js`[web/js/visor/zonasExcluidas.js1-187](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/zonasExcluidas.js#L1-L187)

---

# 4.2-Fast-Read-Only-Mode

# Fast Read-Only Mode
Relevant source files
- [web/css/ui/zen-mode.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/ui/zen-mode.css)
- [web/js/navegacion/figurasPdf.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/figurasPdf.js)
- [web/js/navegacion/moverElementos.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/moverElementos.js)
- [web/js/navegacion/pdfEditorUtils.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfEditorUtils.js)
- [web/js/navegacion/soloLecturaRapida.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js)

## Purpose and Scope

This page details the implementation of LiraLoud's Fast Read-Only Mode, managed primarily via `web/js/navegacion/soloLecturaRapida.js`. This mode provides an Edge-style lightweight PDF viewing experience by rendering a native, selectable HTML text layer directly over the canvas viewer (`#lienzo-pdf`). It bypasses heavy Text-to-Speech (TTS) pipeline initialization while retaining full synchronization with `datosPagina`, `memoriaLayout`, and the main drawing loop `dibujar()`, enabling seamless text selection (`Ctrl+C`), PDF search, zooming, and compatibility with the in-place editing toolset.

Sources: [web/js/navegacion/soloLecturaRapida.js1-5](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js#L1-L5)

---

## Architecture and Data Flow

The Fast Read-Only Mode architecture maps user interactions and toggle events to DOM layer manipulations and layout synchronizations.

```

```

Sources: [web/js/navegacion/soloLecturaRapida.js111-140](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js#L111-L140)

---

## Native Text Layer Generation and Bounding Box Projection

When a document page is rendered, the reader extracts individual word bounding boxes (`bbox`) from page data structures. `soloLecturaRapida.js` converts these relative coordinates into absolute CSS pixel offsets inside a transparent, selectable HTML text overlay.

The function `_crearSpanPalabraSoloLectura(p, escala)` computes the exact positioning and font sizing for each word:

- Extracts `x0, y0, x1, y1` from the word bounding box array `p.bbox`[web/js/navegacion/soloLecturaRapida.js80-83](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js#L80-L83)
- Scales coordinates using the current page zoom level and base scale factor [web/js/navegacion/soloLecturaRapida.js124-125](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js#L124-L125)
- Generates an absolute `<span>` element with `color: transparent` and `white-space: pre` to preserve native text selection behavior while keeping the underlying canvas pixels visible [web/js/navegacion/soloLecturaRapida.js85-97](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js#L85-L97)

```

```

Sources: [web/js/navegacion/soloLecturaRapida.js79-109](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js#L79-L109)[web/js/navegacion/soloLecturaRapida.js124-125](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js#L124-L125)

---

## Interaction Toggles and Editing Tool Compatibility

Fast Read-Only Mode dynamically adjusts its DOM interaction state depending on whether editing tools (such as the highlighter, eraser, text boxes, or shape tools) are active. This prevents text selection interference when drawing or annotating.

The state synchronization logic is governed by the following functions:

- `_hayHerramientaEdicionActivaSoloLectura()`: Evaluates global editing flags (`window.modoSubrayadorActivo`, `window.modoBorradorActivo`, `window.modoEditorTextoActivo`, `window.modoCuadroTextoActivo`, `window.modoMoverElementosActivo`, `window.modoFigurasActivo`) [web/js/navegacion/soloLecturaRapida.js12-21](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js#L12-L21)
- `_aplicarInteractividadCapaTexto(capa, herramientaActiva)`: Configures CSS pointer events and user selection properties (`pointer-events: none/auto`, `user-select: none/text`) based on active tool presence [web/js/navegacion/soloLecturaRapida.js29-35](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js#L29-L35)
- `window.actualizarEstadoInteractivoCapaSoloLectura()`: Public entry point to refresh the text layer interactivity and synchronize cursor states [web/js/navegacion/soloLecturaRapida.js37-48](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js#L37-L48)

Sources: [web/js/navegacion/soloLecturaRapida.js12-48](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js#L12-L48)

---

## Zen Mode Integration and UI Transitions

Fast Read-Only mode integrates closely with LiraLoud's Zen (minimalist) mode layout. Through style definitions in `zen-mode.css`, when `body.modo-minimalista` is active, the read-only mode button `#btn-solo-lectura` can either remain as an absolute floating control on the top-left or integrate directly into the streamlined top bar via `.zen-unir-solo-lectura` rules [web/css/ui/zen-mode.css38-70](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/ui/zen-mode.css#L38-L70)

Transition handlers such as `_prepararTransicionSoloLectura(num)` ensure that active TTS playback is halted (`detenerLectura()`), search highlights are cleared, and any active text editor layers are safely closed and cleared before switching pages or modes [web/js/navegacion/soloLecturaRapida.js142-166](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js#L142-L166)

Sources: [web/js/navegacion/soloLecturaRapida.js142-166](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js#L142-L166)[web/css/ui/zen-mode.css38-70](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/ui/zen-mode.css#L38-L70)

---

# 4.3-In-Place-Text-Editing

# In-Place Text Editing
Relevant source files
- [backend/documento/edicion_pdf/geometria.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/edicion_pdf/geometria.py)
- [backend/documento/edicion_pdf/layout_texto.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/edicion_pdf/layout_texto.py)
- [backend/documento/gestor_documento_rpc.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py)
- [web/js/modulos/pdfEditorCursores.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/pdfEditorCursores.js)
- [web/js/navegacion/editorTexto.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTexto.js)
- [web/js/navegacion/editorTextoFuentes.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTextoFuentes.js)
- [web/js/navegacion/editorTextoPopup.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTextoPopup.js)

## Purpose and Scope

This page details the implementation of LiraLoud's Acrobat-style in-place text editing subsystem. This feature allows users to directly select, edit, reflow, and restyle existing text blocks within PDF documents, backed by PyMuPDF geometric analysis and a rich client-side formatting popup.

The scope covers frontend interaction controllers (`editorTexto.js`, `editorTextoPopup.js`, `editorTextoFuentes.js`) [web/js/navegacion/editorTexto.js1-160](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTexto.js#L1-L160) cursor management (`pdfEditorCursores.js`) [web/js/modulos/pdfEditorCursores.js1-111](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/pdfEditorCursores.js#L1-L111) and backend geometric projection, layout reflow, and text replacement engines (`edicion_pdf/geometria.py`, `edicion_pdf/layout_texto.py`) [backend/documento/edicion_pdf/geometria.py1-136](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/edicion_pdf/geometria.py#L1-L136)[backend/documento/edicion_pdf/layout_texto.py1-174](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/edicion_pdf/layout_texto.py#L1-L174)

---

## 1. Frontend Interaction and Editor Shell

The in-place editing workflow is initiated by toggling `toggleModoEditorTexto(activo)` in `editorTexto.js`[web/js/navegacion/editorTexto.js53-88](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTexto.js#L53-L88) When activated, it deactivates conflicting reading or markup modes via `_desactivarOtrosModosEditor()`[web/js/navegacion/editorTexto.js24-33](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTexto.js#L24-L33) and creates an interactive overlay layer (`lira-pdf-text-editor-layer`).

### Key Frontend Modules

- **`editorTexto.js`**: Controls the editor lifecycle, fetches text bounding boxes from the backend via `eel.obtener_bloques_texto_pagina`, and manages click overlays (`bbox-overlay`) [web/js/navegacion/editorTexto.js90-138](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTexto.js#L90-L138)
- **`editorTextoPopup.js`**: Generates the floating draggable popup (`_crearDOMPopupEditorTexto`), containing format toolbars, font family selectors, size inputs, color pickers, and rich text spans [web/js/navegacion/editorTextoPopup.js5-125](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTextoPopup.js#L5-L125)
- **`editorTextoFuentes.js`**: Manages the font catalog (`cargarCatalogoFuentesEditor`), normalizes font names (`limpiarNombreFuenteJS`), computes color contrast (`calcularLuminanciaHex`), and handles dynamic font downloads [web/js/navegacion/editorTextoFuentes.js1-163](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTextoFuentes.js#L1-L163)
- **`pdfEditorCursores.js`**: Synchronizes dynamic CSS cursors (`text`, `default`, `grab`) depending on the active tool priority [web/js/modulos/pdfEditorCursores.js45-61](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/pdfEditorCursores.js#L45-L61)

[Flowchart Diagram]

*Sources: [web/js/navegacion/editorTexto.js24-138](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTexto.js#L24-L138)[web/js/navegacion/editorTextoPopup.js5-125](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTextoPopup.js#L5-L125)[web/js/modulos/pdfEditorCursores.js45-61](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/pdfEditorCursores.js#L45-L61)*

---

## 2. Coordinate Projection and Canvas Mapping

To render precise interactive overlays over PDF canvas elements, LiraLoud projects PDF space bounding boxes (`bboxPdf`) into browser pixel coordinates using scale and zoom factors.

The projection context is resolved via `_obtenerContextoProyeccionEditor()`[web/js/navegacion/editorTexto.js140-152](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTexto.js#L140-L152) and converted using `calcRectCanvas(bboxPdf)`[web/js/navegacion/editorTexto.js154-160](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTexto.js#L154-L160) which factors in container scaling, page zoom levels, and layout metrics.

[Flowchart Diagram]

*Sources: [web/js/navegacion/editorTexto.js140-160](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTexto.js#L140-L160)*

---

## 3. Backend Layout Analysis and Text Reflow

When text modifications are submitted, the backend (`edicion_pdf`) processes the geometric layout and reflows paragraph text within its bounding box boundaries.

### Geometric Analysis (`geometria.py`)

- `_extraer_geometria_drawings_detallada(page)`: Extracts vertical and horizontal vector segments, table cells, and filled rectangles to establish text boundaries [backend/documento/edicion_pdf/geometria.py43-87](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/edicion_pdf/geometria.py#L43-L87)
- `limitar_rect_a_vecinos(page, rect_deseado, bbox_original_linea)`: Constrains target rectangles against neighboring text blocks and vector lines to prevent text collisions [backend/documento/edicion_pdf/geometria.py103-135](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/edicion_pdf/geometria.py#L103-L135)

### Text Layout and Wrapping (`layout_texto.py`)

- `_envolver_parrafo_texto(...)`: Word-wraps paragraph text to fit within specified maximum line widths (`ancho_max`), supporting character-level breaking when necessary [backend/documento/edicion_pdf/layout_texto.py33-64](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/edicion_pdf/layout_texto.py#L33-L64)
- `_normalizar_un_span(...)`: Validates font properties, point sizes, colors, and formatting flags (bold, italic, underline) before redrawing [backend/documento/edicion_pdf/layout_texto.py102-137](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/edicion_pdf/layout_texto.py#L102-L137)

[Flowchart Diagram]

*Sources: [backend/documento/edicion_pdf/geometria.py43-135](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/edicion_pdf/geometria.py#L43-L135)[backend/documento/edicion_pdf/layout_texto.py33-87](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/edicion_pdf/layout_texto.py#L33-L87)*

---

## 4. End-to-End Data Flow

The complete flow from user click to backend PDF modification involves synchronous RPC bridges and geometry recalculations.

[Flowchart Diagram]

*Sources: [backend/documento/gestor_documento_rpc.py47-48](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L47-L48)[web/js/navegacion/editorTexto.js90-138](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTexto.js#L90-L138)[web/js/navegacion/editorTextoPopup.js5-125](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTextoPopup.js#L5-L125)[backend/documento/edicion_pdf/layout_texto.py67-87](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/edicion_pdf/layout_texto.py#L67-L87)*

---

# 4.4-Shapes,-Images-and-Element-Manipulation

# Shapes, Images and Element Manipulation
Relevant source files
- [backend/documento/edicion_pdf/layout_subrayados.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/edicion_pdf/layout_subrayados.py)
- [backend/documento/elementos_pdf/imagenes.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/elementos_pdf/imagenes.py)
- [web/js/navegacion/figurasPdf.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/figurasPdf.js)
- [web/js/navegacion/figurasPdfDibujo.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/figurasPdfDibujo.js)
- [web/js/navegacion/menuContextualElementos.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/menuContextualElementos.js)
- [web/js/navegacion/moverElementos.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/moverElementos.js)
- [web/js/navegacion/moverElementosAcciones.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/moverElementosAcciones.js)
- [web/js/navegacion/pdfEditorUtils.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/pdfEditorUtils.js)
- [web/js/navegacion/soloLecturaRapida.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/soloLecturaRapida.js)
- [web/js/navegacion/subrayador.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/subrayador.js)

## Purpose and Scope

This page covers the architecture, data flow, and implementation details of LiraLoud's advanced PDF editing toolsets: geometric shape insertion (`figurasPdf.js`, `figurasPdfDibujo.js`), interactive element positioning and transformation (`moverElementos.js`, `moverElementosAcciones.js`), context-sensitive element management (`menuContextualElementos.js`), backend vector/raster image operations (`elementos_pdf/imagenes.py`), structural text underline analysis (`layout_subrayados.py`), and the highlighter/eraser tools integrated with read-only view layers (`subrayador.js`, `soloLecturaRapida.js`).

---

## 1. Shapes Engine and Drawing Tools

The shape creation module allows users to draw rectangles, circles, ovals, and arrows, as well as crop image selections directly onto the PDF canvas. It manages real-time preview overlays and persists changes via RPC calls.

- **`web/js/navegacion/figurasPdf.js`**: Initializes state flags (`window.modoFigurasActivo`, `window.tipoFiguraSeleccionada`), registers drawing toolbars, handles interactive resize bounds, and hooks into the canvas rendering cycle via `instalarHookDibujar()` [web/js/navegacion/figurasPdf.js:122-136] to keep shape bounding boxes synchronized during zoom or page transitions.
- **`web/js/navegacion/figurasPdfDibujo.js`**: Manages mouse-down, drag-move, and mouse-up event dispatchers on the visor container. It calculates real-time preview dimensions via `actualizarPreview()` [web/js/navegacion/figurasPdfDibujo.js:61-121] and handles arrow snapping (`_calcularPuntoSnapFlecha`) [web/js/navegacion/figurasPdfDibujo.js:49-59] and area cropping (`_recortarZonaComoImagenPdf`) [web/js/navegacion/figurasPdfDibujo.js:162-162].

```

```

*Sources: `web/js/navegacion/figurasPdf.js`, `web/js/navegacion/figurasPdfDibujo.js`*

---

## 2. Element Manipulation & Transformation

Movable elements (images and FreeText annotations) are controlled on the frontend using dedicated bounding box overlay layers, transformation handles, and conversion utilities.

- **`web/js/navegacion/moverElementos.js`**: Establishes `window.modoMoverElementosActivo`, manages element selection states (`elementoSeleccionadoId`), renders 8 resize handles (`HANDLES`) [web/js/navegacion/moverElementos.js:11], and implements free rotation interaction with real-time angle badge updates.
- **`web/js/navegacion/moverElementosAcciones.js`**: Implements asynchronous mutation wrappers (`_ejecutarMutacionElementoPdf`) [web/js/navegacion/moverElementosAcciones.js:44-60] that trigger backend RPCs such as `mover_elemento_pdf`, `redimensionar_elemento_pdf`, `reemplazar_imagen_pdf`, `rotar_imagen_pdf`, `eliminar_elemento_pdf`, and `cambiar_capa_elemento_rpc`, alongside undo management (`ejecutarDeshacerMoverElementos`) [web/js/navegacion/moverElementosAcciones.js:140-165].
- **`web/js/navegacion/pdfEditorUtils.js`**: Provides core geometry and coordinate projection helpers between the visual DOM Canvas and PDF point space (`proyectarPdfACanvas`, `proyectarCanvasAPdf`, `calcularRectRedimensionado`) [web/js/navegacion/pdfEditorUtils.js:36-60, 142-157].

```

```

*Sources: `web/js/navegacion/moverElementos.js`, `web/js/navegacion/moverElementosAcciones.js`, `web/js/navegacion/pdfEditorUtils.js`*

---

## 3. Context Menu and Element Operations

When right-clicking or interacting with an element overlay, a context menu exposes targeted actions.

- **`web/js/navegacion/menuContextualElementos.js`**: Creates and manages `#menu-contextual-elementos` [web/js/navegacion/menuContextualElementos.js:6]. It populates context-specific options depending on whether the target element is an image or a text box, building cascading submenus for rotation angles via `construirSubmenu()` [web/js/navegacion/menuContextualElementos.js:100-131] and triggering image replacement via `reemplazarImagenElementoMover()` [web/js/navegacion/menuContextualElementos.js:139-142].

```

```

*Sources: `web/js/navegacion/menuContextualElementos.js`*

---

## 4. Backend Image and Element Processing

Image manipulations and document structure parsing are executed in the Python backend via dedicated PDF engine modules.

- **`backend/documento/elementos_pdf/imagenes.py`**: Handles low-level PDF image modifications. Key functions include `_reubicar_imagen()` [backend/documento/elementos_pdf/imagenes.py:39-91] (which extracts BGRA data, handles unrotated or rotated transforms via `_hornear_transform_bgra`, removes the old image instance, and inserts the updated stream or xref) and `insertar_imagen_pdf()` [backend/documento/elementos_pdf/imagenes.py:124-174].
- **`backend/documento/edicion_pdf/layout_subrayados.py`**: Detects, extracts, and splits text underlines in PDFs using PyMuPDF (`fitz`). It analyzes vector drawings via `_extraer_candidatos_subrayado_detalle()` [backend/documento/edicion_pdf/layout_subrayados.py:81-110], filters out table borders and vertical layout dividers (`_recopilar_segmentos_verticales`, `_segmento_toca_vertical`) [backend/documento/edicion_pdf/layout_subrayados.py:32-55], and builds character-level highlight masks (`_calcular_mascara_subrayado_chars`) [backend/documento/edicion_pdf/layout_subrayados.py:119-141].

```

```

*Sources: `backend/documento/elementos_pdf/imagenes.py`, `backend/documento/edicion_pdf/layout_subrayados.py`*

---

## 5. Highlighter, Eraser and Solo Lectura Integration

Interactive highlighting and erasing modify document highlights while coordinating closely with the fast read-only text layer.

- **`web/js/navegacion/subrayador.js`**: Manages `window.modoSubrayadorActivo` and `window.modoBorradorActivo`, sets custom SVG data cursors (`obtenerCursorSubrayador`, `obtenerCursorBorrador`) [web/js/navegacion/subrayador.js:8-15], coordinates color selection (`setSubrayadoColor`) [web/js/navegacion/subrayador.js:71-103], and deactivates conflicting editing modes (`_desactivarOtrosModosEdicionDesdeSubrayado`) [web/js/navegacion/subrayador.js:29-34].
- **`web/js/navegacion/soloLecturaRapida.js`**: Implements the Edge-style fast read-only text layer (`sincronizarCapaTextoSoloLectura`) [web/js/navegacion/soloLecturaRapida.js:111-140]. It dynamically checks active editing tools via `_hayHerramientaEdicionActivaSoloLectura()` [web/js/navegacion/soloLecturaRapida.js:12-21] and toggles text layer interactivity (`actualizarEstadoInteractivoCapaSoloLectura`) [web/js/navegacion/soloLecturaRapida.js:37-48] so that native text selection coexists cleanly with the highlighter and shape toolsets.

```

```

*Sources: `web/js/navegacion/subrayador.js`, `web/js/navegacion/soloLecturaRapida.js`*

---

# 4.5-Fonts-and-Editor-Styling

# Fonts and Editor Styling
Relevant source files
- [backend/documento/gestor_fuentes.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_fuentes.py)
- [web/css/features/pdf-editor-ocr.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/pdf-editor-ocr.css)
- [web/js/navegacion/webReader.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/webReader.js)

## Purpose and Scope

This page covers section 4.5 of the LiraLoud architecture: the backend font catalog, download, and validation subsystem (`backend/documento/gestor_fuentes.py`), and the frontend CSS stylesheet (`web/css/features/pdf-editor-ocr.css`) responsible for rendering interactive bounding box overlays, the Acrobat-style in-place text editor wrapper, drag handles, toolbars, and rich text contenteditable layers.

---

## 1. Font Catalog, Download, and Validation Engine (`gestor_fuentes.py`)

LiraLoud includes an offline-capable font management module that catalogues, downloads, validates, and embeds typography for PDF editing and text rendering.

### Catalog Definition and Structure

The backend maintains a static catalog mapping font families to their categories (`sans`, `serif`, `mono`, `display`, `handwriting`) and acquisition sources (`google_css2` or `liberation_tarball`).

- Catalog initialization: [backend/documento/gestor_fuentes.py26-60](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_fuentes.py#L26-L60)
- Catalog dictionary mapping: [backend/documento/gestor_fuentes.py50-59](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_fuentes.py#L50-L59)

| Family Name | Category | Source Type |
| --- | --- | --- |
| `Roboto`, `Open Sans`, `Lato` | `sans` | `google_css2` |
| `EB Garamond`, `Merriweather`, `Lora` | `serif` | `google_css2` |
| `Roboto Mono` | `mono` | `google_css2` |
| `Liberation Sans`, `Liberation Serif` | `sans` / `serif` | `liberation_tarball` |

Sources: [backend/documento/gestor_fuentes.py26-60](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_fuentes.py#L26-L60)

### Font Buffer Validation

Before writing any downloaded font to disk, `validar_buffer_fuente(buffer)` verifies its binary header against known TrueType/OpenType magic bytes (`_MAGIC_HEADERS`) and parses it using PyMuPDF (`fitz.Font`) to guarantee embeddability and prevent corruption.

- Validation function: [backend/documento/gestor_fuentes.py62-77](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_fuentes.py#L62-L77)
- Magic header definitions: [backend/documento/gestor_fuentes.py24](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_fuentes.py#L24-L24)

Sources: [backend/documento/gestor_fuentes.py24-77](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_fuentes.py#L24-L77)

### Google Fonts CSS2 Scraping and Atomic Storage

Google Fonts variants are dynamically resolved by querying Google's CSS2 endpoint, parsing `@font-face` blocks via regex (`_extraer_descargas_google_css2`), fetching raw TTF/OTF bytes, validating them, and executing an atomic write (`_guardar_fuente_atomica`) using a temporary `.tmp` file swap.

- Atomic saver: [backend/documento/gestor_fuentes.py80-95](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_fuentes.py#L80-L95)
- CSS2 extractor: [backend/documento/gestor_fuentes.py120-141](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_fuentes.py#L120-L141)
- Google downloader orchestrator: [backend/documento/gestor_fuentes.py144-187](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_fuentes.py#L144-L187)

Sources: [backend/documento/gestor_fuentes.py80-187](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_fuentes.py#L80-L187)

### Diagram: Font Acquisition and Validation Flow

[Flowchart Diagram]

Sources: [backend/documento/gestor_fuentes.py80-187](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_fuentes.py#L80-L187)

---

## 2. PDF Editor and OCR Styling (`pdf-editor-ocr.css`)

The stylesheet `web/css/features/pdf-editor-ocr.css` defines the visual appearance and interaction states of PDF overlays, the in-place text editing modal, resize handles, and toolbar controls.

### Bounding Box Overlays

Bounding boxes (`.bbox-overlay`) render interactive hit-targets over detected text regions on the canvas. Hovering over a bounding box transitions its background and border to highlight the target element.

- BBox overlay rules: [web/css/features/pdf-editor-ocr.css5-16](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/pdf-editor-ocr.css#L5-L16)

Sources: [web/css/features/pdf-editor-ocr.css5-16](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/pdf-editor-ocr.css#L5-L16)

### In-Place Editor Wrapper and Drag Handles

When an element is selected for editing, `.editor-wrapper` creates a floating container with a dark theme (`#161b22`), deep drop shadows, resize capabilities (`resize: both`), and a top drag bar (`.barra-superior` with `.drag-handle`).

- Editor wrapper: [web/css/features/pdf-editor-ocr.css18-30](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/pdf-editor-ocr.css#L18-L30)
- Bar and drag handle: [web/css/features/pdf-editor-ocr.css32-50](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/pdf-editor-ocr.css#L32-L50)

Sources: [web/css/features/pdf-editor-ocr.css18-50](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/pdf-editor-ocr.css#L18-L50)

### Toolbars and Format Controls

The `.editor-toolbar` container organizes font family selectors, number inputs, color pickers, and format buttons (`.editor-format-btn`). Active formatting buttons change background color to indicate toggle states.

- Toolbar layout: [web/css/features/pdf-editor-ocr.css114-119](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/pdf-editor-ocr.css#L114-L119)
- Select and input styling: [web/css/features/pdf-editor-ocr.css120-136](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/pdf-editor-ocr.css#L120-L136)
- Format button states: [web/css/features/pdf-editor-ocr.css157-174](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/pdf-editor-ocr.css#L157-L174)

Sources: [web/css/features/pdf-editor-ocr.css114-174](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/pdf-editor-ocr.css#L114-L174)

### ContentEditable Area

The `.editor-contenteditable` class provides a rich text editing viewport supporting live previews, custom line heights, and automatic text wrapping.

- Contenteditable rules: [web/css/features/pdf-editor-ocr.css192-206](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/pdf-editor-ocr.css#L192-L206)

Sources: [web/css/features/pdf-editor-ocr.css192-206](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/pdf-editor-ocr.css#L192-L206)

### Diagram: PDF In-Place Editor DOM and CSS Hierarchy

[Flowchart Diagram]

Sources: [web/css/features/pdf-editor-ocr.css5-206](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/pdf-editor-ocr.css#L5-L206)

---

# 5-Audio-and-Text-to-Speech-Engine

# Audio and Text-to-Speech Engine
Relevant source files
- [web/js/graficos/karaoke.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/graficos/karaoke.js)
- [web/js/modulos/ui.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ui.js)
- [web/js/motorAudio/bootstrap.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/bootstrap.js)
- [web/js/motorAudio/dspAudio.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/dspAudio.js)

## Purpose and Scope

This section provides an architectural overview of the Text-to-Speech (TTS) pipeline in LiraLoud. The subsystem coordinates text segmentation, hybrid neural engine synthesis (Kokoro and Piper), asynchronous audio streaming over the RPC bridge, client-side gapless playback via Web Audio API, real-time karaoke synchronization (`karaoke.js`), digital signal processing (DSP) filters, and voice catalog management.

As a parent page, this document outlines high-level component relationships. For exhaustive technical implementations, see the child pages:

- [Backend Synthesis and Streaming](/jpgm25342-hub/LiraLoud/5.1-backend-synthesis-and-streaming)
- [Frontend Playback, Karaoke and DSP](/jpgm25342-hub/LiraLoud/5.2-frontend-playback-karaoke-and-dsp)
- [Voices: Catalog, Store and Voice Lab](/jpgm25342-hub/LiraLoud/5.3-voices:-catalog-store-and-voice-lab)
- [Reading Filters and Theater Mode](/jpgm25342-hub/LiraLoud/5.4-reading-filters-and-theater-mode)
- [Export: MP3, Tracks and PDF](/jpgm25342-hub/LiraLoud/5.5-export:-mp3-tracks-and-pdf)

---

## 5.1 Backend Synthesis and Streaming

The backend TTS infrastructure manages synthesis execution across local neural engines such as Piper and Kokoro, handling multi-threaded rendering queues, prerendering tasks, and real-time audio chunk generation. Audio packets and time-aligned lyrics (`partitura`) are serialized and streamed asynchronously to the frontend.

For full implementation details, see [Backend Synthesis and Streaming](/jpgm25342-hub/LiraLoud/5.1-backend-synthesis-and-streaming).

Title: Backend Synthesis Pipeline

[Flowchart Diagram]

Sources: [web/js/motorAudio/dspAudio.js100-117](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/dspAudio.js#L100-L117)

---

## 5.2 Frontend Playback, Karaoke and DSP

The frontend audio layer manages execution flow through `karaoke.js` and `dspAudio.js`. When text playback is triggered via `_iniciarReproduccionPiperDiferida()`, the engine establishes an `AudioContext` [web/js/graficos/karaoke.js:116-157] and processes incoming raw audio chunks through an integrated Web Audio DSP pipeline complete with equalization profiles, compression, and gapless scheduling [web/js/motorAudio/dspAudio.js:56-180].

For full implementation details, see [Frontend Playback, Karaoke and DSP](/jpgm25342-hub/LiraLoud/5.2-frontend-playback-karaoke-and-dsp).

Title: Frontend Audio and Karaoke Pipeline

[Flowchart Diagram]

Sources: [web/js/graficos/karaoke.js116-157](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/graficos/karaoke.js#L116-L157)[web/js/motorAudio/dspAudio.js56-180](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/dspAudio.js#L56-L180)

---

## 5.3 Voices: Catalog, Store and Voice Lab

Voice management spans local discovery, remote synchronization, and voice cloning interfaces. The UI synchronizes browser and backend voice lists during startup handshakes (`llenarTodosLosSelectores`), allowing users to switch active voices dynamically through `cambiarVozLive()` while persisting master voice profiles [web/js/modulos/ui.js:12-73].

For full implementation details, see [Voices: Catalog, Store and Voice Lab](/jpgm25342-hub/LiraLoud/5.3-voices:-catalog-store-and-voice-lab).

Title: Voice Catalog Handshake Architecture

[Flowchart Diagram]

Sources: [web/js/modulos/ui.js12-47](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ui.js#L12-L47)

---

## 5.4 Reading Filters and Theater Mode

Text preprocessing rules and multi-voice casting pipelines condition sentences before they reach the synthesis layer. Filters remove unwanted markup, parenthetical notes, or URLs based on user configuration profiles constructed in `_construirConfigAjustesLectura()` [web/js/motorAudio/bootstrap.js:66-135], while Theater Mode allocates distinct voices to dialogue blocks.

For full implementation details, see [Reading Filters and Theater Mode](/jpgm25342-hub/LiraLoud/5.4-reading-filters-and-theater-mode).

Title: Reading Configuration and Filter Pipeline

[Flowchart Diagram]

Sources: [web/js/motorAudio/bootstrap.js66-135](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/bootstrap.js#L66-L135)

---

## 5.5 Export: MP3, Tracks and PDF

The export subsystem transforms rendered pages and synthetic audio streams into standalone assets. Dedicated Python modules (`exportador_audio.py`, `pistas_exporter.py`, and `exportador_texto.py`) coordinate multi-track stitching and metadata tagging triggered from the UI export controllers.

For full implementation details, see [Export: MP3, Tracks and PDF](/jpgm25342-hub/LiraLoud/5.5-export:-mp3-tracks-and-pdf).

Title: Export Execution Architecture

[Flowchart Diagram]

Sources: [web/js/motorAudio/bootstrap.js42-60](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/bootstrap.js#L42-L60)

---

# 5.1-Backend-Synthesis-and-Streaming

# Backend Synthesis and Streaming
Relevant source files
- [app_principal.pyw](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/app_principal.pyw)
- [backend/audio/motor_audio_tutorial.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/audio/motor_audio_tutorial.py)
- [backend/core/logger_config.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/logger_config.py)
- [backend/documento/docx_engine.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/docx_engine.py)
- [backend/documento/layout_engine.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/layout_engine.py)
- [backend/documento/ocr_engine.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/ocr_engine.py)
- [web/js/graficos/karaoke.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/graficos/karaoke.js)
- [web/js/modulos/ui.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ui.js)
- [web/js/motorAudio/dspAudio.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/dspAudio.js)

## Purpose and Scope

This section documents the Python backend Text-to-Speech (TTS) synthesis and real-time audio streaming pipeline in LiraLoud. It covers the modular architecture of `motor_audio` (encompassing synthesis, streaming, prerendering, and shared utilities), local neural TTS engines (`kokoro_engine` and `pocket_engine`), system-level audio ducking and volume management (`media_control`), and audio export RPC routines (`exportacion_rpc`).

---

## 1. Audio Motor Architecture (`motor_audio`)

The audio backend is structured around background worker threads initialized during application startup [app_principal.pyw:75-83] (`iniciar_fuerza_laboral`). The core orchestrator (`motor_audio`) coordinates text normalization, sentence queueing, background prerendering (the "pastelería/horno" pipeline), and chunk-based streaming to the frontend via the `eel` bridge [web/js/motorAudio/dspAudio.js:120-132].

### Architecture Overview

```

```

Sources: `app_principal.pyw:75-83`, `web/js/motorAudio/dspAudio.js:120-132`

---

## 2. Neural TTS Engines (`kokoro_engine` & `pocket_engine`)

Local speech generation relies on optimized ONNX Runtime inference engines:

- **`kokoro_engine`**: Manages multi-speaker vector style embeddings, phoneme tokenization, and block-based waveform generation. It supports zero-shot voice blending and local weights cached under `lira_db/voices/`.
- **`pocket_engine`**: A lightweight fallback engine optimized for low-latency synthesis and CPU-constrained environments.

The engines expose unified synthesis hooks invoked by the streaming dispatcher, returning raw PCM or compressed audio frames alongside word-level timestamp arrays (`partitura`) for visual karaoke synchronization [web/js/motorAudio/dspAudio.js:105-117].

Sources: `web/js/motorAudio/dspAudio.js:105-117`, `web/js/graficos/karaoke.js:127-157`

---

## 3. Streaming and Chunk Pipeline (`streaming`, `sintesis`, `prerender`)

Audio delivery uses a hybrid streaming model. The frontend polls or consumes chunks from the active reading session via `eel.obtener_chunk_audio()` [web/js/motorAudio/dspAudio.js:122].

### Chunk Routing Flow

```

```

Sources: `web/js/motorAudio/dspAudio.js:100-132`, `web/js/graficos/karaoke.js:127-157`

---

## 4. Media Control and Audio Ducking (`media_control`)

The `media_control` module interfaces with operating system audio APIs to manage background music or application volume levels while speech playback is active.

- **Ducking**: Automatically lowers OS-wide or media player volumes when `backend_trigger_duck()` is invoked [web/js/graficos/karaoke.js:146].
- **Restoration**: Ensures original volume states are properly restored upon closing the application or stopping playback [app_principal.pyw:143-146, app_principal.pyw:164-166].

Sources: `app_principal.pyw:143-146`, `app_principal.pyw:164-166`, `web/js/graficos/karaoke.js:146`

---

## 5. Export Operations (`exportacion_rpc`)

The `exportacion_rpc` module handles asynchronous background tasks for rendering whole documents or selected text ranges into standalone audio files (such as MP3 tracks or segmented chapter bundles). It coordinates with `motor_audio` to batch-synthesize sentences without blocking the main UI event loop.

Sources: `app_principal.pyw:75-80`, `web/js/modulos/ui.js:52-108`

---

# 5.2-Frontend-Playback,-Karaoke-and-DSP

# Frontend Playback, Karaoke and DSP
Relevant source files
- [web/js/graficos/karaoke.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/graficos/karaoke.js)
- [web/js/modulos/ui.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ui.js)
- [web/js/motorAudio/bootstrap.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/bootstrap.js)
- [web/js/motorAudio/bootstrapAjustesUI.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/bootstrapAjustesUI.js)
- [web/js/motorAudio/bootstrapInicio.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/bootstrapInicio.js)
- [web/js/motorAudio/dspAudio.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/dspAudio.js)

## Purpose and Scope

This section details the frontend audio execution path, encompassing real-time sequence playback, time-synced karaoke ("partitura"), gapless audio buffering via Web Audio API (`dspAudio.js`), voice selection fallback mechanics, and configuration bootstrap modules. These components orchestrate the translation of text chunks and audio streams arriving from backend engines into synchronized visual highlights and continuous audio playback.

Sources: `web/js/motorAudio/bootstrap.js:1-135`[web/js/motorAudio/bootstrap.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/bootstrap.js)`web/js/graficos/karaoke.js:1-158`[web/js/graficos/karaoke.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/graficos/karaoke.js)`web/js/motorAudio/dspAudio.js:1-180`[web/js/motorAudio/dspAudio.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/dspAudio.js)

---

## 1. Audio Bootstrap and UI Configuration Startup

The frontend audio and settings infrastructure initializes through modular bootstrap scripts that parse DOM inputs, restore user preferences, and load baseline assets.

- **DOM Helpers and Configuration Builders:**`web/js/motorAudio/bootstrap.js` provides utility functions such as `_leerDomCheck()`, `_leerDomValor()`, `_leerDomInt()`, and `_leerDomFloat()` to read configuration state safely from UI elements [web/js/motorAudio/bootstrap.js1-21](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/bootstrap.js#L1-L21) It aggregates all reading options via `_construirConfigAjustesLectura()`, capturing values like reading speed, pitch, pause length, and karaoke padding [web/js/motorAudio/bootstrap.js66-135](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/bootstrap.js#L66-L135)
- **UI State Restoration (`bootstrapAjustesUI.js`):** Functions like `_restaurarUIVozRecorteZoom()`, `_restaurarUIMargenYFiltrosTexto()`, and `_restaurarUIKokoroEqPiper()` restore sliders, checkmarks, and dynamic canvas adjustments upon startup [web/js/motorAudio/bootstrapAjustesUI.js5-152](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/bootstrapAjustesUI.js#L5-L152)
- **Initial Data Loading (`bootstrapInicio.js`):** Manages asynchronous startup phases, including reading tutorial status (`_cargarEstadoTutorialInicial()`), loading abbreviations and dictionaries (`_cargarDatosBaseInicial()`), and configuring voice languages and cloud provider keys [web/js/motorAudio/bootstrapInicio.js5-158](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/bootstrapInicio.js#L5-L158)

Sources: `web/js/motorAudio/bootstrap.js:1-135`[web/js/motorAudio/bootstrap.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/bootstrap.js)`web/js/motorAudio/bootstrapAjustesUI.js:1-152`[web/js/motorAudio/bootstrapAjustesUI.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/bootstrapAjustesUI.js)`web/js/motorAudio/bootstrapInicio.js:1-158`[web/js/motorAudio/bootstrapInicio.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/bootstrapInicio.js)

---

## 2. Karaoke, Solo-Lectura Mode and Playback Control (`karaoke.js`)

The `karaoke.js` module controls reading sessions, handles the "Solo-Lectura" (read-only) mode where voice synthesis is bypassed, resolves safe local voices under privacy constraints, and coordinates deferred streaming playback.

### Solo-Lectura Mode Transition

When `toggleModoSoloLectura(activo, silencioso)` is invoked, it toggles `window.modoSoloLecturaActivo`, updates button states (`_sincronizarUIBotonSoloLectura`), and executes UI transitions (`_aplicarTransicionSoloLectura`) that hide karaoke overlays and halt active speech tasks [web/js/graficos/karaoke.js10-76](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/graficos/karaoke.js#L10-L76)

### Voice Selection and Deferred Playback

- `_resolverVozSeguraParaLectura(vozForzada)` evaluates privacy constraints (`window.modoPrivacidadEstricta`) and automatically falls back to local neural voices (`_buscarPrimeraVozLocalEnSelect`) if an online model is restricted [web/js/graficos/karaoke.js84-114](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/graficos/karaoke.js#L84-L114)
- `_iniciarReproduccionPiperDiferida(texto, callback, vozForzada, esTransicionAutomatica)` halts prior streams, initializes the Web Audio context via `_asegurarAudioCtxParaLectura()`, signals backend ducking, and initiates hybrid streaming via `eel.iniciar_streaming_hibrido()`[web/js/graficos/karaoke.js116-157](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/graficos/karaoke.js#L116-L157)

Diagram: Karaoke and Solo-Lectura Execution Flow (Natural Language to Code Entity Space)

```

```

Sources: `web/js/graficos/karaoke.js:1-158`[web/js/graficos/karaoke.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/graficos/karaoke.js)

---

## 3. Gapless DSP Audio Pipeline (`dspAudio.js`)

The audio processing pipeline (`web/js/motorAudio/dspAudio.js`) manages raw audio chunks, gapless timing, lyrics/partitura synchronization, and Web Audio API filter/compression profiles.

### Packet Routing and Consumer Loop

- `initAudioContext()` establishes or resumes the global `audioCtx` instance [web/js/motorAudio/dspAudio.js56-64](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/dspAudio.js#L56-L64)
- `cicloConsumoPiper()` polls the backend periodically (`eel.obtener_chunk_audio()`) to retrieve raw audio packets or lyrics metadata [web/js/motorAudio/dspAudio.js119-132](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/dspAudio.js#L119-L132)
- `_enrutarPaquetePiper(paquete)` inspects packet types (`paquete.t`). It updates `window.partituraActual` when lyrics arrive, caches sample rates on `meta`, and dispatches raw audio buffers (`paquete.d`) to `procesarAudioRaw()`[web/js/motorAudio/dspAudio.js100-117](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/dspAudio.js#L100-L117)

### DSP Profiles and Studio Mode

The engine incorporates predefined equalizer and dynamic compression profiles for both Kokoro and Piper engines (`_PERFILES_DSP_KOKORO`, `_PERFILES_DSP_PIPER`), applying peaking filters, lowpass filters, and threshold/ratio compression parameters for studio-grade voice clarity [web/js/motorAudio/dspAudio.js151-180](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/dspAudio.js#L151-L180)

Diagram: Gapless Audio Stream Pipeline (Natural Language to Code Entity Space)

```

```

Sources: `web/js/motorAudio/dspAudio.js:1-180`[web/js/motorAudio/dspAudio.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/dspAudio.js)

---

## 4. Voice Control and Synchronization (`ui.js`)

The UI management module coordinates voice handshakes, real-time voice updates, and slider state bindings.

- **Voice Handshake (`llenarTodosLosSelectores`):** Gathers browser synthesis voices (`synth.getVoices()`), transmits them to Python, and builds a unified hybrid dropdown containing local and online options [web/js/modulos/ui.js12-47](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ui.js#L12-L47)
- **Live Voice Switching (`cambiarVozLive`):** Immediately halts physical audio, updates `vozPredeterminada`, persists the voice choice via `eel.guardar_voz_default()`, clears snapshot caches (`eel.limpiar_pasteleria()`), and re-triggers sentence playback using a session guillotine (`currentReadingSession += 10`) to ignore stale audio tasks [web/js/modulos/ui.js52-108](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ui.js#L52-L108)
- **Slider Synchronization (`sincronizarSlider` / `sincronizarInput`):** Binds range inputs (`rng-*`) to numeric configuration variables (`velocidadLectura`, `pitchLectura`, `pausaPunto`) with boundary validation [web/js/modulos/ui.js111-150](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ui.js#L111-L150)

Sources: `web/js/modulos/ui.js:1-182`[web/js/modulos/ui.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ui.js)

---

# 5.3-Voices-Catalog,-Store-and-Voice-Lab

# Voices: Catalog, Store and Voice Lab
Relevant source files
- [web/js/audio/gestorVoces.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/audio/gestorVoces.js)
- [web/js/audio/voiceLab.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/audio/voiceLab.js)
- [web/js/core/dialogos.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/dialogos.js)
- [web/js/core/i18n.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/i18n.js)
- [web/js/ia/tiendaOllama.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/ia/tiendaOllama.js)
- [web/js/modulos/combosLive.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/combosLive.js)
- [web/js/modulos/diccionario.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/diccionario.js)
- [web/js/modulos/exportadorMP3.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/exportadorMP3.js)
- [web/js/modulos/ocrManager.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ocrManager.js)
- [web/js/modulos/privacidad.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/privacidad.js)
- [web/js/modulos/teatro.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/teatro.js)
- [web/js/modulos/tiendaVoces.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/tiendaVoces.js)
- [web/js/navegacion/atajos.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/atajos.js)
- [web/js/navegacion/buscadorPDF.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/buscadorPDF.js)
- [web/js/zen-mode.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/zen-mode.js)

## Purpose and Scope

This page documents the voice management, discovery, and advanced synthesis laboratories of LiraLoud. It covers the Python RPC backend (`gestor_voces_rpc.py`, `voice_catalogue`, `voice_downloader`), the frontend voice marketplace (`tiendaVoces.js`), the advanced Voice Lab (`voiceLab.js` for Kokoro multi-voice blending and Pocket cloning), and the reactive UI controls (`gestorVoces.js` and `combosLive.js`).

---

## 1. Backend Voice Catalogs, Downloader, and RPC

The backend voice management subsystem handles discovering, downloading, and validating neural text-to-speech (TTS) models (primarily Piper ONNX models, Kokoro checkpoints, and Pocket voice clones) from repositories like Hugging Face.

- **`gestor_voces_rpc.py`**: Exposes Python RPC endpoints via Eel to list available local voices, fetch remote catalogs, and trigger background downloads.
- **`voice_catalogue.py`**: Manages metadata structures for voice profiles, language tags, sampling rates, and quality tiers.
- **`voice_downloader.py`**: Handles secure HTTPS downloads with progress tracking, token authentication for gated Hugging Face repositories, and local filesystem extraction into runtime voice directories.

Sources: `web/js/modulos/tiendaVoces.js:66-79`

---

## 2. Frontend Voice Store UI (`tiendaVoces.js`)

The voice store provides an interface for users to browse, search, filter, and install local TTS voices. It supports switching between tabs (`buscar` and `descargadas`) and engine types (`piper`, `kokoro`) [web/js/modulos/tiendaVoces.js30-51](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/tiendaVoces.js#L30-L51)

### Key Functions and State

- `window.abrirTiendaVoces()`: Opens the store modal, initializes backdrop binding, and loads token status and the voice catalog [web/js/modulos/tiendaVoces.js15-21](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/tiendaVoces.js#L15-L21)
- `window.cargarTiendaVoces()`: Fetches remote catalogs via `eel.obtener_catalogo_tienda_voces()`, falling back to a hardcoded local array if offline [web/js/modulos/tiendaVoces.js52-79](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/tiendaVoces.js#L52-L79)
- `window.guardarTokenHFTienda()` / `window.quitarTokenHFTienda()`: Manages Hugging Face user tokens for accessing gated voice repositories [web/js/modulos/tiendaVoces.js121-143](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/tiendaVoces.js#L121-L143)

[Flowchart Diagram]

Sources: `web/js/modulos/tiendaVoces.js:1-147`

---

## 3. Voice Lab: Kokoro Blending and Pocket Cloning (`voiceLab.js`)

The Voice Lab (`voiceLab.js`) allows advanced users to blend multiple Kokoro voice weights (`voz A`, `voz B`, `voz C`) and configure real-time audio equalization profiles.

### Blending and DSP Pipeline

- `_leerParametrosBlendKokoro()`: Extracts blend ratios, accents, expression parameters, and cadence multipliers from DOM inputs [web/js/audio/voiceLab.js55-71](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/audio/voiceLab.js#L55-L71)
- `reproducirMuestraPCM()`: Decodes base64 PCM chunks into an `AudioContext` buffer, applying peaking biquad filters for previewing (`estudio`, `cristalino`, `radio`) [web/js/audio/voiceLab.js112-156](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/audio/voiceLab.js#L112-L156)

[Flowchart Diagram]

Sources: `web/js/audio/voiceLab.js:1-160`

---

## 4. Voice Management & Reactive Combos (`gestorVoces.js` and `combosLive.js`)

To provide responsive selection across large voice catalogs, `combosLive.js` implements combobox filters with auto-completion, alias mapping, and smart DOM closing [web/js/modulos/combosLive.js56-138](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/combosLive.js#L56-L138)

### Combobox Utilities

- `abrirComboSelect(selectId)`: Expands a hidden select dropdown or list container [web/js/modulos/combosLive.js57-62](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/combosLive.js#L57-L62)
- `filtrarComboSelect(selectId, inputId, options)`: Filters option visibility based on query strings and optional alias datasets [web/js/modulos/combosLive.js64-87](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/combosLive.js#L64-L87)
- `seleccionarComboSelect(selectId, inputId, onSeleccion)`: Commits the selected option text to the input field and triggers callbacks [web/js/modulos/combosLive.js89-106](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/combosLive.js#L89-L106)

Sources: `web/js/modulos/combosLive.js:1-168`, `web/js/audio/gestorVoces.js:1-1`

---

# 5.4-Reading-Filters-and-Theater-Mode

# Reading Filters and Theater Mode
Relevant source files
- [backend/core/webview_bridge.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/webview_bridge.py)
- [backend/documento/procesador_texto.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_texto.py)
- [web/componentes/herramientas/nota-rapida.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/herramientas/nota-rapida.html)
- [web/componentes/modales/notas.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/modales/notas.html)
- [web/componentes/modales/teatro.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/modales/teatro.html)
- [web/css/features/diccionario-teatro.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/diccionario-teatro.css)
- [web/css/features/notas.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/notas.css)
- [web/js/ia/tiendaOllama.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/ia/tiendaOllama.js)
- [web/js/modulos/diccionario.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/diccionario.js)
- [web/js/modulos/teatro.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/teatro.js)
- [web/js/modulos/tiendaVoces.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/tiendaVoces.js)
- [web/js/motorAudio/filtrosLectura.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/filtrosLectura.js)
- [web/js/navegacion/buscadorPDF.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/buscadorPDF.js)
- [web/js/navegacion/cuadroTexto.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/cuadroTexto.js)
- [web/js/visor/canvasEventos.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasEventos.js)
- [web/js/visor/canvasRenderer.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasRenderer.js)

## Purpose and Scope

This wiki page documents the technical implementation of LiraLoud's text-processing middleware prior to Text-to-Speech (TTS) synthesis or visual rendering. Specifically, it covers three core subsystems:

1. **Reading Filters and Masking Rules** (`web/js/motorAudio/filtrosLectura.js`, `backend/documento/procesador_texto.py`): Structural filtering of parenthetical expressions, brackets, braces, URLs, and super/subscripts.
2. **Dictionary Replacement Blocks** (`web/js/modulos/diccionario.js`, `backend/documento/procesador_texto.py`): Global and book-specific abbreviation expansion and glossary replacements.
3. **Theater Mode and Multi-Voice Casting** (`web/js/modulos/teatro.js`, `backend/componentes/modales/teatro.html`, `backend/documento/procesador_texto.py`): Character dialogue detection, role-to-voice mapping, and script compilation for dramatic multi-voice narration.

---

## 1. Reading Filters and Masking Rules

Before text is passed to the audio generation pipeline or synthesized in real-time, LiraLoud applies structural masking rules to strip out non-narrative elements such as bibliographic citations, parenthetical asides, URLs, and mathematical sub/superscripts.

### Implementation and Data Flow

In the frontend, `aplicarMascaraParentesis()` in [web/js/motorAudio/filtrosLectura.js39-72](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/filtrosLectura.js#L39-L72) tracks nesting levels for parentheses `()`, square brackets `[]`, and curly braces `{}` using helper functions `_abrirBloquesEnTexto()` and `_cerrarBloquesEnTexto()`[web/js/motorAudio/filtrosLectura.js13-23](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/filtrosLectura.js#L13-L23)

On the backend, `_aplicar_filtros_estructurales_texto()` in [backend/documento/procesador_texto.py103-126](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_texto.py#L103-L126) performs equivalent regex-based cleaning for backend rendering and export workflows:

- **URLs**: Matches standard web protocols (`http://`, `https://`, `www.`) and domain endings [backend/documento/procesador_texto.py111-113](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_texto.py#L111-L113)
- **Parentheses/Brackets/Braces**: Strips contents inside enclosures when corresponding flags (`chk-paren`, `chk-corch`, `chk-llaves`) are active [backend/documento/procesador_texto.py105-110](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_texto.py#L105-L110)
- **Decimals**: Protects numeric dots (e.g., converting `36.5` to `36 punto 5`) to prevent TTS engines from treating them as sentence boundaries [backend/documento/procesador_texto.py115-116](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_texto.py#L115-L116)
- **Super/Subscripts**: Removes Unicode superscript digits (`[⁰¹²³⁴⁵⁶⁷⁸⁹]`) and academic reference blocks (`[1]`, `[123]`) while preserving chemical formulas and valid abbreviations [backend/documento/procesador_texto.py118-125](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_texto.py#L118-L125)

[Flowchart Diagram]

**Sources:**[web/js/motorAudio/filtrosLectura.js1-83](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/filtrosLectura.js#L1-L83), [backend/documento/procesador_texto.py103-126](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_texto.py#L103-L126)

---

## 2. Dictionary Replacement Blocks

The dictionary subsystem allows users to define custom abbreviations and acronym expansions that are automatically substituted during reading and audio generation.

### Frontend and Backend Architecture

The frontend module [web/js/modulos/diccionario.js1-177](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/diccionario.js#L1-L177) manages categories (sections) and individual term pairs via a dynamic UI. When terms are evaluated, `obtenerDiccionarioConsolidado()` aggregates active terms across all enabled categories where the `on` flag is set to `true`[web/js/modulos/diccionario.js55-68](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/diccionario.js#L55-L68)

On the backend, `aplicar_reemplazos()` in [backend/documento/procesador_texto.py129-169](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_texto.py#L129-L169) merges global dictionaries with book-specific rules loaded from `libros_reglas.json` via `_combinar_diccionario_libro()`[backend/documento/procesador_texto.py87-100](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_texto.py#L87-L100) Compiled regular expression patterns (`_compilar_patrones_abreviaturas`) perform case-aware word substitutions on the text stream before synthesis.

[Flowchart Diagram]

**Sources:**[web/js/modulos/diccionario.js1-69](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/diccionario.js#L1-L69), [backend/documento/procesador_texto.py87-169](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_texto.py#L87-L169)

---

## 3. Theater Mode and Multi-Voice Casting

Theater Mode (`teatro.js`) transforms standard narrative or script-format text into a multi-voice dramatic performance by identifying character dialogue headers and mapping them to distinct TTS voices and engines (Edge TTS, Kokoro, Pocket, or Piper).

### Script Parsing and Voice Casting

The frontend engine in [web/js/modulos/teatro.js1-164](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/teatro.js#L1-L164) maintains a `libroTeatro` state object containing interventions, character mappings, and work metadata [web/js/modulos/teatro.js19-26](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/teatro.js#L19-L26)

Key functions include:

- `_detectarPersonajeEnTextoTeatro()`: Uses regular expressions to scan for character name prefixes followed by a colon (e.g., `HAMLET:`) while tolerating dashes and bullet points [web/js/modulos/teatro.js70-86](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/teatro.js#L70-L86)
- `compilarLibroTeatroPagina()`: Processes sentence arrays for a given page index, assigning specific voices and speech parameters to each dialogue line [web/js/modulos/teatro.js118-142](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/teatro.js#L118-L142)
- `_aplicar_teatro_a_texto()`: The backend counterpart in [backend/documento/procesador_texto.py59-85](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_texto.py#L59-L85) extracts speaker prefixes using accent-immune regex matching (`crear_regex_inmune_acentos`) and sets persistent voice states (`estado_app.voz_teatro_persistente`) for audio rendering [backend/documento/procesador_texto.py68-81](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_texto.py#L68-L81)

[Flowchart Diagram]

**Sources:**[web/js/modulos/teatro.js1-164](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/teatro.js#L1-L164), [backend/documento/procesador_texto.py43-85](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_texto.py#L43-L85)

---

# 5.5-Export-MP3,-Tracks-and-PDF

# Export: MP3, Tracks and PDF
Relevant source files
- [backend/audio/exportador_audio.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/audio/exportador_audio.py)
- [backend/audio/pistas_exporter.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/audio/pistas_exporter.py)
- [backend/documento/gestor_documento_edicion_rpc.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_edicion_rpc.py)
- [backend/documento/gestor_documento_export_rpc.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_export_rpc.py)
- [backend/estudio/servicios_rpc/__init__.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/__init__.py)
- [backend/estudio/servicios_rpc/dictado_rpc.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/dictado_rpc.py)
- [backend/estudio/servicios_rpc/rag_rpc.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/rag_rpc.py)
- [backend/ia/rag_module/proveedores.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/rag_module/proveedores.py)
- [web/componentes/modales/descarga-mp3.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/modales/descarga-mp3.html)
- [web/js/audio/voiceLab.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/audio/voiceLab.js)
- [web/js/core/dialogos.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/dialogos.js)
- [web/js/core/estado.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/estado.js)
- [web/js/modulos/exportadorMP3.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/exportadorMP3.js)
- [web/js/modulos/ocrManager.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ocrManager.js)
- [web/js/modulos/privacidad.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/privacidad.js)

## Purpose and Scope

This section details the export subsystems of LiraLoud, which allow users to persist synthesized text as standalone audio files (MP3), segment readings into chapterized audio tracks, export processed text, and save or split modified PDF documents with annotations, baking, and custom page ranges. The pipeline integrates a tabbed frontend interface (`exportadorMP3.js` and `descarga-mp3.html`) communicating with dedicated Python backend workers and RPC modules (`gestor_documento_export_rpc.py`, `exportador_audio.py`, and `pistas_exporter.py`).

---

## 5.5.1 Frontend Interface and Export Options (`exportadorMP3.js`)

The frontend export controller manages user configuration for audio generation and PDF packaging. It provides specialized combobox helpers (`cargarVocesSistemaMp3()`, `filtrarVocesPorIdiomaMp3()`) that synchronize with the global voice catalog, page range normalization, and export progress state handling.

- **Voice and Language Selection**: `cargarVocesSistemaMp3()` and `filtrarVocesPorIdiomaMp3()` populate language and voice selectors inside the download modal [web/js/modulos/exportadorMP3.js:1-31] using `estado.js` master voice lists.
- **Windows-Style Combobox Control**: `abrirComboMp3()`, `filtrarComboMp3()`, and `seleccionarComboMp3()` manage dropdown visibility and text-based filtering [web/js/modulos/exportadorMP3.js:33-51].
- **Range & Slice Normalization**: `_normalizarRangoPaginasInputs()` ensures that page range boundaries remain within valid limits (`1` to `totalPaginas`) [web/js/modulos/exportadorMP3.js:100-112].
- **UI Progress States**: `_activarUIProgresoExportMp3()` and `_restaurarBotonesExportMp3()` toggle button states between cancellation and generation [web/js/modulos/exportadorMP3.js:114-140].

[Flowchart Diagram]

Sources: `web/js/modulos/exportadorMP3.js:1-175`, `web/componentes/modales/descarga-mp3.html:1-87`.

---

## 5.5.2 Audio Synthesis and Track Exporter (`exportador_audio.py` & `pistas_exporter.py`)

The audio export pipeline converts blocks of text or structured document pages into compressed audio containers (such as MP3 files).

- **Batch Synthesis**: `exportador_audio.py` iterates through assigned text ranges, invoking active TTS engines (Kokoro, Piper, or cloud endpoints) sequentially or via thread pools.
- **Track Segmentation**: `pistas_exporter.py` provides `detectar_secciones_rango()`, which inspects document headings, layout blocks, or custom chapter intervals to split continuous readings into distinct audio tracks [backend/documento/gestor_documento_export_rpc.py:76-84].
- **Progress Callbacking**: Audio renderers emit progress tokens back to the frontend event loop, driving progress bars and status text (`txt-estado-descarga`) [web/js/modulos/exportadorMP3.js:130-140].

[Flowchart Diagram]

Sources: `backend/audio/exportador_audio.py`, `backend/audio/pistas_exporter.py`, `web/js/modulos/exportadorMP3.js:130-140`.

---

## 5.5.3 Document Export and PDF Packaging (`gestor_documento_export_rpc.py`)

PDF saving, splitting, and annotation flattening are coordinated by `gestor_documento_export_rpc.py` using PyMuPDF (`fitz`) and native Win32 save dialogues.

- **Native File Dialog**: `_dialogo_guardar_pdf_nativo()` invokes Win32 dialogue wrappers to prompt the user for target file paths, supporting single PDF or multi-file ZIP extensions (`es_zip`) [backend/documento/gestor_documento_export_rpc.py:14-38].
- **Subdocument Building**: `_construir_subdocumento_pdf()` extracts page sub-ranges, filters or preserves interactive highlight/underline annotations, and optionally bakes (`bake()`) visual form elements [backend/documento/gestor_documento_export_rpc.py:40-62].
- **Range Partitioning**: `_construir_rangos_exportacion_pdf()` handles single-file, page-chunked, or section-based splitting strategies, naming output chunks systematically [backend/documento/gestor_documento_export_rpc.py:64-88].
- **RPC Exposure**: `exportar_pdf_configurado(opciones)` serves as the primary Eel-exposed endpoint handling locks, temporary file generation (`.tmp`), atomic `shutil.move()` operations, and compression optimization flags (`garbage`, `deflate`) [backend/documento/gestor_documento_export_rpc.py:114-163].

```

```

Sources: `backend/documento/gestor_documento_export_rpc.py:1-192`.

---

## 5.5.4 End-to-End Export Data Flow

The sequence below illustrates the data flow when a user initiates a PDF or MP3 export from the interface, showing the handoff from JavaScript UI modules through Python RPC controllers to the underlying filesystem and document engines.

```mermaid
sequenceDiagram
    participant UI as "exportadorMP3.js"
    participant RPC as "gestor_documento_export_rpc.py"
    participant Audio as "exportador_audio.py"
    participant Fit as "pymupdf (fitz)"
    Note over UI,RPC: User triggers export configuration
    UI->>RPC: exportar_pdf_configurado(opciones)
    RPC->>RPC: _preparar_plan_exportacion_pdf()
    RPC->>RPC: _dialogo_guardar_pdf_nativo()
    RPC->>Fit: _construir_subdocumento_pdf() (Iterative slices)
    RPC->>RPC: Compress into .zip archive
    RPC->>Fit: _construir_subdocumento_pdf(p0, p1)
    Fit-->>RPC: Sub-document instance
    RPC->>RPC: .save(temp_out, garbage=3, deflate=True)
    RPC-->>UI: {"ok": true, "ruta": ruta_destino}
    Note over UI,Audio: Alternative: Audio MP3 Export
    UI->>Audio: exportar_audio_rango(opciones)
    Audio-->>UI: Progress & Completion callbacks
```

Sources: `web/js/modulos/exportadorMP3.js:114-140`, `backend/documento/gestor_documento_export_rpc.py:114-163`.

---

# 6-AI,-RAG-and-Translation

# AI, RAG and Translation
Relevant source files
- [backend/documento/gestor_documento_edicion_rpc.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_edicion_rpc.py)
- [backend/documento/gestor_documento_export_rpc.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_export_rpc.py)
- [backend/estudio/servicios_rpc/__init__.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/__init__.py)
- [backend/estudio/servicios_rpc/dictado_rpc.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/dictado_rpc.py)
- [backend/estudio/servicios_rpc/rag_rpc.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/rag_rpc.py)
- [backend/ia/rag_module/proveedores.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/rag_module/proveedores.py)
- [web/js/ia/liraAI.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/ia/liraAI.js)

## Purpose and Scope

This parent page provides a high-level overview of LiraLoud's artificial intelligence subsystems, Retrieval-Augmented Generation (RAG) engine, multilingual translation pipeline, and privacy controls. LiraLoud integrates local large language models (via Ollama) alongside major cloud providers (Gemini, Groq, OpenAI-compatible APIs) to answer queries, index documents, and summarize content without sacrificing user privacy.

For granular technical documentation, implementation details, and code flows, refer to the child pages:

- [LLM Providers and Ollama Store](/jpgm25342-hub/LiraLoud/6.1-llm-providers-and-ollama-store)
- [RAG Module and Knowledge Sources](/jpgm25342-hub/LiraLoud/6.2-rag-module-and-knowledge-sources)
- [Lira AI Chat UI](/jpgm25342-hub/LiraLoud/6.3-lira-ai-chat-ui)
- [Translation and Privacy Mode](/jpgm25342-hub/LiraLoud/6.4-translation-and-privacy-mode)

---

## 6.1. LLM Providers and Ollama Store

LiraLoud abstracts language model interactions through a unified factory pattern (`LLMProviderFactory`), enabling seamless switching between local inference servers and cloud-hosted APIs. The local integration relies heavily on Ollama for zero-cost, offline-first processing, while cloud connectors handle high-concurrency or resource-intensive tasks.

For detailed information on provider classes, base interfaces, GGUF catalog downloads, and the Ollama model manager UI, see [LLM Providers and Ollama Store](/jpgm25342-hub/LiraLoud/6.1-llm-providers-and-ollama-store).

Sources: `backend/ia/rag_module/proveedores.py:1-60`[backend/ia/rag_module/proveedores.py1-60](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/rag_module/proveedores.py#L1-L60)

### Diagram: Provider Abstraction Architecture

[Flowchart Diagram]

Sources: `backend/ia/rag_module/proveedores.py:62-85`[backend/ia/rag_module/proveedores.py62-85](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/rag_module/proveedores.py#L62-L85)

---

## 6.2. RAG Module and Knowledge Sources

The RAG (Retrieval-Augmented Generation) subsystem indexes opened documents (`backend/estudio/servicios_rpc/rag_rpc.py`) into local vector and full-text search (FTS) stores. When a query is initiated, the engine retrieves relevant semantic chunks, coordinates them with exact page bounding boxes, and feeds them as context to the active LLM provider.

For detailed information on document ingestion, chunking strategies, ChromaDB integration, coordinate mapping, and source panel interactions, see [RAG Module and Knowledge Sources](/jpgm25342-hub/LiraLoud/6.2-rag-module-and-knowledge-sources).

Sources: `backend/estudio/servicios_rpc/rag_rpc.py:45-103`[backend/estudio/servicios_rpc/rag_rpc.py45-103](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/rag_rpc.py#L45-L103)

### Diagram: Natural Language Query to Code Entities

[Flowchart Diagram]

Sources: `backend/estudio/servicios_rpc/rag_rpc.py:133-154`[backend/estudio/servicios_rpc/rag_rpc.py133-154](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/rag_rpc.py#L133-L154)`backend/ia/rag_module/proveedores.py:62-85`[backend/ia/rag_module/proveedores.py62-85](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/rag_module/proveedores.py#L62-L85)

---

## 6.3. Lira AI Chat UI

The frontend interface for Lira AI manages chat histories, real-time token gauge animations, streaming responses via Eel RPCs, and audio narration of AI outputs (`web/js/ia/liraAI.js`). The modal layout provides tabbed access to chat, document analysis tools, and provider settings.

For detailed information on DOM controllers, chat rendering, token telemetry widgets, audio playback integration, and styling sheets, see [Lira AI Chat UI](/jpgm25342-hub/LiraLoud/6.3-lira-ai-chat-ui).

Sources: `web/js/ia/liraAI.js:5-18`[web/js/ia/liraAI.js5-18](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/ia/liraAI.js#L5-L18)`web/js/ia/liraAI.js:87-114`[web/js/ia/liraAI.js87-114](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/ia/liraAI.js#L87-L114)

---

## 6.4. Translation and Privacy Mode

LiraLoud includes a translation engine capable of pre-translating page blocks and caching results to optimize reading workflows. Concurrently, the strict offline mode (`privacidad.js`) enforces local-only operations by blocking external network connections, preventing telemetry leaks, and constraining transcription tasks (such as `faster-whisper` dictado) to local-only files.

For detailed information on translation pipelines, caching strategies, and strict offline enforcement flags, see [Translation and Privacy Mode](/jpgm25342-hub/LiraLoud/6.4-translation-and-privacy-mode).

Sources: `backend/estudio/servicios_rpc/dictado_rpc.py:50-70`[backend/estudio/servicios_rpc/dictado_rpc.py50-70](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/dictado_rpc.py#L50-L70)

---

# 6.1-LLM-Providers-and-Ollama-Store

# LLM Providers and Ollama Store
Relevant source files
- [backend/ia/llm_providers/base_provider.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/llm_providers/base_provider.py)
- [backend/ia/llm_providers/gemini_provider.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/llm_providers/gemini_provider.py)
- [backend/ia/llm_providers/groq_provider.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/llm_providers/groq_provider.py)
- [backend/ia/llm_providers/openai_compatible_provider.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/llm_providers/openai_compatible_provider.py)
- [web/componentes/modales/tienda-ollama.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/modales/tienda-ollama.html)
- [web/js/ia/tiendaOllama.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/ia/tiendaOllama.js)
- [web/js/modulos/diccionario.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/diccionario.js)
- [web/js/modulos/teatro.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/teatro.js)
- [web/js/modulos/tiendaVoces.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/tiendaVoces.js)
- [web/js/navegacion/buscadorPDF.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/buscadorPDF.js)

## Purpose and Scope

This page documents the LLM (Large Language Model) provider subsystem and local Ollama model management interface within LiraLoud. It covers the abstract provider architecture (`BaseLLMProvider`), cloud integrations (Google Gemini, Groq, and OpenAI-compatible endpoints like OpenAI, DeepSeek, and OpenRouter), and the local GGUF download store backed by Ollama and Hugging Face catalogs (`tiendaOllama.js`).

Sources: `backend/ia/llm_providers/base_provider.py:147-194`, `web/js/ia/tiendaOllama.js:1-116`, `web/componentes/modales/tienda-ollama.html:1-16`

---

## 1. Abstract Base Provider and Network Layer

The LLM abstraction layer normalizes interaction across cloud and local backends. It is anchored by `BaseLLMProvider` in `backend/ia/llm_providers/base_provider.py`, which provides uniform interfaces for chat completion generation, model discovery, and telemetry/rate-limit tracking.

Key architectural elements in `base_provider.py`:

- **HTTP/SSL Management**: Uses `certifi` via `obtener_ssl_context()` to guarantee secure HTTPS connections, instantiating optimized `httpx.Client` and `httpx.AsyncClient` objects with connection pooling (`max_keepalive_connections=20`, `max_connections=50`) [backend/ia/llm_providers/base_provider.py27-57](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/llm_providers/base_provider.py#L27-L57)
- **Sync/Async Bridging**: Synchronous wrappers invoke asynchronous implementations via `run_async_safely()`, detecting running event loops or falling back to a background thread executor [backend/ia/llm_providers/base_provider.py59-75](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/llm_providers/base_provider.py#L59-L75)
- **OpenAI Standard Helpers**: Utilities like `construir_mensajes_openai()` and `parsear_respuesta_openai_chat()` extract token usages, response content, and HTTP rate-limit headers (`x-ratelimit-remaining-tokens`) consistently [backend/ia/llm_providers/base_provider.py87-145](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/llm_providers/base_provider.py#L87-L145)

[Flowchart Diagram]

Sources: `backend/ia/llm_providers/base_provider.py:27-194`

---

## 2. Cloud Providers: Gemini, Groq, and OpenAI-Compatible

LiraLoud implements three concrete cloud provider modules extending `BaseLLMProvider`:

### Google Gemini (`GeminiProvider`)

Implemented in `backend/ia/llm_providers/gemini_provider.py`. It interfaces with the Google Generative Language v1beta REST API [backend/ia/llm_providers/gemini_provider.py24-28](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/llm_providers/gemini_provider.py#L24-L28)

- **Endpoint**: `https://generativelanguage.googleapis.com/v1beta/models/{mod}:generateContent?key={key}`[backend/ia/llm_providers/gemini_provider.py44](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/llm_providers/gemini_provider.py#L44-L44)
- **Payload Structure**: Maps system instructions to `systemInstruction.parts` and chat history/user prompts to `contents` with alternating roles (`user` / `model`) [backend/ia/llm_providers/gemini_provider.py46-67](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/llm_providers/gemini_provider.py#L46-L67)
- **Dynamic Discovery**: Queries `https://generativelanguage.googleapis.com/v1beta/models` to filter models supporting `generateContent`[backend/ia/llm_providers/gemini_provider.py104-136](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/llm_providers/gemini_provider.py#L104-L136)

### Groq Cloud (`GroqProvider`)

Implemented in `backend/ia/llm_providers/groq_provider.py`. Optimized for ultra-low latency inference via Groq's OpenAI-compatible endpoint [backend/ia/llm_providers/groq_provider.py25-29](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/llm_providers/groq_provider.py#L25-L29)

- **Endpoint**: `https://api.groq.com/openai/v1/chat/completions`[backend/ia/llm_providers/groq_provider.py45](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/llm_providers/groq_provider.py#L45-L45)
- **Token Telemetry**: Parses Groq-specific rate-limit headers (`x-ratelimit-limit-tokens`, `x-ratelimit-remaining-tokens`, `x-ratelimit-reset-tokens`) to monitor Tokens Per Minute (TPM) limits [backend/ia/llm_providers/groq_provider.py132-153](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/llm_providers/groq_provider.py#L132-L153)

### OpenAI-Compatible (`OpenAICompatibleProvider`)

Implemented in `backend/ia/llm_providers/openai_compatible_provider.py`. Handles multi-vendor providers via configuration mappings (`PROVIDER_CONFIGS`) for OpenAI, DeepSeek, and OpenRouter [backend/ia/llm_providers/openai_compatible_provider.py39-61](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/llm_providers/openai_compatible_provider.py#L39-L61)

- **OpenRouter Special Handling**: Includes custom headers (`HTTP-Referer`, `X-Title`) and specific catalog parsing (`_parsear_catalogo_openrouter`) to prioritize free models (`:free`) and standard instruction families [backend/ia/llm_providers/openai_compatible_provider.py52-133](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/llm_providers/openai_compatible_provider.py#L52-L133)

Sources: `backend/ia/llm_providers/gemini_provider.py:24-136`, `backend/ia/llm_providers/groq_provider.py:25-153`, `backend/ia/llm_providers/openai_compatible_provider.py:39-133`

---

## 3. Ollama Store and Hardware Analysis UI

Local model management is mediated through the frontend store script `web/js/ia/tiendaOllama.js` and the modal template `web/componentes/modales/tienda-ollama.html`.

### Hardware Inspection and Initialization Flow

When the Ollama store modal is invoked via `abrirTiendaOllama()`, the system queries local hardware constraints and checks if the Ollama daemon is running on `localhost:11434`:

1. `_obtenerHardwareEIniciarOllama()` calls `eel.obtener_info_hardware_ollama()` or initializes the local daemon via `eel.iniciar_ollama_local()`[web/js/ia/tiendaOllama.js39-57](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/ia/tiendaOllama.js#L39-L57)
2. The hardware banner renders RAM capacity, VRAM, installed model counts, and opens a recommendation panel (`toggleRecomendacionHardwareOllama()`) suggesting parameter limits (e.g., Q4_K_M quantization for 2B–4B models) [web/js/ia/tiendaOllama.js59-116](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/ia/tiendaOllama.js#L59-L116)

```mermaid
sequenceDiagram
    participant UI as "tiendaOllama.js"
    participant RPC as "OllamaBackendRPC"
    participant Daemon as "OllamaLocalDaemon"
    UI->>RPC: "abrirTiendaOllama()" / "obtener_info_hardware_ollama()"
    RPC->>Daemon: "iniciar_ollama_local()"
    Daemon-->>RPC: "Status / Exito"
    RPC-->>UI: "Hardware Info (RAM, VRAM, Modelos)"
    UI->>UI: "_renderizarBannerHardwareOllama()"
    UI->>RPC: "cargarCatalogoHF()"
    RPC-->>UI: "GGUF Model Catalog"
```

Sources: `web/js/ia/tiendaOllama.js:1-116`, `web/componentes/modales/tienda-ollama.html:1-16`

---

# 6.2-RAG-Module-and-Knowledge-Sources

# RAG Module and Knowledge Sources
Relevant source files
- [backend/documento/gestor_documento_edicion_rpc.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_edicion_rpc.py)
- [backend/documento/gestor_documento_export_rpc.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_export_rpc.py)
- [backend/estudio/servicios_rpc/__init__.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/__init__.py)
- [backend/estudio/servicios_rpc/dictado_rpc.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/dictado_rpc.py)
- [backend/estudio/servicios_rpc/rag_coordenadas.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/rag_coordenadas.py)
- [backend/estudio/servicios_rpc/rag_rpc.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/rag_rpc.py)
- [backend/ia/rag_module/proveedores.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/rag_module/proveedores.py)
- [web/js/ia/liraAIFuentes.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/ia/liraAIFuentes.js)

## Purpose and Scope

This page details the implementation of the Retrieval-Augmented Generation (RAG) module within LiraLoud. It covers the backend RAG core engine (`rag_module`), hybrid storage (`fts_store`), RPC services (`rag_rpc.py`), coordinate mapping for source citations (`rag_coordenadas.py`), LLM providers and token telemetry (`proveedores.py`), and the frontend source management controller (`liraAIFuentes.js`).

Sources: `backend/estudio/servicios_rpc/rag_rpc.py:1-154`, `web/js/ia/liraAIFuentes.js:1-159`

---

## 1. RAG Core Engine Architecture (`rag_module/`)

The RAG module is structured around a modular mixin architecture located in the backend, integrating local vector stores (ChromaDB), full-text search stores (`fts_store`), and LLM provider abstractions.

[Flowchart Diagram]

Sources: `backend/estudio/servicios_rpc/rag_rpc.py:46-154`, `backend/ia/rag_module/proveedores.py:17-60`

---

## 2. RPC Services and Ingestion Pipeline (`rag_rpc.py`)

The RAG RPC layer exposes high-level functions to the frontend via Eel. Document ingestion extracts raw text from the active PDF document, falling back to OCR text cache when dealing with scanned pages.

```
@eel.expose
def rag_indexar_documento_actual(dict_activo=None):
    """Extrae texto crudo (sin reemplazos TTS) del PDF abierto y lo ingesta en el RAG híbrido."""
```

- `_reconstruir_texto_ocr_pagina`: Reconstructs text line-by-line from cached OCR words (`backend/estudio/servicios_rpc/rag_rpc.py:18-42`()).
- `rag_indexar_documento_actual`: Iterates through document pages, aggregates raw text blocks, and registers the document into the RAG engine (`backend/estudio/servicios_rpc/rag_rpc.py:46-103`()).
- `rag_preguntar`: Executes semantic and analytical queries against the active document with support for streaming responses (`backend/estudio/servicios_rpc/rag_rpc.py:133-154`()).

Sources: `backend/estudio/servicios_rpc/rag_rpc.py:12-154`

---

## 3. Source Localization and Coordinate Tracking (`rag_coordenadas.py`)

When the LLM cites a specific fragment or page, `rag_coordenadas.py` bridges the text space back to document canvas coordinates, enabling interactive bounding box (`bbox`) overlays when users click citations.

[Flowchart Diagram]

Sources: `backend/estudio/servicios_rpc/rag_coordenadas.py:1-200`

Key token matching utilities in `rag_coordenadas.py`:

- `_limpiar_texto_busqueda`: Removes citation brackets and handles hyphenated line breaks (`backend/estudio/servicios_rpc/rag_coordenadas.py:65-82`()).
- `_tokens_norm`: Normalizes text to lowercase, strips diacritics, and extracts alphanumeric tokens (`backend/estudio/servicios_rpc/rag_coordenadas.py:85-92`()).
- `_buscar_coincidencias`: Performs n-gram scoring and cluster filtering to locate exact character spans (`backend/estudio/servicios_rpc/rag_coordenadas.py:199-200`()).

Sources: `backend/estudio/servicios_rpc/rag_coordenadas.py:65-200`

---

## 4. LLM Providers and Token Telemetry (`proveedores.py`)

The `RAGProveedoresMixin` class manages configuration across local Ollama instances and cloud providers (Gemini, Groq, OpenAI, DeepSeek, OpenRouter), tracking session tokens and usage limits.

| Method | Role | Cited File |
| --- | --- | --- |
| `configurar_proveedor()` | Sets active LLM provider and API credentials | `backend/ia/rag_module/proveedores.py:46-60` |
| `verificar_conexion_cloud()` | Tests API connectivity for cloud providers | `backend/ia/rag_module/proveedores.py:62-76` |
| `_actualizar_estadisticas_tokens()` | Thread-safe real-time token tracking and quota telemetry | `backend/ia/rag_module/proveedores.py:115-145` |

Sources: `backend/ia/rag_module/proveedores.py:17-145`

---

## 5. Frontend Source Management UI (`liraAIFuentes.js`)

The frontend module `liraAIFuentes.js` handles user configuration for knowledge sources (PDF text, user highlights, and study notes).

```
function obtenerConfigFuentesIA() {
    const coloresSubrayados = {};
    _CLAVES_COLOR_SUBRAYADO_IA.forEach(c => {
        coloresSubrayados[c] = _leerCheckIA(`chk-ia-sub-${c}`, true);
    });
 
    return {
        pdf: _leerCheckIA('chk-ia-fuente-pdf', true),
        subrayados: _leerCheckIA('chk-ia-fuente-subrayados', false),
        notas: _leerCheckIA('chk-ia-fuente-notas', false),
        subAlcance: _leerValorIA('sel-ia-sub-alcance', 'libro_actual'),
        notasAlcance: _leerValorIA('sel-ia-notas-alcance', 'libro_actual'),
        coloresSubrayados,
        paginasSubrayados: parsearRangoPaginas(_leerValorIA('txt-ia-sub-paginas', '')),
        paginasNotas: parsearRangoPaginas(_leerValorIA('txt-ia-notas-paginas', '')),
        clasifNotas: _leerValorIA('txt-ia-notas-clasif', '').trim()
    };
}
```

- `parsearRangoPaginas`: Parses comma-separated and hyphenated page ranges (e.g. `"1-3, 5, 8-10"`) into a JavaScript `Set` (`web/js/ia/liraAIFuentes.js:24-43`()).
- `actualizarEstadoFuentesUI`: Synchronizes badge indicators and summary text in the AI chat HUD (`web/js/ia/liraAIFuentes.js:129-142`()).

Sources: `web/js/ia/liraAIFuentes.js:5-159`

---

# 6.3-Lira-AI-Chat-UI

# Lira AI Chat UI
Relevant source files
- [web/componentes/modales/lira-ai.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/modales/lira-ai.html)
- [web/css/features/ia-panel.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/ia-panel.css)
- [web/js/ia/liraAI.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/ia/liraAI.js)
- [web/js/ia/liraAIAudio.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/ia/liraAIAudio.js)
- [web/js/ia/liraAIChat.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/ia/liraAIChat.js)
- [web/js/ia/liraAIProveedores.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/ia/liraAIProveedores.js)

This leaf page documents the technical implementation of the Lira AI Chat user interface in LiraLoud. It covers the modal layout structure (`lira-ai.html`), styling rules (`ia-panel.css`), modal lifecycle management (`liraAI.js`), multi-provider state configuration (`liraAIProveedores.js`), chat interactions and history (`liraAIChat.js`), and the real-time block-level audio karaoke engine (`liraAIAudio.js`).

---

## 1. Modal Architecture & Layout

The LiraAI interface is encapsulated within a floating modal container rendered over the reader interface. It opens from the primary toolbar and manages its own layout split into a header, a navigation tab bar, and dynamic content panels (`chat`, `solicitudes`, `fuentes`, `config`).

The modal root element `#modal-ia` is defined in `web/componentes/modales/lira-ai.html:1-34` and uses a fixed positioning layout that anchors to the right side of the screen via `web/css/features/ia-panel.css:10-23`. The internal panel `#panel-ia` applies a smooth sliding entrance animation (`iaDeslizarEntrada`) defined in `web/css/features/ia-panel.css:25-51`.

```

```

Modal opening and closing logic is handled by `abrirModalIA()` and `cerrarModalIA()` in `web/js/ia/liraAI.js:5-32`. Tab switching between the chat, requests, sources, and configuration panels is controlled by `cambiarTabIA(tabId)` (`web/js/ia/liraAI.js:104-114`), which synchronizes DOM class states across `.tab-ia-btn` and `.ia-tab-panel`.

Sources: `web/js/ia/liraAI.js:5-114`, `web/componentes/modales/lira-ai.html:1-68`, `web/css/features/ia-panel.css:10-51`

---

## 2. Multi-Provider State and Configuration

LiraAI supports multiple cloud LLM backends (Gemini, Groq, OpenRouter, OpenAI, DeepSeek) in addition to local offline execution via Ollama. Provider metadata, default models, API key requirements, and UI placeholders are declared in the `PROVEEDORES_CLOUD` constant dictionary (`web/js/ia/liraAIProveedores.js:12-81`).

Global application state variables for AI integration are defined in `web/js/ia/liraAIProveedores.js:83-118`:

- `configProveedores`: Holds the active provider (`proveedorActivo`), stored API keys (`keys`), and selected models (`modelos`).
- `estadoIA`: Tracks Ollama connectivity (`ollamaOnline`), installed models (`modelosChat`, `modelosEmbed`), current selections, and processing locks (`enProceso`).
- `modoSalidaIA`: Switches output structure between `'trazabilidad'` (with source citations) and `'prosa'` (plain text).

```

```

The UI configuration for cloud providers handles preserving API keys when switching providers via `_preservarEstadoProveedorAnteriorIA()` and populating dynamic model selection dropdowns through `_poblarSelectModelosCloudIA()` (`web/js/ia/liraAIProveedores.js:131-171`).

Sources: `web/js/ia/liraAIProveedores.js:12-171`

---

## 3. Chat Interaction and RAG Pipeline

The chat interface manages conversational histories linked to the active document. Document loading and chat history persistence are managed in `web/js/ia/liraAIChat.js:22-48` via `cargarHistorialChatDocumento(docIdParam)`, which invokes backend RAG services (`eel.rag_obtener_historial_chat`).

When a user submits a prompt, `enviarMensajeChatIA(preguntaDirecta)` (`web/js/ia/liraAIChat.js:99-127`) coordinates the execution flow:

```

```

User messages and AI responses are formatted into DOM chat bubbles. AI responses support Markdown rendering, inline code formatting, and interactive source attribution nodes (`agregarMensajeAIChat`, `web/js/ia/liraAIChat.js:143-156`). Chats can be reset using `reiniciarChatIA()`, clearing both local DOM elements and backend history via `eel.rag_limpiar_historial_chat` (`web/js/ia/liraAIChat.js:65-77`).

Sources: `web/js/ia/liraAIChat.js:5-156`

---

## 4. Token Monitoring and UI Gauges

Token usage and remaining context quotas are monitored in real-time through a circular gauge and textual status indicators. The function `actualizarGaugeTokensUI(forzarSyncAPI)` (`web/js/ia/liraAI.js:87-101`) queries token statistics from the backend (`_obtenerStatsTokensIA`, `web/js/ia/liraAI.js:34-43`).

The percentage of remaining tokens is converted into visual properties via:

- `_colorGaugePorPorcentajeIA(pct)`: Maps thresholds (<=20%, <=50%, <=80%, >80%) to color codes (`web/js/ia/liraAI.js:45-50`).
- `_aplicarAnilloGaugeTokensDOM(pct)`: Updates SVG `stroke-dasharray` and `stroke-dashoffset` properties on `#ia-token-gauge-bar` (`web/js/ia/liraAI.js:52-63`).
- `_aplicarTextosGaugeTokensDOM(prov, stats, pct)`: Updates textual counters for session tokens, remaining quota, and active model badges (`web/js/ia/liraAI.js:65-84`).

Sources: `web/js/ia/liraAI.js:34-102`

---

## 5. Audio Synthesis and Karaoke Integration

LiraAI integrates a sequential block-level text-to-speech reading engine with 60 FPS synchronized word highlighting (karaoke), defined in `web/js/ia/liraAIAudio.js:1-174`.

The audio playback pipeline performs the following transformation steps:

1. **Markdown Cleansing**: `extraerTextoLimpioParaLectura(textoMarkdown)` strips markdown symbols, code blocks, HTML tags, and interactive citation tags (e.g., `[Pág. 3]`) (`web/js/ia/liraAIAudio.js:20-48`).
2. **Sentence Segmentation**: `segmentarTextoEnOracionesIA(textoLimpio)` breaks clean text into natural sentence boundaries (`web/js/ia/liraAIAudio.js:50-70`).
3. **DOM Word Wrapping**: `envolverPalabrasKaraokeIA(elementoContenedor)` wraps individual text tokens inside `.ia-k-palabra` spans without destroying underlying HTML structure (`web/js/ia/liraAIAudio.js:73-126`).
4. **Readable Block Extraction**: `extraerBloquesLegiblesIA(contenedor)` aggregates paragraphs, list items, and headers into sequential playback units (`web/js/ia/liraAIAudio.js:129-156`).

```

```

Playback is initiated or toggled via `window.liraIniciarLecturaSecuencial` (`web/js/ia/liraAIAudio.js:159-174`), supporting both full container narration and selected text extraction.

Sources: `web/js/ia/liraAIAudio.js:1-174`

---

# 6.4-Translation-and-Privacy-Mode

# Translation and Privacy Mode
Relevant source files
- [web/js/audio/voiceLab.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/audio/voiceLab.js)
- [web/js/core/dialogos.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/dialogos.js)
- [web/js/modulos/exportadorMP3.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/exportadorMP3.js)
- [web/js/modulos/ocrManager.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ocrManager.js)
- [web/js/modulos/privacidad.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/privacidad.js)
- [web/js/modulos/traduccionUI.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/traduccionUI.js)

### Purpose and Scope

This page details the implementation of LiraLoud's translation pipeline and its strict privacy enforcement mode. It covers `traduccionUI.js` for frontend translation options, floating subtitle rendering, word-level karaoke synchronization, and block pre-translation [web/js/modulos/traduccionUI.js1-161](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/traduccionUI.js#L1-L161) It also documents `privacidad.js`, which implements a 100% offline enforcement mechanism to lock down network-dependent engines (LLMs, TTS, and translation services) when strict privacy is toggled [web/js/modulos/privacidad.js1-100](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/privacidad.js#L1-L100)

---

## 1. Translation Pipeline, UI Controls, and Caching

The frontend translation subsystem manages user preferences, engine selection (online, offline, hybrid), and real-time subtitle overlays synchronized with text-to-speech audio playback.

### UI Configuration and Toggling

The translation UI layer is controlled via `web/js/modulos/traduccionUI.js`[web/js/modulos/traduccionUI.js1-43](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/traduccionUI.js#L1-L43) Key functions include:

- `window.toggleMenuTraduccion(activo)`: Shows or hides the translation settings panel [web/js/modulos/traduccionUI.js4-7](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/traduccionUI.js#L4-L7)
- `window.abrirConfiguracionTraduccion()`: Opens the advanced configuration modal and smoothly scrolls to the translation settings section with a temporary visual highlight [web/js/modulos/traduccionUI.js9-29](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/traduccionUI.js#L9-L29)
- `window.actualizarVisibilidadBtnTraduccion()`: Updates the style and active color (`#e67e22`) of the main translation toolbar button based on checkbox status [web/js/modulos/traduccionUI.js31-43](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/traduccionUI.js#L31-L43)

### Subtitle Rendering and Karaoke Synchronization

Real-time translated text is rendered as interactive word spans inside a floating subtitle overlay (`#subtitulo-traduccion-flotante`) [web/js/modulos/traduccionUI.js45-126](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/traduccionUI.js#L45-L126)

- `window.mostrarSubtituloTraduccion(texto, origen, destino)`: Splits the incoming translated string into individual word tokens, generates `<span class="sub-palabra">` elements with unique IDs, and appends them to `#subtitulo-texto-traducido`[web/js/modulos/traduccionUI.js48-81](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/traduccionUI.js#L48-L81)
- `_calcularIndiceSubtituloObjetivo(...)`: Computes the active word index using audio timing and partitura slices (`window.partituraActual`) or fallback linear progression [web/js/modulos/traduccionUI.js83-94](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/traduccionUI.js#L83-L94)
- `window.actualizarKaraokeSubtitulos(...)`: Evaluates audio progress against word boundaries and assigns CSS classes (`sub-leida`, `sub-activa`) to drive the karaoke highlight effect [web/js/modulos/traduccionUI.js107-119](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/traduccionUI.js#L107-L119)
- `window.aplicarSubtituloEspaciado()`: Adjusts line-height and word gap dynamically based on range input sliders (`rng-sub-lineheight`, `rng-sub-wordgap`) [web/js/modulos/traduccionUI.js132-150](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/traduccionUI.js#L132-L150)

### Pre-Translation Block Integration

`window.dispararPretraduccionEntorno()` checks if block pre-translation and translation are both enabled, then issues an asynchronous RPC call (`eel.pretraducir_bloque_paginas`) to process page ranges ahead of time [web/js/modulos/traduccionUI.js152-161](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/traduccionUI.js#L152-L161)

### Diagram: Translation Pipeline and Subtitle Karaoke Synchronization

[Flowchart Diagram]

Sources: `web/js/modulos/traduccionUI.js`[web/js/modulos/traduccionUI.js1-161](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/traduccionUI.js#L1-L161)

---

## 2. Strict Privacy Mode and Offline Enforcement

LiraLoud includes a strict privacy mode (`modoPrivacidadEstricta`) designed to guarantee 100% offline execution by cutting off cloud providers, external translation APIs, and online TTS services [web/js/modulos/privacidad.js1-100](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/privacidad.js#L1-L100)

### Enforcement Implementation

The subsystem is initialized and controlled through `web/js/modulos/privacidad.js`[web/js/modulos/privacidad.js1-88](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/privacidad.js#L1-L88):

- `window.modoPrivacidadEstricta`: Global boolean flag tracking privacy status [web/js/modulos/privacidad.js3](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/privacidad.js#L3-L3)
- `_aplicarRestriccionesOfflineUI()`: Enforces offline constraints across the UI:

- Forces translation engines (`sel-traduccion-motor`) from `online` or `hibrido` to `offline`[web/js/modulos/privacidad.js5-9](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/privacidad.js#L5-L9)
- Disables pre-translation of pages (`chk-pretraducir-paginas`) [web/js/modulos/privacidad.js11-14](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/privacidad.js#L11-L14)
- Switches AI providers (`sel-ia-proveedor`) to local `ollama`[web/js/modulos/privacidad.js19-25](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/privacidad.js#L19-L25)
- `_esVozNubeOOnlinePrivacidad(valVoz)` and `_esOpcionLocalSeguraPrivacidad(opt)`: Helper validators that filter out cloud/natural voices [web/js/modulos/privacidad.js28-40](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/privacidad.js#L28-L40)
- `_conmutarVozLiveALocalSegura()`: Automatically switches active live voices to a verified local model (e.g., Kokoro or local ONNX files) if a cloud voice was previously selected [web/js/modulos/privacidad.js42-62](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/privacidad.js#L42-L62)
- `toggleModoPrivacidad(activo)`: Toggles the state, updates the Python backend via `eel.establecer_modo_privacidad()`, refreshes voice UI lists, and executes local failovers [web/js/modulos/privacidad.js64-87](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/privacidad.js#L64-L87)
- `notificarBloqueoPrivacidad(accion)`: Displays warning alerts or toasts when an offline-restricted action is attempted [web/js/modulos/privacidad.js91-100](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/privacidad.js#L91-L100)

### Diagram: Strict Privacy Mode State Enforcement

[Flowchart Diagram]

Sources: `web/js/modulos/privacidad.js`[web/js/modulos/privacidad.js1-100](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/privacidad.js#L1-L100)

---

## 3. Integration with Export and Dialog Subsystems

Translation and privacy settings integrate with document export pipelines (such as MP3 audio book generation) and UI notification dialogs.

### MP3 Export Translation Settings

During MP3 exports, users can incorporate translated audio tracks [web/js/modulos/exportadorMP3.js61-94](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/exportadorMP3.js#L61-L94):

- `inicializarOpcionesTraduccionMp3()`: Synchronizes global translation checkboxes (`chk-traduccion-activa`) and destination language selectors with the export modal controls (`chk-traduccion-export`, `mp3-trad-destino`, `mp3-trad-modo`) [web/js/modulos/exportadorMP3.js67-94](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/exportadorMP3.js#L67-L94)

### UI Dialogs and Notifications

When privacy mode blocks an online request, `notificarBloqueoPrivacidad()` invokes unified dialog utilities (`mostrarToastLira` or `liraAlert`) defined in `web/js/core/dialogos.js` to inform the user [web/js/modulos/privacidad.js91-100](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/privacidad.js#L91-L100)[web/js/core/dialogos.js1-563](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/dialogos.js#L1-L563)

Sources: `web/js/modulos/exportadorMP3.js`[web/js/modulos/exportadorMP3.js61-94](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/exportadorMP3.js#L61-L94)`web/js/core/dialogos.js`[web/js/core/dialogos.js1-563](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/dialogos.js#L1-L563)

---

# 7-Study-Tools-Notes,-Extraction-and-Dictation

# Study Tools: Notes, Extraction and Dictation
Relevant source files
- [web/js/modulos/notas.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/notas.js)
- [web/js/navegacion/capturaExtraccion.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/capturaExtraccion.js)

## Purpose and Scope

This page provides a high-level overview of LiraLoud's integrated study and productivity toolkit. These features bridge the gap between active reading and external knowledge storage, enabling note-taking with Markdown/Obsidian compatibility, region extraction and screen captures, browser extension integration, voice dictation, and UI utilities such as custom dialogs, keyboard shortcuts, and zen mode.

For deep technical implementation details, refer to the respective child pages:

- [Notes System](/jpgm25342-hub/LiraLoud/7.1-notes-system)
- [Extraction, Capture and Browser Extension](/jpgm25342-hub/LiraLoud/7.2-extraction-capture-and-browser-extension)
- [Dialogs, Shortcuts and UI Utilities](/jpgm25342-hub/LiraLoud/7.3-dialogs-shortcuts-and-ui-utilities)

---

## 7.1. Notes System

The Notes System provides an integrated Markdown-based notebook environment compatible with Obsidian vaults. It features a floating quick-note widget (`#panel-nota-rapida`) managed via `web/js/modulos/notas.js`[web/js/modulos/notas.js1-182](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/notas.js#L1-L182) for rapid capture without disrupting the reader canvas. Notes support categorization, page referencing, and direct integration with Lira AI for summarization and automated question-answering prompts.

Backend persistence and file management are handled by `gestor_notas.py`, which maps note metadata and content into structured Markdown files on disk.

For details, see [Notes System](/jpgm25342-hub/LiraLoud/7.1-notes-system).

### Diagram: Notes System Architecture (Natural Language Space to Code Entity Space)

[Flowchart Diagram]

Sources: `web/js/modulos/notas.js:1-182`

---

## 7.2. Extraction, Capture and Browser Extension

The Extraction and Capture subsystem allows users to crop visual regions from the document canvas, perform screen captures, and import external web text through a local browser extension server (`servidor_extension.py`).

Crop operations and visual selection overlays are handled on the frontend by `capturaExtraccion.js`[web/js/navegacion/capturaExtraccion.js1-175](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/capturaExtraccion.js#L1-L175) which interacts with backend extraction managers (`gestor_extracciones.py`, `captura_pantalla.py`) and RPC dictation endpoints (`dictado_rpc`).

For details, see [Extraction, Capture and Browser Extension](/jpgm25342-hub/LiraLoud/7.2-extraction-capture-and-browser-extension).

### Diagram: Extraction and Capture Flow (Natural Language Space to Code Entity Space)

[Flowchart Diagram]

Sources: `web/js/navegacion/capturaExtraccion.js:1-175`

---

## 7.3. Dialogs, Shortcuts and UI Utilities

User interface utilities manage asynchronous dialogs (`liraAlert`, `liraConfirm`, `liraToast` via `dialogos.js`), global keyboard bindings (`atajos.js`), configuration state (`ui.js`), and immersive layouts such as Zen Mode. These components ensure consistent styling across modals and seamless interaction handling throughout the desktop interface.

For details, see [Dialogs, Shortcuts and UI Utilities](/jpgm25342-hub/LiraLoud/7.3-dialogs-shortcuts-and-ui-utilities).

Sources: `web/js/modulos/notas.js:1-182`, `web/js/navegacion/capturaExtraccion.js:1-175`

---

# 7.1-Notes-System

# Notes System
Relevant source files
- [backend/core/webview_bridge.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/webview_bridge.py)
- [web/componentes/herramientas/nota-rapida.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/herramientas/nota-rapida.html)
- [web/componentes/modales/notas.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/modales/notas.html)
- [web/componentes/modales/teatro.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/modales/teatro.html)
- [web/css/features/notas.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/notas.css)
- [web/js/modulos/notas.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/notas.js)
- [web/js/modulos/notasDictado.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/notasDictado.js)
- [web/js/modulos/notasEditor.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/notasEditor.js)

## Purpose and Scope

The Notes System provides a comprehensive, Obsidian-compatible Markdown note-taking and study suite integrated directly into LiraLoud. It enables users to capture quick notes linked to specific book pages without occluding the reader viewport, manage notes via a 3-column modal manager, format text using a rich editor, dictate notes via local speech-to-text (Whisper), and invoke AI actions for summarization, drafting, and analysis.

---

## 1. Quick Note Widget and Modal Manager Architecture

Notes can be created via a lightweight, floating quick note panel (`nota-rapida.html`) or managed at scale through the 3-column modal (`notas.html`).

The quick note panel is toggled via `togglePanelNotaRapida()` [web/js/modulos/notas.js:23-31] and automatically captures the active book name and page number (`paginaActual`) [web/js/modulos/notas.js:40-41]. Notes are structured with metadata including title, classification/tag, page reference, book title, and HTML/Markdown content read via `_leerCamposNotaDOM()` [web/js/modulos/notas.js:75-89].

```

```

---

## 2. Rich Text Editor and Formatting Engine

The rich text editing capabilities are implemented in `notasEditor.js`. It manages contenteditable regions (`nota-editor-content`, `nota-rapida-editor-content`) and supports bold, italic, underline, strikethrough, highlights, and semantic block elements (`H1`, `H2`, `H3`).

When applying block headings or toggling structural formatting, `_aplicarToggleEncabezado()` inspects the current selection, wraps inline text or converts block boundaries (`P`, `DIV`, `H1`, `H2`, `H3`), and restores cursor focus [web/js/modulos/notasEditor.js:67-95].

```

```

---

## 3. Local Voice Dictation Pipeline

Dictation is supported directly within note editors using `notasDictado.js`. Audio capture leverages the browser's `MediaRecorder` API with dynamic MIME type fallback (`_MIME_CANDIDATOS_DICTADO`) [web/js/modulos/notasDictado.js:16-22].

Upon stopping recording, audio chunks are compiled into a `Blob`, converted to a Base64 data string, and sent to the Python backend via `eel.transcribir_dictado_voz` for local speech recognition [web/js/modulos/notasDictado.js:109-122].

```

```

---

## 4. AI Actions and Assistant Integration

Notes can be directly forwarded to Lira AI for summarization, proofreading, spelling correction, or expanded explanations.

The function `enviarNotaRapidaAIA()` extracts the active note content, formats a contextual prompt including page and classification metadata, and injects it into the AI chat modal input [web/js/modulos/notas.js:140-169]. Similarly, popups provide granular actions like improving writing or explaining concepts [web/componentes/herramientas/nota-rapida.html:59-70].

Sources: web/js/modulos/notas.js:140-169, web/componentes/herramientas/nota-rapida.html:55-70

---

# 7.2-Extraction,-Capture-and-Browser-Extension

# Extraction, Capture and Browser Extension
Relevant source files
- [backend/documento/gestor_documento_edicion_rpc.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_edicion_rpc.py)
- [backend/documento/gestor_documento_export_rpc.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_export_rpc.py)
- [backend/estudio/servicios_rpc/__init__.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/__init__.py)
- [backend/estudio/servicios_rpc/dictado_rpc.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/dictado_rpc.py)
- [backend/estudio/servicios_rpc/rag_rpc.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/rag_rpc.py)
- [backend/estudio/servidor_extension.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servidor_extension.py)
- [backend/estudio/web_reader.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/web_reader.py)
- [backend/ia/rag_module/proveedores.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/ia/rag_module/proveedores.py)
- [web/css/core/base.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/core/base.css)
- [web/css/ui/controls.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/ui/controls.css)
- [web/js/navegacion/capturaExtraccion.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/capturaExtraccion.js)

### Purpose and Scope

This page details the implementation of productivity and study auxiliary tools within LiraLoud (section 7.2). This subsystem encompasses visual rectangular cropping and extraction from the PDF viewer canvas (`capturaExtraccion.js`), the local concurrent HTTP server bridging browser extensions to the application (`servidor_extension.py`), local voice dictation powered by `faster-whisper` (`dictado_rpc.py`), and screen capture integration (`servicios_rpc/sistema_media.py`).

Sources: `web/js/navegacion/capturaExtraccion.js`, `backend/estudio/servidor_extension.py`, `backend/estudio/servicios_rpc/dictado_rpc.py`

---

## 1. Visual Cropping and Extraction Engine

The visual extraction module allows users to drag a rectangular bounding box over the active reader canvas to capture diagrams, formulas, or text regions.

When `toggleModoRecorteExtraccion()` is invoked, it disables conflicting interaction modes (`_desactivarOtrosModosParaRecorte`) such as the highlighter, text editor, or element mover [web/js/navegacion/capturaExtraccion.js14-25](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/capturaExtraccion.js#L14-L25) It toggles active CSS classes on extraction toolbar buttons and sets the canvas/container cursor to `crosshair`[web/js/navegacion/capturaExtraccion.js27-46](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/capturaExtraccion.js#L27-L46)

When active, `iniciarCapaSeleccionRecorte()` creates a transparent full-screen overlay (`#capa-recorte-overlay`) with `zIndex = '99998'` that listens for mouse dragging to render a dashed selection box (`#caja-seleccion-recorte`) [web/js/navegacion/capturaExtraccion.js58-132](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/capturaExtraccion.js#L58-L132) Upon `mouseup`, coordinates are normalized relative to the PDF viewer canvas and dispatched for visual clipping and database storage [web/js/navegacion/capturaExtraccion.js134-151](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/capturaExtraccion.js#L134-L151) Users can abort the operation by pressing the `Escape` key [web/js/navegacion/capturaExtraccion.js153-161](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/capturaExtraccion.js#L153-L161)

[Flowchart Diagram]

*Diagram 1: Bridging natural language selection events to extraction management functions.*

Sources: `web/js/navegacion/capturaExtraccion.js`

---

## 2. Browser Extension Integration Server

LiraLoud includes a lightweight, concurrent local HTTP server (`servidor_extension.py`) running on port `54321` (`PUERTO_EXTENSION`) that communicates directly with browser extensions (Chrome and Edge). This server receives URLs, web content, or PDF links from the browser and automatically downloads or imports them into LiraLoud without blocking the main event loop [backend/estudio/servidor_extension.py6-32](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servidor_extension.py#L6-L32)

### Window Focus Management

When an extension sends an ingestion request, the application automatically brings its window to the foreground. The function `enfocar_ventana_liraloud()` retrieves the native window handle from `puente_webview` or queries the Win32 API using `FindWindowW` and `EnumWindows`[backend/estudio/servidor_extension.py84-113](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servidor_extension.py#L84-L113) It delegates to `_enfocar_hwnd_win32()` which restores minimized windows (`SW_RESTORE`), temporarily attaches thread inputs via `AttachThreadInput`, and forces the window to top-most status (`HWND_TOPMOST`) before resetting it [backend/estudio/servidor_extension.py34-81](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servidor_extension.py#L34-L81)

[Flowchart Diagram]

*Diagram 2: Browser Extension HTTP server request lifecycle and window focus control flow.*

Sources: `backend/estudio/servidor_extension.py`

---

## 3. Local Dictation and Voice Transcription

LiraLoud provides offline speech-to-text dictation using `faster-whisper` (`dictado_rpc.py`). To optimize resource utilization, the Whisper model is loaded lazily upon the first transcription request [backend/estudio/servidor_extension.pyNaN-NaN](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servidor_extension.py#LNaN-LNaN)

### Transcription Pipeline

1. **Audio Decoding**: `transcribir_dictado_voz()` receives a Base64-encoded audio clip and MIME type, decoding it into a temporary file via `_decodificar_audio_a_temporal()`[backend/estudio/servicios_rpc/dictado_rpc.py41-118](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/dictado_rpc.py#L41-L118)
2. **Lazy Model Initialization**: `_cargar_modelo_whisper()` acquires `_LOCK_WHISPER` and instantiates `WhisperModel` with `device="cpu"`, `compute_type="int8"`, and respects strict offline mode via `local_files_only`[backend/estudio/servicios_rpc/dictado_rpc.py16-69](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/dictado_rpc.py#L16-L69)
3. **Execution & VAD**: The audio file is processed using `modelo.transcribe()` with language normalization and Silero VAD filtering if available (`_vad_disponible()`) [backend/estudio/servicios_rpc/dictado_rpc.py34-122](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/dictado_rpc.py#L34-L122)
4. **Cleanup**: Temporary audio files are safely purged in the `finally` block [backend/estudio/servicios_rpc/dictado_rpc.py87-132](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/dictado_rpc.py#L87-L132)

| Function / Helper | Role & Description | Cited File Lines |
| --- | --- | --- |
| `transcribir_dictado_voz()` | Main exposed RPC endpoint receiving Base64 audio clips. | [backend/estudio/servicios_rpc/dictado_rpc.py107-132](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/dictado_rpc.py#L107-L132) |
| `_cargar_modelo_whisper()` | Thread-safe lazy loader for `faster_whisper.WhisperModel`. | [backend/estudio/servicios_rpc/dictado_rpc.py50-70](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/dictado_rpc.py#L50-L70) |
| `_decodificar_audio_a_temporal()` | Decodes MIME types (`audio/webm`, etc.) into a temp file. | [backend/estudio/servicios_rpc/dictado_rpc.py41-48](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/dictado_rpc.py#L41-L48) |
| `_vad_disponible()` | Checks for Silero VAD ONNX assets in the `faster_whisper` package. | [backend/estudio/servicios_rpc/dictado_rpc.py97-104](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/estudio/servicios_rpc/dictado_rpc.py#L97-L104) |

Sources: `backend/estudio/servicios_rpc/dictado_rpc.py`

---

## 4. Screen Capture Integration

Screen capture functionality is exposed through the system media RPC layer (`iniciar_captura_pantalla` in `backend/estudio/servicios_rpc/sistema_media.py`), allowing users to snap regions of their desktop or application window for OCR, translation, or note-taking integration.

Sources: `backend/estudio/servicios_rpc/__init__.py`, `backend/estudio/servicios_rpc/sistema_media.py`

---

# 7.3-Dialogs,-Shortcuts-and-UI-Utilities

# Dialogs, Shortcuts and UI Utilities
Relevant source files
- [web/css/features/config-modal.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/config-modal.css)
- [web/css/ui/menus-overlays.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/ui/menus-overlays.css)
- [web/js/audio/gestorVoces.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/audio/gestorVoces.js)
- [web/js/audio/voiceLab.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/audio/voiceLab.js)
- [web/js/core/dialogos.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/dialogos.js)
- [web/js/core/i18n.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/i18n.js)
- [web/js/graficos/karaoke.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/graficos/karaoke.js)
- [web/js/modulos/exportadorMP3.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/exportadorMP3.js)
- [web/js/modulos/ocrManager.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ocrManager.js)
- [web/js/modulos/privacidad.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/privacidad.js)
- [web/js/modulos/ui.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ui.js)
- [web/js/motorAudio/dspAudio.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/dspAudio.js)
- [web/js/navegacion/atajos.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/atajos.js)
- [web/js/zen-mode.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/zen-mode.js)

## Purpose and Scope

This page details the implementation of LiraLoud's user interface infrastructure, focusing on modal dialogs, notifications (`dialogos.js`), global keyboard shortcut management (`atajos.js`), the minimalist Zen mode layout engine (`zen-mode.js`), configuration synchronization and UI utilities (`ui.js`), and associated CSS overlay architecture.

---

## 1. Unified Dialog and Toast System (`dialogos.js`)

The `dialogos.js` module provides a centralized utility library for rendering custom modal dialogs (`liraAlert`, `liraConfirm`, `liraPrompt`) and floating notification toasts (`mostrarToastLira`). It avoids native browser popups by injecting themed DOM elements styled with embedded SVG icons.

The module maintains an internal dictionary of SVG path bodies (`CUERPOS_SVG`) mapped through semantic aliases (`ALIAS_CLAVES`) to generate consistent iconography across alerts and dialog prompts via `crearSVG(cuerpo, extraClass)`[web/js/core/dialogos.js8-71](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/dialogos.js#L8-L71)

```

```

### Key Functions

- `crearSVG(cuerpo, extraClass)`: Constructs sanitized SVG icon markups using validated CSS class strings [web/js/core/dialogos.js8-14](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/dialogos.js#L8-L14)
- `liraAlert(mensaje, tipo)`: Displays a modal alert box with an icon determined by the notification type (`info`, `advertencia`, `error`, `exito`).
- `liraConfirm(mensaje, titulo)`: Returns a `Promise` resolving to `true` or `false` based on user button selection.
- `mostrarToastLira(mensaje, tipo)`: Appends an auto-dismissing toast container to the document body.

Sources: `web/js/core/dialogos.js:1-71`

---

## 2. Keyboard Shortcuts (`atajos.js`)

The `atajos.js` module registers global `keydown` event listeners to orchestrate rapid navigation, playback control, and feature toggles without interacting with toolbar buttons.

To prevent shortcut interference during text manipulation or PDF annotations, the listener inspects the global flag `window.textoEditandoActivo`[web/js/navegacion/atajos.js9-10](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/atajos.js#L9-L10) If active, shortcut handlers return early.

```

```

### Key Components

- `window.textoEditandoActivo`: Global boolean flag suppressing shortcuts when editing text layers [web/js/navegacion/atajos.js9-10](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/atajos.js#L9-L10)
- `atajosIcons`: A dictionary containing embedded SVG definitions for menu shortcuts like play/pause, speed adjustment, and page turning [web/js/navegacion/atajos.js12-20](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/atajos.js#L12-L20)

Sources: `web/js/navegacion/atajos.js:1-20`

---

## 3. Zen Mode Layout Engine (`zen-mode.js`)

The `zen-mode.js` module manages the minimalist distraction-free reading layout. When toggled, it dynamically reparents DOM elements from standard toolbars into dedicated Zen containers (`zen-filtros-container`, `zen-limites-container`, `zen-voz-select-container`) and applies the `modo-minimalista` CSS class to `document.body`.

```

```

### Key Functions

- `_activarLayoutModoZen()`: Injects filter rows, column limits, and voice selectors into Zen panel containers [web/js/zen-mode.js13-55](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/zen-mode.js#L13-L55)
- `_restaurarLayoutModoNormal()`: Reverts DOM nodes back to their original toolbar parents and removes minimalist classes [web/js/zen-mode.js84-110](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/zen-mode.js#L84-L110)
- `toggleZenVoz()` / `toggleZenMenu()`: Controls visibility toggles for floating Zen auxiliary drawers [web/js/zen-mode.js120-163](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/zen-mode.js#L120-L163)

Sources: `web/js/zen-mode.js:1-118`

---

## 4. Configuration and UI Utilities (`ui.js`)

The `ui.js` module handles cross-component UI state synchronization, voice catalog handshakes with the Python backend, slider/input binding, and cropping boundary calculations.

```

```

### Key Functions

- `llenarTodosLosSelectores()`: Fetches browser speech synthesis voices, bundles names, and performs a handshake via `eel.obtener_todas_las_voces_descarga()` to unify local Piper and browser catalogs [web/js/modulos/ui.js12-47](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ui.js#L12-L47)
- `cambiarVozLive()`: Immediately halts current speech playback, updates `vozPredeterminada`, saves the selection via `eel.guardar_voz_default()`, clears text cache, and restarts reading sessions [web/js/modulos/ui.js52-108](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ui.js#L52-L108)
- `sincronizarSlider(tipo)` / `sincronizarInput(tipo)`: Bidirectional synchronization between range sliders (`rng-*`) and numeric input boxes (`num-*`), updating RAM variables (`velocidadLectura`, `pitchLectura`, `pausaPunto`) [web/js/modulos/ui.js111-150](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ui.js#L111-L150)
- `obtenerLimitesVisiblesRecorte()`: Computes internal canvas pixel bounding boxes (`minX`, `maxX`, `minY`, `maxY`) based on active white-border crop sliders (`rng-recorte-pdf`) [web/js/modulos/ui.js152-180](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ui.js#L152-L180)

Sources: `web/js/modulos/ui.js:12-180`

---

## 5. Modals and Overlay Styling (`config-modal.css`, `menus-overlays.css`)

LiraLoud's modal and overlay architecture relies on modular CSS rule sets located under `web/css/features/config-modal.css` and `web/css/ui/menus-overlays.css`.

### Architectural Pattern

- **Flexbox centering**: Overlays use absolute/fixed centering with high `z-index` layers to guarantee modal focus above the PDF canvas renderer.
- **Backdrop dimming**: Semi-transparent dark backdrops (`rgba(0,0,0,0.5)`) isolate active configuration panels.
- **Responsive scaling**: Modals incorporate max-height constraints with internal vertical scrolling (`overflow-y: auto`) to accommodate dense control sets like the Voice Lab or Translation settings.

Sources: `web/css/features/config-modal.css`, `web/css/ui/menus-overlays.css`

---

# 8-Tutorial-System-and-Internationalization

# Tutorial System and Internationalization
Relevant source files
- [web/js/i18n/es.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/es.js)
- [web/js/tutorial/tutorial_motor.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_motor.js)

## Purpose and Scope

This page provides a high-level overview of the onboarding tutorial subsystem and the multilingual internationalization (i18n) layer in LiraLoud. The tutorial system guides users through core reading and productivity features using dynamic element spotligthing, step navigation, and audio narration. The i18n layer provides real-time translation and multi-language support across ten distinct locale dictionaries.

For detailed technical specifications, implementation details, and step catalogues, refer to the following child pages:

- [Tutorial Engine and Demos](/jpgm25342-hub/LiraLoud/8.1-tutorial-engine-and-demos)
- [Tutorial Step Catalogs](/jpgm25342-hub/LiraLoud/8.2-tutorial-step-catalogs)
- [Internationalization (i18n)](/jpgm25342-hub/LiraLoud/8.3-internationalization-(i18n))

---

## 8.1. Tutorial Engine and Demos

The onboarding architecture is controlled by state-driven navigation routines located in `web/js/tutorial/tutorial_motor.js`. It manages interactive steps, conditional event listeners, element spotlight overlays, and audio narration synchronization. When an onboarding tour is active (`window.tutorialActivo = true`), the engine tracks the current step index (`window.tutorialPasoActual`) and evaluates DOM conditions to advance or halt the user journey [web/js/tutorial/tutorial_motor.js:10-43].

The engine coordinates multiple sub-stages across features (such as Zen mode, OCR menus, and configuration modals) via specialized helper functions like `sincronizarSpotlightPaso1()` and timeout schedulers (`setTimeoutTutorial`) [web/js/tutorial/tutorial_motor.js:57-143].

For detailed information on navigation logic, audio narration, and content registries, see [Tutorial Engine and Demos](/jpgm25342-hub/LiraLoud/8.1-tutorial-engine-and-demos).

Title: Tutorial Engine State and Spotlight Pipeline

[Flowchart Diagram]

Sources: [web/js/tutorial/tutorial_motor.js10-143](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_motor.js#L10-L143)

---

## 8.2. Tutorial Step Catalogs

LiraLoud divides its feature onboarding into discrete step catalogs (`pasos_lectura*` and `pasos_herr*`). Each file defines localized instructions, target element selectors, expected user actions, and validation triggers for a specific feature domain—ranging from basic PDF navigation and the built-in dictionary to advanced modules like the Theater casting mode, AI chat, extraction tools, and OCR layouts.

These step files interact directly with `tutorial_motor.js` to highlight relevant UI containers and verify completion before unlocking subsequent phases of the application.

For a complete breakdown of step definitions per feature area, see [Tutorial Step Catalogs](/jpgm25342-hub/LiraLoud/8.2-tutorial-step-catalogs).

Title: Feature Step Catalog Integration

[Flowchart Diagram]

Sources: [web/js/tutorial/tutorial_motor.js1-183](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_motor.js#L1-L183)

---

## 8.3. Internationalization (i18n)

The internationalization layer manages UI string replacement and dictionary lookups across ten supported languages (`es`, `en`, `fr`, `de`, `pt`, `ru`, `zh`, `hi`, `ar`, `bn`). The runtime environment is managed by `web/js/core/i18n.js`, which loads individual locale dictionaries such as `web/js/i18n/es.js`.

Dictionaries store direct mappings between DOM element data-keys or internal identifiers and localized strings (e.g., `"btn-pdf": "PDF"`, `"btn-ocr": "Forzar OCR"`) [web/js/i18n/es.js:4-12]. The i18n runtime dynamically injects these strings into buttons, modals, configuration tabs, and shortcut labels upon language switching or application startup.

For details on the runtime implementation, dictionary schemas, and instructions for contributing a new language, see [Internationalization (i18n)](/jpgm25342-hub/LiraLoud/8.3-internationalization-(i18n)).

Title: i18n Dictionary Resolution Pipeline

[Flowchart Diagram]

Sources: [web/js/i18n/es.js1-147](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/es.js#L1-L147)

---

# 8.1-Tutorial-Engine-and-Demos

# Tutorial Engine and Demos
Relevant source files
- [web/css/features/tutorial.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/tutorial.css)
- [web/js/tutorial/tutorial_audio.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_audio.js)
- [web/js/tutorial/tutorial_datos.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_datos.js)
- [web/js/tutorial/tutorial_datos_lectura.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_datos_lectura.js)
- [web/js/tutorial/tutorial_demos.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_demos.js)
- [web/js/tutorial/tutorial_motor.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_motor.js)
- [web/js/tutorial/tutorial_motor_hints.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_motor_hints.js)
- [web/js/tutorial/tutorial_motor_inicio.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_motor_inicio.js)
- [web/js/tutorial/tutorial_motor_navegacion.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_motor_navegacion.js)

### Purpose and Scope

This document details the architecture and implementation of the LiraLoud interactive onboarding tutorial engine, located in `web/js/tutorial/`. The tutorial engine manages guided user flows, runtime state tracking (`tutorialActivo`, `tutorialPasoActual`), spotlight UI highlighting (`.tour-spotlight-active`), interactive calibration demos, multi-language localization (`CALIBRACION_POR_IDIOMA`, `getTourText`), visual mouse/keyboard hints, and synchronized text-to-speech audio narration.

---

### 1. Tutorial Engine Core & Navigation State

The core tutorial lifecycle is managed by `web/js/tutorial/tutorial_motor.js` and `web/js/tutorial/tutorial_motor_navegacion.js`. These modules initialize global flags (`window.tutorialActivo`, `window.tutorialPasoActual`, `window.tutorialCompletado`) and handle timer-based step progression, spotlight synchronization, and modal containment.

Sub-step trackers (e.g., `subEtapaPaso2`, `subEtapaPaso3`, `subEtapaPaso4a`) control complex, multi-phase user interactions within a single logical step before allowing progression to the next index.

```

```

Sources: [web/js/tutorial/tutorial_motor.js10-143](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_motor.js#L10-L143)[web/js/tutorial/tutorial_motor_navegacion.js1-40](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_motor_navegacion.js#L1-L40)

---

### 2. Interactive Demos & Canvas Calibration

The tutorial includes interactive demos and dynamically generated documents for feature testing. `web/js/tutorial/tutorial_demos.js` provides `_crearLienzoPaginaDemoTutorial()` to instantiate an offscreen canvas (`<canvas>`) used as a calibration document when users test features like karaoke clicking, fixed-point reading, column limits, and theater voice casting.

Multi-language calibration text and localization data structures are defined in `web/js/tutorial/tutorial_datos_lectura.js` via the `CALIBRACION_POR_IDIOMA` dictionary.

```

```

Sources: [web/js/tutorial/tutorial_demos.js5-51](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_demos.js#L5-L51)[web/js/tutorial/tutorial_datos_lectura.js5-16](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_datos_lectura.js#L5-L16)

---

### 3. Dynamic Internationalization & Shortcut Helpers

`web/js/tutorial/tutorial_datos.js` handles runtime localization interpolation, shortcut string formatting, and event combination parsing for the tutorial overlay. Key functions include:

- `getTourText(key, defaultEs, vars)`: Resolves dynamic translation tokens via `window.t` or `translateDynamicText`, falling back to Spanish defaults and interpolating template variables (`${cfg.prop}` or `{prop}`).
- `teclasDelAtajo(combo)`: Translates shortcut combos (e.g., `control+alt+ `) into human-readable an array of keys (Ctrl, Alt, Space).
- `aplicarAtajoEnTexto(txt)`: Injects dynamically configured user shortcuts directly into tutorial card descriptions.

```
Sources: [web/js/tutorial/tutorial_datos.js:10-48], [web/js/tutorial/tutorial_datos.js:132-138]()

```

---

### 4. Visual Hints and Mouse/Keyboard Prompts

`web/js/tutorial/tutorial_motor_hints.js` renders floating visual aids (`#tour-mouse-hint` and `#tour-keyboard-hint`) to guide user interactions.

When a step requires interacting with a specific canvas coordinate or DOM element, `posicionarMouseHintEnCoordenadas(pdfX, pdfY, textoBadge, tipoClick)` projects PDF document coordinates onto screen pixels using the active page scaling factor (`datosPagina.ancho_pagina_pdf`), attaching animated click ripple effects (`.tour-click-ripple`).

```

```

Sources: [web/js/tutorial/tutorial_motor_hints.js18-50](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_motor_hints.js#L18-L50)[web/js/tutorial/tutorial_motor_hints.js81-110](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_motor_hints.js#L81-L110)

---

### 5. Narration and Audio TTS Pipeline

`web/js/tutorial/tutorial_audio.js` orchestrates spoken narration for each tutorial step. It maintains a cancellation token system (`tutorialSpeechToken`) to abort pending audio tasks when users navigate quickly between steps.

Key operations:

- `detenerAudioTutorial()`: Cancels active speech timeouts, audio elements (`window._tutorialAudioEl`), and browser speech synthesis API calls.
- `narrarPasoTutorial(textoHTML, autoAvanzar)`: Strips HTML tags and emojis, maps language codes to BCP 47 tags (`langTagMap`), synthesizes speech, and calculates estimated reading durations to optionally auto-advance tutorial steps upon completion.

```
Sources: [web/js/tutorial/tutorial_audio.js:10-40], [web/js/tutorial/tutorial_audio.js:98-150]()

```

---

### 6. Styling and Spotlight Overlays

`web/css/features/tutorial.css` defines the visual hierarchy for the tutorial subsystem.

- `#tour-guia-overlay`: A fixed backdrop (`rgba(10, 15, 29, 0.45)`) blocking raw UI interactions while allowing spotlighted elements to remain interactive via `pointer-events: auto`.
- `.tour-card`: Styled floating container with high z-index (`100010`) and smooth CSS transitions (`tourCardPop`).
- `.tour-spotlight-active`: Applies a blinking electrical-blue pulse animation (`tourBlinkPulse`) to spotlight target buttons, modals, and switches during onboarding.

```
Sources: [web/css/features/tutorial.css:6-35], [web/css/features/tutorial.css:162-183]()

```

---

# 8.2-Tutorial-Step-Catalogs

# Tutorial Step Catalogs
Relevant source files
- [web/js/tutorial/pasos_herr_cuaderno.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_herr_cuaderno.js)
- [web/js/tutorial/pasos_herr_edicion.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_herr_edicion.js)
- [web/js/tutorial/pasos_herr_extraccion.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_herr_extraccion.js)
- [web/js/tutorial/pasos_herr_ia_trad.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_herr_ia_trad.js)
- [web/js/tutorial/pasos_herr_notas.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_herr_notas.js)
- [web/js/tutorial/pasos_herr_ocr_config.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_herr_ocr_config.js)
- [web/js/tutorial/pasos_herramientas.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_herramientas.js)
- [web/js/tutorial/pasos_lectura.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_lectura.js)
- [web/js/tutorial/pasos_lectura_diccionario.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_lectura_diccionario.js)
- [web/js/tutorial/pasos_lectura_diccionario_ext.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_lectura_diccionario_ext.js)
- [web/js/tutorial/pasos_lectura_inicio.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_lectura_inicio.js)
- [web/js/tutorial/pasos_lectura_limites.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_lectura_limites.js)
- [web/js/tutorial/pasos_lectura_reproduccion.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_lectura_reproduccion.js)
- [web/js/tutorial/pasos_lectura_teatro.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_lectura_teatro.js)
- [web/js/tutorial/tutorial_datos_extraccion.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_datos_extraccion.js)
- [web/js/tutorial/tutorial_datos_extraccion_ext.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_datos_extraccion_ext.js)
- [web/js/tutorial/tutorial_datos_ia_trad.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_datos_ia_trad.js)
- [web/js/tutorial/tutorial_demos_extraccion.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/tutorial_demos_extraccion.js)

## Purpose and Scope

This page details the step catalogs of the interactive onboarding tour system in LiraLoud (`web/js/tutorial/`). The step catalogs are modularly structured into two primary arrays: **Reading Steps** (`PASOS_LECTURA`) and **Tool Steps** (`PASOS_HERRAMIENTAS`), which are ultimately combined into the global GUI tour registry `PASOS_TOUR_GUI`[web/js/tutorial/pasos_herramientas.js14-15](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_herramientas.js#L14-L15) These step definitions govern user onboarding across reading configuration, layout limits, dictionary rules, AI assistants, note-taking, text editing, extractions, and OCR.

---

## 1. Step Architecture and Assembler Pipeline

The tutorial step catalogs follow a modular composition pattern. Individual script files declare specialized arrays corresponding to discrete application feature areas. These arrays are then aggregated into master assemblies:

- `PASOS_LECTURA`: Assembled in `web/js/tutorial/pasos_lectura.js`[web/js/tutorial/pasos_lectura.js5-12](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_lectura.js#L5-L12)
- `PASOS_HERRAMIENTAS`: Assembled in `web/js/tutorial/pasos_herramientas.js`[web/js/tutorial/pasos_herramientas.js5-12](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_herramientas.js#L5-L12)
- `PASOS_TOUR_GUI`: Combines both reading and tool catalogs into a single sequential array exposed on the window object [web/js/tutorial/pasos_herramientas.js14-15](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_herramientas.js#L14-L15)

### Step Object Schema

Every step in the catalog is a JavaScript object conforming to a standardized interface utilized by the tutorial engine (`tutorial_motor.js`):

1. `id`: A unique string identifier for tracking progression.
2. `getTargets()` or `targetSelector`: Dynamic or static DOM element resolution functions returning target elements for spotlight highlighting.
3. `posicion`: Positioning hint for the floating tour card (`"top-left"`, `"right-panel"`, `"adaptable-paso-1"`, etc.).
4. `getTitulo()` / `getInstruccion()` / `getDetalleExtra()`: Internationalized text generator functions evaluating the active language state (`detectarIdiomaTutorialActivo()`) [web/js/tutorial/pasos_herr_cuaderno.js40-41](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_herr_cuaderno.js#L40-L41)
5. `accionCondicional(siguiente)`: Optional callback invoked when entering the step to bind custom event listeners, DOM observers, or conditional triggers that programmatically advance the tour via `siguiente()`.

[Flowchart Diagram]

*Sources: `web/js/tutorial/pasos_lectura.js:1-14`*, `web/js/tutorial/pasos_herramientas.js:1-16`

---

## 2. Reading Step Catalog (`PASOS_LECTURA`)

The reading catalog guides the user through initial document loading, voice calibration, multi-column limit adjustments, abbreviations, and multi-voice theater mode.

### 2.1 Launcher, Language, and Voice (`pasos_lectura_inicio.js`)

- **Step 1 (`paso_1_lanzador`)**: Detects document launcher overlays (`#lira-lanzador-overlay`, `#lira-bienvenida`) or document loading triggers (`#btn-pdf`) [web/js/tutorial/pasos_lectura_inicio.js11-34](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_lectura_inicio.js#L11-L34) Binds event listeners to `lira:documento-cargado` and monitors `rutaPDFActual` changes to automatically advance the tour [web/js/tutorial/pasos_lectura_inicio.js81-94](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_lectura_inicio.js#L81-L94)
- **Step 2 (`paso_2_idioma_y_voz`)**: Calibrates speech engine parameters, language search filters (`#busqueda-idioma-live`), and voice selection dropdowns (`#busqueda-voz-live`) [web/js/tutorial/pasos_lectura_inicio.js116-132](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_lectura_inicio.js#L116-L132)

### 2.2 Limits and Column Cuts (`pasos_lectura_limites.js`)

- **Step 4.1 (`paso_4a_limites_columnas`)**: Manages multi-column PDF layouts by instructing users to insert vertical cuts (`#btn-agregar-corte-v`) [web/js/tutorial/pasos_lectura_limites.js31-40](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_lectura_limites.js#L31-L40) Dynamically switches sub-stages (`subEtapaPaso4a`) as the user drags red cutting lines across `#visor-container` or utilizes keyboard shortcuts (`Ctrl + Space`) [web/js/tutorial/pasos_lectura_limites.js46-73](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_lectura_limites.js#L46-L73)

### 2.3 Dictionary and Abbreviations (`pasos_lectura_diccionario.js`, `pasos_lectura_diccionario_ext.js`)

- **Step 5 (`paso_6_abrir_abreviaturas`)**: Targets the dictionary modal trigger (`#btn-dicc` or `#btn-zen-dicc`) [web/js/tutorial/pasos_lectura_diccionario.js23-29](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_lectura_diccionario.js#L23-L29) to teach pronunciation rules without altering original PDF files [web/js/tutorial/pasos_lectura_diccionario.js44](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_lectura_diccionario.js#L44-L44)
- **Step 5.1 (`paso_7a_campo_sigla`)**: Focuses input fields (`#input-sigla`, `#input-significado`) [web/js/tutorial/pasos_lectura_diccionario.js96-100](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_lectura_diccionario.js#L96-L100) and activates click-to-capture mode on document text.
- **Step 5.4 (`paso_8b_desactivar_abreviatura`)**: Sub-staged tour step (`subEtapaPaso8b`) that guides the user to toggle individual rule checkboxes (`.switch-individual`) within `#tabla-terminos` to pause specific abbreviations temporarily [web/js/tutorial/pasos_lectura_diccionario_ext.js7-38](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_lectura_diccionario_ext.js#L7-L38)

```mermaid
sequenceDiagram
    participant User as User / DOM
    participant Step as pasos_lectura_limites.js
    participant Engine as tutorial_motor.js
    Note over Step,Engine: Paso 4.1: Column Limits & Vertical Cuts
    User->>Step: Click "+ Cut" button (
    Step->>Engine: Trigger subEtapaPaso4a = 1
    Engine->>User: Highlight red vertical cutting line in
    User->>Step: Drag line or press Ctrl + Space
    Step->>Engine: advanceToNextStep()
    Engine->>User: Proceed to validation sub-stage
```

*Sources: `web/js/tutorial/pasos_lectura_inicio.js:9-134`*, `web/js/tutorial/pasos_lectura_limites.js:9-79`*, `web/js/tutorial/pasos_lectura_diccionario.js:9-100`*, `web/js/tutorial/pasos_lectura_diccionario_ext.js:6-38`

---

## 3. Tools Step Catalog (`PASOS_HERRAMIENTAS`)

The tools catalog covers productivity modules, including the Lira AI assistant, document translation, visual extraction, note-taking, and OCR.

### 3.1 Lira AI and Translation (`pasos_herr_ia_trad.js`)

- **Step 7.1 (`paso_10a_abrir_ia`)**: Targets `#btn-ia` (or zen menu buttons) to open the Lira AI modal assistant [web/js/tutorial/pasos_herr_ia_trad.js10-25](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_herr_ia_trad.js#L10-L25)
- **Step 7.2 (`paso_10b_chat_ia`)**: Highlights chat tabs (`#btn-tab-chat`), output mode selectors (`#sel-ia-modo-salida`), and chat input fields (`#ia-chat-input`) [web/js/tutorial/pasos_herr_ia_trad.js108-116](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_herr_ia_trad.js#L108-L116)
- **Step (`paso_10k_probar_traductor`)**: Initiates translation and reading sequences over `#visor-container`, validating playback state via `isReproduciendo()` and advancing upon completion [web/js/tutorial/pasos_herr_edicion.js7-144](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_herr_edicion.js#L7-L144)

### 3.2 Extraction, Crops, and Shapes (`pasos_herr_extraccion.js`)

- **Step (`paso_10n_capturar_recorte`)**: Directs users to extraction tools (`#btn-crop-extract`, `#btn-crop-extract-zen`) [web/js/tutorial/pasos_herr_extraccion.js7-27](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_herr_extraccion.js#L7-L27) to capture diagrams and images via bounding box dragging.

### 3.3 Notes and Notebook (`pasos_herr_notas.js`, `pasos_herr_cuaderno.js`)

- **Step (`paso_10q_nota_rapida`)**: Interacts with the quick note panel (`#panel-nota-rapida`) and shortcut bindings (`Alt + N`) [web/js/tutorial/pasos_herr_notas.js7-22](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_herr_notas.js#L7-L22)
- **Step (`paso_10r_cuaderno_apuntes`)**: Monitors `#modal-notas` and the global notebook shortcut (`N`) to inspect all aggregated document notes [web/js/tutorial/pasos_herr_cuaderno.js7-28](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_herr_cuaderno.js#L7-L28)

### 3.4 OCR and Audio Configuration (`pasos_herr_ocr_config.js`)

- **Step (`paso_10s_reconocimiento_ocr`)**: Controls RapidOCR integration (`#btn-menu-ocr`, `#dropdown-ocr-menu`, `#zen-details-ocr`) [web/js/tutorial/pasos_herr_ocr_config.js10-40](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_herr_ocr_config.js#L10-L40) explaining automatic background processing for scanned image pages [web/js/tutorial/pasos_herr_ocr_config.js74-76](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_herr_ocr_config.js#L74-L76)

[Flowchart Diagram]

*Sources: `web/js/tutorial/pasos_herr_ia_trad.js:9-105`*, `web/js/tutorial/pasos_herr_edicion.js:5-144`*, `web/js/tutorial/pasos_herr_extraccion.js:5-127`*, `web/js/tutorial/pasos_herr_notas.js:5-136`*, `web/js/tutorial/pasos_herr_cuaderno.js:5-124`*, `web/js/tutorial/pasos_herr_ocr_config.js:5-103`

---

## 4. Conditional Action Handlers and DOM Synchronization

To ensure robust test-driven navigation during the tour, steps employ `accionCondicional(siguiente)` callbacks. These handlers attach dynamic `MutationObserver` instances, interval checks, and event listeners directly to DOM elements.

- **Dynamic Target Resolution**: Functions like `getTargets()` evaluate application states (such as `.modo-minimalista` vs. standard toolbars, or modal open/closed attributes) to supply precise DOM node arrays to the spotlight renderer [web/js/tutorial/pasos_herr_cuaderno.js16-28](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_herr_cuaderno.js#L16-L28)
- **Automatic Advancement**: Steps monitoring audio playback or text selection listen for custom window events (`lira:documento-cargado`[web/js/tutorial/pasos_lectura_inicio.js81](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/tutorial/pasos_lectura_inicio.js#L81-L81) karaoke updates) to advance programmatically without requiring manual clicks on the tour navigation card.

Sources:

- `web/js/tutorial/pasos_lectura.js`
- `web/js/tutorial/pasos_herramientas.js`
- `web/js/tutorial/pasos_lectura_inicio.js`
- `web/js/tutorial/pasos_lectura_limites.js`
- `web/js/tutorial/pasos_lectura_diccionario.js`
- `web/js/tutorial/pasos_lectura_diccionario_ext.js`
- `web/js/tutorial/pasos_herr_ia_trad.js`
- `web/js/tutorial/pasos_herr_edicion.js`
- `web/js/tutorial/pasos_herr_extraccion.js`
- `web/js/tutorial/pasos_herr_notas.js`
- `web/js/tutorial/pasos_herr_cuaderno.js`
- `web/js/tutorial/pasos_herr_ocr_config.js`

---

# 8.3-Internationalization-(i18n)

# Internationalization (i18n)
Relevant source files
- [web/js/audio/gestorVoces.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/audio/gestorVoces.js)
- [web/js/core/i18n.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/i18n.js)
- [web/js/i18n/ar.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/ar.js)
- [web/js/i18n/bn.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/bn.js)
- [web/js/i18n/de.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/de.js)
- [web/js/i18n/en.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/en.js)
- [web/js/i18n/es.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/es.js)
- [web/js/i18n/fr.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/fr.js)
- [web/js/i18n/hi.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/hi.js)
- [web/js/i18n/pt.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/pt.js)
- [web/js/i18n/ru.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/ru.js)
- [web/js/i18n/zh.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/zh.js)
- [web/js/navegacion/atajos.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/atajos.js)
- [web/js/zen-mode.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/zen-mode.js)

## Purpose and Scope

This section details the internationalization (i18n) infrastructure of LiraLoud. It covers the runtime localization engine implemented in `web/js/core/i18n.js`, the ten supported language dictionary files (`es`, `en`, `fr`, `de`, `pt`, `ru`, `zh`, `hi`, `ar`, `bn`), and the procedural guidelines for introducing a new language to the application shell.

Sources: [web/js/core/i18n.js1](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/i18n.js#L1-L1)[web/js/i18n/es.js1-3](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/es.js#L1-L3)

---

## Runtime Localization Engine (`web/js/core/i18n.js`)

The i18n runtime is initialized globally by exposing and extending the `window.LIRA_I18N` namespace object. Each language dictionary registers itself onto this global container using its ISO language code as the lookup key.

- **Global Namespace Initialization:** Language files assign translation mappings to `window.LIRA_I18N[langCode]`, ensuring safe incremental loading and fallback behaviors [web/js/i18n/en.js1-3](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/en.js#L1-L3)
- **DOM Traversal & Key Resolution:** The i18n core scans the DOM for elements containing specific data attributes or keys (such as `data-i18n`) and swaps their text content or placeholder attributes with the corresponding string from the active dictionary.
- **Active Language State:** The currently selected locale is persisted in client storage (or application state) and used to query `window.LIRA_I18N[currentLang][key]`.

Sources: [web/js/core/i18n.js1-5](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/i18n.js#L1-L5)[web/js/i18n/en.js1-3](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/en.js#L1-L3)

---

## Dictionary Structure and the 10 Supported Languages

LiraLoud ships with ten comprehensive language dictionaries. Each dictionary contains flat key-value pairs categorized by UI component types (buttons, labels, shortcuts, placeholders, and tutorial steps).

The ten supported language modules are:

1. Spanish (`es`): [web/js/i18n/es.js1-147](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/es.js#L1-L147)
2. English (`en`): [web/js/i18n/en.js1-158](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/en.js#L1-L158)
3. French (`fr`): [web/js/i18n/fr.js1-147](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/fr.js#L1-L147)
4. German (`de`): [web/js/i18n/de.js1-150](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/de.js#L1-L150)
5. Portuguese (`pt`): [web/js/i18n/pt.js1-153](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/pt.js#L1-L153)
6. Russian (`ru`): [web/js/i18n/ru.js1-153](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/ru.js#L1-L153)
7. Chinese (`zh`): [web/js/i18n/zh.js1-174](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/zh.js#L1-L174)
8. Hindi (`hi`): [web/js/i18n/hi.js1-156](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/hi.js#L1-L156)
9. Arabic (`ar`): [web/js/i18n/ar.js1-157](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/ar.js#L1-L157)
10. Bengali (`bn`): [web/js/i18n/bn.js1-156](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/bn.js#L1-L156)

### Key Taxonomy

Keys follow a strict semantic naming convention across all 10 dictionaries:

- `btn-*`: Action buttons (e.g., `"btn-pdf": "PDF"`, `"btn-play": "▶ Read"`) [web/js/i18n/en.js4-15](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/en.js#L4-L15)
- `lbl-*`: Interface labels and configuration settings (e.g., `"lbl-velocidad": "Speed:"`) [web/js/i18n/en.js13](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/en.js#L13-L13)
- `atajo-*`: Keyboard shortcut descriptions (e.g., `"atajo-play_pause": "Play / Pause"`) [web/js/i18n/en.js76](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/en.js#L76-L76)
- `ph-*`: Input placeholders (e.g., `"ph-buscar": "Search..."`) [web/js/i18n/en.js95](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/en.js#L95-L95)
- `opt-*`: Dropdown and selection options (e.g., `"opt-auto-detect": "🌐 Auto Detect"`) [web/js/i18n/en.js143](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/en.js#L143-L143)

Sources: [web/js/i18n/en.js1-158](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/en.js#L1-L158)[web/js/i18n/es.js1-147](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/es.js#L1-L147)

---

## Translation Data Flow (Natural Language to Code Entity Space)

The following diagram bridges natural language configuration strings with their corresponding JavaScript runtime components and dictionary files.

[Flowchart Diagram]

Sources: [web/js/core/i18n.js1](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/i18n.js#L1-L1)[web/js/i18n/en.js1-3](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/en.js#L1-L3)[web/js/i18n/ar.js1-3](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/ar.js#L1-L3)

---

## Adding a New Language

To introduce an additional language into LiraLoud, developers must follow a structured integration path across the frontend asset pipeline and runtime modules.

[Flowchart Diagram]

### Procedural Steps:

1. **File Creation:** Create a new JavaScript file under `web/js/i18n/` using the two-letter ISO 639-1 code (e.g., `xx.js`).
2. **Namespace Binding:** Ensure the file attaches its dictionary to the global window object [web/js/i18n/en.js1-3](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/en.js#L1-L3):

```
window.LIRA_I18N = window.LIRA_I18N || {};
window.LIRA_I18N["xx"] = {
    "btn-pdf": "...",
    // ... translation keys
};
```
3. **HTML Registration:** Reference the new script file inside `web/index.html` alongside the existing language dictionaries.
4. **UI Integration:** Add the language option to the configuration view drop-downs so `web/js/core/i18n.js` can resolve the new locale code during runtime switching.

Sources: [web/js/core/i18n.js1](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/core/i18n.js#L1-L1)[web/js/i18n/en.js1-3](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/i18n/en.js#L1-L3)

---

# 9-Glossary

# Glossary
Relevant source files
- [backend/core/webview_bridge.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/core/webview_bridge.py)
- [backend/documento/gestor_documento_rpc.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py)
- [backend/documento/procesador_texto.py](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/procesador_texto.py)
- [web/componentes/herramientas/nota-rapida.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/herramientas/nota-rapida.html)
- [web/componentes/modales/notas.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/modales/notas.html)
- [web/componentes/modales/teatro.html](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/modales/teatro.html)
- [web/css/features/notas.css](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/css/features/notas.css)
- [web/js/graficos/karaoke.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/graficos/karaoke.js)
- [web/js/ia/tiendaOllama.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/ia/tiendaOllama.js)
- [web/js/modulos/diccionario.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/diccionario.js)
- [web/js/modulos/teatro.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/teatro.js)
- [web/js/modulos/tiendaVoces.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/tiendaVoces.js)
- [web/js/modulos/ui.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ui.js)
- [web/js/motorAudio/dspAudio.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/dspAudio.js)
- [web/js/motorAudio/filtrosLectura.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/filtrosLectura.js)
- [web/js/navegacion/buscadorPDF.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/buscadorPDF.js)
- [web/js/navegacion/cuadroTexto.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/cuadroTexto.js)
- [web/js/navegacion/editorTexto.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTexto.js)
- [web/js/visor/canvasEventos.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasEventos.js)
- [web/js/visor/canvasRenderer.js](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasRenderer.js)

## Purpose and Scope

This page provides precise technical definitions and architectural code pointers for domain-specific terminology, Spanish jargon, and internal subsystem nicknames used throughout the LiraLoud codebase. It bridges natural language descriptions with exact Python and JavaScript code entities.

---

## 1. Core State and Architecture

### `estado_app`

The global state container instance in the Python backend that manages application-wide state, including open document handles, zoom factors, layout caches, and running thread locks.

- **Code Entity:**`backend/core/estado_global.py`
- **Usage Example:** Accessed and modified across RPC handlers such as `cargar_documento`[backend/documento/gestor_documento_rpc.py92-122](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L92-L122)

### `snapshot`

A state capture mechanism used in the PDF editing and document history pipeline (`historial_pdf.py`) to support undo/redo operations and incremental filter re-applications without full page re-renders.

- **Code Entity:**`backend/documento/historial_pdf.py` (`registrar_snapshot`, `deshacer_snapshot`)
- **Usage Example:**`registrar_snapshot` is called during layout edits and document modifications [backend/documento/gestor_documento_rpc.py69-75](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L69-L75)

### `lanzador`

The application entrypoint script (`app_principal.pyw`) that initializes the logging system, configures PyInstaller runtime hooks, unpacks bundled assets, and launches the pywebview/Eel window shell.

- **Code Entity:**`app_principal.pyw`

[Flowchart Diagram]

*Sources: app_principal.pyw, backend/core/webview_bridge.py*

---

## 2. Document Layout and Viewer Terms

### `cortes verticales` (`cortesV`)

Vertical column boundary lines defined on a PDF page layout to segment multi-column documents into discrete vertical strips for reading order processing and text extraction.

- **Code Entity:**`web/js/visor/canvasEventos.js` (`_detectarHitCorteV`, `cortesV`), `backend/documento/layout_engine.py`
- **Usage Example:** Hit detection and interactive handle manipulation are handled in `canvasEventos.js`[web/js/visor/canvasEventos.js49-62](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasEventos.js#L49-L62)

### `zonas excluidas` (`zonasExcluidas`)

User-defined or automatically detected bounding boxes on a page that should be ignored during OCR, text extraction, or automated TTS reading passes (e.g., headers, footers, watermarks).

- **Code Entity:**`web/js/visor/canvasEventos.js` (`_buscarIndiceZonaExcluidaEnIndice`, `zonasExcluidas`)
- **Usage Example:**`_manejarMouseDownZonaExcluida` handles creation, resizing, and deletion [web/js/visor/canvasEventos.js106-138](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/visor/canvasEventos.js#L106-L138)

### `bbox overlay`

DOM element overlays (`.bbox-overlay`) rendered over the PDF canvas during in-place text editing (`editorTexto.js`) to map precise PyMuPDF text blocks (`_obtener_bloques_texto_pagina`) to interactive clickable regions.

- **Code Entity:**`web/js/navegacion/editorTexto.js` (`renderizarBloquesEditor`, `calcRectCanvas`)
- **Usage Example:** Creating overlay `div` elements for each text block [web/js/navegacion/editorTexto.js106-133](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/navegacion/editorTexto.js#L106-L133)

### `solo lectura`

The fast read-only mode (`toggleModoSoloLectura`) that disables canvas-based overlay decorations, interactive column cuts, and audio TTS pipelines to provide a high-performance native scrolling reading experience.

- **Code Entity:**`web/js/graficos/karaoke.js` (`toggleModoSoloLectura`, `_sincronizarUIBotonSoloLectura`)
- **Usage Example:** Toggling UI button states and skipping overlay rendering [web/js/graficos/karaoke.js69-76](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/graficos/karaoke.js#L69-L76)

[Flowchart Diagram]

*Sources: web/js/graficos/karaoke.js*

---

## 3. Audio, TTS, and Performance Terms

### `partitura`

A JSON array structure (`partituraActual`) transmitted alongside audio stream chunks (`_enrutarPaquetePiper`) containing precise word-level start/end timestamps used for real-time karaoke synchronization.

- **Code Entity:**`web/js/graficos/karaoke.js`, `web/js/motorAudio/dspAudio.js` (`_enrutarPaquetePiper`)
- **Usage Example:** Receiving and storing incoming lyrics/timestamps [web/js/motorAudio/dspAudio.js105-109](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/dspAudio.js#L105-L109)

### `pasteleria` / `horno`

Internal slang/metaphor referring to the backend pre-rendering and caching pipeline (`motor_audio`) that bakes audio synthesis chunks, applies DSP compression/EQ profiles (`_PERFILES_DSP_PIPER`), and streams them to the client.

- **Code Entity:**`backend/audio/motor_audio/`, `web/js/modulos/ui.js` (`eel.limpiar_pasteleria`)
- **Usage Example:** Clearing synthesis cache when changing voices [web/js/modulos/ui.js77](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/ui.js#L77-L77)

### `modo teatro`

An advanced multi-voice narrative engine (`teatro.js`) that parses script-like dialogue formatting (e.g., character name prefixes like `Narrator:` or `Hamlet:`) and assigns dedicated voices and synthesis parameters per character role.

- **Code Entity:**`web/js/modulos/teatro.js`, `web/componentes/modales/teatro.html`
- **Usage Example:** Compiling page interventions into character cues [web/js/modulos/teatro.js118-142](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/teatro.js#L118-L142)

### `elenco`

The character casting dictionary (`_obtenerRepartoObraTeatro`) mapping narrative character names to specific voice IDs, engines (Piper, Kokoro, Pocket, Edge), and audio parameters.

- **Code Entity:**`web/js/modulos/teatro.js` (`_obtenerRepartoObraTeatro`, `sincronizarVocesLibroTeatro`)
- **Usage Example:** Extracting voice casting rules from theatrical works database [web/js/modulos/teatro.js28-31](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/modulos/teatro.js#L28-L31)

### `Kokoro blend` / `Pocket clone`

Advanced voice customization tools found in the Voice Lab module, allowing neural voice weight interpolation (Kokoro blending) and voice cloning profiles (Pocket cloning).

- **Code Entity:**`web/js/motorAudio/voiceLab.js` (referenced via `_PERFILES_DSP_KOKORO` in `dspAudio.js`)
- **Usage Example:** Applying crystal/studio DSP profiles to synthesized speech [web/js/motorAudio/dspAudio.js151-170](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/dspAudio.js#L151-L170)

---

## 4. AI, OCR, and Productivity Terms

### `RapidOCR`

The embedded high-precision OCR engine used for extracting text and word bounding boxes from scanned PDFs and images.

- **Code Entity:**`backend/documento/ocr_engine.py` (`procesar_ocr_pagina`, `renderizar_pixmap_ocr`), `backend/documento/ocr_modelos.py`
- **Usage Example:** Imported and exposed via document RPC handlers [backend/documento/gestor_documento_rpc.py18-26](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/backend/documento/gestor_documento_rpc.py#L18-L26)

### `GGUF`

The local LLM weight file format supported by the Ollama integration store (`ollama_store.py`) and model download UI (`tiendaOllama.js`), enabling fully offline RAG and AI assistance.

- **Code Entity:**`backend/ia/ollama_store.py`, `web/js/ia/tiendaOllama.js`
- **Usage Example:** Managing parameter ranges and quantization standards (`Q4_K_M`, `Q8_0`) [web/js/ia/tiendaOllama.js100-115](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/ia/tiendaOllama.js#L100-L115)

### `modo privacidad`

Strict offline enforcement mode (`window.modoPrivacidadEstricta`) that intercepts network requests, blocks online TTS/translation engines, and locks AI providers to local-only Ollama instances.

- **Code Entity:**`web/js/motorAudio/dspAudio.js` (`validarCambioMotorTraduccion`, `validarProveedorIA`)
- **Usage Example:** Guarding settings changes against online fallback [web/js/motorAudio/dspAudio.js9-16](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/js/motorAudio/dspAudio.js#L9-L16)

### `nota rápida`

A persistent floating sidebar widget (`nota-rapida.html`) providing rapid note-taking capabilities, text formatting, voice dictation, and direct synchronization with the Markdown/Obsidian vault note manager (`gestor_notas.py`).

- **Code Entity:**`web/componentes/herramientas/nota-rapida.html`, `web/css/features/notas.css`
- **Usage Example:** Quick note creation with meta tags and AI assistance integration [web/componentes/herramientas/nota-rapida.html1-71](https://github.com/jpgm25342-hub/LiraLoud/blob/701a0107/web/componentes/herramientas/nota-rapida.html#L1-L71)

[Flowchart Diagram]

*Sources: web/componentes/herramientas/nota-rapida.html, web/css/features/notas.css*