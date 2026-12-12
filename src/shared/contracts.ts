export type TtsEngineKind = 'piper' | 'kokoro' | 'pocket' | 'onecore' | 'edge' | 'sistema';
export type ExtensionMode = 'open_in_app' | 'page_karaoke';
export type KaraokePlaybackState = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export type MirrorErrorCode =
  | 'BACKEND_OFFLINE'
  | 'ENDPOINT_UNAVAILABLE'
  | 'PRIVACY_CLOUD_BLOCKED'
  | 'VOICE_UNAVAILABLE'
  | 'EMPTY_TEXT'
  | 'SYNTHESIS_ERROR'
  | 'INVALID_PAYLOAD';

export interface MirrorVoice {
  readonly id: string;
  readonly nombre: string;
  readonly motor: TtsEngineKind;
  readonly idioma: string;
  readonly requiere_nube: boolean;
  readonly disponible: boolean;
}

export interface MirrorFeatureToggle {
  readonly activo: boolean;
  readonly resumen: string;
}

export interface MirrorStateResponse {
  readonly ok: true;
  readonly app: 'LiraLoud';
  readonly version: string;
  readonly modo_privacidad: boolean;
  readonly voz_activa_id: string;
  readonly velocidad: number;
  readonly voces: readonly MirrorVoice[];
  readonly teatro: MirrorFeatureToggle;
  readonly diccionario: MirrorFeatureToggle;
}

export interface MirrorPreferencesPatch {
  readonly voz_id?: string;
  readonly velocidad?: number;
  readonly teatro_activo?: boolean;
  readonly diccionario_activo?: boolean;
}

export interface MirrorErrorResponse {
  readonly ok: false;
  readonly codigo: MirrorErrorCode;
  readonly error: string;
}

export type MirrorPreferencesResponse = MirrorStateResponse | MirrorErrorResponse;

export interface KaraokeTextSegment {
  readonly segment_id: string;
  readonly index: number;
  readonly texto: string;
}

export interface KaraokeWordTimestamp {
  readonly w: string;
  readonly s: number;
  readonly e: number;
  readonly vIdx: number;
  readonly sub_i: number;
  readonly sub_t: number;
}

export interface KaraokeSynthesizeRequest {
  readonly sesion_id: string;
  readonly url: string;
  readonly titulo: string;
  readonly segmento: KaraokeTextSegment;
  readonly voz_id?: string;
  readonly velocidad?: number;
}

export interface KaraokeSynthesizeSuccess {
  readonly ok: true;
  readonly sesion_id: string;
  readonly segment_id: string;
  readonly audio_url: string;
  readonly audio_base64?: string;
  readonly mime_type: 'audio/wav' | 'audio/mpeg';
  readonly duracion_s: number;
  readonly voz_usada_id: string;
  readonly teatro_aplicado: boolean;
  readonly diccionario_aplicado: boolean;
  readonly palabras: readonly KaraokeWordTimestamp[];
}

export type KaraokeSynthesizeResponse = KaraokeSynthesizeSuccess | MirrorErrorResponse;

export interface KaraokeTabStatus {
  readonly tabId: number;
  readonly sesionId: string | null;
  readonly estado: KaraokePlaybackState;
  readonly segmentIndex: number;
  readonly totalSegments: number;
  readonly currentVisualWordIndex: number;
  readonly errorCodigo?: MirrorErrorCode;
  readonly errorMensaje?: string;
}

export interface LegacySendUrlMessage {
  readonly action: 'enviar_url';
  readonly url: string;
  readonly titulo?: string;
  readonly tabId?: number;
  readonly textoDirecto?: string;
}

export type PopupToBackgroundMessage =
  | { readonly action: 'verificar_conexion' }
  | LegacySendUrlMessage
  | { readonly action: 'obtener_seleccion_tab'; readonly tabId?: number }
  | { readonly tipo: 'MIRROR_GET_STATE' }
  | { readonly tipo: 'MIRROR_UPDATE_PREFS'; readonly patch: MirrorPreferencesPatch; readonly tabId?: number }
  | { readonly tipo: 'KARAOKE_OPEN_HUD'; readonly tabId: number }
  | { readonly tipo: 'KARAOKE_START'; readonly tabId: number; readonly origen: 'pagina' | 'seleccion' }
  | { readonly tipo: 'KARAOKE_PAUSE'; readonly tabId: number }
  | { readonly tipo: 'KARAOKE_RESUME'; readonly tabId: number }
  | { readonly tipo: 'KARAOKE_PREV'; readonly tabId: number }
  | { readonly tipo: 'KARAOKE_NEXT'; readonly tabId: number }
  | {
      readonly tipo: 'KARAOKE_JUMP_TO';
      readonly tabId: number;
      readonly segmentIndex: number;
      readonly wordIndex: number;
    }
  | { readonly tipo: 'KARAOKE_STOP'; readonly tabId: number }
  | { readonly tipo: 'KARAOKE_GET_TAB_STATE'; readonly tabId: number };

