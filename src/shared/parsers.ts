import type {
  KaraokeSynthesizeResponse,
  KaraokeWordTimestamp,
  MirrorErrorCode,
  MirrorFeatureToggle,
  MirrorPreferencesResponse,
  MirrorStateResponse,
  MirrorVoice,
  TtsEngineKind,
} from './contracts.ts';

const VALID_ENGINES = new Set<string>(['piper', 'kokoro', 'pocket', 'onecore', 'edge', 'sistema']);
const VALID_ERRORS = new Set<string>([
  'BACKEND_OFFLINE',
  'ENDPOINT_UNAVAILABLE',
  'PRIVACY_CLOUD_BLOCKED',
  'VOICE_UNAVAILABLE',
  'EMPTY_TEXT',
  'SYNTHESIS_ERROR',
  'INVALID_PAYLOAD',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseVoice(raw: unknown): MirrorVoice | null {
  if (!isRecord(raw)) return null;
  if (
    typeof raw.id !== 'string' ||
    typeof raw.nombre !== 'string' ||
    typeof raw.motor !== 'string' ||
    !VALID_ENGINES.has(raw.motor) ||
    typeof raw.idioma !== 'string' ||
    typeof raw.requiere_nube !== 'boolean' ||
    typeof raw.disponible !== 'boolean'
  ) {
    return null;
  }
  return {
    id: raw.id,
    nombre: raw.nombre,
    motor: raw.motor as TtsEngineKind,
    idioma: raw.idioma,
    requiere_nube: raw.requiere_nube,
    disponible: raw.disponible,
  };
}

function parseToggle(raw: unknown): MirrorFeatureToggle | null {
  if (!isRecord(raw) || typeof raw.activo !== 'boolean' || typeof raw.resumen !== 'string') {
    return null;
  }
  return { activo: raw.activo, resumen: raw.resumen };
}

function parseErrorCode(raw: unknown): MirrorErrorCode {
  return typeof raw === 'string' && VALID_ERRORS.has(raw)
    ? (raw as MirrorErrorCode)
    : 'INVALID_PAYLOAD';
}

export function parseMirrorStateResponse(raw: unknown): MirrorStateResponse | null {
  if (!isRecord(raw) || raw.ok !== true || raw.app !== 'LiraLoud') return null;
  if (
    typeof raw.version !== 'string' ||
    typeof raw.modo_privacidad !== 'boolean' ||
    typeof raw.voz_activa_id !== 'string' ||
    typeof raw.velocidad !== 'number' ||
    !Array.isArray(raw.voces)
  ) {
    return null;
  }
  const teatro = parseToggle(raw.teatro);
  const diccionario = parseToggle(raw.diccionario);
  if (!teatro || !diccionario) return null;

  const voces: MirrorVoice[] = [];
  for (const item of raw.voces) {
    const parsed = parseVoice(item);
    if (!parsed) return null;
    voces.push(parsed);
  }
  return {
    ok: true,
    app: 'LiraLoud',
    version: raw.version,
    modo_privacidad: raw.modo_privacidad,
    voz_activa_id: raw.voz_activa_id,
    velocidad: raw.velocidad,
    voces,
    teatro,
    diccionario,
  };
}

export function parseMirrorPreferencesResponse(raw: unknown): MirrorPreferencesResponse | null {
  if (!isRecord(raw)) return null;
  if (raw.ok === true) return parseMirrorStateResponse(raw);
  if (raw.ok === false && typeof raw.error === 'string') {
    return { ok: false, codigo: parseErrorCode(raw.codigo), error: raw.error };
  }
  return null;
}

export function parseKaraokeSynthesizeResponse(raw: unknown): KaraokeSynthesizeResponse | null {
  if (!isRecord(raw)) return null;
  if (raw.ok === false && typeof raw.error === 'string') {
    return { ok: false, codigo: parseErrorCode(raw.codigo), error: raw.error };
  }
  if (
    raw.ok !== true ||
    typeof raw.sesion_id !== 'string' ||
    typeof raw.segment_id !== 'string' ||
    typeof raw.audio_url !== 'string' ||
    (raw.audio_base64 !== undefined && typeof raw.audio_base64 !== 'string') ||
    (raw.mime_type !== 'audio/wav' && raw.mime_type !== 'audio/mpeg') ||
    typeof raw.duracion_s !== 'number' ||
    typeof raw.voz_usada_id !== 'string' ||
    typeof raw.teatro_aplicado !== 'boolean' ||
    typeof raw.diccionario_aplicado !== 'boolean' ||
    !Array.isArray(raw.palabras)
  ) {
    return null;
  }
  const palabras: KaraokeWordTimestamp[] = [];
  for (const p of raw.palabras) {
    if (
      !isRecord(p) ||
      typeof p.w !== 'string' ||
      typeof p.s !== 'number' ||
      typeof p.e !== 'number' ||
      typeof p.vIdx !== 'number' ||
      typeof p.sub_i !== 'number' ||
      typeof p.sub_t !== 'number'
    ) {
      return null;
    }
    palabras.push({ w: p.w, s: p.s, e: p.e, vIdx: p.vIdx, sub_i: p.sub_i, sub_t: p.sub_t });
  }
  return {
    ok: true,
    sesion_id: raw.sesion_id,
    segment_id: raw.segment_id,
    audio_url: raw.audio_url,
    audio_base64: raw.audio_base64,
    mime_type: raw.mime_type,
    duracion_s: raw.duracion_s,
    voz_usada_id: raw.voz_usada_id,
    teatro_aplicado: raw.teatro_aplicado,
    diccionario_aplicado: raw.diccionario_aplicado,
    palabras,
  };
}
