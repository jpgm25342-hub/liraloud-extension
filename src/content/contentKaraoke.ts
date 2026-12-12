import type {
  BackgroundToContentMessage,
  ContentToBackgroundMessage,
  KaraokePlaybackState,
  KaraokeTextSegment,
  MirrorStateResponse,
} from '../shared/contracts.ts';
import { extractAndPrepareSegments, findNearestWordSpan, hasDomTextChanged, restoreDom } from './domExtractor.ts';
import { mountFloatingHud, type FloatingHudComponent } from './floatingHud.ts';
import { createKaraokeHighlighter, type KaraokeHighlighter } from './highlighter.ts';

const customGlobal = globalThis as unknown as { __liraloudKaraokeInitialized?: boolean };

function sendToBg(msg: ContentToBackgroundMessage, cb?: (resp: unknown) => void): void {
  try {
    chrome.runtime.sendMessage(msg, (resp: unknown) => {
      void chrome.runtime.lastError;
      cb?.(resp);
    });
  } catch { /* Contexto invalidado */ }
}

export function initContentKaraoke(): void {
  if (customGlobal.__liraloudKaraokeInitialized === true) return;
  customGlobal.__liraloudKaraokeInitialized = true;

  let currentSesionId: string | null = null;
  let currentSegmentIndex = 0;
  let totalSegments = 0;
  let clickToRead = true;
  let userPaused = false;
  let preparedMode: 'pagina' | 'seleccion' | null = null;
  let cachedSegments: readonly KaraokeTextSegment[] = [];
  let cachedTitulo = '';
  let cachedUrl = '';
  let highlighter: KaraokeHighlighter | null = null;
  let hud: FloatingHudComponent | null = null;
  let obs: MutationObserver | null = null;
  let obsTimer: number | null = null;

  function broadcastStatus(estado: KaraokePlaybackState, visualIdx: number, err?: string): void {
    if (hud) hud.setPlaybackState(estado);
    sendToBg({
      tipo: 'KARAOKE_STATE_CHANGED',
      status: {
        tabId: 0,
        sesionId: currentSesionId,
        estado,
        segmentIndex: currentSegmentIndex,
        totalSegments,
        currentVisualWordIndex: visualIdx,
        errorMensaje: err,
      },
    });
  }

  function fetchAndSyncMirrorState(): void {
    sendToBg({ tipo: 'MIRROR_GET_STATE' }, (resp) => {
      if (resp && typeof resp === 'object' && (resp as { readonly ok?: boolean }).ok === true) {
        hud?.updateMirrorState(resp as MirrorStateResponse);
      }
    });
  }

  function refreshDomIfTranslated(): readonly KaraokeTextSegment[] | undefined {
    if (!hasDomTextChanged(cachedSegments)) return undefined;
    const res = extractAndPrepareSegments('pagina');
    cachedSegments = res.segments;
    cachedTitulo = res.titulo;
    cachedUrl = res.url;
    totalSegments = res.segments.length;
    return res.segments;
  }

  function startTranslateObserver(): void {
    if (obs) return;
    obs = new MutationObserver(() => {
      if (obsTimer !== null) clearTimeout(obsTimer);
      obsTimer = window.setTimeout(() => {
        if (!hud?.isMounted() || cachedSegments.length === 0) return;
        const fresh = refreshDomIfTranslated();
        if (fresh) sendToBg({ tipo: 'KARAOKE_REFRESH_SEGMENTS', segments: fresh, titulo: cachedTitulo, url: cachedUrl });
      }, 350);
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'class'] });
  }

  function stopTranslateObserver(): void {
    if (obsTimer !== null) { clearTimeout(obsTimer); obsTimer = null; }
    if (obs) { obs.disconnect(); obs = null; }
  }

  function ensureHud(): void {
    if (!hud || !hud.isMounted()) {
      hud = mountFloatingHud({
        onTogglePlay(): void {
          const st = highlighter ? highlighter.getPlaybackState() : 'idle';
          if (st === 'playing' || st === 'loading') {
            userPaused = true;
            if (st === 'playing') highlighter?.pause(); else highlighter?.haltAudioOnly();
            hud?.setPlaybackState('paused');
            sendToBg({ tipo: 'KARAOKE_PAUSE' });
          } else if (userPaused || st === 'paused') {
            userPaused = false;
            hud?.setPlaybackState('loading');
            sendToBg({ tipo: 'KARAOKE_RESUME' });
          } else {
            userPaused = false;
            sendToBg({ tipo: 'KARAOKE_START', origen: 'pagina' });
          }
        },
        onPrev: () => sendToBg({ tipo: 'KARAOKE_PREV' }),
        onNext: () => sendToBg({ tipo: 'KARAOKE_NEXT' }),
        onToggleSoloLectura(active: boolean): void {
          clickToRead = active;
          if (clickToRead) document.documentElement.classList.remove('liraloud-solo-lectura');
          else document.documentElement.classList.add('liraloud-solo-lectura');
        },
        onClose(): void {
          userPaused = false;
          sendToBg({ tipo: 'KARAOKE_STOP' });
          highlighter?.stop();
          hud?.unmount();
          hud = null;
          stopTranslateObserver();
          document.documentElement.classList.remove('liraloud-solo-lectura');
          restoreDom();
          preparedMode = null;
          cachedSegments = [];
        },
        onPatchPrefs(patch): void {
          sendToBg({ tipo: 'MIRROR_UPDATE_PREFS', patch }, (resp) => {
            if (resp && typeof resp === 'object' && (resp as { readonly ok?: boolean }).ok === true) {
              hud?.updateMirrorState(resp as MirrorStateResponse);
            }
          });
        },
      });
      hud.setSoloLectura(clickToRead);
    }
    startTranslateObserver();
    fetchAndSyncMirrorState();
  }

  document.addEventListener('click', (event: MouseEvent) => {
    if (!clickToRead) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest?.('#liraloud-floating-hud-host, button, input, textarea, select')) return;

    let kwSpan = findNearestWordSpan(event.target, event.clientX, event.clientY);
    const freshSegments = refreshDomIfTranslated();
    if (freshSegments) kwSpan = findNearestWordSpan(event.target, event.clientX, event.clientY);
    if (!kwSpan) return;

    const segAttr = kwSpan.getAttribute('data-ll-seg');
    const vIdxAttr = kwSpan.getAttribute('data-ll-vidx');
    if (!segAttr || vIdxAttr === null) return;
    if (kwSpan.closest('a')) { event.preventDefault(); event.stopPropagation(); }

    userPaused = false;
    const visualWordIndex = parseInt(vIdxAttr, 10);
    const segMatch = segAttr.match(/seg-(\d+)/);
    const segmentIndex = segMatch ? parseInt(segMatch[1], 10) : 0;
    const playbackState = highlighter ? highlighter.getPlaybackState() : 'idle';
    const pos = highlighter?.getCurrentPosition();

    if (!freshSegments && pos?.segmentId === segAttr && (playbackState === 'playing' || playbackState === 'paused')) {
      if (highlighter?.seekToVisualWord(segAttr, visualWordIndex)) {
        hud?.setPlaybackState('playing');
        return;
      }
    }

    highlighter?.haltAudioOnly();
    highlighter?.markPendingWord(segAttr, visualWordIndex);
    hud?.setPlaybackState('loading');
    sendToBg({ tipo: 'KARAOKE_JUMP_TO', segmentIndex, wordIndex: visualWordIndex, freshSegments }, (resp) => {
      if (!resp || typeof resp !== 'object' || !(resp as { readonly ok?: boolean }).ok) {
        hud?.setPlaybackState('error');
      }
    });
  }, true);

  highlighter = createKaraokeHighlighter({
    onEnded: (sesionId, segmentId) => sendToBg({ tipo: 'KARAOKE_SEGMENT_ENDED', sesionId, segmentId }),
    onError: (msg) => broadcastStatus('error', highlighter ? highlighter.getCurrentVisualWordIndex() : -1, msg),
    onStateChange: (state, visualIdx) => broadcastStatus(state, visualIdx),
  });

  chrome.runtime.onMessage.addListener((rawMessage: unknown, _sender: chrome.runtime.MessageSender, sendResponse: (r?: unknown) => void): boolean | void => {
    if (typeof rawMessage !== 'object' || rawMessage === null || !('tipo' in rawMessage)) return;
    const msg = rawMessage as BackgroundToContentMessage;

    switch (msg.tipo) {
      case 'CS_OPEN_HUD': {
        if (cachedSegments.length === 0 || hasDomTextChanged(cachedSegments)) {
          const res = extractAndPrepareSegments('pagina');
          cachedSegments = res.segments;
          cachedTitulo = res.titulo;
          cachedUrl = res.url;
          preparedMode = 'pagina';
          totalSegments = res.segments.length;
        }
        ensureHud();
        sendResponse({ ok: true });
        return;
      }
      case 'CS_GET_STATUS': {
        const pos = highlighter?.getCurrentPosition();
        const estado = highlighter ? highlighter.getPlaybackState() : 'idle';
        const sIdx = pos ? pos.segmentIndex : currentSegmentIndex;
        const wIdx = pos ? pos.currentVisualWordIndex : (highlighter ? highlighter.getCurrentVisualWordIndex() : -1);
        sendResponse({
          ok: true, estado, segmentIndex: sIdx, currentVisualWordIndex: wIdx,
          status: { tabId: 0, sesionId: currentSesionId, estado, segmentIndex: sIdx, totalSegments, currentVisualWordIndex: wIdx },
        });
        return;
      }
      case 'CS_EXTRACT_SEGMENTS': {
        try {
          if (msg.origen === 'pagina' && preparedMode === 'pagina' && cachedSegments.length > 0 && !hasDomTextChanged(cachedSegments)) {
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
        } catch (err: unknown) {
          sendResponse({ ok: false, error: err instanceof Error ? err.message : String(err) });
        }
        return;
      }
      case 'CS_PLAY_SEGMENT': {
        if (userPaused) {
          hud?.setPlaybackState('paused');
          sendResponse({ ok: true, ignored: true });
          return;
        }
        ensureHud();
        currentSesionId = msg.sesionId;
        currentSegmentIndex = msg.segmentIndex;
        totalSegments = msg.totalSegments;
        hud?.setPlaybackState('playing');
        void highlighter?.playSegment({
          sesionId: msg.sesionId, segmentId: msg.segmentId, segmentIndex: msg.segmentIndex,
          totalSegments: msg.totalSegments, wordOffset: msg.wordOffset, audioUrl: msg.audioUrl,
          audioBase64: msg.audioBase64, mimeType: msg.mimeType, palabras: msg.palabras,
        });
        sendResponse({ ok: true });
        return;
      }
      case 'CS_PAUSE':
        userPaused = true;
        highlighter?.pause();
        if (highlighter?.getPlaybackState() !== 'paused') highlighter?.haltAudioOnly();
        hud?.setPlaybackState('paused');
        sendResponse({ ok: true });
        return;
      case 'CS_RESUME':
        userPaused = false;
        highlighter?.resume();
        hud?.setPlaybackState('playing');
        sendResponse({ ok: true });
        return;
      case 'CS_HALT_AUDIO':
        highlighter?.haltAudioOnly();
        hud?.setPlaybackState('loading');
        sendResponse({ ok: true });
        return;
      case 'CS_STOP':
        userPaused = false;
        highlighter?.stop();
        hud?.unmount();
        hud = null;
        stopTranslateObserver();
        document.documentElement.classList.remove('liraloud-solo-lectura');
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

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  initContentKaraoke();
}
