import assert from 'node:assert/strict';
import test from 'node:test';
import { createExtensionApiClient } from '../src/shared/apiClient.ts';
import {
  sliceTextFromWord,
  type BackgroundToContentMessage,
  type KaraokeSynthesizeResponse,
  type KaraokeTabStatus,
} from '../src/shared/contracts.ts';
import {
  buildAudioSources,
  findActiveVisualWordIndex,
  findWordStartTime,
  tokenizeVisualWords,
} from '../src/content/timing.ts';
import { createKaraokeCoordinator } from '../src/background/karaokeCoordinator.ts';

test('findActiveVisualWordIndex maps timestamps including N:1 abbreviation sub-tokens', () => {
  const palabras = [
    { w: 'Señor', s: 0.0, e: 0.3, vIdx: 0, sub_i: 0, sub_t: 2 },
    { w: 'Doctor', s: 0.3, e: 0.6, vIdx: 0, sub_i: 1, sub_t: 2 },
    { w: 'Hamlet', s: 0.7, e: 1.1, vIdx: 1, sub_i: 0, sub_t: 1 },
    { w: 'habla', s: 1.15, e: 1.5, vIdx: 2, sub_i: 0, sub_t: 1 },
  ];

  assert.equal(findActiveVisualWordIndex(palabras, 0.15), 0);
  assert.equal(findActiveVisualWordIndex(palabras, 0.45), 0);
  assert.equal(findActiveVisualWordIndex(palabras, 0.65), 0); // gap retains previous visual word
  assert.equal(findActiveVisualWordIndex(palabras, 0.85), 1);
  assert.equal(findActiveVisualWordIndex(palabras, 1.4), 2);
  assert.equal(findActiveVisualWordIndex([], 0.5), -1);
});

test('tokenizeVisualWords splits words and whitespace preserving exact visual indices', () => {
  const tokens = tokenizeVisualWords('  Sr.   Hamlet\nsaluda. ');
  const words = tokens.filter((t) => t.isWord);
  assert.deepEqual(
    words.map((w) => [w.text, w.vIdx]),
    [
      ['Sr.', 0],
      ['Hamlet', 1],
      ['saluda.', 2],
    ]
  );
  assert.equal(tokens.map((t) => t.text).join(''), '  Sr.   Hamlet\nsaluda. ');
});

test('buildAudioSources prefers audioUrl and adds data-URI fallback when audioBase64 exists', () => {
  const withFallback = buildAudioSources(
    'http://127.0.0.1:54321/extension/karaoke/audio/abc12345',
    'UklGRg==',
    'audio/wav'
  );
  assert.deepEqual(withFallback, [
    'http://127.0.0.1:54321/extension/karaoke/audio/abc12345',
    'data:audio/wav;base64,UklGRg==',
  ]);

  const urlOnly = buildAudioSources(
    'http://127.0.0.1:54321/extension/karaoke/audio/abc12345',
    undefined,
    'audio/wav'
  );
  assert.deepEqual(urlOnly, ['http://127.0.0.1:54321/extension/karaoke/audio/abc12345']);
});

test('apiClient.synthesizeKaraokeSegment parses valid payload and 403 PRIVACY_CLOUD_BLOCKED', async () => {
  const okClient = createExtensionApiClient({
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          ok: true,
          sesion_id: 's-1',
          segment_id: 'seg-0',
          audio_url: 'http://127.0.0.1:54321/extension/karaoke/audio/tok12345',
          audio_base64: 'UklGRg==',
          mime_type: 'audio/wav',
          duracion_s: 1.2,
          voz_usada_id: 'Local-es',
          teatro_aplicado: false,
          diccionario_aplicado: true,
          palabras: [{ w: 'Hola', s: 0, e: 0.5, vIdx: 0, sub_i: 0, sub_t: 1 }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      ),
  });
  const okRes = await okClient.synthesizeKaraokeSegment({
    sesion_id: 's-1',
    url: 'https://example.com',
    titulo: 'Test',
    segmento: { segment_id: 'seg-0', index: 0, texto: 'Hola' },
  });
  assert.equal(okRes.ok, true);
  if (okRes.ok) assert.equal(okRes.audio_base64, 'UklGRg==');

  const blockedClient = createExtensionApiClient({
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          ok: false,
          codigo: 'PRIVACY_CLOUD_BLOCKED',
          error: 'Voz cloud bloqueada.',
        }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      ),
  });
  const blockedRes = await blockedClient.synthesizeKaraokeSegment({
    sesion_id: 's-2',
    url: 'https://example.com',
    titulo: 'Test',
    segmento: { segment_id: 'seg-0', index: 0, texto: 'Hola' },
  });
  assert.equal(blockedRes.ok, false);
  if (!blockedRes.ok) assert.equal(blockedRes.codigo, 'PRIVACY_CLOUD_BLOCKED');
});

