import {
  parseKaraokeSynthesizeResponse,
  parseMirrorPreferencesResponse,
  parseMirrorStateResponse,
  type KaraokeSynthesizeRequest,
  type KaraokeSynthesizeResponse,
  type MirrorErrorCode,
  type MirrorPreferencesPatch,
  type MirrorPreferencesResponse,
  type MirrorStateResponse,
} from './contracts.ts';

export const DEFAULT_LIRALOUD_BASE_URL = 'http://127.0.0.1:54321';

export type MirrorStateFetchResult =
  | { readonly ok: true; readonly state: MirrorStateResponse }
  | { readonly ok: false; readonly codigo: MirrorErrorCode; readonly error: string };

export interface ExtensionApiClientOptions {
  readonly baseUrl?: string;
  readonly timeoutMs?: number;
  readonly fetchImpl?: typeof fetch;
}

export interface ExtensionApiClient {
  fetchMirrorState(): Promise<MirrorStateFetchResult>;
  updateMirrorPreferences(patch: MirrorPreferencesPatch): Promise<MirrorPreferencesResponse>;
  synthesizeKaraokeSegment(
    request: KaraokeSynthesizeRequest,
    signal?: AbortSignal
  ): Promise<KaraokeSynthesizeResponse>;
}

async function fetchWithTimeout(
  fetchImpl: typeof fetch,
  url: string,
  init: RequestInit,
  timeoutMs: number,
  externalSignal?: AbortSignal
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const onExternalAbort = (): void => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timer);
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }
  try {
    return await fetchImpl(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export function createExtensionApiClient(
  options: ExtensionApiClientOptions = {}
): ExtensionApiClient {
  const baseUrl = (options.baseUrl ?? DEFAULT_LIRALOUD_BASE_URL).replace(/\/+$/, '');
  const timeoutMs = options.timeoutMs ?? 4000;
  const fetchImpl = options.fetchImpl ?? fetch.bind(globalThis);

  async function fetchMirrorState(): Promise<MirrorStateFetchResult> {
    try {
      const resp = await fetchWithTimeout(
        fetchImpl,
        `${baseUrl}/extension/estado`,
        { method: 'GET' },
        timeoutMs
      );

      if (resp.status === 404 || resp.status === 501) {
        return {
          ok: false,
          codigo: 'ENDPOINT_UNAVAILABLE',
          error: 'LiraLoud está conectado, pero aún no expone el endpoint espejo /extension/estado.',
        };
      }
      if (!resp.ok) {
        return {
          ok: false,
          codigo: 'BACKEND_OFFLINE',
          error: `LiraLoud devolvió HTTP ${resp.status} al leer el estado espejo.`,
        };
      }

      const raw: unknown = await resp.json();
      const parsed = parseMirrorStateResponse(raw);
      if (!parsed) {
        return {
          ok: false,
          codigo: 'INVALID_PAYLOAD',
          error: 'Respuesta inválida desde LiraLoud al leer estado espejo.',
        };
      }
      return { ok: true, state: parsed };
    } catch {
      return {
        ok: false,
        codigo: 'BACKEND_OFFLINE',
        error: 'No se pudo consultar el estado espejo en LiraLoud.',
      };
    }
  }

  async function updateMirrorPreferences(
    patch: MirrorPreferencesPatch
  ): Promise<MirrorPreferencesResponse> {
    try {
      const resp = await fetchWithTimeout(
        fetchImpl,
        `${baseUrl}/extension/preferencias`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        },
        timeoutMs
      );

      if (resp.status === 404 || resp.status === 501) {
        return {
          ok: false,
          codigo: 'ENDPOINT_UNAVAILABLE',
          error: 'LiraLoud aún no tiene habilitado /extension/preferencias.',
        };
      }

      let raw: unknown = null;
      try {
        raw = await resp.json();
      } catch {
        raw = null;
      }

      const parsed = parseMirrorPreferencesResponse(raw);
      if (parsed) return parsed;

      if (resp.status === 403) {
        return {
          ok: false,
          codigo: 'PRIVACY_CLOUD_BLOCKED',
          error: 'Modo privacidad activo en LiraLoud: voz en la nube bloqueada.',
        };
      }

      return {
        ok: false,
        codigo: 'INVALID_PAYLOAD',
        error: `No se pudieron sincronizar las preferencias (HTTP ${resp.status}).`,
      };
    } catch {
      return {
        ok: false,
        codigo: 'BACKEND_OFFLINE',
        error: 'No se pudo conectar con LiraLoud para actualizar preferencias.',
      };
    }
  }

  async function synthesizeKaraokeSegment(
    request: KaraokeSynthesizeRequest,
    signal?: AbortSignal
  ): Promise<KaraokeSynthesizeResponse> {
    try {
      const resp = await fetchWithTimeout(
        fetchImpl,
        `${baseUrl}/extension/karaoke/sintetizar`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(request),
        },
        30000,
        signal
      );

      let raw: unknown = null;
      try {
        raw = await resp.json();
      } catch {
        raw = null;
      }

      const parsed = parseKaraokeSynthesizeResponse(raw);
      if (parsed) return parsed;

      if (resp.status === 403) {
        return {
          ok: false,
          codigo: 'PRIVACY_CLOUD_BLOCKED',
          error: 'Modo privacidad activo en LiraLoud: voz en la nube bloqueada.',
        };
      }
      if (resp.status === 404 || resp.status === 501) {
        return {
          ok: false,
          codigo: 'ENDPOINT_UNAVAILABLE',
          error: 'LiraLoud no expone /extension/karaoke/sintetizar.',
        };
      }
      return {
        ok: false,
        codigo: 'SYNTHESIS_ERROR',
        error: `Error al sintetizar segmento (HTTP ${resp.status}).`,
      };
    } catch {
      return {
        ok: false,
        codigo: 'BACKEND_OFFLINE',
        error: 'No se pudo conectar con LiraLoud para sintetizar audio.',
      };
    }
  }

  return { fetchMirrorState, updateMirrorPreferences, synthesizeKaraokeSegment };
}
