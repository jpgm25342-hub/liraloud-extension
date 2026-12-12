import type {
  BackgroundToContentMessage,
  KaraokeSynthesizeRequest,
  KaraokeSynthesizeResponse,
  KaraokeTabStatus,
  KaraokeTextSegment,
} from '../shared/contracts.ts';
import {
  buildStatus,
  bumpEpochAndCancel,
  executeSegmentPlayback,
  extractAndInitSession,
  idleStatus,
  type ActionResult,
  type ActiveTabSession,
} from './sessionHelper.ts';

export interface KaraokeCoordinatorDeps {
  readonly ensureInjected: (tabId: number) => Promise<boolean>;
  readonly sendToTab: (tabId: number, msg: BackgroundToContentMessage) => Promise<unknown>;
  readonly synthesize: (
    req: KaraokeSynthesizeRequest,
    signal?: AbortSignal
  ) => Promise<KaraokeSynthesizeResponse>;
  readonly broadcastStatus: (status: KaraokeTabStatus) => void;
}

export interface KaraokeCoordinator {
  start(tabId: number, origen: 'pagina' | 'seleccion'): Promise<ActionResult>;
  openHud(tabId: number): Promise<ActionResult>;
  jumpTo(
    tabId: number,
    segmentIndex: number,
    wordIndex: number,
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
  onTabRemoved(tabId: number): void;
}

export function createKaraokeCoordinator(deps: KaraokeCoordinatorDeps): KaraokeCoordinator {
  const sessions = new Map<number, ActiveTabSession>();

  function updateAndBroadcast(session: ActiveTabSession): void {
    deps.broadcastStatus(buildStatus(session));
  }

  async function stopSession(tabId: number): Promise<void> {
    const session = sessions.get(tabId);
    if (session) {
      sessions.delete(tabId);
      session.estado = 'idle';
      bumpEpochAndCancel(session);
      try {
        await deps.sendToTab(tabId, { tipo: 'CS_STOP' });
      } catch {
        // Ignorar si el tab ya no está accesible
      }
      deps.broadcastStatus(idleStatus(tabId));
    }
  }

  async function playSegmentAt(session: ActiveTabSession, index: number): Promise<ActionResult> {
    return executeSegmentPlayback(
      session,
      index,
      0,
      session.epoch,
      deps,
      (sid) => sessions.get(session.tabId)?.sesionId === sid
    );
  }

  async function jumpTo(
    tabId: number,
    segIdx: number,
    wordIdx: number,
    freshSegments?: readonly KaraokeTextSegment[]
  ): Promise<ActionResult> {
    let session = sessions.get(tabId);
    if (!session || session.segments.length === 0) {
      const init = await extractAndInitSession(tabId, 'pagina', deps.ensureInjected, deps.sendToTab);
      if (!init.session) return { ok: false, error: init.error };
      session = init.session;
      sessions.set(tabId, session);
    }

    if (freshSegments && freshSegments.length > 0) {
      session.segments = freshSegments;
      session.prefetchMap.clear();
    }

    const myEpoch = bumpEpochAndCancel(session);
    await deps.sendToTab(tabId, { tipo: 'CS_HALT_AUDIO' });

    const cSeg = Math.max(0, Math.min(segIdx, session.segments.length - 1));
    const cWord = Math.max(0, Math.floor(wordIdx));
    return executeSegmentPlayback(session, cSeg, cWord, myEpoch, deps, (sid) => sessions.get(tabId)?.sesionId === sid);
  }

  async function refreshSegments(
    tabId: number,
    segments: readonly KaraokeTextSegment[],
    _titulo: string,
    _url: string
  ): Promise<ActionResult> {
    const session = sessions.get(tabId);
    if (!session) return { ok: false, error: 'No hay sesión activa para actualizar segmentos' };
    if (!segments || segments.length === 0) return { ok: false, error: 'Lista de segmentos vacía' };

    session.segments = segments;
    const myEpoch = bumpEpochAndCancel(session);
    const clampedIndex = Math.max(0, Math.min(session.segmentIndex, session.segments.length - 1));
    session.segmentIndex = clampedIndex;
    session.currentVisualWordIndex = 0;

    if (session.estado === 'playing' || session.estado === 'loading') {
      await deps.sendToTab(tabId, { tipo: 'CS_HALT_AUDIO' });
      return executeSegmentPlayback(session, clampedIndex, 0, myEpoch, deps, (sid) => sessions.get(tabId)?.sesionId === sid);
    }

    if (session.estado === 'paused') {
      session.needsResynthOnResume = true;
      updateAndBroadcast(session);
    }
    return { ok: true };
  }

  async function handlePrefsForSession(targetTabId: number, session: ActiveTabSession): Promise<void> {
    if (session.estado === 'playing' || session.estado === 'loading') {
      const live = (await deps.sendToTab(targetTabId, { tipo: 'CS_GET_STATUS' })) as
        | { segmentIndex?: number; currentVisualWordIndex?: number }
        | undefined;
      const liveSegIdx = typeof live?.segmentIndex === 'number' ? live.segmentIndex : session.segmentIndex;
      const liveWordIdx = typeof live?.currentVisualWordIndex === 'number'
        ? live.currentVisualWordIndex : session.currentVisualWordIndex;
      await jumpTo(targetTabId, liveSegIdx, Math.max(0, liveWordIdx));
    } else if (session.estado === 'paused') {
      bumpEpochAndCancel(session);
      const live = (await deps.sendToTab(targetTabId, { tipo: 'CS_GET_STATUS' })) as
        | { segmentIndex?: number; currentVisualWordIndex?: number }
        | undefined;
      if (typeof live?.segmentIndex === 'number') session.segmentIndex = live.segmentIndex;
      if (typeof live?.currentVisualWordIndex === 'number') session.currentVisualWordIndex = live.currentVisualWordIndex;
      session.needsResynthOnResume = true;
    } else {
      session.prefetchMap.clear();
    }
  }

  return {
    async start(tabId: number, origen: 'pagina' | 'seleccion') {
      await stopSession(tabId);
      const init = await extractAndInitSession(tabId, origen, deps.ensureInjected, deps.sendToTab);
      if (!init.session) return { ok: false, error: init.error };
      const session = init.session;
      const myEpoch = bumpEpochAndCancel(session);
      await deps.sendToTab(tabId, { tipo: 'CS_HALT_AUDIO' });
      sessions.set(tabId, session);
      return executeSegmentPlayback(session, 0, 0, myEpoch, deps, (sid) => sessions.get(tabId)?.sesionId === sid);
    },

    async openHud(tabId: number): Promise<ActionResult> {
      const injected = await deps.ensureInjected(tabId);
      if (!injected) return { ok: false, error: 'No se pudo inyectar el script de karaoke' };
      await deps.sendToTab(tabId, { tipo: 'CS_OPEN_HUD' });
      const existing = sessions.get(tabId);
      if (!existing || existing.segments.length === 0) {
        const init = await extractAndInitSession(tabId, 'pagina', deps.ensureInjected, deps.sendToTab);
        if (init.session) sessions.set(tabId, init.session);
      }
      return { ok: true };
    },

    jumpTo,
    refreshSegments,

    async next(tabId: number): Promise<ActionResult> {
      const session = sessions.get(tabId);
      if (!session || session.segments.length === 0) return { ok: false, error: 'No hay sesión activa' };
      const targetIdx = session.segmentIndex + 1;
      if (targetIdx >= session.segments.length) return { ok: false, error: 'Ya estás en el último segmento' };
      return await jumpTo(tabId, targetIdx, 0);
    },

    async prev(tabId: number): Promise<ActionResult> {
      const session = sessions.get(tabId);
      if (!session || session.segments.length === 0) return { ok: false, error: 'No hay sesión activa' };
      const targetIdx = session.segmentIndex - 1;
      if (targetIdx < 0) return { ok: false, error: 'Ya estás en el primer segmento' };
      return await jumpTo(tabId, targetIdx, 0);
    },

    async pause(tabId: number) {
      const session = sessions.get(tabId);
      if (session) {
        if (session.estado === 'loading') {
          bumpEpochAndCancel(session);
          session.needsResynthOnResume = true;
        }
        session.estado = 'paused';
        updateAndBroadcast(session);
      }
      await deps.sendToTab(tabId, { tipo: 'CS_PAUSE' });
    },

    async resume(tabId: number) {
      const session = sessions.get(tabId);
      if (!session || session.estado !== 'paused') return;
      if (session.needsResynthOnResume) {
        session.needsResynthOnResume = false;
        await jumpTo(tabId, session.segmentIndex, Math.max(0, session.currentVisualWordIndex));
        return;
      }
      session.estado = 'playing';
      updateAndBroadcast(session);
      await deps.sendToTab(tabId, { tipo: 'CS_RESUME' });
    },

    async stop(tabId: number) {
      await stopSession(tabId);
    },

    getStatus(tabId: number): KaraokeTabStatus {
      const session = sessions.get(tabId);
      return session ? buildStatus(session) : idleStatus(tabId);
    },

    async onSegmentEnded(tabId: number, sesionId: string, segmentId: string) {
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

    async onPreferencesUpdated(tabId?: number) {
      if (typeof tabId === 'number') {
        const session = sessions.get(tabId);
        if (session) await handlePrefsForSession(tabId, session);
      } else {
        for (const [sTabId, session] of sessions.entries()) {
          await handlePrefsForSession(sTabId, session);
        }
      }
    },

    onTabRemoved(tabId: number) {
      sessions.delete(tabId);
    },
  };
}
