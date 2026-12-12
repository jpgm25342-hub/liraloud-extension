import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildLegacySendMessage,
  evaluateVoicePrivacy,
  parseKaraokeSynthesizeResponse,
  parseMirrorPreferencesResponse,
  parseMirrorStateResponse,
} from '../src/shared/contracts.ts';
import { createExtensionApiClient } from '../src/shared/apiClient.ts';

const SAMPLE_STATE = {
  ok: true,
  app: 'LiraLoud',
  version: '3.0',
  modo_privacidad: true,
  voz_activa_id: 'piper_es_ar',
  velocidad: 1.1,
  voces: [
    {
      id: 'piper_es_ar',
      nombre: 'Piper Español (Local)',
      motor: 'piper',
      idioma: 'es-AR',
      requiere_nube: false,
      disponible: true,
    },
    {
      id: 'edge_es_elena',
      nombre: 'Edge Elena (Nube)',
      motor: 'edge',
      idioma: 'es-AR',
      requiere_nube: true,
      disponible: true,
    },
  ],
  teatro: { activo: true, resumen: 'Obra activa: 3 personajes' },
  diccionario: { activo: true, resumen: '28 abreviaturas activas' },
};

test('parseMirrorStateResponse validates valid mirror payload and rejects invalid payloads', () => {
  const parsed = parseMirrorStateResponse(SAMPLE_STATE);
  assert.ok(parsed);
  assert.equal(parsed.modo_privacidad, true);
  assert.equal(parsed.voces.length, 2);
  assert.equal(parsed.teatro.activo, true);
  assert.equal(parsed.diccionario.activo, true);

  assert.equal(parseMirrorStateResponse({ ok: true, app: 'Otro' }), null);
  assert.equal(parseMirrorStateResponse(null), null);
});

test('evaluateVoicePrivacy blocks cloud voice when privacy mode is enabled', () => {
  const localVoice = SAMPLE_STATE.voces[0];
  const cloudVoice = SAMPLE_STATE.voces[1];

  const blocked = evaluateVoicePrivacy(cloudVoice, true);
  assert.equal(blocked.blocked, true);
  assert.equal(blocked.code, 'PRIVACY_CLOUD_BLOCKED');

  const allowedLocal = evaluateVoicePrivacy(localVoice, true);
  assert.equal(allowedLocal.blocked, false);

  const allowedCloudOff = evaluateVoicePrivacy(cloudVoice, false);
  assert.equal(allowedCloudOff.blocked, false);
});

test('parseKaraokeSynthesizeResponse accepts audio_url and optional audio_base64 fallback', () => {
  const withFallback = parseKaraokeSynthesizeResponse({
    ok: true,
    sesion_id: 'sess-1',
    segment_id: 'seg-0',
    audio_url: 'http://127.0.0.1:54321/extension/karaoke/audio/tok123',
    audio_base64: 'UklGRg==',
    mime_type: 'audio/wav',
    duracion_s: 2.4,
    voz_usada_id: 'piper_es_ar',
    teatro_aplicado: true,
    diccionario_aplicado: true,
    palabras: [{ w: 'Hola', s: 0, e: 0.4, vIdx: 0, sub_i: 0, sub_t: 1 }],
  });
  assert.ok(withFallback && withFallback.ok);
  assert.equal(withFallback.audio_base64, 'UklGRg==');

  const privacyErr = parseKaraokeSynthesizeResponse({
    ok: false,
    codigo: 'PRIVACY_CLOUD_BLOCKED',
    error: 'Modo privacidad activo: voz en la nube bloqueada.',
  });
  assert.ok(privacyErr && !privacyErr.ok);
  assert.equal(privacyErr.codigo, 'PRIVACY_CLOUD_BLOCKED');
});

test('buildLegacySendMessage preserves legacy background.js enviar_url wire format', () => {
  const pageMsg = buildLegacySendMessage({
    url: 'https://example.com/doc.pdf',
    titulo: 'Documento',
    tabId: 42,
  });
  assert.deepEqual(pageMsg, {
    action: 'enviar_url',
    url: 'https://example.com/doc.pdf',
    titulo: 'Documento',
    tabId: 42,
  });

  const selMsg = buildLegacySendMessage({
    url: 'https://example.com/article',
    titulo: 'Artículo',
    tabId: 42,
    textoDirecto: 'Texto seleccionado para leer.',
  });
  assert.equal(selMsg.action, 'enviar_url');
  assert.equal(selMsg.titulo, 'Selección — Artículo');
  assert.equal(selMsg.textoDirecto, 'Texto seleccionado para leer.');
});

test('apiClient handles mirror state, 404 legacy fallback, and PRIVACY_CLOUD_BLOCKED', async () => {
  const clientOk = createExtensionApiClient({
    baseUrl: 'http://127.0.0.1:54321',
    fetchImpl: async () =>
      new Response(JSON.stringify(SAMPLE_STATE), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
  });
  const okRes = await clientOk.fetchMirrorState();
  assert.equal(okRes.ok, true);
  if (okRes.ok) {
    assert.equal(okRes.state.voz_activa_id, 'piper_es_ar');
  }

  const clientLegacy = createExtensionApiClient({
    baseUrl: 'http://127.0.0.1:54321',
    fetchImpl: async () => new Response('Not Found', { status: 404 }),
  });
  const legacyRes = await clientLegacy.fetchMirrorState();
  assert.equal(legacyRes.ok, false);
  if (!legacyRes.ok) {
    assert.equal(legacyRes.codigo, 'ENDPOINT_UNAVAILABLE');
  }

  const clientPrivacy = createExtensionApiClient({
    baseUrl: 'http://127.0.0.1:54321',
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          ok: false,
          codigo: 'PRIVACY_CLOUD_BLOCKED',
          error: 'Modo privacidad bloquea voces cloud.',
        }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      ),
  });
  const prefRes = await clientPrivacy.updateMirrorPreferences({ voz_id: 'edge_es_elena' });
  const parsedPref = parseMirrorPreferencesResponse(prefRes);
  assert.ok(parsedPref && !parsedPref.ok);
  assert.equal(parsedPref.codigo, 'PRIVACY_CLOUD_BLOCKED');
});