export type ContentToBackgroundMessage =
  | { readonly tipo: 'KARAOKE_STATE_CHANGED'; readonly status: KaraokeTabStatus }
  | { readonly tipo: 'KARAOKE_SEGMENT_ENDED'; readonly sesionId: string; readonly segmentId: string }
  | { readonly tipo: 'MIRROR_GET_STATE' }
  | { readonly tipo: 'MIRROR_UPDATE_PREFS'; readonly patch: MirrorPreferencesPatch }
  | { readonly tipo: 'KARAOKE_START'; readonly origen: 'pagina' | 'seleccion' }
  | { readonly tipo: 'KARAOKE_PAUSE' }
  | { readonly tipo: 'KARAOKE_RESUME' }
  | { readonly tipo: 'KARAOKE_PREV' }
  | { readonly tipo: 'KARAOKE_NEXT' }
  | { readonly tipo: 'KARAOKE_STOP' }
  | {
      readonly tipo: 'KARAOKE_JUMP_TO';
      readonly segmentIndex: number;
      readonly wordIndex: number;
      readonly freshSegments?: readonly KaraokeTextSegment[];
    }
  | {
      readonly tipo: 'KARAOKE_REFRESH_SEGMENTS';
      readonly segments: readonly KaraokeTextSegment[];
      readonly titulo: string;
      readonly url: string;
    };

export type BackgroundToContentMessage =
  | { readonly tipo: 'CS_OPEN_HUD' }
  | { readonly tipo: 'CS_EXTRACT_SEGMENTS'; readonly origen: 'pagina' | 'seleccion' }
  | {
      readonly tipo: 'CS_PLAY_SEGMENT';
      readonly sesionId: string;
      readonly segmentId: string;
      readonly segmentIndex: number;
      readonly totalSegments: number;
      readonly wordOffset?: number;
      readonly audioUrl: string;
      readonly audioBase64?: string;
      readonly mimeType: 'audio/wav' | 'audio/mpeg';
      readonly palabras: readonly KaraokeWordTimestamp[];
    }
  | { readonly tipo: 'CS_PAUSE' }
  | { readonly tipo: 'CS_RESUME' }
  | { readonly tipo: 'CS_HALT_AUDIO' }
  | { readonly tipo: 'CS_STOP' }
  | { readonly tipo: 'CS_GET_STATUS' };

export interface ExtractSegmentsResponse {
  readonly ok: boolean;
  readonly titulo?: string;
  readonly url?: string;
  readonly segments?: readonly KaraokeTextSegment[];
  readonly error?: string;
}

export interface PrivacyEvaluation {
  readonly blocked: boolean;
  readonly code?: 'PRIVACY_CLOUD_BLOCKED';
  readonly message?: string;
}

export function evaluateVoicePrivacy(
  voice: MirrorVoice | undefined,
  privacyMode: boolean
): PrivacyEvaluation {
  if (privacyMode && voice && voice.requiere_nube) {
    return {
      blocked: true,
      code: 'PRIVACY_CLOUD_BLOCKED',
      message:
        `Modo privacidad activo en LiraLoud: "${voice.nombre}" requiere nube y está bloqueada. Elegí una voz local.`,
    };
  }
  return { blocked: false };
}

export function buildLegacySendMessage(params: {
  readonly url: string;
  readonly titulo?: string;
  readonly tabId?: number;
  readonly textoDirecto?: string;
}): LegacySendUrlMessage {
  if (params.textoDirecto && params.textoDirecto.trim().length > 0) {
    return {
      action: 'enviar_url',
      url: params.url,
      titulo: params.titulo ? `Selección — ${params.titulo}` : 'Selección Web',
      tabId: params.tabId,
      textoDirecto: params.textoDirecto.trim(),
    };
  }
  return {
    action: 'enviar_url',
    url: params.url,
    titulo: params.titulo,
    tabId: params.tabId,
  };
}

export function sliceTextFromWord(text: string, startWordIndex: number): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const safeStart = Math.max(0, Math.min(Math.floor(startWordIndex), words.length - 1));
  return words.slice(safeStart).join(' ');
}

export {
  parseKaraokeSynthesizeResponse,
  parseMirrorPreferencesResponse,
  parseMirrorStateResponse,
} from './parsers.ts';
