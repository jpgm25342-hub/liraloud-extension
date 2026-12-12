/* LiraLoud Extension — Bundle generado desde src/content/contentKaraoke.ts */
"use strict";
(() => {
  // liraloud-extension/src/content/timing.ts
  function tokenizeVisualWords(text) {
    if (text.length === 0) {
      return [];
    }
    const tokens = [];
    const regex = /(\s+)|(\S+)/g;
    let wordIdx = 0;
    let match = regex.exec(text);
    while (match !== null) {
      const raw = match[0];
      if (match[1] !== void 0) {
        tokens.push({
          text: raw,
          isWord: false,
          vIdx: -1
        });
      } else {
        tokens.push({
          text: raw,
          isWord: true,
          vIdx: wordIdx
        });
        wordIdx += 1;
      }
      match = regex.exec(text);
    }
    return tokens;
  }
  function findActiveVisualWordIndex(palabras, currentTimeSec) {
    if (palabras.length === 0) {
      return -1;
    }
    const first = palabras[0];
    if (currentTimeSec < first.s) {
      return first.vIdx;
    }
    let lastSeenVIdx = first.vIdx;
    for (let i = 0; i < palabras.length; i += 1) {
      const p = palabras[i];
      if (currentTimeSec >= p.s && currentTimeSec <= p.e) {
        return p.vIdx;
      }
      if (currentTimeSec > p.e) {
        lastSeenVIdx = p.vIdx;
      } else if (currentTimeSec < p.s) {
        return lastSeenVIdx;
      }
    }
    return lastSeenVIdx;
  }
  function buildAudioSources(audioUrl, audioBase64, mimeType) {
    const sources = [audioUrl];
    if (audioBase64 !== void 0 && audioBase64.length > 0) {
      sources.push(`data:${mimeType};base64,${audioBase64}`);
    }
    return sources;
  }
  function findWordStartTime(palabras, targetVisualWordIndex, wordOffset) {
    const localIdx = targetVisualWordIndex - (wordOffset ?? 0);
    if (localIdx < 0) {
      return null;
    }
    for (let i = 0; i < palabras.length; i += 1) {
      const p = palabras[i];
      if (p.vIdx === localIdx) {
        return p.s;
      }
    }
    return null;
  }

  // liraloud-extension/src/content/domExtractor.ts
  var EXCLUDED_TAGS = /* @__PURE__ */ new Set([
    "SCRIPT",
    "STYLE",
    "NOSCRIPT",
    "NAV",
    "HEADER",
    "FOOTER",
    "ASIDE",
    "IFRAME",
    "SVG",
    "TEXTAREA",
    "INPUT",
    "BUTTON",
    "SELECT"
  ]);
  var BLOCK_TAGS = /* @__PURE__ */ new Set([
    "P",
    "DIV",
    "ARTICLE",
    "SECTION",
    "H1",
    "H2",
    "H3",
    "H4",
    "H5",
    "H6",
    "LI",
    "BLOCKQUOTE",
    "PRE",
    "TABLE",
    "TR",
    "TD",
    "TH"
  ]);
  var MAX_SEGMENT_CHARS = 400;
  var PUNCTUATION_SPLIT_CHARS = 300;
  var SENTENCE_END_REGEX = /[.!?]$/;
  var savedModifications = [];
  function hasExcludedAncestor(node, root) {
    let curr = node.parentNode;
    while (curr !== null && curr !== root) {
      if (curr.nodeType === Node.ELEMENT_NODE) {
        const el = curr;
        if (el.id === "liraloud-floating-hud-host" || EXCLUDED_TAGS.has(el.tagName.toUpperCase()) || el.getAttribute("aria-hidden") === "true") {
          return true;
        }
      }
      curr = curr.parentNode;
    }
    return false;
  }
  function restoreDom() {
    for (let i = savedModifications.length - 1; i >= 0; i -= 1) {
      const item = savedModifications[i];
      const liveText = item.insertedNodes.map((n) => n.textContent ?? "").join("");
      for (const node of item.insertedNodes) if (node.parentNode) node.parentNode.removeChild(node);
      if (item.placeholder.parentNode) {
        const restored = liveText.length > 0 ? liveText : item.originalText;
        item.placeholder.parentNode.replaceChild(document.createTextNode(restored), item.placeholder);
      }
    }
    savedModifications = [];
  }
  function findReadRoot() {
    const candidate = document.querySelector('article, main, [role="main"]');
    return candidate?.textContent && candidate.textContent.trim().length > 50 ? candidate : document.body;
  }
  function collectTextNodes(root, range) {
    const units = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.textContent || node.textContent.trim().length === 0) return NodeFilter.FILTER_REJECT;
        if (hasExcludedAncestor(node, root)) return NodeFilter.FILTER_REJECT;
        if (range) {
          try {
            if (!range.intersectsNode(node)) return NodeFilter.FILTER_REJECT;
          } catch {
            return NodeFilter.FILTER_REJECT;
          }
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let current = walker.nextNode();
    while (current !== null) {
      if (current.nodeType === Node.TEXT_NODE) {
        const textNode = current;
        const text = textNode.textContent ?? "";
        if (text.length > 0) units.push({ textNode, text });
      }
      current = walker.nextNode();
    }
    return units;
  }
  function groupTextUnits(units) {
    const groups = [];
    let currentNodes = [];
    let lastBlock = null;
    for (const unit of units) {
      let parentBlock = unit.textNode.parentElement;
      while (parentBlock && !BLOCK_TAGS.has(parentBlock.tagName.toUpperCase())) {
        parentBlock = parentBlock.parentElement;
      }
      if (lastBlock !== null && parentBlock !== lastBlock && currentNodes.length > 0) {
        groups.push({ nodes: currentNodes });
        currentNodes = [];
      }
      lastBlock = parentBlock;
      currentNodes.push(unit.textNode);
    }
    if (currentNodes.length > 0) groups.push({ nodes: currentNodes });
    return groups;
  }
  function extractAndPrepareSegments(origen) {
    restoreDom();
    lastExtractedLang = document.documentElement.lang || "";
    const titulo = document.title || "Página Web";
    const url = window.location.href;
    let units = [];
    if (origen === "seleccion") {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
        const range = sel.getRangeAt(0);
        const common = range.commonAncestorContainer;
        const root = common.nodeType === Node.ELEMENT_NODE ? common : common.parentElement ?? document.body;
        units = collectTextNodes(root, range);
      }
    }
    if (units.length === 0) units = collectTextNodes(findReadRoot());
    const groups = groupTextUnits(units);
    const segments = [];
    let chunkWords = [];
    let chunkCharLen = 0;
    let currentSegIndex = 0;
    let currentVIdx = 0;
    function finalizeCurrentChunk() {
      if (chunkWords.length === 0) return;
      const segText = chunkWords.join(" ");
      segments.push({
        segment_id: `seg-${currentSegIndex}`,
        index: currentSegIndex,
        texto: segText
      });
      currentSegIndex += 1;
      currentVIdx = 0;
      chunkWords = [];
      chunkCharLen = 0;
    }
    for (const group of groups) {
      for (const textNode of group.nodes) {
        const origText = textNode.textContent ?? "";
        const tokens = tokenizeVisualWords(origText);
        const parent = textNode.parentNode;
        if (tokens.length === 0 || !parent) continue;
        const placeholder = document.createComment(`ll-kw-seg-${currentSegIndex}`);
        parent.replaceChild(placeholder, textNode);
        const insertedNodes = [];
        for (const token of tokens) {
          if (!token.isWord) {
            const spaceNode = document.createTextNode(token.text);
            parent.insertBefore(spaceNode, placeholder);
            insertedNodes.push(spaceNode);
            continue;
          }
          const wordText = token.text;
          const projectedLen = chunkCharLen === 0 ? wordText.length : chunkCharLen + 1 + wordText.length;
          const lastWord = chunkWords.length > 0 ? chunkWords[chunkWords.length - 1] : "";
          const prevEndedWithPunct = SENTENCE_END_REGEX.test(lastWord);
          const exceedsMax = projectedLen > MAX_SEGMENT_CHARS;
          const exceedsPunct = projectedLen > PUNCTUATION_SPLIT_CHARS && prevEndedWithPunct;
          if (chunkWords.length > 0 && (exceedsMax || exceedsPunct)) {
            finalizeCurrentChunk();
          }
          const span = document.createElement("span");
          span.className = "liraloud-kw";
          span.setAttribute("data-ll-seg", `seg-${currentSegIndex}`);
          span.setAttribute("data-ll-vidx", String(currentVIdx));
          span.textContent = wordText;
          parent.insertBefore(span, placeholder);
          insertedNodes.push(span);
          chunkWords.push(wordText);
          chunkCharLen = chunkWords.length === 1 ? wordText.length : chunkCharLen + 1 + wordText.length;
          currentVIdx += 1;
        }
        savedModifications.push({ originalText: origText, insertedNodes, placeholder });
      }
      finalizeCurrentChunk();
    }
    return { titulo, url, segments };
  }
  var lastExtractedLang = "";
  function hasDomTextChanged(cachedSegments) {
    if (cachedSegments.length === 0) return false;
    const currentLang = document.documentElement.lang || "";
    const htmlClass = document.documentElement.className || "";
    const isTranslatedClass = htmlClass.includes("translated-") || document.body?.className.includes("translated-");
    if (lastExtractedLang && currentLang && currentLang !== lastExtractedLang) {
      return true;
    }
    if (isTranslatedClass && (!lastExtractedLang || lastExtractedLang === "")) {
      return true;
    }
    const sampleSpans = document.querySelectorAll(".liraloud-kw[data-ll-seg]");
    if (sampleSpans.length === 0) return true;
    const firstSeg = cachedSegments[0];
    if (firstSeg && sampleSpans.length > 0) {
      const firstSpanWord = sampleSpans[0].textContent?.trim() ?? "";
      const firstSegWord = firstSeg.texto.trim().split(/\s+/)[0] ?? "";
      if (firstSpanWord && firstSegWord && firstSpanWord !== firstSegWord) {
        return true;
      }
    }
    return false;
  }
  function findNearestWordSpan(target, clientX, clientY) {
    if (!target) return null;
    const targetEl = target.nodeType === Node.ELEMENT_NODE ? target : target.parentElement;
    if (!targetEl) return null;
    const direct = targetEl.closest(".liraloud-kw");
    if (direct) return direct;
    const readableBlock = targetEl.closest(
      "p, h1, h2, h3, h4, h5, h6, li, blockquote, td, dd, article, section, main, div"
    );
    if (!readableBlock) return null;
    if (readableBlock.id === "liraloud-floating-hud-host" || readableBlock.closest("#liraloud-floating-hud-host") || readableBlock.closest("button, input, textarea, select, nav, header, footer")) {
      return null;
    }
    const spans = readableBlock.querySelectorAll(".liraloud-kw");
    if (spans.length === 0 || spans.length > 600) return null;
    let bestSpan = null;
    let minScore = Infinity;
    for (let i = 0; i < spans.length; i += 1) {
      const span = spans[i];
      const r = span.getBoundingClientRect();
      const dy = clientY < r.top ? r.top - clientY : clientY > r.bottom ? clientY - r.bottom : 0;
      const dx = clientX < r.left ? r.left - clientX : clientX > r.right ? clientX - r.right : 0;
      const score = dy * 10 + dx;
      if (score < minScore) {
        minScore = score;
        bestSpan = span;
      }
    }
    return bestSpan;
  }

  // liraloud-extension/src/content/floatingHudPopover.ts
  function createHudPopover(callbacks) {
    const container = document.createElement("div");
    container.className = "ll-hud-popover ll-hidden";
    container.innerHTML = `
    <div class="ll-pop-header">
      <span>Ajustes de LiraLoud</span>
      <span class="ll-privacy-pill" data-ll-el="privacy-pill">Local</span>
    </div>
    <div class="ll-privacy-banner ll-hidden" data-ll-privacy-banner></div>
    <div class="ll-field-group">
      <div class="ll-field-label">Voz</div>
      <select class="ll-select" data-ll-field="voice"></select>
    </div>
    <div class="ll-field-group">
      <div class="ll-field-label">
        <span>Velocidad</span>
        <span data-ll-el="speed-val">1.0x</span>
      </div>
      <input type="range" class="ll-slider" data-ll-field="speed" min="0.5" max="2.0" step="0.1" value="1.0">
    </div>
    <div class="ll-toggle-row">
      <div class="ll-toggle-info">
        <span class="ll-toggle-title">Modo Teatro</span>
        <span class="ll-toggle-sub" data-ll-el="teatro-sub">Detección de diálogos</span>
      </div>
      <label class="ll-switch">
        <input type="checkbox" data-ll-field="teatro">
        <span class="ll-slider-round"></span>
      </label>
    </div>
    <div class="ll-toggle-row">
      <div class="ll-toggle-info">
        <span class="ll-toggle-title">Diccionario</span>
        <span class="ll-toggle-sub" data-ll-el="dic-sub">Abreviaturas</span>
      </div>
      <label class="ll-switch">
        <input type="checkbox" data-ll-field="diccionario">
        <span class="ll-slider-round"></span>
      </label>
    </div>
  `;
    const voiceSelect = container.querySelector('[data-ll-field="voice"]');
    const speedInput = container.querySelector('[data-ll-field="speed"]');
    const speedVal = container.querySelector('[data-ll-el="speed-val"]');
    const teatroInput = container.querySelector('[data-ll-field="teatro"]');
    const teatroSub = container.querySelector('[data-ll-el="teatro-sub"]');
    const dicInput = container.querySelector('[data-ll-field="diccionario"]');
    const dicSub = container.querySelector('[data-ll-el="dic-sub"]');
    const privacyPill = container.querySelector('[data-ll-el="privacy-pill"]');
    const privacyBanner = container.querySelector("[data-ll-privacy-banner]");
    let cachedVoces = [];
    let cachedModoPrivacidad = false;
    function evaluatePrivacyWarning(vozId) {
      if (!cachedModoPrivacidad) {
        privacyBanner.classList.add("ll-hidden");
        return;
      }
      const voice = cachedVoces.find((v) => v.id === vozId);
      if (voice && voice.requiere_nube) {
        privacyBanner.textContent = `Privacidad activa: "${voice.nombre}" requiere nube y está bloqueada.`;
        privacyBanner.classList.remove("ll-hidden");
      } else {
        privacyBanner.classList.add("ll-hidden");
      }
    }
    voiceSelect.addEventListener("change", () => {
      const vozId = voiceSelect.value;
      evaluatePrivacyWarning(vozId);
      callbacks.onPatchPrefs({ voz_id: vozId });
    });
    speedInput.addEventListener("input", () => {
      const spd = parseFloat(speedInput.value);
      speedVal.textContent = `${spd.toFixed(1)}x`;
    });
    speedInput.addEventListener("change", () => {
      callbacks.onPatchPrefs({ velocidad: parseFloat(speedInput.value) });
    });
    teatroInput.addEventListener("change", () => {
      callbacks.onPatchPrefs({ teatro_activo: teatroInput.checked });
    });
    dicInput.addEventListener("change", () => {
      callbacks.onPatchPrefs({ diccionario_activo: dicInput.checked });
    });
    return {
      element: container,
      updateState(state) {
        cachedVoces = state.voces;
        cachedModoPrivacidad = state.modo_privacidad;
        privacyPill.textContent = state.modo_privacidad ? "Privacidad: ON" : "LiraLoud Sync";
        privacyPill.style.color = state.modo_privacidad ? "#34d399" : "#93c5fd";
        voiceSelect.innerHTML = "";
        for (const v of state.voces) {
          const opt = document.createElement("option");
          opt.value = v.id;
          const tag = v.requiere_nube ? " (Nube)" : " (Local)";
          opt.textContent = `${v.nombre}${tag}`;
          if (v.id === state.voz_activa_id) {
            opt.selected = true;
          }
          voiceSelect.appendChild(opt);
        }
        speedInput.value = String(state.velocidad);
        speedVal.textContent = `${state.velocidad.toFixed(1)}x`;
        teatroInput.checked = state.teatro.activo;
        teatroSub.textContent = state.teatro.resumen || (state.teatro.activo ? "Activado" : "Desactivado");
        dicInput.checked = state.diccionario.activo;
        dicSub.textContent = state.diccionario.resumen || (state.diccionario.activo ? "Activado" : "Desactivado");
        evaluatePrivacyWarning(state.voz_activa_id);
      },
      toggle() {
        container.classList.toggle("ll-hidden");
      },
      show() {
        container.classList.remove("ll-hidden");
      },
      hide() {
        container.classList.add("ll-hidden");
      },
      isOpen() {
        return !container.classList.contains("ll-hidden");
      }
    };
  }

  // liraloud-extension/src/content/floatingHudStyles.ts
  var FLOATING_HUD_CSS = `
:host {
  all: initial;
  position: fixed;
  z-index: 2147483647;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  font-size: 13px;
  color: #e2e8f0;
  user-select: none;
  -webkit-font-smoothing: antialiased;
}

.ll-hud-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  background: rgba(11, 15, 25, 0.92);
  border: 1px solid rgba(99, 102, 241, 0.35);
  border-radius: 9999px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.6), 0 0 15px -2px rgba(99, 102, 241, 0.25);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.ll-drag-handle {
  cursor: grab;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2px 4px;
  border-radius: 4px;
}
.ll-drag-handle:active {
  cursor: grabbing;
}

.ll-hud-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  background: rgba(19, 27, 46, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #f1f5f9;
  border-radius: 9999px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 120ms ease;
  white-space: nowrap;
}
.ll-hud-btn:hover {
  background: rgba(99, 102, 241, 0.25);
  border-color: rgba(99, 102, 241, 0.5);
  color: #ffffff;
}
.ll-hud-btn:active {
  transform: scale(0.96);
}

.ll-hud-btn.ll-btn-primary {
  background: #6366f1;
  border-color: #4f46e5;
  color: #ffffff;
  font-weight: 600;
}
.ll-hud-btn.ll-btn-primary:hover {
  background: #4f46e5;
}

.ll-hud-btn[aria-pressed="true"] {
  background: rgba(245, 158, 11, 0.2);
  border-color: #f59e0b;
  color: #fbbf24;
}

.ll-hud-btn-icon {
  padding: 6px 8px;
}

.ll-hud-popover {
  position: absolute;
  bottom: calc(100% + 12px);
  left: 50%;
  transform: translateX(-50%);
  width: 310px;
  background: #0b0f19;
  border: 1px solid rgba(99, 102, 241, 0.4);
  border-radius: 14px;
  padding: 14px;
  box-shadow: 0 20px 30px -10px rgba(0, 0, 0, 0.7), 0 0 20px rgba(99, 102, 241, 0.2);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ll-hud-popover.ll-hidden {
  display: none !important;
}

.ll-pop-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  font-size: 13px;
  color: #f8fafc;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  padding-bottom: 8px;
}

.ll-field-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ll-field-label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #94a3b8;
  display: flex;
  justify-content: space-between;
}

.ll-select {
  width: 100%;
  background: #131b2e;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 6px;
  color: #f8fafc;
  padding: 6px 8px;
  font-size: 12px;
  outline: none;
}
.ll-select:focus {
  border-color: #6366f1;
}

.ll-slider {
  width: 100%;
  accent-color: #6366f1;
  cursor: pointer;
}

.ll-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.ll-toggle-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.ll-toggle-title {
  font-size: 12px;
  font-weight: 500;
  color: #f1f5f9;
}
.ll-toggle-sub {
  font-size: 10px;
  color: #64748b;
}

.ll-switch {
  position: relative;
  display: inline-block;
  width: 36px;
  height: 20px;
  flex-shrink: 0;
}
.ll-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}
.ll-slider-round {
  position: absolute;
  cursor: pointer;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: #1e293b;
  transition: 150ms;
  border-radius: 20px;
}
.ll-slider-round:before {
  position: absolute;
  content: "";
  height: 14px;
  width: 14px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 150ms;
  border-radius: 50%;
}
input:checked + .ll-slider-round {
  background-color: #6366f1;
}
input:checked + .ll-slider-round:before {
  transform: translateX(16px);
}

.ll-privacy-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 9999px;
  background: rgba(16, 185, 129, 0.15);
  border: 1px solid rgba(16, 185, 129, 0.3);
  color: #34d399;
}

.ll-privacy-banner {
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid rgba(239, 68, 68, 0.4);
  color: #fca5a5;
  font-size: 11px;
  padding: 6px 8px;
  border-radius: 6px;
  line-height: 1.3;
}
`;

  // liraloud-extension/src/content/floatingHud.ts
  var HOST_ID = "liraloud-floating-hud-host";
  function makeDraggable(handle, target) {
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let initialLeft = 0;
    let initialTop = 0;
    function onMouseDown(e) {
      if (e.button !== 0) return;
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      const rect = target.getBoundingClientRect();
      initialLeft = rect.left;
      initialTop = rect.top;
      target.style.transform = "none";
      target.style.left = `${initialLeft}px`;
      target.style.top = `${initialTop}px`;
      target.style.bottom = "auto";
      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
      e.preventDefault();
    }
    function onMouseMove(e) {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      target.style.left = `${Math.max(10, Math.min(window.innerWidth - target.offsetWidth - 10, initialLeft + dx))}px`;
      target.style.top = `${Math.max(10, Math.min(window.innerHeight - target.offsetHeight - 10, initialTop + dy))}px`;
    }
    function onMouseUp() {
      if (!isDragging) return;
      isDragging = false;
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    }
    handle.addEventListener("mousedown", onMouseDown);
    return () => {
      handle.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }
  function mountFloatingHud(callbacks) {
    let host = document.getElementById(HOST_ID);
    if (host) {
      host.remove();
    }
    host = document.createElement("div");
    host.id = HOST_ID;
    const shadow = host.attachShadow({ mode: "open" });
    const styleEl = document.createElement("style");
    styleEl.textContent = FLOATING_HUD_CSS;
    shadow.appendChild(styleEl);
    const bar = document.createElement("div");
    bar.className = "ll-hud-bar";
    bar.innerHTML = `
    <div class="ll-drag-handle" data-ll-action="drag" title="Arrastrar barra">⠿</div>
    <button type="button" class="ll-hud-btn ll-hud-btn-icon" data-ll-action="prev" title="Anterior">⏮</button>
    <button type="button" class="ll-hud-btn ll-btn-primary" data-ll-action="toggle-play" title="Reproducir / Pausar">▶ Play</button>
    <button type="button" class="ll-hud-btn ll-hud-btn-icon" data-ll-action="next" title="Siguiente">⏭</button>
    <button type="button" class="ll-hud-btn" data-ll-action="toggle-solo" aria-pressed="true" title="Solo lectura activo: hacé clic en cualquier párrafo o palabra para leer. Tocá para pasar a Sin lectura y navegar libre.">Solo lectura</button>
    <button type="button" class="ll-hud-btn ll-hud-btn-icon" data-ll-action="toggle-settings" title="Ajustes y voces">⚙</button>
    <button type="button" class="ll-hud-btn ll-hud-btn-icon" data-ll-action="close" title="Cerrar">✕</button>
  `;
    const popover = createHudPopover({
      onPatchPrefs: callbacks.onPatchPrefs,
      onClose: () => popover.hide()
    });
    shadow.appendChild(popover.element);
    shadow.appendChild(bar);
    const dragHandle = bar.querySelector('[data-ll-action="drag"]');
    const prevBtn = bar.querySelector('[data-ll-action="prev"]');
    const playBtn = bar.querySelector('[data-ll-action="toggle-play"]');
    const nextBtn = bar.querySelector('[data-ll-action="next"]');
    const soloBtn = bar.querySelector('[data-ll-action="toggle-solo"]');
    const settingsBtn = bar.querySelector('[data-ll-action="toggle-settings"]');
    const closeBtn = bar.querySelector('[data-ll-action="close"]');
    const cleanupDrag = makeDraggable(dragHandle, host);
    prevBtn.addEventListener("click", () => callbacks.onPrev());
    playBtn.addEventListener("click", () => callbacks.onTogglePlay());
    nextBtn.addEventListener("click", () => callbacks.onNext());
    settingsBtn.addEventListener("click", () => popover.toggle());
    closeBtn.addEventListener("click", () => callbacks.onClose());
    let clickToRead = true;
    soloBtn.addEventListener("click", () => {
      clickToRead = !clickToRead;
      updateSoloBtnState(clickToRead);
      callbacks.onToggleSoloLectura(clickToRead);
    });
    function updateSoloBtnState(active) {
      soloBtn.setAttribute("aria-pressed", active ? "true" : "false");
      soloBtn.textContent = active ? "Solo lectura" : "Sin lectura";
      soloBtn.title = active ? "Solo lectura activo: hacé clic en cualquier párrafo o palabra para leer. Tocá para pasar a Sin lectura y navegar libre." : "Sin lectura: pestaña libre para navegar y hacer clic en enlaces sin iniciar audio.";
    }
    function setPlaybackState(state) {
      if (state === "playing") {
        playBtn.textContent = "⏸ Pausa";
        playBtn.classList.remove("ll-btn-primary");
      } else {
        playBtn.textContent = "▶ Play";
        playBtn.classList.add("ll-btn-primary");
      }
    }
    document.documentElement.appendChild(host);
    return {
      host,
      shadowRoot: shadow,
      setPlaybackState,
      setSoloLectura(active) {
        clickToRead = active;
        updateSoloBtnState(active);
      },
      updateMirrorState(state) {
        popover.updateState(state);
      },
      unmount() {
        cleanupDrag();
        if (host && host.parentNode) {
          host.parentNode.removeChild(host);
        }
      },
      isMounted() {
        return document.getElementById(HOST_ID) !== null;
      }
    };
  }

  // liraloud-extension/src/content/highlighter.ts
  var STYLE_ELEMENT_ID = "liraloud-karaoke-style";
  var KARAOKE_CSS = `.liraloud-kw{transition:background-color 120ms ease,color 120ms ease;border-radius:2px;display:inline;padding:0 1px;cursor:pointer}html:not(.liraloud-solo-lectura) .liraloud-kw:hover{background-color:rgba(99,102,241,0.25)!important;outline:1px dashed #6366f1!important}html.liraloud-solo-lectura .liraloud-kw{cursor:auto}.liraloud-kw-current{background-color:#fde047!important;color:#000!important;outline:2px solid #eab308!important}.liraloud-kw-passed{background-color:#fef08a!important;color:#1f2937!important}`;
  function injectKaraokeStyles() {
    if (document.getElementById(STYLE_ELEMENT_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ELEMENT_ID;
    style.textContent = KARAOKE_CSS;
    (document.head || document.documentElement).appendChild(style);
  }
  function removeKaraokeStyles() {
    const el = document.getElementById(STYLE_ELEMENT_ID);
    if (el?.parentNode) el.parentNode.removeChild(el);
  }
  function base64ToBlobUrl(base64, mimeType) {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i += 1) bytes[i] = binaryString.charCodeAt(i);
    return URL.createObjectURL(new Blob([bytes], { type: mimeType }));
  }
  function createKaraokeHighlighter(callbacks) {
    injectKaraokeStyles();
    let audio = null;
    let playbackState = "idle";
    let activeRafId = null;
    let currentWordIdx = -1;
    let currentSegmentId = "";
    let currentSegmentIndex = 0;
    let currentSesionId = "";
    let currentWordOffset = 0;
    let currentPalabras = [];
    let allocatedBlobUrls = [];
    function setPlaybackState(newState) {
      playbackState = newState;
      callbacks.onStateChange(playbackState, currentWordIdx);
    }
    function haltAudioOnly() {
      if (activeRafId !== null) {
        cancelAnimationFrame(activeRafId);
        activeRafId = null;
      }
      if (audio) {
        audio.onended = null;
        audio.onerror = null;
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
        audio = null;
      }
      allocatedBlobUrls.forEach((u) => URL.revokeObjectURL(u));
      allocatedBlobUrls = [];
      document.querySelectorAll(".liraloud-kw-current").forEach((el) => el.classList.remove("liraloud-kw-current"));
    }
    function markPendingWord(segmentId, visualWordIndex) {
      document.querySelectorAll(".liraloud-kw-current").forEach((el) => el.classList.remove("liraloud-kw-current"));
      const span = document.querySelector(
        `.liraloud-kw[data-ll-seg="${segmentId}"][data-ll-vidx="${visualWordIndex}"]`
      );
      if (span) {
        span.classList.remove("liraloud-kw-passed");
        span.classList.add("liraloud-kw-current");
      }
      currentWordIdx = visualWordIndex;
      currentSegmentId = segmentId;
    }
    function clearActiveHighlights() {
      document.querySelectorAll(".liraloud-kw-current, .liraloud-kw-passed").forEach((el) => {
        el.classList.remove("liraloud-kw-current", "liraloud-kw-passed");
      });
      currentWordIdx = -1;
    }
    function updateVisualWordHighlight(newVIdx) {
      if (newVIdx === currentWordIdx || !currentSegmentId) return;
      currentWordIdx = newVIdx;
      callbacks.onStateChange(playbackState, currentWordIdx);
      const spans = document.querySelectorAll(`.liraloud-kw[data-ll-seg="${currentSegmentId}"]`);
      spans.forEach((span) => {
        const idxAttr = span.getAttribute("data-ll-vidx");
        if (idxAttr === null) return;
        const spanVIdx = parseInt(idxAttr, 10);
        if (spanVIdx < newVIdx) {
          span.classList.remove("liraloud-kw-current");
          span.classList.add("liraloud-kw-passed");
        } else if (spanVIdx === newVIdx) {
          span.classList.remove("liraloud-kw-passed");
          span.classList.add("liraloud-kw-current");
          const r = span.getBoundingClientRect();
          const vH = window.innerHeight || document.documentElement.clientHeight;
          const vW = window.innerWidth || document.documentElement.clientWidth;
          if (r.top < 0 || r.left < 0 || r.bottom > vH || r.right > vW) {
            span.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
          }
        } else {
          span.classList.remove("liraloud-kw-current", "liraloud-kw-passed");
        }
      });
    }
    function startRafLoop() {
      if (activeRafId !== null) cancelAnimationFrame(activeRafId);
      const step = () => {
        if (!audio || playbackState !== "playing") return;
        const localActiveIdx = findActiveVisualWordIndex(currentPalabras, audio.currentTime);
        if (localActiveIdx >= 0) {
          updateVisualWordHighlight(localActiveIdx + currentWordOffset);
        }
        activeRafId = requestAnimationFrame(step);
      };
      activeRafId = requestAnimationFrame(step);
    }
    async function tryPlayCandidateSources(sources) {
      for (let i = 0; i < sources.length; i += 1) {
        try {
          const candidate = new Audio();
          candidate.preload = "auto";
          candidate.src = sources[i];
          await new Promise((res, rej) => {
            const cleanup = () => {
              candidate.removeEventListener("canplaythrough", onOk);
              candidate.removeEventListener("error", onErr);
            };
            const onOk = () => {
              cleanup();
              res();
            };
            const onErr = () => {
              cleanup();
              rej(new Error(`Audio [${i}] fail`));
            };
            candidate.addEventListener("canplaythrough", onOk, { once: true });
            candidate.addEventListener("error", onErr, { once: true });
            candidate.load();
          });
          return candidate;
        } catch {
        }
      }
      throw new Error("All audio candidate sources failed to play");
    }
    function attachAudioEvents(target) {
      target.addEventListener("ended", () => {
        if (activeRafId !== null) {
          cancelAnimationFrame(activeRafId);
          activeRafId = null;
        }
        setPlaybackState("idle");
        callbacks.onEnded(currentSesionId, currentSegmentId);
      });
      target.addEventListener("error", () => {
        setPlaybackState("error");
        callbacks.onError("Error durante la reproducción del audio");
      });
    }
    async function playSegment(params) {
      haltAudioOnly();
      clearActiveHighlights();
      currentSesionId = params.sesionId;
      currentSegmentId = params.segmentId;
      currentSegmentIndex = params.segmentIndex;
      currentWordOffset = params.wordOffset ?? 0;
      currentPalabras = params.palabras;
      setPlaybackState("loading");
      updateVisualWordHighlight(currentWordOffset);
      const sources = [...buildAudioSources(params.audioUrl, params.audioBase64, params.mimeType)];
      if (params.audioBase64 && params.audioBase64.length > 0) {
        try {
          const blobUrl = base64ToBlobUrl(params.audioBase64, params.mimeType);
          allocatedBlobUrls.push(blobUrl);
          sources.push(blobUrl);
        } catch {
        }
      }
      try {
        audio = await tryPlayCandidateSources(sources);
        attachAudioEvents(audio);
        await audio.play();
        setPlaybackState("playing");
        updateVisualWordHighlight(currentWordOffset);
        startRafLoop();
      } catch (err) {
        setPlaybackState("error");
        callbacks.onError(err instanceof Error ? err.message : String(err));
      }
    }
    function seekToVisualWord(segmentId, visualWordIndex) {
      if (!audio || segmentId !== currentSegmentId) return false;
      const t = findWordStartTime(currentPalabras, visualWordIndex, currentWordOffset);
      if (t === null) return false;
      audio.currentTime = t;
      updateVisualWordHighlight(visualWordIndex);
      const resumePromise = playbackState === "paused" || audio.paused ? audio.play() : null;
      if (resumePromise) {
        resumePromise.then(() => {
          setPlaybackState("playing");
          startRafLoop();
        }).catch((err) => {
          setPlaybackState("error");
          callbacks.onError(err instanceof Error ? err.message : String(err));
        });
      } else if (playbackState === "playing") {
        startRafLoop();
      }
      return true;
    }
    function pause() {
      if (audio && playbackState === "playing") {
        audio.pause();
        if (activeRafId !== null) {
          cancelAnimationFrame(activeRafId);
          activeRafId = null;
        }
        setPlaybackState("paused");
      }
    }
    function resume() {
      if (audio && playbackState === "paused") {
        audio.play().then(() => {
          setPlaybackState("playing");
          startRafLoop();
        }).catch((err) => {
          setPlaybackState("error");
          callbacks.onError(err instanceof Error ? err.message : String(err));
        });
      }
    }
    function stop() {
      haltAudioOnly();
      clearActiveHighlights();
      currentSegmentId = "";
      currentSegmentIndex = 0;
      currentSesionId = "";
      currentWordOffset = 0;
      currentPalabras = [];
      setPlaybackState("idle");
    }
    return {
      playSegment,
      seekToVisualWord,
      pause,
      resume,
      stop,
      haltAudioOnly,
      markPendingWord,
      getPlaybackState: () => playbackState,
      getCurrentVisualWordIndex: () => currentWordIdx,
      getCurrentPosition: () => ({
        segmentId: currentSegmentId.length > 0 ? currentSegmentId : null,
        segmentIndex: currentSegmentIndex,
        currentVisualWordIndex: currentWordIdx
      }),
      destroy: () => {
        stop();
        removeKaraokeStyles();
      }
    };
  }

  // liraloud-extension/src/content/contentKaraoke.ts
  var customGlobal = globalThis;
  function sendToBg(msg, cb) {
    try {
      chrome.runtime.sendMessage(msg, (resp) => {
        void chrome.runtime.lastError;
        cb?.(resp);
      });
    } catch {
    }
  }
  function initContentKaraoke() {
    if (customGlobal.__liraloudKaraokeInitialized === true) return;
    customGlobal.__liraloudKaraokeInitialized = true;
    let currentSesionId = null;
    let currentSegmentIndex = 0;
    let totalSegments = 0;
    let clickToRead = true;
    let userPaused = false;
    let preparedMode = null;
    let cachedSegments = [];
    let cachedTitulo = "";
    let cachedUrl = "";
    let highlighter = null;
    let hud = null;
    let obs = null;
    let obsTimer = null;
    function broadcastStatus(estado, visualIdx, err) {
      if (hud) hud.setPlaybackState(estado);
      sendToBg({
        tipo: "KARAOKE_STATE_CHANGED",
        status: {
          tabId: 0,
          sesionId: currentSesionId,
          estado,
          segmentIndex: currentSegmentIndex,
          totalSegments,
          currentVisualWordIndex: visualIdx,
          errorMensaje: err
        }
      });
    }
    function fetchAndSyncMirrorState() {
      sendToBg({ tipo: "MIRROR_GET_STATE" }, (resp) => {
        if (resp && typeof resp === "object" && resp.ok === true) {
          hud?.updateMirrorState(resp);
        }
      });
    }
    function refreshDomIfTranslated() {
      if (!hasDomTextChanged(cachedSegments)) return void 0;
      const res = extractAndPrepareSegments("pagina");
      cachedSegments = res.segments;
      cachedTitulo = res.titulo;
      cachedUrl = res.url;
      totalSegments = res.segments.length;
      return res.segments;
    }
    function startTranslateObserver() {
      if (obs) return;
      obs = new MutationObserver(() => {
        if (obsTimer !== null) clearTimeout(obsTimer);
        obsTimer = window.setTimeout(() => {
          if (!hud?.isMounted() || cachedSegments.length === 0) return;
          const fresh = refreshDomIfTranslated();
          if (fresh) sendToBg({ tipo: "KARAOKE_REFRESH_SEGMENTS", segments: fresh, titulo: cachedTitulo, url: cachedUrl });
        }, 350);
      });
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "class"] });
    }
    function stopTranslateObserver() {
      if (obsTimer !== null) {
        clearTimeout(obsTimer);
        obsTimer = null;
      }
      if (obs) {
        obs.disconnect();
        obs = null;
      }
    }
    function ensureHud() {
      if (!hud || !hud.isMounted()) {
        hud = mountFloatingHud({
          onTogglePlay() {
            const st = highlighter ? highlighter.getPlaybackState() : "idle";
            if (st === "playing" || st === "loading") {
              userPaused = true;
              if (st === "playing") highlighter?.pause();
              else highlighter?.haltAudioOnly();
              hud?.setPlaybackState("paused");
              sendToBg({ tipo: "KARAOKE_PAUSE" });
            } else if (userPaused || st === "paused") {
              userPaused = false;
              hud?.setPlaybackState("loading");
              sendToBg({ tipo: "KARAOKE_RESUME" });
            } else {
              userPaused = false;
              sendToBg({ tipo: "KARAOKE_START", origen: "pagina" });
            }
          },
          onPrev: () => sendToBg({ tipo: "KARAOKE_PREV" }),
          onNext: () => sendToBg({ tipo: "KARAOKE_NEXT" }),
          onToggleSoloLectura(active) {
            clickToRead = active;
            if (clickToRead) document.documentElement.classList.remove("liraloud-solo-lectura");
            else document.documentElement.classList.add("liraloud-solo-lectura");
          },
          onClose() {
            userPaused = false;
            sendToBg({ tipo: "KARAOKE_STOP" });
            highlighter?.stop();
            hud?.unmount();
            hud = null;
            stopTranslateObserver();
            document.documentElement.classList.remove("liraloud-solo-lectura");
            restoreDom();
            preparedMode = null;
            cachedSegments = [];
          },
          onPatchPrefs(patch) {
            sendToBg({ tipo: "MIRROR_UPDATE_PREFS", patch }, (resp) => {
              if (resp && typeof resp === "object" && resp.ok === true) {
                hud?.updateMirrorState(resp);
              }
            });
          }
        });
        hud.setSoloLectura(clickToRead);
      }
      startTranslateObserver();
      fetchAndSyncMirrorState();
    }
    document.addEventListener("click", (event) => {
      if (!clickToRead) return;
      const target = event.target;
      if (target?.closest?.("#liraloud-floating-hud-host, button, input, textarea, select")) return;
      let kwSpan = findNearestWordSpan(event.target, event.clientX, event.clientY);
      const freshSegments = refreshDomIfTranslated();
      if (freshSegments) kwSpan = findNearestWordSpan(event.target, event.clientX, event.clientY);
      if (!kwSpan) return;
      const segAttr = kwSpan.getAttribute("data-ll-seg");
      const vIdxAttr = kwSpan.getAttribute("data-ll-vidx");
      if (!segAttr || vIdxAttr === null) return;
      if (kwSpan.closest("a")) {
        event.preventDefault();
        event.stopPropagation();
      }
      userPaused = false;
      const visualWordIndex = parseInt(vIdxAttr, 10);
      const segMatch = segAttr.match(/seg-(\d+)/);
      const segmentIndex = segMatch ? parseInt(segMatch[1], 10) : 0;
      const playbackState = highlighter ? highlighter.getPlaybackState() : "idle";
      const pos = highlighter?.getCurrentPosition();
      if (!freshSegments && pos?.segmentId === segAttr && (playbackState === "playing" || playbackState === "paused")) {
        if (highlighter?.seekToVisualWord(segAttr, visualWordIndex)) {
          hud?.setPlaybackState("playing");
          return;
        }
      }
      highlighter?.haltAudioOnly();
      highlighter?.markPendingWord(segAttr, visualWordIndex);
      hud?.setPlaybackState("loading");
      sendToBg({ tipo: "KARAOKE_JUMP_TO", segmentIndex, wordIndex: visualWordIndex, freshSegments }, (resp) => {
        if (!resp || typeof resp !== "object" || !resp.ok) {
          hud?.setPlaybackState("error");
        }
      });
    }, true);
    highlighter = createKaraokeHighlighter({
      onEnded: (sesionId, segmentId) => sendToBg({ tipo: "KARAOKE_SEGMENT_ENDED", sesionId, segmentId }),
      onError: (msg) => broadcastStatus("error", highlighter ? highlighter.getCurrentVisualWordIndex() : -1, msg),
      onStateChange: (state, visualIdx) => broadcastStatus(state, visualIdx)
    });
    chrome.runtime.onMessage.addListener((rawMessage, _sender, sendResponse) => {
      if (typeof rawMessage !== "object" || rawMessage === null || !("tipo" in rawMessage)) return;
      const msg = rawMessage;
      switch (msg.tipo) {
        case "CS_OPEN_HUD": {
          if (cachedSegments.length === 0 || hasDomTextChanged(cachedSegments)) {
            const res = extractAndPrepareSegments("pagina");
            cachedSegments = res.segments;
            cachedTitulo = res.titulo;
            cachedUrl = res.url;
            preparedMode = "pagina";
            totalSegments = res.segments.length;
          }
          ensureHud();
          sendResponse({ ok: true });
          return;
        }
        case "CS_GET_STATUS": {
          const pos = highlighter?.getCurrentPosition();
          const estado = highlighter ? highlighter.getPlaybackState() : "idle";
          const sIdx = pos ? pos.segmentIndex : currentSegmentIndex;
          const wIdx = pos ? pos.currentVisualWordIndex : highlighter ? highlighter.getCurrentVisualWordIndex() : -1;
          sendResponse({
            ok: true,
            estado,
            segmentIndex: sIdx,
            currentVisualWordIndex: wIdx,
            status: { tabId: 0, sesionId: currentSesionId, estado, segmentIndex: sIdx, totalSegments, currentVisualWordIndex: wIdx }
          });
          return;
        }
        case "CS_EXTRACT_SEGMENTS": {
          try {
            if (msg.origen === "pagina" && preparedMode === "pagina" && cachedSegments.length > 0 && !hasDomTextChanged(cachedSegments)) {
              totalSegments = cachedSegments.length;
              currentSegmentIndex = 0;
              sendResponse({ ok: true, titulo: cachedTitulo, url: cachedUrl, segments: cachedSegments });
              return;
            }
            const res = extractAndPrepareSegments(msg.origen);
            cachedSegments = res.segments;
            cachedTitulo = res.titulo;
            cachedUrl = res.url;
            preparedMode = msg.origen;
            totalSegments = res.segments.length;
            currentSegmentIndex = 0;
            sendResponse({ ok: true, titulo: res.titulo, url: res.url, segments: res.segments });
          } catch (err) {
            sendResponse({ ok: false, error: err instanceof Error ? err.message : String(err) });
          }
          return;
        }
        case "CS_PLAY_SEGMENT": {
          if (userPaused) {
            hud?.setPlaybackState("paused");
            sendResponse({ ok: true, ignored: true });
            return;
          }
          ensureHud();
          currentSesionId = msg.sesionId;
          currentSegmentIndex = msg.segmentIndex;
          totalSegments = msg.totalSegments;
          hud?.setPlaybackState("playing");
          void highlighter?.playSegment({
            sesionId: msg.sesionId,
            segmentId: msg.segmentId,
            segmentIndex: msg.segmentIndex,
            totalSegments: msg.totalSegments,
            wordOffset: msg.wordOffset,
            audioUrl: msg.audioUrl,
            audioBase64: msg.audioBase64,
            mimeType: msg.mimeType,
            palabras: msg.palabras
          });
          sendResponse({ ok: true });
          return;
        }
        case "CS_PAUSE":
          userPaused = true;
          highlighter?.pause();
          if (highlighter?.getPlaybackState() !== "paused") highlighter?.haltAudioOnly();
          hud?.setPlaybackState("paused");
          sendResponse({ ok: true });
          return;
        case "CS_RESUME":
          userPaused = false;
          highlighter?.resume();
          hud?.setPlaybackState("playing");
          sendResponse({ ok: true });
          return;
        case "CS_HALT_AUDIO":
          highlighter?.haltAudioOnly();
          hud?.setPlaybackState("loading");
          sendResponse({ ok: true });
          return;
        case "CS_STOP":
          userPaused = false;
          highlighter?.stop();
          hud?.unmount();
          hud = null;
          stopTranslateObserver();
          document.documentElement.classList.remove("liraloud-solo-lectura");
          restoreDom();
          preparedMode = null;
          cachedSegments = [];
          currentSesionId = null;
          currentSegmentIndex = 0;
          totalSegments = 0;
          sendResponse({ ok: true });
          return;
      }
    });
  }
  if (typeof window !== "undefined" && typeof document !== "undefined") {
    initContentKaraoke();
  }
})();
