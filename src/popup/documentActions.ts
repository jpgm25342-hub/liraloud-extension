import { buildLegacySendMessage } from '../shared/contracts.ts';
import {
  DOC_ICONS,
  sendRuntimeMessage,
  showFeedback,
  type PopupElements,
} from './domRefs.ts';

interface SelectionContextResponse {
  readonly seleccion?: string;
}

interface SendDocumentResponse {
  readonly ok?: boolean;
  readonly error?: string;
}

export interface ActiveTabContext {
  readonly tab: chrome.tabs.Tab | null;
  readonly isInternal: boolean;
  readonly isPdf: boolean;
  selectedText: string;
}

export interface DocumentActionsController {
  readonly context: ActiveTabContext;
  syncConnection(isOnline: boolean): void;
  bindEvents(getOnline: () => boolean): void;
}

function classifyUrl(url: string): { isInternal: boolean; isPdf: boolean } {
  const lower = url.toLowerCase();
  const isPdf = lower.includes('.pdf') || lower.startsWith('blob:');
  const isInternal =
    (lower.startsWith('chrome://') ||
      lower.startsWith('edge://') ||
      lower.startsWith('about:')) &&
    !lower.includes('file:///');
  return { isInternal, isPdf };
}

export async function initDocumentActions(
  els: PopupElements,
  onSelectionDetected: (selection: string) => void
): Promise<DocumentActionsController> {
  let activeTab: chrome.tabs.Tab | null = null;
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    activeTab = tabs[0] ?? null;
  } catch (err) {
    console.error('[LiraLoud Popup] Error al consultar pestaña:', err);
  }

  const context: ActiveTabContext = {
    tab: activeTab,
    isInternal: true,
    isPdf: false,
    selectedText: '',
  };

  if (activeTab?.url) {
    const { isInternal, isPdf } = classifyUrl(activeTab.url);
    Object.assign(context, { isInternal, isPdf });

    els.docTitle.textContent = activeTab.title || 'Sin título';
    els.docTitle.title = activeTab.title || '';
    els.docUrl.textContent = activeTab.url;
    els.docUrl.title = activeTab.url;

    if (isInternal) {
      els.docType.textContent = 'Página Interna';
      els.docIcon.innerHTML = DOC_ICONS.alerta;
      els.btnEnviar.disabled = true;
      els.btnText.textContent = 'No disponible aquí';
      showFeedback(
        els.mensajeFeedback,
        'Esta página interna del navegador no puede enviarse ni leerse en karaoke.',
        'error'
      );
    } else if (isPdf) {
      els.docType.textContent = 'Documento PDF';
      els.docIcon.innerHTML = DOC_ICONS.pdf;
    } else {
      els.docType.textContent = 'Página Web / Artículo';
      els.docIcon.innerHTML = DOC_ICONS.web;
    }

    if (!isInternal && activeTab.id !== undefined) {
      const selResp = await sendRuntimeMessage<
        { readonly action: 'obtener_seleccion_tab'; readonly tabId: number },
        SelectionContextResponse
      >({ action: 'obtener_seleccion_tab', tabId: activeTab.id });

      const clean = selResp?.seleccion?.trim() ?? '';
      if (clean.length > 10) {
        context.selectedText = clean;
        els.btnEnviarSeleccion.classList.remove('oculto');
        onSelectionDetected(clean);
      }
    }
  } else {
    els.docTitle.textContent = 'No se detectó pestaña activa';
    els.btnEnviar.disabled = true;
  }

  let isSending = false;

  function syncConnection(isOnline: boolean): void {
    if (context.isInternal || !context.tab?.url) {
      els.btnEnviar.disabled = true;
      els.btnEnviarSeleccion.disabled = true;
      return;
    }
    if (isSending) return;

    if (isOnline) {
      if (els.btnText.textContent !== '¡Cargado!') {
        els.btnEnviar.disabled = false;
        els.btnText.textContent = 'Enviar a LiraLoud';
      }
      els.btnEnviarSeleccion.disabled = context.selectedText.length === 0;
    } else {
      els.btnEnviar.disabled = true;
      els.btnEnviarSeleccion.disabled = true;
      els.btnText.textContent = 'LiraLoud no está abierto';
    }
  }

  function bindEvents(getOnline: () => boolean): void {
    els.btnEnviar.addEventListener('click', async () => {
      if (!context.tab?.url || context.isInternal || !getOnline()) return;

      isSending = true;
      els.btnEnviar.disabled = true;
      els.btnEnviarSeleccion.disabled = true;
      els.btnText.textContent = 'Enviando...';
      showFeedback(els.mensajeFeedback, 'Descargando y abriendo en LiraLoud...', 'info');

      const res = await sendRuntimeMessage<
        ReturnType<typeof buildLegacySendMessage>,
        SendDocumentResponse
      >(
        buildLegacySendMessage({
          url: context.tab.url,
          titulo: context.tab.title,
          tabId: context.tab.id,
        })
      );

      isSending = false;
      if (res?.ok) {
        els.btnText.textContent = '¡Cargado!';
        showFeedback(els.mensajeFeedback, 'El documento ya está abierto en LiraLoud.', 'exito');
        setTimeout(() => window.close(), 2200);
      } else {
        els.btnEnviar.disabled = false;
        els.btnEnviarSeleccion.disabled = context.selectedText.length === 0;
        els.btnText.textContent = 'Reintentar';
        showFeedback(
          els.mensajeFeedback,
          res?.error ?? 'Error al procesar el archivo en LiraLoud.',
          'error'
        );
      }
    });

    els.btnEnviarSeleccion.addEventListener('click', async () => {
      if (!context.tab?.url || !context.selectedText || !getOnline()) return;

      isSending = true;
      els.btnEnviar.disabled = true;
      els.btnEnviarSeleccion.disabled = true;
      showFeedback(els.mensajeFeedback, 'Enviando texto seleccionado a LiraLoud...', 'info');

      const res = await sendRuntimeMessage<
        ReturnType<typeof buildLegacySendMessage>,
        SendDocumentResponse
      >(
        buildLegacySendMessage({
          url: context.tab.url,
          titulo: context.tab.title,
          tabId: context.tab.id,
          textoDirecto: context.selectedText,
        })
      );

      isSending = false;
      if (res?.ok) {
        showFeedback(els.mensajeFeedback, 'Texto seleccionado cargado en LiraLoud.', 'exito');
        setTimeout(() => window.close(), 2000);
      } else {
        els.btnEnviar.disabled = false;
        els.btnEnviarSeleccion.disabled = false;
        showFeedback(
          els.mensajeFeedback,
          res?.error ?? 'Error al enviar el texto seleccionado.',
          'error'
        );
      }
    });
  }

  return { context, syncConnection, bindEvents };
}
