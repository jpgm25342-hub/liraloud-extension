export type FeedbackKind = 'info' | 'exito' | 'error';

export const DOC_ICONS = {
  pdf: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>',
  web: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>',
  alerta:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
} as const;

export interface PopupElements {
  readonly badgeEstado: HTMLElement;
  readonly txtEstado: HTMLElement;
  readonly docTitle: HTMLElement;
  readonly docUrl: HTMLElement;
  readonly docType: HTMLElement;
  readonly docIcon: HTMLElement;
  readonly tabModeApp: HTMLButtonElement;
  readonly tabModeKaraoke: HTMLButtonElement;
  readonly panelOpenApp: HTMLElement;
  readonly panelPageKaraoke: HTMLElement;
  readonly btnEnviar: HTMLButtonElement;
  readonly btnText: HTMLElement;
  readonly btnEnviarSeleccion: HTMLButtonElement;
  readonly mirrorSyncStatus: HTMLElement;
  readonly badgePrivacidad: HTMLElement;
  readonly bannerPrivacidad: HTMLElement;
  readonly karaokeStatePill: HTMLElement;
  readonly btnKaraokePlay: HTMLButtonElement;
  readonly btnKaraokePause: HTMLButtonElement;
  readonly btnKaraokeStop: HTMLButtonElement;
  readonly btnKaraokeHud: HTMLButtonElement;
  readonly selectVoz: HTMLSelectElement;
  readonly rangeVelocidad: HTMLInputElement;
  readonly txtVelocidad: HTMLElement;
  readonly toggleTeatro: HTMLInputElement;
  readonly metaTeatro: HTMLElement;
  readonly toggleDiccionario: HTMLInputElement;
  readonly metaDiccionario: HTMLElement;
  readonly mensajeFeedback: HTMLElement;
}

function requireElement<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Elemento DOM faltante en popup.html: #${id}`);
  }
  return el as T;
}

export function getPopupElements(): PopupElements {
  return {
    badgeEstado: requireElement<HTMLElement>('badge-estado'),
    txtEstado: requireElement<HTMLElement>('txt-estado'),
    docTitle: requireElement<HTMLElement>('doc-title'),
    docUrl: requireElement<HTMLElement>('doc-url'),
    docType: requireElement<HTMLElement>('doc-type-label'),
    docIcon: requireElement<HTMLElement>('doc-type-icon'),
    tabModeApp: requireElement<HTMLButtonElement>('tab-mode-app'),
    tabModeKaraoke: requireElement<HTMLButtonElement>('tab-mode-karaoke'),
    panelOpenApp: requireElement<HTMLElement>('panel-open-app'),
    panelPageKaraoke: requireElement<HTMLElement>('panel-page-karaoke'),
    btnEnviar: requireElement<HTMLButtonElement>('btn-enviar'),
    btnText: requireElement<HTMLElement>('btn-text'),
    btnEnviarSeleccion: requireElement<HTMLButtonElement>('btn-enviar-seleccion'),
    mirrorSyncStatus: requireElement<HTMLElement>('mirror-sync-status'),
    badgePrivacidad: requireElement<HTMLElement>('badge-privacidad'),
    bannerPrivacidad: requireElement<HTMLElement>('banner-privacidad'),
    karaokeStatePill: requireElement<HTMLElement>('karaoke-state-pill'),
    btnKaraokePlay: requireElement<HTMLButtonElement>('btn-karaoke-play'),
    btnKaraokePause: requireElement<HTMLButtonElement>('btn-karaoke-pause'),
    btnKaraokeStop: requireElement<HTMLButtonElement>('btn-karaoke-stop'),
    btnKaraokeHud: requireElement<HTMLButtonElement>('btn-karaoke-hud'),
    selectVoz: requireElement<HTMLSelectElement>('select-voz'),
    rangeVelocidad: requireElement<HTMLInputElement>('range-velocidad'),
    txtVelocidad: requireElement<HTMLElement>('txt-velocidad'),
    toggleTeatro: requireElement<HTMLInputElement>('toggle-teatro'),
    metaTeatro: requireElement<HTMLElement>('meta-teatro'),
    toggleDiccionario: requireElement<HTMLInputElement>('toggle-diccionario'),
    metaDiccionario: requireElement<HTMLElement>('meta-diccionario'),
    mensajeFeedback: requireElement<HTMLElement>('mensaje-feedback'),
  };
}

export function sendRuntimeMessage<TReq, TRes>(message: TReq): Promise<TRes | undefined> {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage<TReq, TRes>(message, (response) => {
      if (chrome.runtime.lastError) {
        resolve(undefined);
        return;
      }
      resolve(response);
    });
  });
}

export function showFeedback(
  el: HTMLElement,
  message: string,
  kind: FeedbackKind = 'info'
): void {
  el.textContent = message;
  el.className = `mensaje-feedback ${kind}`;
}

export function clearErrorFeedback(el: HTMLElement): void {
  if (el.classList.contains('error')) {
    el.classList.add('oculto');
  }
}
