/* LiraLoud Extension — Bundle generado desde src/background/background.ts */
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
  function sliceTextFromWord(text, startWordIndex) {
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return "";
    const safeStart = Math.max(0, Math.min(Math.floor(startWordIndex), words.length - 1));
    return words.slice(safeStart).join(" ");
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

  // liraloud-extension/src/background/sessionHelper.ts
  function buildStatus(s) {
    return {
      tabId: s.tabId,
      sesionId: s.sesionId,
      estado: s.estado,
      segmentIndex: s.segmentIndex,
      totalSegments: s.segments.length,
      currentVisualWordIndex: s.currentVisualWordIndex,
      errorCodigo: s.errorCodigo,
      errorMensaje: s.errorMensaje
    };
  }
  function idleStatus(tabId) {
    return { tabId, sesionId: null, estado: "idle", segmentIndex: 0, totalSegments: 0, currentVisualWordIndex: -1 };
  }
  function generateSessionId() {
    return `ks-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }
  function resolveTabId(msg, senderTabId) {
    if (typeof msg.tabId === "number" && msg.tabId >= 0) return msg.tabId;
    if (typeof senderTabId === "number" && senderTabId >= 0) return senderTabId;
    return -1;
  }
  function bumpEpochAndCancel(session) {
    session.epoch += 1;
    session.abortController?.abort();
    session.abortController = new AbortController();
    session.prefetchMap.clear();
    return session.epoch;
  }
  async function extractAndInitSession(tabId, origen, ensureInjected2, sendToTab2) {
    const injected = await ensureInjected2(tabId);
    if (!injected) return { error: "No se pudo inyectar el script de karaoke" };
    const raw = await sendToTab2(tabId, { tipo: "CS_EXTRACT_SEGMENTS", origen });
    if (!raw || !raw.ok || !raw.segments || raw.segments.length === 0) {
      return { error: raw?.error || "No se encontraron segmentos para reproducir" };
    }
    return {
      session: {
        sesionId: generateSessionId(),
        tabId,
        url: raw.url || "",
        titulo: raw.titulo || "Documento Web",
        segments: raw.segments,
        prefetchMap: /* @__PURE__ */ new Map(),
        epoch: 0,
        abortController: new AbortController(),
        needsResynthOnResume: false,
        segmentIndex: 0,
        currentVisualWordIndex: -1,
        estado: "idle"
      }
    };
  }
  function prefetchSegment(session, index, synthesize) {
    if (index < 0 || index >= session.segments.length || session.prefetchMap.has(index)) return;
    const segmento = session.segments[index];
    if (!segmento) return;
    const synthPromise = synthesize(
      { sesion_id: session.sesionId, url: session.url, titulo: session.titulo, segmento },
      session.abortController?.signal
    );
    session.prefetchMap.set(index, synthPromise);
  }
  function buildPlaySegmentMessage(session, segmento, res, wordOffset) {
    return {
      tipo: "CS_PLAY_SEGMENT",
      sesionId: session.sesionId,
      segmentId: segmento.segment_id,
      segmentIndex: session.segmentIndex,
      totalSegments: session.segments.length,
      wordOffset,
      audioUrl: res.audio_url,
      audioBase64: res.audio_base64,
      mimeType: res.mime_type,
      palabras: res.palabras
    };
  }
  async function executeSegmentPlayback(session, segmentIndex, wordIndex, myEpoch, deps, isCurrentSession) {
    const segmento = session.segments[segmentIndex];
    if (!segmento) return { ok: false, error: "Segmento fuera de rango" };
    session.segmentIndex = segmentIndex;
    session.currentVisualWordIndex = wordIndex;
    session.estado = "loading";
    deps.broadcastStatus(buildStatus(session));
    let synthPromise;
    if (wordIndex === 0) synthPromise = session.prefetchMap.get(segmentIndex);
    if (!synthPromise) {
      const sliced = wordIndex > 0 ? sliceTextFromWord(segmento.texto, wordIndex) : segmento.texto;
      synthPromise = deps.synthesize(
        {
          sesion_id: session.sesionId,
          url: session.url,
          titulo: session.titulo,
          segmento: { ...segmento, texto: sliced.length > 0 ? sliced : segmento.texto }
        },
        session.abortController?.signal
      );
      if (wordIndex === 0) session.prefetchMap.set(segmentIndex, synthPromise);
    }
    const synthRes = await synthPromise;
    const currentEstado = session.estado;
    if (!isCurrentSession(session.sesionId) || session.epoch !== myEpoch || currentEstado === "paused") {
      return { ok: true };
    }
    if (!synthRes.ok) {
      session.estado = "error";
      session.errorCodigo = synthRes.codigo;
      session.errorMensaje = synthRes.error;
      deps.broadcastStatus(buildStatus(session));
      return { ok: false, error: synthRes.error };
    }
    session.estado = "playing";
    session.segmentIndex = segmentIndex;
    session.currentVisualWordIndex = wordIndex;
    deps.broadcastStatus(buildStatus(session));
    await deps.sendToTab(
      session.tabId,
      buildPlaySegmentMessage(session, segmento, synthRes, wordIndex)
    );
    prefetchSegment(session, segmentIndex + 1, deps.synthesize);
    return { ok: true };
  }
  function routeBackgroundMessage(msg, senderTabId, coordinator2, apiClient2, sendResponse) {
    const tabId = resolveTabId(msg, senderTabId);
    switch (msg.tipo) {
      case "KARAOKE_OPEN_HUD":
        coordinator2.openHud(tabId).then(sendResponse);
        return true;
      case "KARAOKE_START":
        coordinator2.start(tabId, msg.origen === "seleccion" ? "seleccion" : "pagina").then(sendResponse);
        return true;
      case "KARAOKE_PAUSE":
        coordinator2.pause(tabId).then(() => sendResponse({ ok: true }));
        return true;
      case "KARAOKE_RESUME":
        coordinator2.resume(tabId).then(() => sendResponse({ ok: true }));
        return true;
      case "KARAOKE_PREV":
        coordinator2.prev(tabId).then(sendResponse);
        return true;
      case "KARAOKE_NEXT":
        coordinator2.next(tabId).then(sendResponse);
        return true;
      case "KARAOKE_JUMP_TO":
        coordinator2.jumpTo(
          tabId,
          typeof msg.segmentIndex === "number" ? msg.segmentIndex : 0,
          typeof msg.wordIndex === "number" ? msg.wordIndex : 0,
          Array.isArray(msg.freshSegments) ? msg.freshSegments : void 0
        ).then(sendResponse);
        return true;
      case "KARAOKE_REFRESH_SEGMENTS":
        coordinator2.refreshSegments(
          tabId,
          Array.isArray(msg.segments) ? msg.segments : [],
          typeof msg.titulo === "string" ? msg.titulo : "",
          typeof msg.url === "string" ? msg.url : ""
        ).then(sendResponse);
        return true;
      case "KARAOKE_STOP":
        coordinator2.stop(tabId).then(() => sendResponse({ ok: true }));
        return true;
      case "KARAOKE_GET_TAB_STATE":
        sendResponse(coordinator2.getStatus(tabId));
        return true;
      case "MIRROR_GET_STATE":
        apiClient2.fetchMirrorState().then(sendResponse);
        return true;
      case "MIRROR_UPDATE_PREFS":
        apiClient2.updateMirrorPreferences(
          typeof msg.patch === "object" && msg.patch !== null ? msg.patch : {}
        ).then((res) => {
          if (res.ok) {
            const targetTabId = typeof msg.tabId === "number" ? msg.tabId : tabId >= 0 ? tabId : void 0;
            void coordinator2.onPreferencesUpdated(targetTabId);
          }
          sendResponse(res);
        });
        return true;
      case "KARAOKE_SEGMENT_ENDED":
        coordinator2.onSegmentEnded(
          tabId,
          typeof msg.sesionId === "string" ? msg.sesionId : "",
          typeof msg.segmentId === "string" ? msg.segmentId : ""
        ).then(() => sendResponse({ ok: true }));
        return true;
      case "KARAOKE_STATE_CHANGED":
        return false;
      default:
        return false;
    }
  }

  // liraloud-extension/src/background/karaokeCoordinator.ts
  function createKaraokeCoordinator(deps) {
    const sessions = /* @__PURE__ */ new Map();
    function updateAndBroadcast(session) {
      deps.broadcastStatus(buildStatus(session));
    }
    async function stopSession(tabId) {
      const session = sessions.get(tabId);
      if (session) {
        sessions.delete(tabId);
        session.estado = "idle";
        bumpEpochAndCancel(session);
        try {
          await deps.sendToTab(tabId, { tipo: "CS_STOP" });
        } catch {
        }
        deps.broadcastStatus(idleStatus(tabId));
      }
    }
    async function playSegmentAt(session, index) {
      return executeSegmentPlayback(
        session,
        index,
        0,
        session.epoch,
        deps,
        (sid) => sessions.get(session.tabId)?.sesionId === sid
      );
    }
    async function jumpTo(tabId, segIdx, wordIdx, freshSegments) {
      let session = sessions.get(tabId);
      if (!session || session.segments.length === 0) {
        const init = await extractAndInitSession(tabId, "pagina", deps.ensureInjected, deps.sendToTab);
        if (!init.session) return { ok: false, error: init.error };
        session = init.session;
        sessions.set(tabId, session);
      }
      if (freshSegments && freshSegments.length > 0) {
        session.segments = freshSegments;
        session.prefetchMap.clear();
      }
      const myEpoch = bumpEpochAndCancel(session);
      await deps.sendToTab(tabId, { tipo: "CS_HALT_AUDIO" });
      const cSeg = Math.max(0, Math.min(segIdx, session.segments.length - 1));
      const cWord = Math.max(0, Math.floor(wordIdx));
      return executeSegmentPlayback(session, cSeg, cWord, myEpoch, deps, (sid) => sessions.get(tabId)?.sesionId === sid);
    }
    async function refreshSegments(tabId, segments, _titulo, _url) {
      const session = sessions.get(tabId);
      if (!session) return { ok: false, error: "No hay sesión activa para actualizar segmentos" };
      if (!segments || segments.length === 0) return { ok: false, error: "Lista de segmentos vacía" };
      session.segments = segments;
      const myEpoch = bumpEpochAndCancel(session);
      const clampedIndex = Math.max(0, Math.min(session.segmentIndex, session.segments.length - 1));
      session.segmentIndex = clampedIndex;
      session.currentVisualWordIndex = 0;
      if (session.estado === "playing" || session.estado === "loading") {
        await deps.sendToTab(tabId, { tipo: "CS_HALT_AUDIO" });
        return executeSegmentPlayback(session, clampedIndex, 0, myEpoch, deps, (sid) => sessions.get(tabId)?.sesionId === sid);
      }
      if (session.estado === "paused") {
        session.needsResynthOnResume = true;
        updateAndBroadcast(session);
      }
      return { ok: true };
    }
    async function handlePrefsForSession(targetTabId, session) {
      if (session.estado === "playing" || session.estado === "loading") {
        const live = await deps.sendToTab(targetTabId, { tipo: "CS_GET_STATUS" });
        const liveSegIdx = typeof live?.segmentIndex === "number" ? live.segmentIndex : session.segmentIndex;
        const liveWordIdx = typeof live?.currentVisualWordIndex === "number" ? live.currentVisualWordIndex : session.currentVisualWordIndex;
        await jumpTo(targetTabId, liveSegIdx, Math.max(0, liveWordIdx));
      } else if (session.estado === "paused") {
        bumpEpochAndCancel(session);
        const live = await deps.sendToTab(targetTabId, { tipo: "CS_GET_STATUS" });
        if (typeof live?.segmentIndex === "number") session.segmentIndex = live.segmentIndex;
        if (typeof live?.currentVisualWordIndex === "number") session.currentVisualWordIndex = live.currentVisualWordIndex;
        session.needsResynthOnResume = true;
      } else {
        session.prefetchMap.clear();
      }
    }
    return {
      async start(tabId, origen) {
        await stopSession(tabId);
        const init = await extractAndInitSession(tabId, origen, deps.ensureInjected, deps.sendToTab);
        if (!init.session) return { ok: false, error: init.error };
        const session = init.session;
        const myEpoch = bumpEpochAndCancel(session);
        await deps.sendToTab(tabId, { tipo: "CS_HALT_AUDIO" });
        sessions.set(tabId, session);
        return executeSegmentPlayback(session, 0, 0, myEpoch, deps, (sid) => sessions.get(tabId)?.sesionId === sid);
      },
      async openHud(tabId) {
        const injected = await deps.ensureInjected(tabId);
        if (!injected) return { ok: false, error: "No se pudo inyectar el script de karaoke" };
        await deps.sendToTab(tabId, { tipo: "CS_OPEN_HUD" });
        const existing = sessions.get(tabId);
        if (!existing || existing.segments.length === 0) {
          const init = await extractAndInitSession(tabId, "pagina", deps.ensureInjected, deps.sendToTab);
          if (init.session) sessions.set(tabId, init.session);
        }
        return { ok: true };
      },
      jumpTo,
      refreshSegments,
      async next(tabId) {
        const session = sessions.get(tabId);
        if (!session || session.segments.length === 0) return { ok: false, error: "No hay sesión activa" };
        const targetIdx = session.segmentIndex + 1;
        if (targetIdx >= session.segments.length) return { ok: false, error: "Ya estás en el último segmento" };
        return await jumpTo(tabId, targetIdx, 0);
      },
      async prev(tabId) {
        const session = sessions.get(tabId);
        if (!session || session.segments.length === 0) return { ok: false, error: "No hay sesión activa" };
        const targetIdx = session.segmentIndex - 1;
        if (targetIdx < 0) return { ok: false, error: "Ya estás en el primer segmento" };
        return await jumpTo(tabId, targetIdx, 0);
      },
      async pause(tabId) {
        const session = sessions.get(tabId);
        if (session) {
          if (session.estado === "loading") {
            bumpEpochAndCancel(session);
            session.needsResynthOnResume = true;
          }
          session.estado = "paused";
          updateAndBroadcast(session);
        }
        await deps.sendToTab(tabId, { tipo: "CS_PAUSE" });
      },
      async resume(tabId) {
        const session = sessions.get(tabId);
        if (!session || session.estado !== "paused") return;
        if (session.needsResynthOnResume) {
          session.needsResynthOnResume = false;
          await jumpTo(tabId, session.segmentIndex, Math.max(0, session.currentVisualWordIndex));
          return;
        }
        session.estado = "playing";
        updateAndBroadcast(session);
        await deps.sendToTab(tabId, { tipo: "CS_RESUME" });
      },
      async stop(tabId) {
        await stopSession(tabId);
      },
      getStatus(tabId) {
        const session = sessions.get(tabId);
        return session ? buildStatus(session) : idleStatus(tabId);
      },
      async onSegmentEnded(tabId, sesionId, segmentId) {
        const session = sessions.get(tabId);
        if (!session || session.sesionId !== sesionId) return;
        const currentSegment = session.segments[session.segmentIndex];
        if (!currentSegment || currentSegment.segment_id !== segmentId) return;
        const nextIndex = session.segmentIndex + 1;
        if (nextIndex < session.segments.length) {
          await playSegmentAt(session, nextIndex);
        } else {
          await stopSession(tabId);
        }
      },
      async onPreferencesUpdated(tabId) {
        if (typeof tabId === "number") {
          const session = sessions.get(tabId);
          if (session) await handlePrefsForSession(tabId, session);
        } else {
          for (const [sTabId, session] of sessions.entries()) {
            await handlePrefsForSession(sTabId, session);
          }
        }
      },
      onTabRemoved(tabId) {
        sessions.delete(tabId);
      }
    };
  }

  // liraloud-extension/src/background/tabExtractor.ts
  async function capturarContextoPestana(tabId) {
    if (!tabId || typeof chrome === "undefined" || !chrome.scripting) {
      return { html: "", seleccion: "", pdfBase64: "" };
    }
    try {
      const resultados = await chrome.scripting.executeScript({
        target: { tabId },
        func: async () => {
          const seleccion = (window.getSelection ? window.getSelection()?.toString() : "")?.trim() ?? "";
          const ctype = (document.contentType || "").toLowerCase();
          const href = window.location.href || "";
          const parecePdf = ctype.includes("pdf") || href.toLowerCase().includes(".pdf") || href.startsWith("blob:");
          let pdfBase64 = "";
          if (parecePdf && (href.startsWith("blob:") || ctype.includes("pdf"))) {
            try {
              const resp = await fetch(href, { credentials: "include" });
              if (resp.ok) {
                const buf = await resp.arrayBuffer();
                if (buf && buf.byteLength > 4 && buf.byteLength <= 45 * 1024 * 1024) {
                  const head = new Uint8Array(buf, 0, 4);
                  if (head[0] === 37 && head[1] === 80 && head[2] === 68 && head[3] === 70) {
                    const bytes = new Uint8Array(buf);
                    let binary = "";
                    const chunk = 32768;
                    for (let i = 0; i < bytes.length; i += chunk) {
                      binary += String.fromCharCode.apply(
                        null,
                        Array.from(bytes.subarray(i, i + chunk))
                      );
                    }
                    pdfBase64 = btoa(binary);
                  }
                }
              }
            } catch {
            }
          }
          let html = "";
          if (!pdfBase64 && document.documentElement) {
            html = document.documentElement.outerHTML || "";
            if (html.length > 15e5) {
              html = html.slice(0, 15e5);
            }
          }
          return { html, seleccion, pdfBase64 };
        }
      });
      const primer = resultados[0];
      return primer?.result ?? { html: "", seleccion: "", pdfBase64: "" };
    } catch {
      return { html: "", seleccion: "", pdfBase64: "" };
    }
  }
  async function verificarConexion(baseUrl = DEFAULT_LIRALOUD_BASE_URL) {
    const endpoint = baseUrl.replace(/\/+$/, "");
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4e3);
      const resp = await fetch(`${endpoint}/ping`, {
        method: "GET",
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      if (resp.ok) {
        const data = await resp.json();
        return { online: true, data };
      }
      return { online: false, error: `HTTP ${resp.status}` };
    } catch {
      return { online: false, error: "No se pudo conectar" };
    }
  }
  function actualizarBadge(texto, color, tabId) {
    try {
      if (typeof chrome !== "undefined" && chrome.action) {
        chrome.action.setBadgeText({ text: texto, tabId: tabId || void 0 });
        chrome.action.setBadgeBackgroundColor({
          color,
          tabId: tabId || void 0
        });
      }
    } catch {
    }
  }
  function limpiarBadge(tabId) {
    try {
      if (typeof chrome !== "undefined" && chrome.action) {
        chrome.action.setBadgeText({ text: "", tabId: tabId || void 0 });
      }
    } catch {
    }
  }
  function mostrarNotificacion(titulo, mensaje) {
    try {
      if (typeof chrome !== "undefined" && chrome.notifications) {
        chrome.notifications.create({
          type: "basic",
          iconUrl: "icons/icon128.png",
          title: titulo,
          message: mensaje,
          priority: 2
        });
        return;
      }
      console.log(`[Notificación] ${titulo}: ${mensaje}`);
    } catch {
      console.log(`[Notificación] ${titulo}: ${mensaje}`);
    }
  }
  async function enviarALiraLoud(url, titulo, tabId, opciones = {}, baseUrl = DEFAULT_LIRALOUD_BASE_URL) {
    const textoDirecto = (opciones.textoDirecto || "").trim();
    const esUrlInterna = !url || (url.startsWith("chrome://") || url.startsWith("edge://") || url.startsWith("about:")) && !url.toLowerCase().includes("file:///");
    if (esUrlInterna && !textoDirecto) {
      mostrarNotificacion(
        "URL no soportada",
        "No se pueden procesar páginas internas del navegador."
      );
      return { ok: false, error: "URL del sistema no soportada" };
    }
    actualizarBadge("...", "#f59e0b", tabId);
    try {
      let contexto = { html: "", seleccion: "", pdfBase64: "" };
      if (tabId && !opciones.desdeEnlace && !textoDirecto) {
        contexto = await capturarContextoPestana(tabId);
      }
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 75e3);
      const endpoint = baseUrl.replace(/\/+$/, "");
      const response = await fetch(`${endpoint}/abrir`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          url,
          titulo: titulo || "Documento",
          texto: textoDirecto,
          html: contexto.html || "",
          pdf_base64: contexto.pdfBase64 || ""
        }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      const resultado = await response.json();
      if (resultado && resultado.ok) {
        actualizarBadge("OK", "#10b981", tabId);
        mostrarNotificacion(
          "Cargado en LiraLoud",
          titulo ? `Abriendo: ${titulo.substring(0, 60)}` : "El documento se abrió correctamente."
        );
        setTimeout(() => limpiarBadge(tabId), 4e3);
        return { ok: true, data: resultado };
      }
      const errorMsg = resultado?.error || "Error al procesar el archivo en LiraLoud";
      actualizarBadge("X", "#ef4444", tabId);
      mostrarNotificacion("Error en LiraLoud", errorMsg);
      setTimeout(() => limpiarBadge(tabId), 5e3);
      return { ok: false, error: errorMsg };
    } catch (error) {
      console.error("[LiraLoud Background] Error al enviar:", error);
      actualizarBadge("!", "#ef4444", tabId);
      mostrarNotificacion(
        "LiraLoud no responde",
        "Asegúrate de que LiraLoud esté abierto en tu computadora antes de enviar el documento."
      );
      setTimeout(() => limpiarBadge(tabId), 5e3);
      return { ok: false, error: "LiraLoud no está abierto o no responde" };
    }
  }

  // liraloud-extension/src/background/background.ts
  var apiClient = createExtensionApiClient();
  async function ensureInjected(tabId) {
    if (typeof chrome === "undefined" || !chrome.tabs || !chrome.scripting) {
      return false;
    }
    const alreadyActive = await new Promise((resolve) => {
      try {
        chrome.tabs.sendMessage(
          tabId,
          { tipo: "CS_GET_STATUS" },
          (res) => {
            if (chrome.runtime.lastError || res === void 0) {
              resolve(false);
            } else {
              resolve(true);
            }
          }
        );
      } catch {
        resolve(false);
      }
    });
    if (alreadyActive) {
      return true;
    }
    try {
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ["content-script-karaoke.js"]
      });
      return true;
    } catch (err) {
      console.error("[LiraLoud Background] Error injecting content-script:", err);
      return false;
    }
  }
  function sendToTab(tabId, msg) {
    return new Promise((resolve) => {
      if (typeof chrome === "undefined" || !chrome.tabs) {
        resolve(void 0);
        return;
      }
      try {
        chrome.tabs.sendMessage(tabId, msg, (response) => {
          if (chrome.runtime.lastError) {
            resolve(void 0);
          } else {
            resolve(response);
          }
        });
      } catch {
        resolve(void 0);
      }
    });
  }
  function broadcastStatus(status) {
    if (typeof chrome === "undefined" || !chrome.runtime) {
      return;
    }
    try {
      chrome.runtime.sendMessage({
        tipo: "KARAOKE_STATE_CHANGED",
        status
      });
    } catch {
    }
  }
  var coordinator = createKaraokeCoordinator({
    ensureInjected,
    sendToTab,
    synthesize: (req, signal) => apiClient.synthesizeKaraokeSegment(req, signal),
    broadcastStatus
  });
  function registrarMenusContextuales() {
    if (typeof chrome === "undefined" || !chrome.contextMenus) {
      return;
    }
    chrome.contextMenus.removeAll(() => {
      chrome.contextMenus.create({
        id: "liraloud_enviar_pagina",
        title: "Enviar a LiraLoud (PDF o Página)",
        contexts: ["page", "action"]
      });
      chrome.contextMenus.create({
        id: "liraloud_enviar_enlace",
        title: "Abrir enlace/PDF en LiraLoud",
        contexts: ["link"]
      });
      chrome.contextMenus.create({
        id: "liraloud_enviar_seleccion",
        title: "Leer texto seleccionado en LiraLoud",
        contexts: ["selection"]
      });
    });
  }
  if (typeof chrome !== "undefined") {
    if (chrome.runtime && chrome.runtime.onInstalled) {
      chrome.runtime.onInstalled.addListener(() => {
        registrarMenusContextuales();
        console.log("[LiraLoud] Extensión instalada y menús contextuales listos.");
      });
    }
    if (chrome.runtime && chrome.runtime.onStartup) {
      chrome.runtime.onStartup.addListener(() => {
        registrarMenusContextuales();
      });
    }
    if (chrome.contextMenus && chrome.contextMenus.onClicked) {
      chrome.contextMenus.onClicked.addListener(async (info, tab) => {
        if (info.menuItemId === "liraloud_enviar_pagina") {
          const url = tab?.url || info.pageUrl || "";
          const titulo = tab?.title || "Documento Web";
          await enviarALiraLoud(url, titulo, tab?.id);
        } else if (info.menuItemId === "liraloud_enviar_enlace") {
          const url = info.linkUrl || "";
          const titulo = info.selectionText || "Enlace PDF";
          await enviarALiraLoud(url, titulo, tab?.id, { desdeEnlace: true });
        } else if (info.menuItemId === "liraloud_enviar_seleccion") {
          const texto = (info.selectionText || "").trim();
          const titulo = tab?.title ? `Selección — ${tab.title}` : "Selección Web";
          await enviarALiraLoud(tab?.url || "", titulo, tab?.id, {
            textoDirecto: texto
          });
        }
      });
    }
    if (chrome.commands && chrome.commands.onCommand) {
      chrome.commands.onCommand.addListener(async (command) => {
        if (command === "enviar_directo") {
          const [tab] = await chrome.tabs.query({
            active: true,
            currentWindow: true
          });
          if (tab && tab.url) {
            await enviarALiraLoud(tab.url, tab.title || "Documento Web", tab.id);
          }
        }
      });
    }
    if (chrome.tabs && chrome.tabs.onRemoved) {
      chrome.tabs.onRemoved.addListener((tabId) => {
        coordinator.onTabRemoved(tabId);
      });
    }
    if (chrome.tabs && chrome.tabs.onUpdated) {
      chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
        if (changeInfo.status === "loading") coordinator.onTabRemoved(tabId);
      });
    }
    if (chrome.runtime && chrome.runtime.onMessage) {
      chrome.runtime.onMessage.addListener(
        (request, sender, sendResponse) => {
          if (!request || typeof request !== "object") {
            return false;
          }
          const msg = request;
          if (msg.action === "verificar_conexion") {
            verificarConexion().then(sendResponse);
            return true;
          }
          if (msg.action === "enviar_url") {
            const url = typeof msg.url === "string" ? msg.url : "";
            const titulo = typeof msg.titulo === "string" ? msg.titulo : "";
            const tabId = typeof msg.tabId === "number" ? msg.tabId : void 0;
            const textoDirecto = typeof msg.textoDirecto === "string" ? msg.textoDirecto : "";
            enviarALiraLoud(url, titulo, tabId, { textoDirecto }).then(
              sendResponse
            );
            return true;
          }
          if (msg.action === "obtener_seleccion_tab") {
            const tabId = typeof msg.tabId === "number" ? msg.tabId : void 0;
            capturarContextoPestana(tabId).then(sendResponse);
            return true;
          }
          return routeBackgroundMessage(
            msg,
            sender.tab?.id,
            coordinator,
            apiClient,
            sendResponse
          );
        }
      );
    }
  }
})();
