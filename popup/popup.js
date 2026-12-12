/* LiraLoud Extension — Bundle generado desde src/popup/popup.ts */
"use strict";
(() => {
  // liraloud-extension/src/shared/parsers.ts
  var VALID_ENGINES = /* @__PURE__ */ new Set(["piper", "kokoro", "pocket", "onecore", "edge", "sistema"]);
  var VALID_ERRORS = /* @__PURE__ */ new Set([
    "BACKEND_OFFLINE",
    "ENDPOINT_UNAVAILABLE",
    "PRIVACY_CLOUD_BLOCKED",
    "VOICE_UNAVAILABLE",
    "EMPTY_TEXT",
    "SYNTHESIS_ERROR",
    "INVALID_PAYLOAD"
  ]);
  function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }
  function parseVoice(raw) {
    if (!isRecord(raw)) return null;
    if (typeof raw.id !== "string" || typeof raw.nombre !== "string" || typeof raw.motor !== "string" || !VALID_ENGINES.has(raw.motor) || typeof raw.idioma !== "string" || typeof raw.requiere_nube !== "boolean" || typeof raw.disponible !== "boolean") {
      return null;
    }
    return {
      id: raw.id,
      nombre: raw.nombre,
      motor: raw.motor,
      idioma: raw.idioma,
      requiere_nube: raw.requiere_nube,
      disponible: raw.disponible
    };
  }
  function parseToggle(raw) {
    if (!isRecord(raw) || typeof raw.activo !== "boolean" || typeof raw.resumen !== "string") {
      return null;
    }
    return { activo: raw.activo, resumen: raw.resumen };
  }
  function parseErrorCode(raw) {
    return typeof raw === "string" && VALID_ERRORS.has(raw) ? raw : "INVALID_PAYLOAD";
  }
  function parseMirrorStateResponse(raw) {
    if (!isRecord(raw) || raw.ok !== true || raw.app !== "LiraLoud") return null;
    if (typeof raw.version !== "string" || typeof raw.modo_privacidad !== "boolean" || typeof raw.voz_activa_id !== "string" || typeof raw.velocidad !== "number" || !Array.isArray(raw.voces)) {
      return null;
    }
    const teatro = parseToggle(raw.teatro);
    const diccionario = parseToggle(raw.diccionario);
    if (!teatro || !diccionario) return null;
    const voces = [];
    for (const item of raw.voces) {
      const parsed = parseVoice(item);
      if (!parsed) return null;
      voces.push(parsed);
    }
    return {
      ok: true,
      app: "LiraLoud",
      version: raw.version,
      modo_privacidad: raw.modo_privacidad,
      voz_activa_id: raw.voz_activa_id,
      velocidad: raw.velocidad,
      voces,
      teatro,
      diccionario
    };
  }
  function parseMirrorPreferencesResponse(raw) {
    if (!isRecord(raw)) return null;
    if (raw.ok === true) return parseMirrorStateResponse(raw);
    if (raw.ok === false && typeof raw.error === "string") {
      return { ok: false, codigo: parseErrorCode(raw.codigo), error: raw.error };
    }
    return null;
  }
  function parseKaraokeSynthesizeResponse(raw) {
    if (!isRecord(raw)) return null;
    if (raw.ok === false && typeof raw.error === "string") {
      return { ok: false, codigo: parseErrorCode(raw.codigo), error: raw.error };
    }
    if (raw.ok !== true || typeof raw.sesion_id !== "string" || typeof raw.segment_id !== "string" || typeof raw.audio_url !== "string" || raw.audio_base64 !== void 0 && typeof raw.audio_base64 !== "string" || raw.mime_type !== "audio/wav" && raw.mime_type !== "audio/mpeg" || typeof raw.duracion_s !== "number" || typeof raw.voz_usada_id !== "string" || typeof raw.teatro_aplicado !== "boolean" || typeof raw.diccionario_aplicado !== "boolean" || !Array.isArray(raw.palabras)) {
      return null;
    }
    const palabras = [];
    for (const p of raw.palabras) {
      if (!isRecord(p) || typeof p.w !== "string" || typeof p.s !== "number" || typeof p.e !== "number" || typeof p.vIdx !== "number" || typeof p.sub_i !== "number" || typeof p.sub_t !== "number") {
        return null;
      }
      palabras.push({ w: p.w, s: p.s, e: p.e, vIdx: p.vIdx, sub_i: p.sub_i, sub_t: p.sub_t });
    }
    return {
      ok: true,
      sesion_id: raw.sesion_id,
      segment_id: raw.segment_id,
      audio_url: raw.audio_url,
      audio_base64: raw.audio_base64,
      mime_type: raw.mime_type,
      duracion_s: raw.duracion_s,
      voz_usada_id: raw.voz_usada_id,
      teatro_aplicado: raw.teatro_aplicado,
      diccionario_aplicado: raw.diccionario_aplicado,
      palabras
    };
  }

  // liraloud-extension/src/shared/contracts.ts
  function evaluateVoicePrivacy(voice, privacyMode) {
    if (privacyMode && voice && voice.requiere_nube) {
      return {
        blocked: true,
        code: "PRIVACY_CLOUD_BLOCKED",
        message: `Modo privacidad activo en LiraLoud: "${voice.nombre}" requiere nube y está bloqueada. Elegí una voz local.`
      };
    }
    return { blocked: false };
  }
  function buildLegacySendMessage(params) {
    if (params.textoDirecto && params.textoDirecto.trim().length > 0) {
      return {
        action: "enviar_url",
        url: params.url,
        titulo: params.titulo ? `Selección — ${params.titulo}` : "Selección Web",
        tabId: params.tabId,
        textoDirecto: params.textoDirecto.trim()
      };
    }
    return {
      action: "enviar_url",
      url: params.url,
      titulo: params.titulo,
      tabId: params.tabId
    };
  }

  // liraloud-extension/src/shared/apiClient.ts
  var DEFAULT_LIRALOUD_BASE_URL = "http://127.0.0.1:54321";
  async function fetchWithTimeout(fetchImpl, url, init, timeoutMs, externalSignal) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const onExternalAbort = () => controller.abort();
    if (externalSignal) {
      if (externalSignal.aborted) {
        clearTimeout(timer);
        controller.abort();
      } else {
        externalSignal.addEventListener("abort", onExternalAbort, { once: true });
      }
    }
    try {
      return await fetchImpl(url, { ...init, signal: controller.signal });
    } finally {
      clearTimeout(timer);
      if (externalSignal) {
        externalSignal.removeEventListener("abort", onExternalAbort);
      }
    }
  }
  function createExtensionApiClient(options = {}) {
    const baseUrl = (options.baseUrl ?? DEFAULT_LIRALOUD_BASE_URL).replace(/\/+$/, "");
    const timeoutMs = options.timeoutMs ?? 4e3;
    const fetchImpl = options.fetchImpl ?? fetch.bind(globalThis);
    async function fetchMirrorState() {
      try {
        const resp = await fetchWithTimeout(
          fetchImpl,
          `${baseUrl}/extension/estado`,
          { method: "GET" },
          timeoutMs
        );
        if (resp.status === 404 || resp.status === 501) {
          return {
            ok: false,
            codigo: "ENDPOINT_UNAVAILABLE",
            error: "LiraLoud está conectado, pero aún no expone el endpoint espejo /extension/estado."
          };
        }
        if (!resp.ok) {
          return {
            ok: false,
            codigo: "BACKEND_OFFLINE",
            error: `LiraLoud devolvió HTTP ${resp.status} al leer el estado espejo.`
          };
        }
        const raw = await resp.json();
        const parsed = parseMirrorStateResponse(raw);
        if (!parsed) {
          return {
            ok: false,
            codigo: "INVALID_PAYLOAD",
            error: "Respuesta inválida desde LiraLoud al leer estado espejo."
          };
        }
        return { ok: true, state: parsed };
      } catch {
        return {
          ok: false,
          codigo: "BACKEND_OFFLINE",
          error: "No se pudo consultar el estado espejo en LiraLoud."
        };
      }
    }
    async function updateMirrorPreferences(patch) {
      try {
        const resp = await fetchWithTimeout(
          fetchImpl,
          `${baseUrl}/extension/preferencias`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(patch)
          },
          timeoutMs
        );
        if (resp.status === 404 || resp.status === 501) {
          return {
            ok: false,
            codigo: "ENDPOINT_UNAVAILABLE",
            error: "LiraLoud aún no tiene habilitado /extension/preferencias."
          };
        }
        let raw = null;
        try {
          raw = await resp.json();
        } catch {
          raw = null;
        }
        const parsed = parseMirrorPreferencesResponse(raw);
        if (parsed) return parsed;
        if (resp.status === 403) {
          return {
            ok: false,
            codigo: "PRIVACY_CLOUD_BLOCKED",
            error: "Modo privacidad activo en LiraLoud: voz en la nube bloqueada."
          };
        }
        return {
          ok: false,
          codigo: "INVALID_PAYLOAD",
          error: `No se pudieron sincronizar las preferencias (HTTP ${resp.status}).`
        };
      } catch {
        return {
          ok: false,
          codigo: "BACKEND_OFFLINE",
          error: "No se pudo conectar con LiraLoud para actualizar preferencias."
        };
      }
    }
    async function synthesizeKaraokeSegment(request, signal) {
      try {
        const resp = await fetchWithTimeout(
          fetchImpl,
          `${baseUrl}/extension/karaoke/sintetizar`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(request)
          },
          3e4,
          signal
        );
        let raw = null;
        try {
          raw = await resp.json();
        } catch {
          raw = null;
        }
        const parsed = parseKaraokeSynthesizeResponse(raw);
        if (parsed) return parsed;
        if (resp.status === 403) {
          return {
            ok: false,
            codigo: "PRIVACY_CLOUD_BLOCKED",
            error: "Modo privacidad activo en LiraLoud: voz en la nube bloqueada."
          };
        }
        if (resp.status === 404 || resp.status === 501) {
          return {
            ok: false,
            codigo: "ENDPOINT_UNAVAILABLE",
            error: "LiraLoud no expone /extension/karaoke/sintetizar."
          };
        }
        return {
          ok: false,
          codigo: "SYNTHESIS_ERROR",
          error: `Error al sintetizar segmento (HTTP ${resp.status}).`
        };
      } catch {
        return {
          ok: false,
          codigo: "BACKEND_OFFLINE",
          error: "No se pudo conectar con LiraLoud para sintetizar audio."
        };
      }
    }
    return { fetchMirrorState, updateMirrorPreferences, synthesizeKaraokeSegment };
  }

  // liraloud-extension/src/popup/domRefs.ts
  var DOC_ICONS = {
    pdf: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>',
    web: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>',
    alerta: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>'
  };
  function requireElement(id) {
    const el = document.getElementById(id);
    if (!el) {
      throw new Error(`Elemento DOM faltante en popup.html: #${id}`);
    }
    return el;
  }
  function getPopupElements() {
    return {
      badgeEstado: requireElement("badge-estado"),
      txtEstado: requireElement("txt-estado"),
      docTitle: requireElement("doc-title"),
      docUrl: requireElement("doc-url"),
      docType: requireElement("doc-type-label"),
      docIcon: requireElement("doc-type-icon"),
      tabModeApp: requireElement("tab-mode-app"),
      tabModeKaraoke: requireElement("tab-mode-karaoke"),
      panelOpenApp: requireElement("panel-open-app"),
      panelPageKaraoke: requireElement("panel-page-karaoke"),
      btnEnviar: requireElement("btn-enviar"),
      btnText: requireElement("btn-text"),
      btnEnviarSeleccion: requireElement("btn-enviar-seleccion"),
      mirrorSyncStatus: requireElement("mirror-sync-status"),
      badgePrivacidad: requireElement("badge-privacidad"),
      bannerPrivacidad: requireElement("banner-privacidad"),
      karaokeStatePill: requireElement("karaoke-state-pill"),
      btnKaraokePlay: requireElement("btn-karaoke-play"),
      btnKaraokePause: requireElement("btn-karaoke-pause"),
      btnKaraokeStop: requireElement("btn-karaoke-stop"),
      btnKaraokeHud: requireElement("btn-karaoke-hud"),
      selectVoz: requireElement("select-voz"),
      rangeVelocidad: requireElement("range-velocidad"),
      txtVelocidad: requireElement("txt-velocidad"),
      toggleTeatro: requireElement("toggle-teatro"),
      metaTeatro: requireElement("meta-teatro"),
      toggleDiccionario: requireElement("toggle-diccionario"),
      metaDiccionario: requireElement("meta-diccionario"),
      mensajeFeedback: requireElement("mensaje-feedback")
    };
  }
  function sendRuntimeMessage(message) {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(message, (response) => {
        if (chrome.runtime.lastError) {
          resolve(void 0);
          return;
        }
        resolve(response);
      });
    });
  }
  function showFeedback(el, message, kind = "info") {
    el.textContent = message;
    el.className = `mensaje-feedback ${kind}`;
  }
  function clearErrorFeedback(el) {
    if (el.classList.contains("error")) {
      el.classList.add("oculto");
    }
  }

  // liraloud-extension/src/popup/documentActions.ts
  function classifyUrl(url) {
    const lower = url.toLowerCase();
    const isPdf = lower.includes(".pdf") || lower.startsWith("blob:");
    const isInternal = (lower.startsWith("chrome://") || lower.startsWith("edge://") || lower.startsWith("about:")) && !lower.includes("file:///");
    return { isInternal, isPdf };
  }
  async function initDocumentActions(els, onSelectionDetected) {
    let activeTab = null;
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      activeTab = tabs[0] ?? null;
    } catch (err) {
      console.error("[LiraLoud Popup] Error al consultar pestaña:", err);
    }
    const context = {
      tab: activeTab,
      isInternal: true,
      isPdf: false,
      selectedText: ""
    };
    if (activeTab?.url) {
      const { isInternal, isPdf } = classifyUrl(activeTab.url);
      Object.assign(context, { isInternal, isPdf });
      els.docTitle.textContent = activeTab.title || "Sin título";
      els.docTitle.title = activeTab.title || "";
      els.docUrl.textContent = activeTab.url;
      els.docUrl.title = activeTab.url;
      if (isInternal) {
        els.docType.textContent = "Página Interna";
        els.docIcon.innerHTML = DOC_ICONS.alerta;
        els.btnEnviar.disabled = true;
        els.btnText.textContent = "No disponible aquí";
        showFeedback(
          els.mensajeFeedback,
          "Esta página interna del navegador no puede enviarse ni leerse en karaoke.",
          "error"
        );
      } else if (isPdf) {
        els.docType.textContent = "Documento PDF";
        els.docIcon.innerHTML = DOC_ICONS.pdf;
      } else {
        els.docType.textContent = "Página Web / Artículo";
        els.docIcon.innerHTML = DOC_ICONS.web;
      }
      if (!isInternal && activeTab.id !== void 0) {
        const selResp = await sendRuntimeMessage({ action: "obtener_seleccion_tab", tabId: activeTab.id });
        const clean = selResp?.seleccion?.trim() ?? "";
        if (clean.length > 10) {
          context.selectedText = clean;
          els.btnEnviarSeleccion.classList.remove("oculto");
          onSelectionDetected(clean);
        }
      }
    } else {
      els.docTitle.textContent = "No se detectó pestaña activa";
      els.btnEnviar.disabled = true;
    }
    let isSending = false;
    function syncConnection(isOnline) {
      if (context.isInternal || !context.tab?.url) {
        els.btnEnviar.disabled = true;
        els.btnEnviarSeleccion.disabled = true;
        return;
      }
      if (isSending) return;
      if (isOnline) {
        if (els.btnText.textContent !== "¡Cargado!") {
          els.btnEnviar.disabled = false;
          els.btnText.textContent = "Enviar a LiraLoud";
        }
        els.btnEnviarSeleccion.disabled = context.selectedText.length === 0;
      } else {
        els.btnEnviar.disabled = true;
        els.btnEnviarSeleccion.disabled = true;
        els.btnText.textContent = "LiraLoud no está abierto";
      }
    }
    function bindEvents(getOnline) {
      els.btnEnviar.addEventListener("click", async () => {
        if (!context.tab?.url || context.isInternal || !getOnline()) return;
        isSending = true;
        els.btnEnviar.disabled = true;
        els.btnEnviarSeleccion.disabled = true;
        els.btnText.textContent = "Enviando...";
        showFeedback(els.mensajeFeedback, "Descargando y abriendo en LiraLoud...", "info");
        const res = await sendRuntimeMessage(
          buildLegacySendMessage({
            url: context.tab.url,
            titulo: context.tab.title,
            tabId: context.tab.id
          })
        );
        isSending = false;
        if (res?.ok) {
          els.btnText.textContent = "¡Cargado!";
          showFeedback(els.mensajeFeedback, "El documento ya está abierto en LiraLoud.", "exito");
          setTimeout(() => window.close(), 2200);
        } else {
          els.btnEnviar.disabled = false;
          els.btnEnviarSeleccion.disabled = context.selectedText.length === 0;
          els.btnText.textContent = "Reintentar";
          showFeedback(
            els.mensajeFeedback,
            res?.error ?? "Error al procesar el archivo en LiraLoud.",
            "error"
          );
        }
      });
      els.btnEnviarSeleccion.addEventListener("click", async () => {
        if (!context.tab?.url || !context.selectedText || !getOnline()) return;
        isSending = true;
        els.btnEnviar.disabled = true;
        els.btnEnviarSeleccion.disabled = true;
        showFeedback(els.mensajeFeedback, "Enviando texto seleccionado a LiraLoud...", "info");
        const res = await sendRuntimeMessage(
          buildLegacySendMessage({
            url: context.tab.url,
            titulo: context.tab.title,
            tabId: context.tab.id,
            textoDirecto: context.selectedText
          })
        );
        isSending = false;
        if (res?.ok) {
          showFeedback(els.mensajeFeedback, "Texto seleccionado cargado en LiraLoud.", "exito");
          setTimeout(() => window.close(), 2e3);
        } else {
          els.btnEnviar.disabled = false;
          els.btnEnviarSeleccion.disabled = false;
          showFeedback(
            els.mensajeFeedback,
            res?.error ?? "Error al enviar el texto seleccionado.",
            "error"
          );
        }
      });
    }
    return { context, syncConnection, bindEvents };
  }

  // liraloud-extension/src/popup/mirrorView.ts
  var STATE_LABELS = {
    idle: "Listo",
    loading: "Cargando",
    playing: "Leyendo",
    paused: "En pausa",
    error: "Error"
  };
  function renderModeTabs(els, mode) {
    const isApp = mode === "open_in_app";
    els.tabModeApp.classList.toggle("active", isApp);
    els.tabModeKaraoke.classList.toggle("active", !isApp);
    els.tabModeApp.setAttribute("aria-selected", String(isApp));
    els.tabModeKaraoke.setAttribute("aria-selected", String(!isApp));
    els.panelOpenApp.classList.toggle("oculto", !isApp);
    els.panelPageKaraoke.classList.toggle("oculto", isApp);
  }
  function setMirrorInputsDisabled(els, disabled) {
    els.selectVoz.disabled = disabled;
    els.rangeVelocidad.disabled = disabled;
    els.toggleTeatro.disabled = disabled;
    els.toggleDiccionario.disabled = disabled;
  }
  function renderMirrorSnapshot(els, state) {
    els.mirrorSyncStatus.textContent = `Espejo sincronizado · LiraLoud v${state.version}`;
    const previousSelected = els.selectVoz.value;
    els.selectVoz.innerHTML = "";
    if (state.voces.length === 0) {
      const emptyOpt = document.createElement("option");
      emptyOpt.value = "";
      emptyOpt.textContent = "Sin voces disponibles en LiraLoud";
      els.selectVoz.appendChild(emptyOpt);
    } else {
      for (const voice of state.voces) {
        const opt = document.createElement("option");
        opt.value = voice.id;
        const originTag = voice.requiere_nube ? "Nube" : "Local";
        const lockTag = state.modo_privacidad && voice.requiere_nube ? " · Bloqueada" : "";
        opt.textContent = `${voice.nombre} [${originTag}${lockTag}]`;
        els.selectVoz.appendChild(opt);
      }
      const targetId = state.voces.some((v) => v.id === state.voz_activa_id) ? state.voz_activa_id : previousSelected;
      if (targetId) els.selectVoz.value = targetId;
    }
    const clampedSpeed = Math.min(2, Math.max(0.5, state.velocidad));
    els.rangeVelocidad.value = clampedSpeed.toFixed(1);
    els.txtVelocidad.textContent = `${clampedSpeed.toFixed(1)}x`;
    els.toggleTeatro.checked = state.teatro.activo;
    els.metaTeatro.textContent = state.teatro.resumen || (state.teatro.activo ? "Activo en LiraLoud" : "Inactivo en LiraLoud");
    els.toggleDiccionario.checked = state.diccionario.activo;
    els.metaDiccionario.textContent = state.diccionario.resumen || (state.diccionario.activo ? "Activo en LiraLoud" : "Inactivo en LiraLoud");
    setMirrorInputsDisabled(els, false);
  }
  function renderPlaybackAndPrivacy(params) {
    const {
      els,
      isOnline,
      canControlTab,
      hasSelection,
      mirrorState,
      selectedVoice,
      playbackState,
      privacyBannerOverride
    } = params;
    els.karaokeStatePill.textContent = STATE_LABELS[playbackState];
    els.karaokeStatePill.className = `state-pill ${playbackState}`;
    const privacyOn = mirrorState?.modo_privacidad ?? false;
    els.badgePrivacidad.classList.toggle("oculto", !privacyOn);
    const evaluation = evaluateVoicePrivacy(selectedVoice, privacyOn);
    const bannerText = privacyBannerOverride ?? (evaluation.blocked ? evaluation.message ?? "" : "");
    els.bannerPrivacidad.textContent = bannerText;
    els.bannerPrivacidad.classList.toggle("oculto", bannerText.length === 0);
    const canStart = isOnline && canControlTab && mirrorState !== null && !evaluation.blocked;
    els.btnKaraokePlay.disabled = !canStart || playbackState === "playing" || playbackState === "loading";
    els.btnKaraokePlay.textContent = playbackState === "paused" ? "Reanudar" : hasSelection ? "Iniciar sel." : "Iniciar";
    els.btnKaraokePause.disabled = !canControlTab || !isOnline || playbackState !== "playing";
    els.btnKaraokeStop.disabled = !canControlTab || !isOnline || playbackState !== "playing" && playbackState !== "paused" && playbackState !== "loading";
    els.btnKaraokeHud.disabled = !canControlTab || !isOnline || mirrorState === null;
  }

  // liraloud-extension/src/popup/mirrorControls.ts
  var MODE_STORAGE_KEY = "liraloud_popup_mode";
  function createMirrorControls(params) {
    const { els, apiClient, getTabId, isInternalPage } = params;
    let isOnline = false;
    let hasSelection = false;
    let isSyncingPref = false;
    let mirrorState = null;
    let playbackState = "idle";
    let privacyBannerOverride = null;
    function findSelectedVoice() {
      if (!mirrorState) return void 0;
      const selectedId = els.selectVoz.value || mirrorState.voz_activa_id;
      return mirrorState.voces.find((v) => v.id === selectedId);
    }
    function refreshControls() {
      renderPlaybackAndPrivacy({
        els,
        isOnline,
        canControlTab: !isInternalPage() && getTabId() !== void 0,
        hasSelection,
        mirrorState,
        selectedVoice: findSelectedVoice(),
        playbackState,
        privacyBannerOverride
      });
    }
    function setMode(mode, persist = true) {
      renderModeTabs(els, mode);
      if (persist && chrome.storage?.local) {
        chrome.storage.local.set({ [MODE_STORAGE_KEY]: mode }).catch(() => void 0);
      }
    }
    function restoreMode() {
      if (!chrome.storage?.local) return;
      chrome.storage.local.get(MODE_STORAGE_KEY).then((data) => {
        const stored = data[MODE_STORAGE_KEY];
        if (stored === "open_in_app" || stored === "page_karaoke") {
          setMode(stored, false);
        }
      }).catch(() => void 0);
    }
    function applyConfirmedState(state) {
      mirrorState = state;
      privacyBannerOverride = null;
      renderMirrorSnapshot(els, state);
      refreshControls();
    }
    async function pushPreferencePatch(patch) {
      if (!mirrorState || !isOnline || isSyncingPref) return;
      const confirmed = mirrorState;
      isSyncingPref = true;
      let res;
      const bgResp = await sendRuntimeMessage({
        tipo: "MIRROR_UPDATE_PREFS",
        patch,
        tabId: getTabId()
      });
      if (bgResp && typeof bgResp.ok === "boolean") {
        res = bgResp;
      } else {
        res = await apiClient.updateMirrorPreferences(patch);
      }
      isSyncingPref = false;
      if (res.ok) {
        applyConfirmedState(res);
        return;
      }
      if (res.codigo === "PRIVACY_CLOUD_BLOCKED") {
        privacyBannerOverride = res.error;
        showFeedback(els.mensajeFeedback, res.error, "error");
        refreshControls();
        return;
      }
      applyConfirmedState(confirmed);
      showFeedback(els.mensajeFeedback, res.error, "error");
    }
    async function dispatchKaraokeCommand(tipo) {
      const tabId = getTabId();
      if (tabId === void 0) return;
      const evaluation = evaluateVoicePrivacy(
        findSelectedVoice(),
        mirrorState?.modo_privacidad ?? false
      );
      if (tipo === "KARAOKE_START" && evaluation.blocked) {
        privacyBannerOverride = evaluation.message ?? "Voz bloqueada por modo privacidad.";
        refreshControls();
        return;
      }
      const msg = tipo === "KARAOKE_START" ? { tipo, tabId, origen: hasSelection ? "seleccion" : "pagina" } : { tipo, tabId };
      if (tipo === "KARAOKE_START") {
        playbackState = "loading";
        refreshControls();
      }
      const resp = await sendRuntimeMessage(msg);
      if (!resp) {
        playbackState = "idle";
        refreshControls();
        showFeedback(
          els.mensajeFeedback,
          "Recargá la extensión o la pestaña actual para activar el Karaoke espejo.",
          "info"
        );
        return;
      }
      if (!resp.ok) {
        playbackState = "error";
        refreshControls();
        showFeedback(els.mensajeFeedback, resp.error ?? "No se pudo controlar el karaoke.", "error");
        return;
      }
      if (tipo === "KARAOKE_START" || tipo === "KARAOKE_RESUME") playbackState = "playing";
      if (tipo === "KARAOKE_PAUSE") playbackState = "paused";
      if (tipo === "KARAOKE_STOP") playbackState = "idle";
      refreshControls();
    }
    els.tabModeApp.addEventListener("click", () => setMode("open_in_app"));
    els.tabModeKaraoke.addEventListener("click", () => setMode("page_karaoke"));
    els.selectVoz.addEventListener("change", () => {
      const evaluation = evaluateVoicePrivacy(
        findSelectedVoice(),
        mirrorState?.modo_privacidad ?? false
      );
      if (evaluation.blocked) {
        privacyBannerOverride = evaluation.message ?? null;
        refreshControls();
        return;
      }
      privacyBannerOverride = null;
      void pushPreferencePatch({ voz_id: els.selectVoz.value });
    });
    els.rangeVelocidad.addEventListener("input", () => {
      els.txtVelocidad.textContent = `${Number(els.rangeVelocidad.value).toFixed(1)}x`;
    });
    els.rangeVelocidad.addEventListener("change", () => {
      void pushPreferencePatch({ velocidad: Number(els.rangeVelocidad.value) });
    });
    els.toggleTeatro.addEventListener("change", () => {
      void pushPreferencePatch({ teatro_activo: els.toggleTeatro.checked });
    });
    els.toggleDiccionario.addEventListener("change", () => {
      void pushPreferencePatch({ diccionario_activo: els.toggleDiccionario.checked });
    });
    els.btnKaraokePlay.addEventListener("click", () => {
      void dispatchKaraokeCommand(playbackState === "paused" ? "KARAOKE_RESUME" : "KARAOKE_START");
    });
    els.btnKaraokePause.addEventListener("click", () => {
      void dispatchKaraokeCommand("KARAOKE_PAUSE");
    });
    els.btnKaraokeStop.addEventListener("click", () => {
      void dispatchKaraokeCommand("KARAOKE_STOP");
    });
    els.btnKaraokeHud.addEventListener("click", async () => {
      const tabId = getTabId();
      if (tabId === void 0) return;
      const resp = await sendRuntimeMessage({
        tipo: "KARAOKE_OPEN_HUD",
        tabId
      });
      if (resp?.ok) {
        showFeedback(
          els.mensajeFeedback,
          "Barra flotante abierta en la página. Hacé clic en cualquier palabra para empezar a leer.",
          "exito"
        );
        setTimeout(() => window.close(), 900);
      } else {
        showFeedback(
          els.mensajeFeedback,
          resp?.error ?? "No se pudo abrir la barra flotante en esta pestaña.",
          "error"
        );
      }
    });
    restoreMode();
    return {
      applyConnection(online) {
        isOnline = online;
        if (!online) {
          mirrorState = null;
          els.mirrorSyncStatus.textContent = "LiraLoud desconectado";
          setMirrorInputsDisabled(els, true);
        }
        refreshControls();
      },
      applyMirrorFetchResult(result) {
        if (isSyncingPref) return;
        if (result.ok) {
          applyConfirmedState(result.state);
          return;
        }
        mirrorState = null;
        setMirrorInputsDisabled(els, true);
        els.mirrorSyncStatus.textContent = result.codigo === "ENDPOINT_UNAVAILABLE" ? "Conectado · reiniciá LiraLoud para activar Karaoke espejo" : "Sin sincronización espejo";
        refreshControls();
      },
      applyTabStatus(status) {
        if (status.errorCodigo === "PRIVACY_CLOUD_BLOCKED" && status.errorMensaje) {
          privacyBannerOverride = status.errorMensaje;
        }
        playbackState = status.estado;
        refreshControls();
      },
      setHasSelection(selected) {
        hasSelection = selected;
        refreshControls();
      }
    };
  }

  // liraloud-extension/src/popup/popup.ts
  var POLL_INTERVAL_MS = 2500;
  async function bootstrapPopup() {
    const els = getPopupElements();
    const apiClient = createExtensionApiClient();
    let isOnline = false;
    let activeTabId;
    let isInternalPage = true;
    const mirrorControls = createMirrorControls({
      els,
      apiClient,
      getTabId: () => activeTabId,
      isInternalPage: () => isInternalPage
    });
    const docActions = await initDocumentActions(els, (selection) => {
      mirrorControls.setHasSelection(selection.length > 0);
    });
    activeTabId = docActions.context.tab?.id;
    isInternalPage = docActions.context.isInternal;
    docActions.bindEvents(() => isOnline);
    async function syncConnectionAndMirror() {
      const resp = await sendRuntimeMessage({ action: "verificar_conexion" });
      els.badgeEstado.classList.remove("checking");
      const nowOnline = Boolean(resp?.online);
      isOnline = nowOnline;
      if (nowOnline) {
        els.badgeEstado.classList.add("online");
        els.badgeEstado.classList.remove("offline");
        els.txtEstado.textContent = "Conectado";
        if (!isInternalPage) {
          clearErrorFeedback(els.mensajeFeedback);
        }
      } else {
        els.badgeEstado.classList.add("offline");
        els.badgeEstado.classList.remove("online");
        els.txtEstado.textContent = "Desconectado";
        if (!isInternalPage) {
          showFeedback(
            els.mensajeFeedback,
            "Abrí la aplicación LiraLoud en tu equipo para enviar documentos o usar Karaoke espejo.",
            "error"
          );
        }
      }
      docActions.syncConnection(nowOnline);
      mirrorControls.applyConnection(nowOnline);
      if (nowOnline) {
        const mirrorResult = await apiClient.fetchMirrorState();
        mirrorControls.applyMirrorFetchResult(mirrorResult);
      }
    }
    chrome.runtime.onMessage.addListener((rawMessage) => {
      const msg = rawMessage;
      if (msg?.tipo === "KARAOKE_STATE_CHANGED" && msg.status) {
        if (activeTabId === void 0 || msg.status.tabId === activeTabId) {
          mirrorControls.applyTabStatus(msg.status);
        }
      }
    });
    await syncConnectionAndMirror();
    const intervalId = window.setInterval(() => {
      void syncConnectionAndMirror();
    }, POLL_INTERVAL_MS);
    window.addEventListener("unload", () => {
      window.clearInterval(intervalId);
    });
  }
  document.addEventListener("DOMContentLoaded", () => {
    void bootstrapPopup();
  });
})();
