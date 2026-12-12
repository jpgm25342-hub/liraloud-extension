import { sliceTextFromWord } from '../shared/contracts.ts';
import type { ExtensionApiClient } from '../shared/apiClient.ts';
import type {
  BackgroundToContentMessage,
  KaraokeSynthesizeRequest,
  KaraokeSynthesizeResponse,
  KaraokeSynthesizeSuccess,
  KaraokeTabStatus,
  KaraokeTextSegment,
  MirrorPreferencesPatch,
} from '../shared/contracts.ts';

export interface ActionResult {
  readonly ok: boolean;
  readonly error?: string;
}

export interface ActiveTabSession {
  readonly sesionId: string;
  readonly tabId: number;
  readonly url: string;
  readonly titulo: string;
  segments: readonly KaraokeTextSegment[];
  readonly prefetchMap: Map<number, Promise<KaraokeSynthesizeResponse>>;
  epoch: number;
  abortController: AbortController | null;
  needsResynthOnResume: boolean;
  segmentIndex: number;
  currentVisualWordIndex: number;
  estado: 'idle' | 'loading' | 'playing' | 'paused' | 'error';
  errorCodigo?: KaraokeTabStatus['errorCodigo'];
  errorMensaje?: string;
}

export interface RawExtractResult {
  readonly ok?: boolean;
  readonly titulo?: string;
  readonly url?: string;
  readonly segments?: readonly KaraokeTextSegment[];
  readonly error?: string;
}

export function buildStatus(s: ActiveTabSession): KaraokeTabStatus {
  return {
    tabId: s.tabId, sesionId: s.sesionId, estado: s.estado,
    segmentIndex: s.segmentIndex, totalSegments: s.segments.length,
    currentVisualWordIndex: s.currentVisualWordIndex,
    errorCodigo: s.errorCodigo, errorMensaje: s.errorMensaje,
  };
}

export function idleStatus(tabId: number): KaraokeTabStatus {
  return { tabId, sesionId: null, estado: 'idle', segmentIndex: 0, totalSegments: 0, currentVisualWordIndex: -1 };
}

