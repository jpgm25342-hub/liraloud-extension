import type {
  KaraokePlaybackState,
  KaraokeWordTimestamp,
} from '../shared/contracts.ts';
import {
  buildAudioSources,
  findActiveVisualWordIndex,
  findWordStartTime,
} from './timing.ts';

const STYLE_ELEMENT_ID = 'liraloud-karaoke-style';

const KARAOKE_CSS = `.liraloud-kw{transition:background-color 120ms ease,color 120ms ease;border-radius:2px;display:inline;padding:0 1px;cursor:pointer}html:not(.liraloud-solo-lectura) .liraloud-kw:hover{background-color:rgba(99,102,241,0.25)!important;outline:1px dashed #6366f1!important}html.liraloud-solo-lectura .liraloud-kw{cursor:auto}.liraloud-kw-current{background-color:#fde047!important;color:#000!important;outline:2px solid #eab308!important}.liraloud-kw-passed{background-color:#fef08a!important;color:#1f2937!important}`;

export function injectKaraokeStyles(): void {
  if (document.getElementById(STYLE_ELEMENT_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ELEMENT_ID;
  style.textContent = KARAOKE_CSS;
  (document.head || document.documentElement).appendChild(style);
}

export function removeKaraokeStyles(): void {
  const el = document.getElementById(STYLE_ELEMENT_ID);
  if (el?.parentNode) el.parentNode.removeChild(el);
}

export interface HighlighterCallbacks {
  readonly onEnded: (sesionId: string, segmentId: string) => void;
  readonly onError: (message: string) => void;
  readonly onStateChange: (state: KaraokePlaybackState, currentVisualWordIndex: number) => void;
}

export interface PlaySegmentParams {
  readonly sesionId: string;
  readonly segmentId: string;
  readonly segmentIndex: number;
  readonly totalSegments: number;
  readonly wordOffset?: number;
  readonly audioUrl: string;
  readonly audioBase64?: string;
  readonly mimeType: 'audio/wav' | 'audio/mpeg';
  readonly palabras: readonly KaraokeWordTimestamp[];
}
export interface HighlighterPosition {
  readonly segmentId: string | null;
  readonly segmentIndex: number;
  readonly currentVisualWordIndex: number;
}

export interface KaraokeHighlighter {
  playSegment(params: PlaySegmentParams): Promise<void>;
  seekToVisualWord(segmentId: string, visualWordIndex: number): boolean;
  pause(): void;
  resume(): void;
  stop(): void;
  haltAudioOnly(): void;
  markPendingWord(segmentId: string, visualWordIndex: number): void;
  getPlaybackState(): KaraokePlaybackState;
  getCurrentVisualWordIndex(): number;
  getCurrentPosition(): HighlighterPosition;
  destroy(): void;
}

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i += 1) bytes[i] = binaryString.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type: mimeType }));
}