test('karaokeCoordinator extracts segments, prefetches next, advances on end, and handles privacy block', async () => {
  const sentToTab: BackgroundToContentMessage[] = [];
  const broadcasts: KaraokeTabStatus[] = [];
  const synthCalls: string[] = [];
  let blockNext = false;

  const coordinator = createKaraokeCoordinator({
    ensureInjected: async () => true,
    sendToTab: async (_tabId, msg) => {
      sentToTab.push(msg);
      if (msg.tipo === 'CS_EXTRACT_SEGMENTS') {
        return {
          ok: true,
          titulo: 'Artículo',
          url: 'https://example.com/art',
          segments: [
            { segment_id: 'seg-0', index: 0, texto: 'Primer párrafo.' },
            { segment_id: 'seg-1', index: 1, texto: 'Segundo párrafo.' },
          ],
        };
      }
      return { ok: true };
    },
    synthesize: async (req): Promise<KaraokeSynthesizeResponse> => {
      synthCalls.push(req.segmento.segment_id);
      if (blockNext) {
        return {
          ok: false,
          codigo: 'PRIVACY_CLOUD_BLOCKED',
          error: 'Modo privacidad bloquea voz cloud.',
        };
      }
      return {
        ok: true,
        sesion_id: req.sesion_id,
        segment_id: req.segmento.segment_id,
        audio_url: `http://127.0.0.1:54321/extension/karaoke/audio/${req.segmento.segment_id}`,
        audio_base64: 'UklGRg==',
        mime_type: 'audio/wav',
        duracion_s: 1.0,
        voz_usada_id: 'Local-es',
        teatro_aplicado: false,
        diccionario_aplicado: true,
        palabras: [{ w: 'Primer', s: 0, e: 0.4, vIdx: 0, sub_i: 0, sub_t: 1 }],
      };
    },
    broadcastStatus: (status) => broadcasts.push(status),
  });

  const started = await coordinator.start(7, 'pagina');
  assert.equal(started.ok, true);
  assert.ok(sentToTab.some((m) => m.tipo === 'CS_PLAY_SEGMENT' && m.segmentId === 'seg-0'));
  assert.ok(synthCalls.includes('seg-0'));
  assert.ok(synthCalls.includes('seg-1')); // prefetched

  const play0 = sentToTab.find((m) => m.tipo === 'CS_PLAY_SEGMENT');
  assert.ok(play0 && play0.tipo === 'CS_PLAY_SEGMENT');
  await coordinator.onSegmentEnded(7, play0.sesionId, 'seg-0');
  assert.ok(sentToTab.some((m) => m.tipo === 'CS_PLAY_SEGMENT' && m.segmentId === 'seg-1'));

  await coordinator.stop(7);
  assert.equal(coordinator.getStatus(7).estado, 'idle');

  blockNext = true;
  const blocked = await coordinator.start(7, 'pagina');
  assert.equal(blocked.ok, false);
  assert.equal(broadcasts.at(-1)?.errorCodigo, 'PRIVACY_CLOUD_BLOCKED');
});

test('sliceTextFromWord and findWordStartTime support jumping to a specific word', () => {
  assert.equal(sliceTextFromWord('Uno dos tres cuatro', 2), 'tres cuatro');
  assert.equal(sliceTextFromWord('Uno dos', 0), 'Uno dos');
  assert.equal(sliceTextFromWord('Uno dos', 99), 'dos');

  const palabras = [
    { w: 'tres', s: 0.0, e: 0.4, vIdx: 0, sub_i: 0, sub_t: 1 },
    { w: 'cuatro', s: 0.45, e: 0.9, vIdx: 1, sub_i: 0, sub_t: 1 },
  ];
  assert.equal(findWordStartTime(palabras, 3, 2), 0.45);
  assert.equal(findWordStartTime(palabras, 1, 2), null);
});

