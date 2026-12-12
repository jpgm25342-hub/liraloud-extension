import {
  evaluateVoicePrivacy,
  type ExtensionMode,
  type KaraokePlaybackState,
  type KaraokeTabStatus,
  type MirrorPreferencesPatch,
  type MirrorPreferencesResponse,
  type MirrorStateResponse,
  type MirrorVoice,
  type PopupToBackgroundMessage,
} from '../shared/contracts.ts';
import type { ExtensionApiClient, MirrorStateFetchResult } from '../shared/apiClient.ts';
import { sendRuntimeMessage, showFeedback, type PopupElements } from './domRefs.ts';
import {
  renderMirrorSnapshot,
  renderModeTabs,
  renderPlaybackAndPrivacy,
  setMirrorInputsDisabled,
} from './mirrorView.ts';

const MODE_STORAGE_KEY = 'liraloud_popup_mode';

interface GenericKaraokeResponse {
  readonly ok?: boolean;
  readonly error?: string;
}

export interface MirrorControlsController {
  applyConnection(isOnline: boolean): void;
  applyMirrorFetchResult(result: MirrorStateFetchResult): void;
  applyTabStatus(status: KaraokeTabStatus): void;
  setHasSelection(hasSelection: boolean): void;
}

export function createMirrorControls(params: {
  readonly els: PopupElements;
  readonly apiClient: ExtensionApiClient;
  readonly getTabId: () => number | undefined;
  readonly isInternalPage: () => boolean;
}): MirrorControlsController {
  const { els, apiClient, getTabId, isInternalPage } = params;

  let isOnline = false;
  let hasSelection = false;
  let isSyncingPref = false;
  let mirrorState: MirrorStateResponse | null = null;
  let playbackState: KaraokePlaybackState = 'idle';
  let privacyBannerOverride: string | null = null;

  function findSelectedVoice(): MirrorVoice | undefined {
    if (!mirrorState) return undefined;
    const selectedId = els.selectVoz.value || mirrorState.voz_activa_id;
    return mirrorState.voces.find((v) => v.id === selectedId);
  }

  function refreshControls(): void {
    renderPlaybackAndPrivacy({
      els,
      isOnline,
      canControlTab: !isInternalPage() && getTabId() !== undefined,
      hasSelection,
      mirrorState,
      selectedVoice: findSelectedVoice(),
      playbackState,
      privacyBannerOverride,
    });
  }

  function setMode(mode: ExtensionMode, persist = true): void {
    renderModeTabs(els, mode);
    if (persist && chrome.storage?.local) {
      chrome.storage.local.set({ [MODE_STORAGE_KEY]: mode }).catch(() => undefined);
    }
  }

  function restoreMode(): void {
    if (!chrome.storage?.local) return;
    chrome.storage.local
      .get(MODE_STORAGE_KEY)
      .then((data) => {
        const stored = data[MODE_STORAGE_KEY];
        if (stored === 'open_in_app' || stored === 'page_karaoke') {
          setMode(stored, false);
        }
      })
      .catch(() => undefined);
  }

  function applyConfirmedState(state: MirrorStateResponse): void {
    mirrorState = state;
    privacyBannerOverride = null;
    renderMirrorSnapshot(els, state);
    refreshControls();
  }

  async function pushPreferencePatch(patch: MirrorPreferencesPatch): Promise<void> {
    if (!mirrorState || !isOnline || isSyncingPref) return;
    const confirmed = mirrorState;
    isSyncingPref = true;

    let res: MirrorPreferencesResponse | undefined;
    const bgResp = await sendRuntimeMessage<PopupToBackgroundMessage, MirrorPreferencesResponse>({
      tipo: 'MIRROR_UPDATE_PREFS',
      patch,
      tabId: getTabId(),
    });
    if (bgResp && typeof bgResp.ok === 'boolean') {
      res = bgResp;
    } else {
      res = await apiClient.updateMirrorPreferences(patch);
    }
    isSyncingPref = false;

    if (res.ok) {
      applyConfirmedState(res);
      return;
    }

    if (res.codigo === 'PRIVACY_CLOUD_BLOCKED') {
      privacyBannerOverride = res.error;
      showFeedback(els.mensajeFeedback, res.error, 'error');
      refreshControls();
      return;
    }

    applyConfirmedState(confirmed);
    showFeedback(els.mensajeFeedback, res.error, 'error');
  }

  async function dispatchKaraokeCommand(
    tipo: 'KARAOKE_START' | 'KARAOKE_PAUSE' | 'KARAOKE_RESUME' | 'KARAOKE_STOP'
  ): Promise<void> {
    const tabId = getTabId();
    if (tabId === undefined) return;

    const evaluation = evaluateVoicePrivacy(
      findSelectedVoice(),
      mirrorState?.modo_privacidad ?? false
    );
    if (tipo === 'KARAOKE_START' && evaluation.blocked) {
      privacyBannerOverride = evaluation.message ?? 'Voz bloqueada por modo privacidad.';
      refreshControls();
      return;
    }

    const msg: PopupToBackgroundMessage =
      tipo === 'KARAOKE_START'
        ? { tipo, tabId, origen: hasSelection ? 'seleccion' : 'pagina' }
        : { tipo, tabId };

    if (tipo === 'KARAOKE_START') {
      playbackState = 'loading';
      refreshControls();
    }

    const resp = await sendRuntimeMessage<PopupToBackgroundMessage, GenericKaraokeResponse>(msg);
    if (!resp) {
      playbackState = 'idle';
      refreshControls();
      showFeedback(
        els.mensajeFeedback,
        'Recargá la extensión o la pestaña actual para activar el Karaoke espejo.',
        'info'
      );
      return;
    }
    if (!resp.ok) {
      playbackState = 'error';
      refreshControls();
      showFeedback(els.mensajeFeedback, resp.error ?? 'No se pudo controlar el karaoke.', 'error');
      return;
    }
    if (tipo === 'KARAOKE_START' || tipo === 'KARAOKE_RESUME') playbackState = 'playing';
    if (tipo === 'KARAOKE_PAUSE') playbackState = 'paused';
    if (tipo === 'KARAOKE_STOP') playbackState = 'idle';
    refreshControls();
  }

  els.tabModeApp.addEventListener('click', () => setMode('open_in_app'));
  els.tabModeKaraoke.addEventListener('click', () => setMode('page_karaoke'));

  els.selectVoz.addEventListener('change', () => {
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

  els.rangeVelocidad.addEventListener('input', () => {
    els.txtVelocidad.textContent = `${Number(els.rangeVelocidad.value).toFixed(1)}x`;
  });
  els.rangeVelocidad.addEventListener('change', () => {
    void pushPreferencePatch({ velocidad: Number(els.rangeVelocidad.value) });
  });

  els.toggleTeatro.addEventListener('change', () => {
    void pushPreferencePatch({ teatro_activo: els.toggleTeatro.checked });
  });
  els.toggleDiccionario.addEventListener('change', () => {
    void pushPreferencePatch({ diccionario_activo: els.toggleDiccionario.checked });
  });

  els.btnKaraokePlay.addEventListener('click', () => {
    void dispatchKaraokeCommand(playbackState === 'paused' ? 'KARAOKE_RESUME' : 'KARAOKE_START');
  });
  els.btnKaraokePause.addEventListener('click', () => {
    void dispatchKaraokeCommand('KARAOKE_PAUSE');
  });
  els.btnKaraokeStop.addEventListener('click', () => {
    void dispatchKaraokeCommand('KARAOKE_STOP');
  });
  els.btnKaraokeHud.addEventListener('click', async () => {
    const tabId = getTabId();
    if (tabId === undefined) return;
    const resp = await sendRuntimeMessage<PopupToBackgroundMessage, GenericKaraokeResponse>({
      tipo: 'KARAOKE_OPEN_HUD',
      tabId,
    });
    if (resp?.ok) {
      showFeedback(
        els.mensajeFeedback,
        'Barra flotante abierta en la página. Hacé clic en cualquier palabra para empezar a leer.',
        'exito'
      );
      setTimeout(() => window.close(), 900);
    } else {
      showFeedback(
        els.mensajeFeedback,
        resp?.error ?? 'No se pudo abrir la barra flotante en esta pestaña.',
        'error'
      );
    }
  });

  restoreMode();

  return {
    applyConnection(online: boolean): void {
      isOnline = online;
      if (!online) {
        mirrorState = null;
        els.mirrorSyncStatus.textContent = 'LiraLoud desconectado';
        setMirrorInputsDisabled(els, true);
      }
      refreshControls();
    },
    applyMirrorFetchResult(result: MirrorStateFetchResult): void {
      if (isSyncingPref) return;
      if (result.ok) {
        applyConfirmedState(result.state);
        return;
      }
      mirrorState = null;
      setMirrorInputsDisabled(els, true);
      els.mirrorSyncStatus.textContent =
        result.codigo === 'ENDPOINT_UNAVAILABLE'
          ? 'Conectado · reiniciá LiraLoud para activar Karaoke espejo'
          : 'Sin sincronización espejo';
      refreshControls();
    },
    applyTabStatus(status: KaraokeTabStatus): void {
      if (status.errorCodigo === 'PRIVACY_CLOUD_BLOCKED' && status.errorMensaje) {
        privacyBannerOverride = status.errorMensaje;
      }
      playbackState = status.estado;
      refreshControls();
    },
    setHasSelection(selected: boolean): void {
      hasSelection = selected;
      refreshControls();
    },
  };
}