export function createKaraokeHighlighter(callbacks: HighlighterCallbacks): KaraokeHighlighter {
  injectKaraokeStyles();

  let audio: HTMLAudioElement | null = null;
  let playbackState: KaraokePlaybackState = 'idle';
  let activeRafId: number | null = null;
  let currentWordIdx = -1;
  let currentSegmentId = '';
  let currentSegmentIndex = 0;
  let currentSesionId = '';
  let currentWordOffset = 0;
  let currentPalabras: readonly KaraokeWordTimestamp[] = [];
  let allocatedBlobUrls: string[] = [];

  function setPlaybackState(newState: KaraokePlaybackState): void {
    playbackState = newState;
    callbacks.onStateChange(playbackState, currentWordIdx);
  }

  function haltAudioOnly(): void {
    if (activeRafId !== null) { cancelAnimationFrame(activeRafId); activeRafId = null; }
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      audio = null;
    }
    allocatedBlobUrls.forEach((u) => URL.revokeObjectURL(u));
    allocatedBlobUrls = [];
    document.querySelectorAll('.liraloud-kw-current').forEach((el) => el.classList.remove('liraloud-kw-current'));
  }

  function markPendingWord(segmentId: string, visualWordIndex: number): void {
    document.querySelectorAll('.liraloud-kw-current').forEach((el) => el.classList.remove('liraloud-kw-current'));
    const span = document.querySelector<HTMLElement>(
      `.liraloud-kw[data-ll-seg="${segmentId}"][data-ll-vidx="${visualWordIndex}"]`
    );
    if (span) {
      span.classList.remove('liraloud-kw-passed');
      span.classList.add('liraloud-kw-current');
    }
    currentWordIdx = visualWordIndex;
    currentSegmentId = segmentId;
  }

  function clearActiveHighlights(): void {
    document.querySelectorAll('.liraloud-kw-current, .liraloud-kw-passed').forEach((el) => {
      el.classList.remove('liraloud-kw-current', 'liraloud-kw-passed');
    });
    currentWordIdx = -1;
  }

  function updateVisualWordHighlight(newVIdx: number): void {
    if (newVIdx === currentWordIdx || !currentSegmentId) return;
    currentWordIdx = newVIdx;
    callbacks.onStateChange(playbackState, currentWordIdx);

    const spans = document.querySelectorAll<HTMLElement>(`.liraloud-kw[data-ll-seg="${currentSegmentId}"]`);
    spans.forEach((span) => {
      const idxAttr = span.getAttribute('data-ll-vidx');
      if (idxAttr === null) return;
      const spanVIdx = parseInt(idxAttr, 10);
      if (spanVIdx < newVIdx) {
        span.classList.remove('liraloud-kw-current');
        span.classList.add('liraloud-kw-passed');
      } else if (spanVIdx === newVIdx) {
        span.classList.remove('liraloud-kw-passed');
        span.classList.add('liraloud-kw-current');
        const r = span.getBoundingClientRect();
        const vH = window.innerHeight || document.documentElement.clientHeight;
        const vW = window.innerWidth || document.documentElement.clientWidth;
        if (r.top < 0 || r.left < 0 || r.bottom > vH || r.right > vW) {
          span.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        }
      } else {
        span.classList.remove('liraloud-kw-current', 'liraloud-kw-passed');
      }
    });
  }

  function startRafLoop(): void {
    if (activeRafId !== null) cancelAnimationFrame(activeRafId);
    const step = (): void => {
      if (!audio || playbackState !== 'playing') return;
      const localActiveIdx = findActiveVisualWordIndex(currentPalabras, audio.currentTime);
      if (localActiveIdx >= 0) {
        updateVisualWordHighlight(localActiveIdx + currentWordOffset);
      }
      activeRafId = requestAnimationFrame(step);
    };
    activeRafId = requestAnimationFrame(step);
  }

  async function tryPlayCandidateSources(sources: readonly string[]): Promise<HTMLAudioElement> {
    for (let i = 0; i < sources.length; i += 1) {
      try {
        const candidate = new Audio();
        candidate.preload = 'auto';
        candidate.src = sources[i];
        await new Promise<void>((res, rej) => {
          const cleanup = (): void => {
            candidate.removeEventListener('canplaythrough', onOk);
            candidate.removeEventListener('error', onErr);
          };
          const onOk = (): void => { cleanup(); res(); };
          const onErr = (): void => { cleanup(); rej(new Error(`Audio [${i}] fail`)); };
          candidate.addEventListener('canplaythrough', onOk, { once: true });
          candidate.addEventListener('error', onErr, { once: true });
          candidate.load();
        });
        return candidate;
      } catch { /* Try next */ }
    }
    throw new Error('All audio candidate sources failed to play');
  }

  function attachAudioEvents(target: HTMLAudioElement): void {
    target.addEventListener('ended', () => {
      if (activeRafId !== null) { cancelAnimationFrame(activeRafId); activeRafId = null; }
      setPlaybackState('idle');
      callbacks.onEnded(currentSesionId, currentSegmentId);
    });
    target.addEventListener('error', () => {
      setPlaybackState('error');
      callbacks.onError('Error durante la reproducción del audio');
    });
  }

  async function playSegment(params: PlaySegmentParams): Promise<void> {
    haltAudioOnly();
    clearActiveHighlights();
    currentSesionId = params.sesionId;
    currentSegmentId = params.segmentId;
    currentSegmentIndex = params.segmentIndex;
    currentWordOffset = params.wordOffset ?? 0;
    currentPalabras = params.palabras;
    setPlaybackState('loading');
    updateVisualWordHighlight(currentWordOffset);

    const sources = [...buildAudioSources(params.audioUrl, params.audioBase64, params.mimeType)];
    if (params.audioBase64 && params.audioBase64.length > 0) {
      try {
        const blobUrl = base64ToBlobUrl(params.audioBase64, params.mimeType);
        allocatedBlobUrls.push(blobUrl);
        sources.push(blobUrl);
      } catch { /* Ignore */ }
    }

    try {
      audio = await tryPlayCandidateSources(sources);
      attachAudioEvents(audio);
      await audio.play();
      setPlaybackState('playing');
      updateVisualWordHighlight(currentWordOffset);
      startRafLoop();
    } catch (err: unknown) {
      setPlaybackState('error');
      callbacks.onError(err instanceof Error ? err.message : String(err));
    }
  }

  function seekToVisualWord(segmentId: string, visualWordIndex: number): boolean {
    if (!audio || segmentId !== currentSegmentId) return false;
    const t = findWordStartTime(currentPalabras, visualWordIndex, currentWordOffset);
    if (t === null) return false;
    audio.currentTime = t;
    updateVisualWordHighlight(visualWordIndex);
    const resumePromise = (playbackState === 'paused' || audio.paused) ? audio.play() : null;
    if (resumePromise) {
      resumePromise.then(() => {
        setPlaybackState('playing');
        startRafLoop();
      }).catch((err: unknown) => {
        setPlaybackState('error');
        callbacks.onError(err instanceof Error ? err.message : String(err));
      });
    } else if (playbackState === 'playing') {
      startRafLoop();
    }
    return true;
  }

  function pause(): void {
    if (audio && playbackState === 'playing') {
      audio.pause();
      if (activeRafId !== null) { cancelAnimationFrame(activeRafId); activeRafId = null; }
      setPlaybackState('paused');
    }
  }

  function resume(): void {
    if (audio && playbackState === 'paused') {
      audio.play().then(() => {
        setPlaybackState('playing');
        startRafLoop();
      }).catch((err: unknown) => {
        setPlaybackState('error');
        callbacks.onError(err instanceof Error ? err.message : String(err));
      });
    }
  }

  function stop(): void {
    haltAudioOnly();
    clearActiveHighlights();
    currentSegmentId = '';
    currentSegmentIndex = 0;
    currentSesionId = '';
    currentWordOffset = 0;
    currentPalabras = [];
    setPlaybackState('idle');
  }

  return {
    playSegment, seekToVisualWord, pause, resume, stop, haltAudioOnly, markPendingWord,
    getPlaybackState: () => playbackState,
    getCurrentVisualWordIndex: () => currentWordIdx,
    getCurrentPosition: (): HighlighterPosition => ({
      segmentId: currentSegmentId.length > 0 ? currentSegmentId : null,
      segmentIndex: currentSegmentIndex,
      currentVisualWordIndex: currentWordIdx,
    }),
    destroy: () => { stop(); removeKaraokeStyles(); },
  };
}