test('karaokeCoordinator supports jumpTo word, prev, next, and openHud', async () => {
  const sentToTab: BackgroundToContentMessage[] = [];
  const synthTexts: string[] = [];

  const coordinator = createKaraokeCoordinator({
    ensureInjected: async () => true,
    sendToTab: async (_tabId, msg) => {
      sentToTab.push(msg);
      if (msg.tipo === 'CS_EXTRACT_SEGMENTS') {
        return {
          ok: true,
          titulo: 'Artículo',
          url: 'https://example.com/art',
          segments: [
            { segment_id: 'seg-0', index: 0, texto: 'Uno dos tres cuatro' },
            { segment_id: 'seg-1', index: 1, texto: 'Cinco seis siete' },
          ],
        };
      }
      return { ok: true };
    },
    synthesize: async (req): Promise<KaraokeSynthesizeResponse> => {
      synthTexts.push(req.segmento.texto);
      return {
        ok: true,
        sesion_id: req.sesion_id,
        segment_id: req.segmento.segment_id,
        audio_url: `http://127.0.0.1:54321/extension/karaoke/audio/${req.segmento.segment_id}`,
        audio_base64: 'UklGRg==',
        mime_type: 'audio/wav',
        duracion_s: 1.0,
        voz_usada_id: 'Local-es',
        teatro_aplicado: false,
        diccionario_aplicado: true,
        palabras: [{ w: 'tres', s: 0, e: 0.4, vIdx: 0, sub_i: 0, sub_t: 1 }],
      };
    },
    broadcastStatus: () => undefined,
  });

  const opened = await coordinator.openHud(9);
  assert.equal(opened.ok, true);
  assert.ok(sentToTab.some((m) => m.tipo === 'CS_OPEN_HUD'));

  const jumped = await coordinator.jumpTo(9, 0, 2);
  assert.equal(jumped.ok, true);
  assert.equal(synthTexts[0], 'tres cuatro');
  const playJump = sentToTab.find((m) => m.tipo === 'CS_PLAY_SEGMENT');
  assert.ok(playJump && playJump.tipo === 'CS_PLAY_SEGMENT');
  assert.equal(playJump.wordOffset, 2);

  const nextRes = await coordinator.next(9);
  assert.equal(nextRes.ok, true);
  assert.equal(coordinator.getStatus(9).segmentIndex, 1);

  const prevRes = await coordinator.prev(9);
  assert.equal(prevRes.ok, true);
  assert.equal(coordinator.getStatus(9).segmentIndex, 0);
});

test('jumpTo halts audio immediately, aborts prior synthesis signal, and ignores superseded epoch', async () => {
  const sentToTab: BackgroundToContentMessage[] = [];
  const signals: AbortSignal[] = [];

  const coordinator = createKaraokeCoordinator({
    ensureInjected: async () => true,
    sendToTab: async (_tabId, msg) => {
      sentToTab.push(msg);
      if (msg.tipo === 'CS_EXTRACT_SEGMENTS') {
        return {
          ok: true,
          titulo: 'Test',
          url: 'https://example.com',
          segments: [
            { segment_id: 'seg-0', index: 0, texto: 'Uno dos tres' },
            { segment_id: 'seg-1', index: 1, texto: 'Cuatro cinco seis' },
          ],
        };
      }
      return { ok: true };
    },
    synthesize: async (req, signal): Promise<KaraokeSynthesizeResponse> => {
      if (signal) signals.push(signal);
      await new Promise((resolve) => setTimeout(resolve, 20));
      return {
        ok: true,
        sesion_id: req.sesion_id,
        segment_id: req.segmento.segment_id,
        audio_url: `http://127.0.0.1:54321/audio/${req.segmento.segment_id}`,
        mime_type: 'audio/wav',
        duracion_s: 1.0,
        voz_usada_id: 'Local-es',
        teatro_aplicado: false,
        diccionario_aplicado: false,
        palabras: [],
      };
    },
    broadcastStatus: () => undefined,
  });

  // Inicializar la sesión primero
  await coordinator.openHud(10);
  sentToTab.length = 0;
  signals.length = 0;

  // Empezar a reproducir seg-0 para que la síntesis de p1 esté en vuelo
  const p1 = coordinator.jumpTo(10, 0, 0);
  // Esperar un tick de event loop para que executeSegmentPlayback llame a synthesize con el signal de p1
  await new Promise((resolve) => setTimeout(resolve, 5));
  // Luego p2 llama a bumpEpochAndCancel que aborta el signal de p1
  const p2 = coordinator.jumpTo(10, 1, 0);

  await Promise.all([p1, p2]);

  const haltMsgs = sentToTab.filter((m) => m.tipo === 'CS_HALT_AUDIO');
  assert.ok(haltMsgs.length >= 2, 'Should have sent CS_HALT_AUDIO on each jumpTo');
  assert.ok(signals.length >= 2, 'Should have received signals');
  assert.equal(signals[0]?.aborted, true, 'First signal should be aborted');

  const playMsgs = sentToTab.filter((m) => m.tipo === 'CS_PLAY_SEGMENT');
  assert.equal(playMsgs.length, 1, 'Only non-aborted epoch should play');
  if (playMsgs[0] && playMsgs[0].tipo === 'CS_PLAY_SEGMENT') {
    assert.equal(playMsgs[0].segmentId, 'seg-1');
  }
});

