import type { KaraokeWordTimestamp } from '../shared/contracts.ts';

export interface VisualWordToken {
  readonly text: string;
  readonly isWord: boolean;
  readonly vIdx: number;
}

/**
 * Splits text into visual words and whitespace tokens preserving exact original text.
 * When tokens are joined via `.map(t => t.text).join('')`, the result equals the input.
 * Non-whitespace tokens receive sequential visual indices (vIdx: 0, 1, 2, ...).
 * Whitespace tokens have isWord: false and vIdx: -1.
 */
export function tokenizeVisualWords(text: string): readonly VisualWordToken[] {
  if (text.length === 0) {
    return [];
  }

  const tokens: VisualWordToken[] = [];
  const regex = /(\s+)|(\S+)/g;
  let wordIdx = 0;
  let match: RegExpExecArray | null = regex.exec(text);

  while (match !== null) {
    const raw = match[0];
    if (match[1] !== undefined) {
      // Whitespace token
      tokens.push({
        text: raw,
        isWord: false,
        vIdx: -1,
      });
    } else {
      // Word token
      tokens.push({
        text: raw,
        isWord: true,
        vIdx: wordIdx,
      });
      wordIdx += 1;
    }
    match = regex.exec(text);
  }

  return tokens;
}

/**
 * Returns the active visual word index for the given playback time in seconds.
 * - Empty timestamps return -1.
 * - If time is before the first timestamp, returns the first word's vIdx (or clamps cleanly).
 * - If time is within a timestamp interval [s, e], returns that timestamp's vIdx.
 * - Handles N:1 abbreviation sub-tokens (sharing the same vIdx).
 * - During inter-word gaps (after word i has ended but before word i+1 starts),
 *   retains the previous visual word index.
 * - If time is past the last timestamp, retains the last timestamp's vIdx.
 */
export function findActiveVisualWordIndex(
  palabras: readonly KaraokeWordTimestamp[],
  currentTimeSec: number
): number {
  if (palabras.length === 0) {
    return -1;
  }

  // Before first word starts: clamp to first word index
  const first = palabras[0];
  if (currentTimeSec < first.s) {
    return first.vIdx;
  }

  let lastSeenVIdx = first.vIdx;

  for (let i = 0; i < palabras.length; i += 1) {
    const p = palabras[i];
    if (currentTimeSec >= p.s && currentTimeSec <= p.e) {
      return p.vIdx;
    }
    if (currentTimeSec > p.e) {
      lastSeenVIdx = p.vIdx;
    } else if (currentTimeSec < p.s) {
      // Between previous word's end and current word's start (inter-word gap)
      return lastSeenVIdx;
    }
  }

  return lastSeenVIdx;
}

/**
 * Builds candidate audio URLs in preferential order:
 * Primary: direct audioUrl (e.g. backend loopback or CDN)
 * Fallback: data URI built from audioBase64 when available.
 */
export function buildAudioSources(
  audioUrl: string,
  audioBase64: string | undefined,
  mimeType: 'audio/wav' | 'audio/mpeg'
): readonly string[] {
  const sources: string[] = [audioUrl];
  if (audioBase64 !== undefined && audioBase64.length > 0) {
    sources.push(`data:${mimeType};base64,${audioBase64}`);
  }
  return sources;
}

/**
 * Finds the start time `s` of a target visual word in a segment's timestamps.
 * - Computes `localIdx = targetVisualWordIndex - (wordOffset ?? 0)`.
 * - If `localIdx < 0`, returns `null`.
 * - Finds the first entry in `palabras` where `p.vIdx === localIdx` and returns `p.s`, else `null`.
 */
export function findWordStartTime(
  palabras: readonly KaraokeWordTimestamp[],
  targetVisualWordIndex: number,
  wordOffset?: number
): number | null {
  const localIdx = targetVisualWordIndex - (wordOffset ?? 0);
  if (localIdx < 0) {
    return null;
  }
  for (let i = 0; i < palabras.length; i += 1) {
    const p = palabras[i];
    if (p.vIdx === localIdx) {
      return p.s;
    }
  }
  return null;
}

