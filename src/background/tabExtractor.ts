import { DEFAULT_LIRALOUD_BASE_URL } from '../shared/apiClient.ts';

export interface TabContextResult {
  readonly html: string;
  readonly seleccion: string;
  readonly pdfBase64: string;
}

export interface VerificationResult {
  readonly online: boolean;
  readonly data?: unknown;
  readonly error?: string;
}

export interface EnviarOpciones {
  readonly desdeEnlace?: boolean;
  readonly textoDirecto?: string;
}

export interface EnviarResult {
  readonly ok: boolean;
  readonly data?: unknown;
  readonly error?: string;
}

export async function capturarContextoPestana(
  tabId?: number
): Promise<TabContextResult> {
  if (!tabId || typeof chrome === 'undefined' || !chrome.scripting) {
    return { html: '', seleccion: '', pdfBase64: '' };
  }

  try {
    const resultados = await chrome.scripting.executeScript<TabContextResult>({
      target: { tabId },
      func: async () => {
        const seleccion = (
          window.getSelection ? window.getSelection()?.toString() : ''
        )?.trim() ?? '';
        const ctype = (document.contentType || '').toLowerCase();
        const href = window.location.href || '';
        const parecePdf =
          ctype.includes('pdf') ||
          href.toLowerCase().includes('.pdf') ||
          href.startsWith('blob:');

        let pdfBase64 = '';
        if (parecePdf && (href.startsWith('blob:') || ctype.includes('pdf'))) {
          try {
            const resp = await fetch(href, { credentials: 'include' });
            if (resp.ok) {
              const buf = await resp.arrayBuffer();
              if (
                buf &&
                buf.byteLength > 4 &&
                buf.byteLength <= 45 * 1024 * 1024
              ) {
                const head = new Uint8Array(buf, 0, 4);
                // %PDF = 0x25, 0x50, 0x44, 0x46
                if (
                  head[0] === 0x25 &&
                  head[1] === 0x50 &&
                  head[2] === 0x44 &&
                  head[3] === 0x46
                ) {
                  const bytes = new Uint8Array(buf);
                  let binary = '';
                  const chunk = 0x8000;
                  for (let i = 0; i < bytes.length; i += chunk) {
                    binary += String.fromCharCode.apply(
                      null,
                      Array.from(bytes.subarray(i, i + chunk))
                    );
                  }
                  pdfBase64 = btoa(binary);
                }
              }
            }
          } catch {
            // Error de lectura fetch ignorado
          }
        }

        let html = '';
        if (!pdfBase64 && document.documentElement) {
          html = document.documentElement.outerHTML || '';
          if (html.length > 1500000) {
            html = html.slice(0, 1500000);
          }
        }

        return { html, seleccion, pdfBase64 };
      },
    });

    const primer = resultados[0];
    return primer?.result ?? { html: '', seleccion: '', pdfBase64: '' };
  } catch {
    return { html: '', seleccion: '', pdfBase64: '' };
  }
}

export async function verificarConexion(
  baseUrl: string = DEFAULT_LIRALOUD_BASE_URL
): Promise<VerificationResult> {
  const endpoint = baseUrl.replace(/\/+$/, '');
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const resp = await fetch(`${endpoint}/ping`, {
      method: 'GET',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (resp.ok) {
      const data: unknown = await resp.json();
      return { online: true, data };
    }
    return { online: false, error: `HTTP ${resp.status}` };
  } catch {
    return { online: false, error: 'No se pudo conectar' };
  }
}

export function actualizarBadge(
  texto: string,
  color: string,
  tabId?: number
): void {
  try {
    if (typeof chrome !== 'undefined' && chrome.action) {
      chrome.action.setBadgeText({ text: texto, tabId: tabId || undefined });
      chrome.action.setBadgeBackgroundColor({
        color,
        tabId: tabId || undefined,
      });
    }
  } catch {
    // Silencioso si falla la pestaña
  }
}

export function limpiarBadge(tabId?: number): void {
  try {
    if (typeof chrome !== 'undefined' && chrome.action) {
      chrome.action.setBadgeText({ text: '', tabId: tabId || undefined });
    }
  } catch {
    // Silencioso
  }
}

export function mostrarNotificacion(titulo: string, mensaje: string): void {
  try {
    if (typeof chrome !== 'undefined' && chrome.notifications) {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon128.png',
        title: titulo,
        message: mensaje,
        priority: 2,
      });
      return;
    }
    console.log(`[Notificación] ${titulo}: ${mensaje}`);
  } catch {
    console.log(`[Notificación] ${titulo}: ${mensaje}`);
  }
}

export async function enviarALiraLoud(
  url: string,
  titulo: string,
  tabId?: number,
  opciones: EnviarOpciones = {},
  baseUrl: string = DEFAULT_LIRALOUD_BASE_URL
): Promise<EnviarResult> {
  const textoDirecto = (opciones.textoDirecto || '').trim();
  const esUrlInterna =
    !url ||
    ((url.startsWith('chrome://') ||
      url.startsWith('edge://') ||
      url.startsWith('about:')) &&
      !url.toLowerCase().includes('file:///'));

  if (esUrlInterna && !textoDirecto) {
    mostrarNotificacion(
      'URL no soportada',
      'No se pueden procesar páginas internas del navegador.'
    );
    return { ok: false, error: 'URL del sistema no soportada' };
  }

  actualizarBadge('...', '#f59e0b', tabId);

  try {
    let contexto: TabContextResult = { html: '', seleccion: '', pdfBase64: '' };
    if (tabId && !opciones.desdeEnlace && !textoDirecto) {
      contexto = await capturarContextoPestana(tabId);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 75000);
    const endpoint = baseUrl.replace(/\/+$/, '');

    const response = await fetch(`${endpoint}/abrir`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url,
        titulo: titulo || 'Documento',
        texto: textoDirecto,
        html: contexto.html || '',
        pdf_base64: contexto.pdfBase64 || '',
      }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const resultado = (await response.json()) as {
      readonly ok?: boolean;
      readonly error?: string;
    };

    if (resultado && resultado.ok) {
      actualizarBadge('OK', '#10b981', tabId);
      mostrarNotificacion(
        'Cargado en LiraLoud',
        titulo
          ? `Abriendo: ${titulo.substring(0, 60)}`
          : 'El documento se abrió correctamente.'
      );
      setTimeout(() => limpiarBadge(tabId), 4000);
      return { ok: true, data: resultado };
    }

    const errorMsg =
      resultado?.error || 'Error al procesar el archivo en LiraLoud';
    actualizarBadge('X', '#ef4444', tabId);
    mostrarNotificacion('Error en LiraLoud', errorMsg);
    setTimeout(() => limpiarBadge(tabId), 5000);
    return { ok: false, error: errorMsg };
  } catch (error) {
    console.error('[LiraLoud Background] Error al enviar:', error);
    actualizarBadge('!', '#ef4444', tabId);
    mostrarNotificacion(
      'LiraLoud no responde',
      'Asegúrate de que LiraLoud esté abierto en tu computadora antes de enviar el documento.'
    );
    setTimeout(() => limpiarBadge(tabId), 5000);
    return { ok: false, error: 'LiraLoud no está abierto o no responde' };
  }
}