test('onPreferencesUpdated while playing queries CS_GET_STATUS, halts audio, and resynthesizes from live visual word', async () => {
  const sentToTab: BackgroundToContentMessage[] = [];
  const synthCalls: { text: string; wordIndex?: number }[] = [];

  const coordinator = createKaraokeCoordinator({
    ensureInjected: async () => true,
    sendToTab: async (_tabId, msg) => {
      sentToTab.push(msg);
      if (msg.tipo === 'CS_EXTRACT_SEGMENTS') {
        return {
          ok: true,
          titulo: 'Test',
          url: 'https://example.com',
          segments: [
            { segment_id: 'seg-0', index: 0, texto: 'Palabra1 Palabra2 Palabra3 Palabra4' },
          ],
        };
      }
      if (msg.tipo === 'CS_GET_STATUS') {
        return {
          tabId: 11,
          sesionId: 's-11',
          estado: 'playing',
          segmentIndex: 0,
          totalSegments: 1,
          currentVisualWordIndex: 2,
        };
      }
      return { ok: true };
    },
    synthesize: async (req): Promise<KaraokeSynthesizeResponse> => {
      synthCalls.push({ text: req.segmento.texto });
      return {
        ok: true,
        sesion_id: req.sesion_id,
        segment_id: req.segmento.segment_id,
        audio_url: 'http://127.0.0.1:54321/audio/seg-0',
        mime_type: 'audio/wav',
        duracion_s: 1.0,
        voz_usada_id: 'Local-es',
        teatro_aplicado: false,
        diccionario_aplicado: false,
        palabras: [],
      };
    },
    broadcastStatus: () => undefined,
  });

  await coordinator.start(11, 'pagina');
  assert.equal(synthCalls.length, 1);
  assert.equal(synthCalls[0]?.text, 'Palabra1 Palabra2 Palabra3 Palabra4');

  await coordinator.onPreferencesUpdated(11);

  assert.ok(sentToTab.some((m) => m.tipo === 'CS_GET_STATUS'));
  assert.ok(sentToTab.some((m) => m.tipo === 'CS_HALT_AUDIO'));
  assert.equal(synthCalls.length, 2);
  assert.equal(synthCalls[1]?.text, 'Palabra3 Palabra4');
});