export function generateSessionId(): string {
  return `ks-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function resolveTabId(msg: Record<string, unknown>, senderTabId?: number): number {
  if (typeof msg.tabId === 'number' && msg.tabId >= 0) return msg.tabId;
  if (typeof senderTabId === 'number' && senderTabId >= 0) return senderTabId;
  return -1;
}

export function bumpEpochAndCancel(session: ActiveTabSession): number {
  session.epoch += 1;
  session.abortController?.abort();
  session.abortController = new AbortController();
  session.prefetchMap.clear();
  return session.epoch;
}

export async function extractAndInitSession(
  tabId: number,
  origen: 'pagina' | 'seleccion',
  ensureInjected: (tabId: number) => Promise<boolean>,
  sendToTab: (tabId: number, msg: BackgroundToContentMessage) => Promise<unknown>
): Promise<{ readonly session?: ActiveTabSession; readonly error?: string }> {
  const injected = await ensureInjected(tabId);
  if (!injected) return { error: 'No se pudo inyectar el script de karaoke' };

  const raw = (await sendToTab(tabId, { tipo: 'CS_EXTRACT_SEGMENTS', origen })) as RawExtractResult | undefined;
  if (!raw || !raw.ok || !raw.segments || raw.segments.length === 0) {
    return { error: raw?.error || 'No se encontraron segmentos para reproducir' };
  }

  return {
    session: {
      sesionId: generateSessionId(), tabId, url: raw.url || '',
      titulo: raw.titulo || 'Documento Web', segments: raw.segments, prefetchMap: new Map(),
      epoch: 0, abortController: new AbortController(), needsResynthOnResume: false,
      segmentIndex: 0, currentVisualWordIndex: -1, estado: 'idle',
    },
  };
}

export function prefetchSegment(
  session: ActiveTabSession,
  index: number,
  synthesize: (req: KaraokeSynthesizeRequest, signal?: AbortSignal) => Promise<KaraokeSynthesizeResponse>
): void {
  if (index < 0 || index >= session.segments.length || session.prefetchMap.has(index)) return;
  const segmento = session.segments[index];
  if (!segmento) return;

  const synthPromise = synthesize(
    { sesion_id: session.sesionId, url: session.url, titulo: session.titulo, segmento },
    session.abortController?.signal
  );
  session.prefetchMap.set(index, synthPromise);
}

export function buildPlaySegmentMessage(
  session: ActiveTabSession,
  segmento: KaraokeTextSegment,
  res: KaraokeSynthesizeSuccess,
  wordOffset: number
): BackgroundToContentMessage {
  return {
    tipo: 'CS_PLAY_SEGMENT', sesionId: session.sesionId, segmentId: segmento.segment_id,
    segmentIndex: session.segmentIndex, totalSegments: session.segments.length,
    wordOffset, audioUrl: res.audio_url, audioBase64: res.audio_base64,
    mimeType: res.mime_type, palabras: res.palabras,
  };
}

export async function executeSegmentPlayback(
  session: ActiveTabSession,
  segmentIndex: number,
  wordIndex: number,
  myEpoch: number,
  deps: {
    readonly synthesize: (req: KaraokeSynthesizeRequest, signal?: AbortSignal) => Promise<KaraokeSynthesizeResponse>;
    readonly sendToTab: (tabId: number, msg: BackgroundToContentMessage) => Promise<unknown>;
    readonly broadcastStatus: (status: KaraokeTabStatus) => void;
  },
  isCurrentSession: (sesionId: string) => boolean
): Promise<ActionResult> {
  const segmento = session.segments[segmentIndex];
  if (!segmento) return { ok: false, error: 'Segmento fuera de rango' };

  session.segmentIndex = segmentIndex;
  session.currentVisualWordIndex = wordIndex;
  session.estado = 'loading';
  deps.broadcastStatus(buildStatus(session));

  let synthPromise: Promise<KaraokeSynthesizeResponse> | undefined;
  if (wordIndex === 0) synthPromise = session.prefetchMap.get(segmentIndex);
  if (!synthPromise) {
    const sliced = wordIndex > 0 ? sliceTextFromWord(segmento.texto, wordIndex) : segmento.texto;
    synthPromise = deps.synthesize(
      {
        sesion_id: session.sesionId,
        url: session.url,
        titulo: session.titulo,
        segmento: { ...segmento, texto: sliced.length > 0 ? sliced : segmento.texto },
      },
      session.abortController?.signal
    );
    if (wordIndex === 0) session.prefetchMap.set(segmentIndex, synthPromise);
  }

  const synthRes = await synthPromise;
  const currentEstado = session.estado as ActiveTabSession['estado'];
  if (!isCurrentSession(session.sesionId) || session.epoch !== myEpoch || currentEstado === 'paused') {
    return { ok: true };
  }

  if (!synthRes.ok) {
    session.estado = 'error';
    session.errorCodigo = synthRes.codigo;
    session.errorMensaje = synthRes.error;
    deps.broadcastStatus(buildStatus(session));
    return { ok: false, error: synthRes.error };
  }

  session.estado = 'playing';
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

export interface KaraokeCoordinatorSub {
  start(tabId: number, origen: 'pagina' | 'seleccion'): Promise<ActionResult>;
  openHud(tabId: number): Promise<ActionResult>;
  jumpTo(
    tabId: number,
    segIdx: number,
    wordIdx: number,
    freshSegments?: readonly KaraokeTextSegment[]
  ): Promise<ActionResult>;
  refreshSegments(
    tabId: number,
    segments: readonly KaraokeTextSegment[],
    titulo: string,
    url: string
  ): Promise<ActionResult>;
  next(tabId: number): Promise<ActionResult>;
  prev(tabId: number): Promise<ActionResult>;
  pause(tabId: number): Promise<void>;
  resume(tabId: number): Promise<void>;
  stop(tabId: number): Promise<void>;
  getStatus(tabId: number): KaraokeTabStatus;
  onSegmentEnded(tabId: number, sesionId: string, segmentId: string): Promise<void>;
  onPreferencesUpdated(tabId?: number): Promise<void>;
}

export function routeBackgroundMessage(
  msg: Record<string, unknown>,
  senderTabId: number | undefined,
  coordinator: KaraokeCoordinatorSub,
  apiClient: ExtensionApiClient,
  sendResponse: (response?: unknown) => void
): boolean {
  const tabId = resolveTabId(msg, senderTabId);

  switch (msg.tipo) {
    case 'KARAOKE_OPEN_HUD':
      coordinator.openHud(tabId).then(sendResponse);
      return true;
    case 'KARAOKE_START':
      coordinator.start(tabId, msg.origen === 'seleccion' ? 'seleccion' : 'pagina').then(sendResponse);
      return true;
    case 'KARAOKE_PAUSE':
      coordinator.pause(tabId).then(() => sendResponse({ ok: true }));
      return true;
    case 'KARAOKE_RESUME':
      coordinator.resume(tabId).then(() => sendResponse({ ok: true }));
      return true;
    case 'KARAOKE_PREV':
      coordinator.prev(tabId).then(sendResponse);
      return true;
    case 'KARAOKE_NEXT':
      coordinator.next(tabId).then(sendResponse);
      return true;
    case 'KARAOKE_JUMP_TO':
      coordinator.jumpTo(
        tabId,
        typeof msg.segmentIndex === 'number' ? msg.segmentIndex : 0,
        typeof msg.wordIndex === 'number' ? msg.wordIndex : 0,
        Array.isArray(msg.freshSegments) ? (msg.freshSegments as readonly KaraokeTextSegment[]) : undefined
      ).then(sendResponse);
      return true;
    case 'KARAOKE_REFRESH_SEGMENTS':
      coordinator.refreshSegments(
        tabId,
        Array.isArray(msg.segments) ? (msg.segments as readonly KaraokeTextSegment[]) : [],
        typeof msg.titulo === 'string' ? msg.titulo : '',
        typeof msg.url === 'string' ? msg.url : ''
      ).then(sendResponse);
      return true;
    case 'KARAOKE_STOP':
      coordinator.stop(tabId).then(() => sendResponse({ ok: true }));
      return true;
    case 'KARAOKE_GET_TAB_STATE':
      sendResponse(coordinator.getStatus(tabId));
      return true;
    case 'MIRROR_GET_STATE':
      apiClient.fetchMirrorState().then(sendResponse);
      return true;
    case 'MIRROR_UPDATE_PREFS':
      apiClient.updateMirrorPreferences(
        typeof msg.patch === 'object' && msg.patch !== null ? (msg.patch as MirrorPreferencesPatch) : {}
      ).then((res) => {
        if (res.ok) {
          const targetTabId = typeof msg.tabId === 'number' ? msg.tabId : (tabId >= 0 ? tabId : undefined);
          void coordinator.onPreferencesUpdated(targetTabId);
        }
        sendResponse(res);
      });
      return true;
    case 'KARAOKE_SEGMENT_ENDED':
      coordinator.onSegmentEnded(
        tabId,
        typeof msg.sesionId === 'string' ? msg.sesionId : '',
        typeof msg.segmentId === 'string' ? msg.segmentId : ''
      ).then(() => sendResponse({ ok: true }));
      return true;
    case 'KARAOKE_STATE_CHANGED':
      return false;
    default:
      return false;
  }
}
