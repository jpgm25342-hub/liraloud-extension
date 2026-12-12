import type {
  KaraokePlaybackState,
  MirrorPreferencesPatch,
  MirrorStateResponse,
} from '../shared/contracts.ts';
import { createHudPopover } from './floatingHudPopover.ts';
import { FLOATING_HUD_CSS } from './floatingHudStyles.ts';

export interface FloatingHudCallbacks {
  readonly onTogglePlay: () => void;
  readonly onPrev: () => void;
  readonly onNext: () => void;
  readonly onToggleSoloLectura: (active: boolean) => void;
  readonly onClose: () => void;
  readonly onPatchPrefs: (patch: MirrorPreferencesPatch) => void;
}

export interface FloatingHudComponent {
  readonly host: HTMLElement;
  readonly shadowRoot: ShadowRoot;
  setPlaybackState(state: KaraokePlaybackState): void;
  setSoloLectura(active: boolean): void;
  updateMirrorState(state: MirrorStateResponse): void;
  unmount(): void;
  isMounted(): boolean;
}

const HOST_ID = 'liraloud-floating-hud-host';

function makeDraggable(handle: HTMLElement, target: HTMLElement): () => void {
  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let initialLeft = 0;
  let initialTop = 0;

  function onMouseDown(e: MouseEvent): void {
    if (e.button !== 0) return;
    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
    const rect = target.getBoundingClientRect();
    initialLeft = rect.left;
    initialTop = rect.top;
    target.style.transform = 'none';
    target.style.left = `${initialLeft}px`;
    target.style.top = `${initialTop}px`;
    target.style.bottom = 'auto';

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    e.preventDefault();
  }

  function onMouseMove(e: MouseEvent): void {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    target.style.left = `${Math.max(10, Math.min(window.innerWidth - target.offsetWidth - 10, initialLeft + dx))}px`;
    target.style.top = `${Math.max(10, Math.min(window.innerHeight - target.offsetHeight - 10, initialTop + dy))}px`;
  }

  function onMouseUp(): void {
    if (!isDragging) return;
    isDragging = false;
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
  }

  handle.addEventListener('mousedown', onMouseDown);
  return () => {
    handle.removeEventListener('mousedown', onMouseDown);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
  };
}

export function mountFloatingHud(callbacks: FloatingHudCallbacks): FloatingHudComponent {
  let host = document.getElementById(HOST_ID);
  if (host) {
    host.remove();
  }

  host = document.createElement('div');
  host.id = HOST_ID;
  const shadow = host.attachShadow({ mode: 'open' });

  const styleEl = document.createElement('style');
  styleEl.textContent = FLOATING_HUD_CSS;
  shadow.appendChild(styleEl);

  const bar = document.createElement('div');
  bar.className = 'll-hud-bar';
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
    onClose: () => popover.hide(),
  });

  shadow.appendChild(popover.element);
  shadow.appendChild(bar);

  const dragHandle = bar.querySelector<HTMLElement>('[data-ll-action="drag"]')!;
  const prevBtn = bar.querySelector<HTMLButtonElement>('[data-ll-action="prev"]')!;
  const playBtn = bar.querySelector<HTMLButtonElement>('[data-ll-action="toggle-play"]')!;
  const nextBtn = bar.querySelector<HTMLButtonElement>('[data-ll-action="next"]')!;
  const soloBtn = bar.querySelector<HTMLButtonElement>('[data-ll-action="toggle-solo"]')!;
  const settingsBtn = bar.querySelector<HTMLButtonElement>('[data-ll-action="toggle-settings"]')!;
  const closeBtn = bar.querySelector<HTMLButtonElement>('[data-ll-action="close"]')!;

  const cleanupDrag = makeDraggable(dragHandle, host);

  prevBtn.addEventListener('click', () => callbacks.onPrev());
  playBtn.addEventListener('click', () => callbacks.onTogglePlay());
  nextBtn.addEventListener('click', () => callbacks.onNext());
  settingsBtn.addEventListener('click', () => popover.toggle());
  closeBtn.addEventListener('click', () => callbacks.onClose());

  let clickToRead = true;
  soloBtn.addEventListener('click', () => {
    clickToRead = !clickToRead;
    updateSoloBtnState(clickToRead);
    callbacks.onToggleSoloLectura(clickToRead);
  });

  function updateSoloBtnState(active: boolean): void {
    soloBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    soloBtn.textContent = active ? 'Solo lectura' : 'Sin lectura';
    soloBtn.title = active
      ? 'Solo lectura activo: hacé clic en cualquier párrafo o palabra para leer. Tocá para pasar a Sin lectura y navegar libre.'
      : 'Sin lectura: pestaña libre para navegar y hacer clic en enlaces sin iniciar audio.';
  }

  function setPlaybackState(state: KaraokePlaybackState): void {
    if (state === 'playing') {
      playBtn.textContent = '⏸ Pausa';
      playBtn.classList.remove('ll-btn-primary');
    } else {
      playBtn.textContent = '▶ Play';
      playBtn.classList.add('ll-btn-primary');
    }
  }

  document.documentElement.appendChild(host);

  return {
    host,
    shadowRoot: shadow,
    setPlaybackState,
    setSoloLectura(active: boolean): void {
      clickToRead = active;
      updateSoloBtnState(active);
    },
    updateMirrorState(state: MirrorStateResponse): void {
      popover.updateState(state);
    },
    unmount(): void {
      cleanupDrag();
      if (host && host.parentNode) {
        host.parentNode.removeChild(host);
      }
    },
    isMounted(): boolean {
      return document.getElementById(HOST_ID) !== null;
    },
  };
}