test('onPreferencesUpdated while paused sets needsResynthOnResume and resynthesizes upon resume', async () => {
  const synthCalls: string[] = [];

  const coordinator = createKaraokeCoordinator({
    ensureInjected: async () => true,
    sendToTab: async (_tabId, msg) => {
      if (msg.tipo === 'CS_EXTRACT_SEGMENTS') {
        return {
          ok: true,
          titulo: 'Test',
          url: 'https://example.com',
          segments: [
            { segment_id: 'seg-0', index: 0, texto: 'Hola mundo cruel y bello' },
          ],
        };
      }
      if (msg.tipo === 'CS_GET_STATUS') {
        return {
          tabId: 12,
          sesionId: 's-12',
          estado: 'paused',
          segmentIndex: 0,
          totalSegments: 1,
          currentVisualWordIndex: 1,
        };
      }
      return { ok: true };
    },
    synthesize: async (req): Promise<KaraokeSynthesizeResponse> => {
      synthCalls.push(req.segmento.texto);
      return {
        ok: true,
        sesion_id: req.sesion_id,
        segment_id: req.segmento.segment_id,
        audio_url: 'http://127.0.0.1:54321/audio/seg-0',
        mime_type: 'audio/wav',
        duracion_s: 1.0,
        voz_usada_id: 'Local-es',
        teatro_aplicado: false,
        diccionario_aplicado: false,
        palabras: [],
      };
    },
    broadcastStatus: () => undefined,
  });

  await coordinator.start(12, 'pagina');
  await coordinator.pause(12);
  assert.equal(synthCalls.length, 1);

  await coordinator.onPreferencesUpdated(12);
  // Still 1 synth call because it's paused
  assert.equal(synthCalls.length, 1);

  // When resuming, it should re-synthesize from word 1
  await coordinator.resume(12);
  assert.equal(synthCalls.length, 2);
  assert.equal(synthCalls[1], 'mundo cruel y bello');
});

test('pause during loading aborts in-flight synthesis, prevents stale CS_PLAY_SEGMENT, and resume re-synthesizes cleanly', async () => {
  const sentToTab: BackgroundToContentMessage[] = [];
  const synthSignals: AbortSignal[] = [];
  const synthCalls: string[] = [];
  let finishSynthesis: (() => void) | null = null;

  const coordinator = createKaraokeCoordinator({
    ensureInjected: async () => true,
    sendToTab: async (_tabId, msg) => {
      sentToTab.push(msg);
      if (msg.tipo === 'CS_EXTRACT_SEGMENTS') {
        return {
          ok: true,
          titulo: 'Test',
          url: 'https://example.com',
          segments: [
            { segment_id: 'seg-0', index: 0, texto: 'Texto largo en síntesis' },
          ],
        };
      }
      return { ok: true };
    },
    synthesize: async (req, signal): Promise<KaraokeSynthesizeResponse> => {
      if (signal) synthSignals.push(signal);
      synthCalls.push(req.segmento.texto);
      await new Promise<void>((resolve) => {
        finishSynthesis = resolve;
      });
      return {
        ok: true,
        sesion_id: req.sesion_id,
        segment_id: req.segmento.segment_id,
        audio_url: 'http://127.0.0.1:54321/audio/seg-0',
        mime_type: 'audio/wav',
        duracion_s: 1.0,
        voz_usada_id: 'Local-es',
        teatro_aplicado: false,
        diccionario_aplicado: false,
        palabras: [],
      };
    },
    broadcastStatus: () => undefined,
  });

  const startPromise = coordinator.start(20, 'pagina');
  await new Promise((resolve) => setTimeout(resolve, 5));

  assert.equal(coordinator.getStatus(20).estado, 'loading');
  assert.equal(synthCalls.length, 1);
  assert.equal(synthSignals[0]?.aborted, false);

  // Pausar durante 'loading'
  await coordinator.pause(20);
  assert.equal(coordinator.getStatus(20).estado, 'paused');
  assert.equal(synthSignals[0]?.aborted, true);
  assert.ok(sentToTab.some((m) => m.tipo === 'CS_PAUSE'));

  // Liberar la síntesis que estaba en vuelo
  if (finishSynthesis) (finishSynthesis as () => void)();
  await startPromise;

  // Ningún CS_PLAY_SEGMENT debe haberse emitido después de la pausa
  assert.equal(sentToTab.some((m) => m.tipo === 'CS_PLAY_SEGMENT'), false);

  // Reanudar debe re-sintetizar limpiamente
  const resumePromise = coordinator.resume(20);
  await new Promise((resolve) => setTimeout(resolve, 5));
  assert.equal(synthCalls.length, 2);
  if (finishSynthesis) (finishSynthesis as () => void)();
  await resumePromise;

  assert.equal(coordinator.getStatus(20).estado, 'playing');
  assert.ok(sentToTab.some((m) => m.tipo === 'CS_PLAY_SEGMENT'));
});

