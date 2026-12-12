import { createExtensionApiClient } from '../shared/apiClient.ts';
import type { KaraokeTabStatus } from '../shared/contracts.ts';
import { initDocumentActions } from './documentActions.ts';
import {
  clearErrorFeedback,
  getPopupElements,
  sendRuntimeMessage,
  showFeedback,
} from './domRefs.ts';
import { createMirrorControls } from './mirrorControls.ts';

interface ConnectionCheckResponse {
  readonly online?: boolean;
}

interface StateChangedIncoming {
  readonly tipo?: string;
  readonly status?: KaraokeTabStatus;
}

const POLL_INTERVAL_MS = 2500;

async function bootstrapPopup(): Promise<void> {
  const els = getPopupElements();
  const apiClient = createExtensionApiClient();

  let isOnline = false;
  let activeTabId: number | undefined;
  let isInternalPage = true;

  const mirrorControls = createMirrorControls({
    els,
    apiClient,
    getTabId: () => activeTabId,
    isInternalPage: () => isInternalPage,
  });

  const docActions = await initDocumentActions(els, (selection) => {
    mirrorControls.setHasSelection(selection.length > 0);
  });

  activeTabId = docActions.context.tab?.id;
  isInternalPage = docActions.context.isInternal;
  docActions.bindEvents(() => isOnline);

  async function syncConnectionAndMirror(): Promise<void> {
    const resp = await sendRuntimeMessage<
      { readonly action: 'verificar_conexion' },
      ConnectionCheckResponse
    >({ action: 'verificar_conexion' });

    els.badgeEstado.classList.remove('checking');
    const nowOnline = Boolean(resp?.online);
    isOnline = nowOnline;

    if (nowOnline) {
      els.badgeEstado.classList.add('online');
      els.badgeEstado.classList.remove('offline');
      els.txtEstado.textContent = 'Conectado';
      if (!isInternalPage) {
        clearErrorFeedback(els.mensajeFeedback);
      }
    } else {
      els.badgeEstado.classList.add('offline');
      els.badgeEstado.classList.remove('online');
      els.txtEstado.textContent = 'Desconectado';
      if (!isInternalPage) {
        showFeedback(
          els.mensajeFeedback,
          'Abrí la aplicación LiraLoud en tu equipo para enviar documentos o usar Karaoke espejo.',
          'error'
        );
      }
    }

    docActions.syncConnection(nowOnline);
    mirrorControls.applyConnection(nowOnline);

    if (nowOnline) {
      const mirrorResult = await apiClient.fetchMirrorState();
      mirrorControls.applyMirrorFetchResult(mirrorResult);
    }
  }

  chrome.runtime.onMessage.addListener((rawMessage) => {
    const msg = rawMessage as StateChangedIncoming | undefined;
    if (msg?.tipo === 'KARAOKE_STATE_CHANGED' && msg.status) {
      if (activeTabId === undefined || msg.status.tabId === activeTabId) {
        mirrorControls.applyTabStatus(msg.status);
      }
    }
  });

  await syncConnectionAndMirror();
  const intervalId = window.setInterval(() => {
    void syncConnectionAndMirror();
  }, POLL_INTERVAL_MS);

  window.addEventListener('unload', () => {
    window.clearInterval(intervalId);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  void bootstrapPopup();
});
