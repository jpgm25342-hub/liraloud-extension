import { createExtensionApiClient } from '../shared/apiClient.ts';
import type {
  BackgroundToContentMessage,
  KaraokeSynthesizeRequest,
  KaraokeSynthesizeResponse,
  KaraokeTabStatus,
} from '../shared/contracts.ts';
import { createKaraokeCoordinator } from './karaokeCoordinator.ts';
import { routeBackgroundMessage } from './sessionHelper.ts';
import {
  capturarContextoPestana,
  enviarALiraLoud,
  verificarConexion,
} from './tabExtractor.ts';

const apiClient = createExtensionApiClient();

export async function ensureInjected(tabId: number): Promise<boolean> {
  if (typeof chrome === 'undefined' || !chrome.tabs || !chrome.scripting) {
    return false;
  }

  const alreadyActive = await new Promise<boolean>((resolve) => {
    try {
      chrome.tabs.sendMessage<BackgroundToContentMessage, unknown>(
        tabId,
        { tipo: 'CS_GET_STATUS' },
        (res) => {
          if (chrome.runtime.lastError || res === undefined) {
            resolve(false);
          } else {
            resolve(true);
          }
        }
      );
    } catch {
      resolve(false);
    }
  });

  if (alreadyActive) {
    return true;
  }

  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['content-script-karaoke.js'],
    });
    return true;
  } catch (err) {
    console.error('[LiraLoud Background] Error injecting content-script:', err);
    return false;
  }
}

export function sendToTab(
  tabId: number,
  msg: BackgroundToContentMessage
): Promise<unknown> {
  return new Promise((resolve) => {
    if (typeof chrome === 'undefined' || !chrome.tabs) {
      resolve(undefined);
      return;
    }
    try {
      chrome.tabs.sendMessage(tabId, msg, (response) => {
        if (chrome.runtime.lastError) {
          resolve(undefined);
        } else {
          resolve(response);
        }
      });
    } catch {
      resolve(undefined);
    }
  });
}

export function broadcastStatus(status: KaraokeTabStatus): void {
  if (typeof chrome === 'undefined' || !chrome.runtime) {
    return;
  }
  try {
    chrome.runtime.sendMessage({
      tipo: 'KARAOKE_STATE_CHANGED',
      status,
    });
  } catch {
    // Popup cerrado u oyente ausente
  }
}

export const coordinator = createKaraokeCoordinator({
  ensureInjected,
  sendToTab,
  synthesize: (
    req: KaraokeSynthesizeRequest,
    signal?: AbortSignal
  ): Promise<KaraokeSynthesizeResponse> =>
    apiClient.synthesizeKaraokeSegment(req, signal),
  broadcastStatus,
});

function registrarMenusContextuales(): void {
  if (typeof chrome === 'undefined' || !chrome.contextMenus) {
    return;
  }
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: 'liraloud_enviar_pagina',
      title: 'Enviar a LiraLoud (PDF o Página)',
      contexts: ['page', 'action'],
    });

    chrome.contextMenus.create({
      id: 'liraloud_enviar_enlace',
      title: 'Abrir enlace/PDF en LiraLoud',
      contexts: ['link'],
    });

    chrome.contextMenus.create({
      id: 'liraloud_enviar_seleccion',
      title: 'Leer texto seleccionado en LiraLoud',
      contexts: ['selection'],
    });
  });
}

if (typeof chrome !== 'undefined') {
  if (chrome.runtime && chrome.runtime.onInstalled) {
    chrome.runtime.onInstalled.addListener(() => {
      registrarMenusContextuales();
      console.log('[LiraLoud] Extensión instalada y menús contextuales listos.');
    });
  }

  if (chrome.runtime && chrome.runtime.onStartup) {
    chrome.runtime.onStartup.addListener(() => {
      registrarMenusContextuales();
    });
  }

  if (chrome.contextMenus && chrome.contextMenus.onClicked) {
    chrome.contextMenus.onClicked.addListener(async (info, tab) => {
      if (info.menuItemId === 'liraloud_enviar_pagina') {
        const url = tab?.url || info.pageUrl || '';
        const titulo = tab?.title || 'Documento Web';
        await enviarALiraLoud(url, titulo, tab?.id);
      } else if (info.menuItemId === 'liraloud_enviar_enlace') {
        const url = info.linkUrl || '';
        const titulo = info.selectionText || 'Enlace PDF';
        await enviarALiraLoud(url, titulo, tab?.id, { desdeEnlace: true });
      } else if (info.menuItemId === 'liraloud_enviar_seleccion') {
        const texto = (info.selectionText || '').trim();
        const titulo = tab?.title
          ? `Selección — ${tab.title}`
          : 'Selección Web';
        await enviarALiraLoud(tab?.url || '', titulo, tab?.id, {
          textoDirecto: texto,
        });
      }
    });
  }

  if (chrome.commands && chrome.commands.onCommand) {
    chrome.commands.onCommand.addListener(async (command) => {
      if (command === 'enviar_directo') {
        const [tab] = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });
        if (tab && tab.url) {
          await enviarALiraLoud(tab.url, tab.title || 'Documento Web', tab.id);
        }
      }
    });
  }

  if (chrome.tabs && chrome.tabs.onRemoved) {
    chrome.tabs.onRemoved.addListener((tabId) => {
      coordinator.onTabRemoved(tabId);
    });
  }

  if (chrome.tabs && chrome.tabs.onUpdated) {
    chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
      if (changeInfo.status === 'loading') coordinator.onTabRemoved(tabId);
    });
  }

  if (chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener(
      (
        request: unknown,
        sender: chrome.runtime.MessageSender,
        sendResponse: (response?: unknown) => void
      ) => {
        if (!request || typeof request !== 'object') {
          return false;
        }

        const msg = request as Record<string, unknown>;

        if (msg.action === 'verificar_conexion') {
          verificarConexion().then(sendResponse);
          return true;
        }

        if (msg.action === 'enviar_url') {
          const url = typeof msg.url === 'string' ? msg.url : '';
          const titulo = typeof msg.titulo === 'string' ? msg.titulo : '';
          const tabId = typeof msg.tabId === 'number' ? msg.tabId : undefined;
          const textoDirecto =
            typeof msg.textoDirecto === 'string' ? msg.textoDirecto : '';
          enviarALiraLoud(url, titulo, tabId, { textoDirecto }).then(
            sendResponse
          );
          return true;
        }

        if (msg.action === 'obtener_seleccion_tab') {
          const tabId = typeof msg.tabId === 'number' ? msg.tabId : undefined;
          capturarContextoPestana(tabId).then(sendResponse);
          return true;
        }

        return routeBackgroundMessage(
          msg,
          sender.tab?.id,
          coordinator,
          apiClient,
          sendResponse
        );
      }
    );
  }
}
