import type {
  MirrorPreferencesPatch,
  MirrorStateResponse,
  MirrorVoice,
} from '../shared/contracts.ts';

export interface HudPopoverCallbacks {
  readonly onPatchPrefs: (patch: MirrorPreferencesPatch) => void;
  readonly onClose: () => void;
}

export interface HudPopoverComponent {
  readonly element: HTMLElement;
  updateState(state: MirrorStateResponse): void;
  toggle(): void;
  show(): void;
  hide(): void;
  isOpen(): boolean;
}

export function createHudPopover(callbacks: HudPopoverCallbacks): HudPopoverComponent {
  const container = document.createElement('div');
  container.className = 'll-hud-popover ll-hidden';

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

  const voiceSelect = container.querySelector<HTMLSelectElement>('[data-ll-field="voice"]')!;
  const speedInput = container.querySelector<HTMLInputElement>('[data-ll-field="speed"]')!;
  const speedVal = container.querySelector<HTMLElement>('[data-ll-el="speed-val"]')!;
  const teatroInput = container.querySelector<HTMLInputElement>('[data-ll-field="teatro"]')!;
  const teatroSub = container.querySelector<HTMLElement>('[data-ll-el="teatro-sub"]')!;
  const dicInput = container.querySelector<HTMLInputElement>('[data-ll-field="diccionario"]')!;
  const dicSub = container.querySelector<HTMLElement>('[data-ll-el="dic-sub"]')!;
  const privacyPill = container.querySelector<HTMLElement>('[data-ll-el="privacy-pill"]')!;
  const privacyBanner = container.querySelector<HTMLElement>('[data-ll-privacy-banner]')!;

  let cachedVoces: readonly MirrorVoice[] = [];
  let cachedModoPrivacidad = false;

  function evaluatePrivacyWarning(vozId: string): void {
    if (!cachedModoPrivacidad) {
      privacyBanner.classList.add('ll-hidden');
      return;
    }
    const voice = cachedVoces.find((v) => v.id === vozId);
    if (voice && voice.requiere_nube) {
      privacyBanner.textContent = `Privacidad activa: "${voice.nombre}" requiere nube y está bloqueada.`;
      privacyBanner.classList.remove('ll-hidden');
    } else {
      privacyBanner.classList.add('ll-hidden');
    }
  }

  voiceSelect.addEventListener('change', () => {
    const vozId = voiceSelect.value;
    evaluatePrivacyWarning(vozId);
    callbacks.onPatchPrefs({ voz_id: vozId });
  });

  speedInput.addEventListener('input', () => {
    const spd = parseFloat(speedInput.value);
    speedVal.textContent = `${spd.toFixed(1)}x`;
  });

  speedInput.addEventListener('change', () => {
    callbacks.onPatchPrefs({ velocidad: parseFloat(speedInput.value) });
  });

  teatroInput.addEventListener('change', () => {
    callbacks.onPatchPrefs({ teatro_activo: teatroInput.checked });
  });

  dicInput.addEventListener('change', () => {
    callbacks.onPatchPrefs({ diccionario_activo: dicInput.checked });
  });

  return {
    element: container,
    updateState(state: MirrorStateResponse): void {
      cachedVoces = state.voces;
      cachedModoPrivacidad = state.modo_privacidad;

      privacyPill.textContent = state.modo_privacidad ? 'Privacidad: ON' : 'LiraLoud Sync';
      privacyPill.style.color = state.modo_privacidad ? '#34d399' : '#93c5fd';

      voiceSelect.innerHTML = '';
      for (const v of state.voces) {
        const opt = document.createElement('option');
        opt.value = v.id;
        const tag = v.requiere_nube ? ' (Nube)' : ' (Local)';
        opt.textContent = `${v.nombre}${tag}`;
        if (v.id === state.voz_activa_id) {
          opt.selected = true;
        }
        voiceSelect.appendChild(opt);
      }

      speedInput.value = String(state.velocidad);
      speedVal.textContent = `${state.velocidad.toFixed(1)}x`;

      teatroInput.checked = state.teatro.activo;
      teatroSub.textContent = state.teatro.resumen || (state.teatro.activo ? 'Activado' : 'Desactivado');

      dicInput.checked = state.diccionario.activo;
      dicSub.textContent = state.diccionario.resumen || (state.diccionario.activo ? 'Activado' : 'Desactivado');

      evaluatePrivacyWarning(state.voz_activa_id);
    },
    toggle(): void {
      container.classList.toggle('ll-hidden');
    },
    show(): void {
      container.classList.remove('ll-hidden');
    },
    hide(): void {
      container.classList.add('ll-hidden');
    },
    isOpen(): boolean {
      return !container.classList.contains('ll-hidden');
    },
  };
}
