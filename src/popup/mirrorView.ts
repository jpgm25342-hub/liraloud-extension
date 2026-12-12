import {
  evaluateVoicePrivacy,
  type ExtensionMode,
  type KaraokePlaybackState,
  type MirrorStateResponse,
  type MirrorVoice,
} from '../shared/contracts.ts';
import type { PopupElements } from './domRefs.ts';

const STATE_LABELS: Record<KaraokePlaybackState, string> = {
  idle: 'Listo',
  loading: 'Cargando',
  playing: 'Leyendo',
  paused: 'En pausa',
  error: 'Error',
};

export function renderModeTabs(els: PopupElements, mode: ExtensionMode): void {
  const isApp = mode === 'open_in_app';
  els.tabModeApp.classList.toggle('active', isApp);
  els.tabModeKaraoke.classList.toggle('active', !isApp);
  els.tabModeApp.setAttribute('aria-selected', String(isApp));
  els.tabModeKaraoke.setAttribute('aria-selected', String(!isApp));
  els.panelOpenApp.classList.toggle('oculto', !isApp);
  els.panelPageKaraoke.classList.toggle('oculto', isApp);
}

export function setMirrorInputsDisabled(els: PopupElements, disabled: boolean): void {
  els.selectVoz.disabled = disabled;
  els.rangeVelocidad.disabled = disabled;
  els.toggleTeatro.disabled = disabled;
  els.toggleDiccionario.disabled = disabled;
}

export function renderMirrorSnapshot(els: PopupElements, state: MirrorStateResponse): void {
  els.mirrorSyncStatus.textContent = `Espejo sincronizado · LiraLoud v${state.version}`;

  const previousSelected = els.selectVoz.value;
  els.selectVoz.innerHTML = '';
  if (state.voces.length === 0) {
    const emptyOpt = document.createElement('option');
    emptyOpt.value = '';
    emptyOpt.textContent = 'Sin voces disponibles en LiraLoud';
    els.selectVoz.appendChild(emptyOpt);
  } else {
    for (const voice of state.voces) {
      const opt = document.createElement('option');
      opt.value = voice.id;
      const originTag = voice.requiere_nube ? 'Nube' : 'Local';
      const lockTag = state.modo_privacidad && voice.requiere_nube ? ' · Bloqueada' : '';
      opt.textContent = `${voice.nombre} [${originTag}${lockTag}]`;
      els.selectVoz.appendChild(opt);
    }
    const targetId = state.voces.some((v) => v.id === state.voz_activa_id)
      ? state.voz_activa_id
      : previousSelected;
    if (targetId) els.selectVoz.value = targetId;
  }

  const clampedSpeed = Math.min(2.0, Math.max(0.5, state.velocidad));
  els.rangeVelocidad.value = clampedSpeed.toFixed(1);
  els.txtVelocidad.textContent = `${clampedSpeed.toFixed(1)}x`;

  els.toggleTeatro.checked = state.teatro.activo;
  els.metaTeatro.textContent =
    state.teatro.resumen || (state.teatro.activo ? 'Activo en LiraLoud' : 'Inactivo en LiraLoud');

  els.toggleDiccionario.checked = state.diccionario.activo;
  els.metaDiccionario.textContent =
    state.diccionario.resumen ||
    (state.diccionario.activo ? 'Activo en LiraLoud' : 'Inactivo en LiraLoud');

  setMirrorInputsDisabled(els, false);
}

export function renderPlaybackAndPrivacy(params: {
  readonly els: PopupElements;
  readonly isOnline: boolean;
  readonly canControlTab: boolean;
  readonly hasSelection: boolean;
  readonly mirrorState: MirrorStateResponse | null;
  readonly selectedVoice: MirrorVoice | undefined;
  readonly playbackState: KaraokePlaybackState;
  readonly privacyBannerOverride: string | null;
}): void {
  const {
    els,
    isOnline,
    canControlTab,
    hasSelection,
    mirrorState,
    selectedVoice,
    playbackState,
    privacyBannerOverride,
  } = params;

  els.karaokeStatePill.textContent = STATE_LABELS[playbackState];
  els.karaokeStatePill.className = `state-pill ${playbackState}`;

  const privacyOn = mirrorState?.modo_privacidad ?? false;
  els.badgePrivacidad.classList.toggle('oculto', !privacyOn);

  const evaluation = evaluateVoicePrivacy(selectedVoice, privacyOn);
  const bannerText = privacyBannerOverride ?? (evaluation.blocked ? evaluation.message ?? '' : '');
  els.bannerPrivacidad.textContent = bannerText;
  els.bannerPrivacidad.classList.toggle('oculto', bannerText.length === 0);

  const canStart = isOnline && canControlTab && mirrorState !== null && !evaluation.blocked;
  els.btnKaraokePlay.disabled =
    !canStart || playbackState === 'playing' || playbackState === 'loading';
  els.btnKaraokePlay.textContent =
    playbackState === 'paused' ? 'Reanudar' : hasSelection ? 'Iniciar sel.' : 'Iniciar';
  els.btnKaraokePause.disabled = !canControlTab || !isOnline || playbackState !== 'playing';
  els.btnKaraokeStop.disabled =
    !canControlTab ||
    !isOnline ||
    (playbackState !== 'playing' && playbackState !== 'paused' && playbackState !== 'loading');
  els.btnKaraokeHud.disabled = !canControlTab || !isOnline || mirrorState === null;
}