test('jumpTo sends CS_HALT_AUDIO strictly BEFORE CS_PLAY_SEGMENT', async () => {
  const sentToTab: BackgroundToContentMessage[] = [];

  const coordinator = createKaraokeCoordinator({
    ensureInjected: async () => true,
    sendToTab: async (_tabId, msg) => {
      sentToTab.push(msg);
      if (msg.tipo === 'CS_EXTRACT_SEGMENTS') {
        return {
          ok: true,
          titulo: 'Test',
          url: 'https://example.com',
          segments: [
            { segment_id: 'seg-0', index: 0, texto: 'Párrafo uno' },
            { segment_id: 'seg-1', index: 1, texto: 'Párrafo dos' },
          ],
        };
      }
      return { ok: true };
    },
    synthesize: async (req): Promise<KaraokeSynthesizeResponse> => {
      return {
        ok: true,
        sesion_id: req.sesion_id,
        segment_id: req.segmento.segment_id,
        audio_url: `http://127.0.0.1:54321/audio/${req.segmento.segment_id}`,
        mime_type: 'audio/wav',
        duracion_s: 1.0,
        voz_usada_id: 'Local-es',
        teatro_aplicado: false,
        diccionario_aplicado: false,
        palabras: [],
      };
    },
    broadcastStatus: () => undefined,
  });

  await coordinator.openHud(21);
  sentToTab.length = 0;

  await coordinator.jumpTo(21, 1, 0);

  const haltIndex = sentToTab.findIndex((m) => m.tipo === 'CS_HALT_AUDIO');
  const playIndex = sentToTab.findIndex((m) => m.tipo === 'CS_PLAY_SEGMENT');

  assert.ok(haltIndex !== -1, 'CS_HALT_AUDIO was sent');
  assert.ok(playIndex !== -1, 'CS_PLAY_SEGMENT was sent');
  assert.ok(haltIndex < playIndex, `CS_HALT_AUDIO (${haltIndex}) must precede CS_PLAY_SEGMENT (${playIndex})`);
});

test('refreshSegments replaces session.segments, clears prefetchMap, and synthesizes new translated text', async () => {
  const sentToTab: BackgroundToContentMessage[] = [];
  const synthTexts: string[] = [];

  const coordinator = createKaraokeCoordinator({
    ensureInjected: async () => true,
    sendToTab: async (_tabId, msg) => {
      sentToTab.push(msg);
      if (msg.tipo === 'CS_EXTRACT_SEGMENTS') {
        return {
          ok: true,
          titulo: 'Original English',
          url: 'https://example.com/en',
          segments: [
            { segment_id: 'seg-0', index: 0, texto: 'Hello world.' },
            { segment_id: 'seg-1', index: 1, texto: 'Goodbye world.' },
          ],
        };
      }
      return { ok: true };
    },
    synthesize: async (req): Promise<KaraokeSynthesizeResponse> => {
      synthTexts.push(req.segmento.texto);
      return {
        ok: true,
        sesion_id: req.sesion_id,
        segment_id: req.segmento.segment_id,
        audio_url: `http://127.0.0.1:54321/audio/${req.segmento.segment_id}`,
        mime_type: 'audio/wav',
        duracion_s: 1.0,
        voz_usada_id: 'Local-es',
        teatro_aplicado: false,
        diccionario_aplicado: false,
        palabras: [],
      };
    },
    broadcastStatus: () => undefined,
  });

  await coordinator.start(22, 'pagina');
  assert.equal(synthTexts[0], 'Hello world.');

  // Simular traducción en vivo por navegador (inglés -> español)
  const translatedSegments = [
    { segment_id: 'seg-trans-0', index: 0, texto: 'Hola mundo traducido.' },
    { segment_id: 'seg-trans-1', index: 1, texto: 'Adiós mundo traducido.' },
  ];

  await coordinator.refreshSegments(22, translatedSegments, 'Página traducida', 'https://example.com/en');

  // Debe haber reiniciado la reproducción con el texto traducido al español
  assert.equal(synthTexts[2], 'Hola mundo traducido.');
  assert.equal(coordinator.getStatus(22).totalSegments, 2);

  // Probar que jumpTo con freshSegments también reemplaza los segmentos
  const newerSegments = [
    { segment_id: 'seg-fresh-0', index: 0, texto: 'Texto fresco 0' },
    { segment_id: 'seg-fresh-1', index: 1, texto: 'Texto fresco 1' },
  ];
  await coordinator.jumpTo(22, 1, 0, newerSegments);
  assert.equal(synthTexts.at(-1), 'Texto fresco 1');
  assert.equal(coordinator.getStatus(22).segmentIndex, 1);
});



