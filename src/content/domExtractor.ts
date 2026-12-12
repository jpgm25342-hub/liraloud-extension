import type { KaraokeTextSegment } from '../shared/contracts.ts';
import { tokenizeVisualWords } from './timing.ts';

const EXCLUDED_TAGS = new Set([
  'SCRIPT', 'STYLE', 'NOSCRIPT', 'NAV', 'HEADER', 'FOOTER',
  'ASIDE', 'IFRAME', 'SVG', 'TEXTAREA', 'INPUT', 'BUTTON', 'SELECT',
]);
const BLOCK_TAGS = new Set([
  'P', 'DIV', 'ARTICLE', 'SECTION', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
  'LI', 'BLOCKQUOTE', 'PRE', 'TABLE', 'TR', 'TD', 'TH',
]);
const MAX_SEGMENT_CHARS = 400;
const PUNCTUATION_SPLIT_CHARS = 300;
const SENTENCE_END_REGEX = /[.!?]$/;

interface SavedTextNode {
  readonly originalText: string;
  readonly insertedNodes: readonly Node[];
  readonly placeholder: Comment;
}

let savedModifications: SavedTextNode[] = [];

function hasExcludedAncestor(node: Node, root: Node): boolean {
  let curr: Node | null = node.parentNode;
  while (curr !== null && curr !== root) {
    if (curr.nodeType === Node.ELEMENT_NODE) {
      const el = curr as Element;
      if (
        el.id === 'liraloud-floating-hud-host' ||
        EXCLUDED_TAGS.has(el.tagName.toUpperCase()) ||
        el.getAttribute('aria-hidden') === 'true'
      ) {
        return true;
      }
    }
    curr = curr.parentNode;
  }
  return false;
}

export function restoreDom(): void {
  for (let i = savedModifications.length - 1; i >= 0; i -= 1) {
    const item = savedModifications[i];
    const liveText = item.insertedNodes.map((n) => n.textContent ?? '').join('');
    for (const node of item.insertedNodes) if (node.parentNode) node.parentNode.removeChild(node);
    if (item.placeholder.parentNode) {
      const restored = liveText.length > 0 ? liveText : item.originalText;
      item.placeholder.parentNode.replaceChild(document.createTextNode(restored), item.placeholder);
    }
  }
  savedModifications = [];
}

function findReadRoot(): Element {
  const candidate = document.querySelector('article, main, [role="main"]');
  return candidate?.textContent && candidate.textContent.trim().length > 50 ? candidate : document.body;
}

interface RawTextUnit {
  readonly textNode: Text;
  readonly text: string;
}

function collectTextNodes(root: Node, range?: Range): readonly RawTextUnit[] {
  const units: RawTextUnit[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node: Node): number {
      if (!node.textContent || node.textContent.trim().length === 0) return NodeFilter.FILTER_REJECT;
      if (hasExcludedAncestor(node, root)) return NodeFilter.FILTER_REJECT;
      if (range) {
        try { if (!range.intersectsNode(node)) return NodeFilter.FILTER_REJECT; } catch { return NodeFilter.FILTER_REJECT; }
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  let current = walker.nextNode();
  while (current !== null) {
    if (current.nodeType === Node.TEXT_NODE) {
      const textNode = current as Text;
      const text = textNode.textContent ?? '';
      if (text.length > 0) units.push({ textNode, text });
    }
    current = walker.nextNode();
  }
  return units;
}

interface TextGroup {
  readonly nodes: readonly Text[];
}

function groupTextUnits(units: readonly RawTextUnit[]): readonly TextGroup[] {
  const groups: TextGroup[] = [];
  let currentNodes: Text[] = [];
  let lastBlock: Element | null = null;

  for (const unit of units) {
    let parentBlock: Element | null = unit.textNode.parentElement;
    while (parentBlock && !BLOCK_TAGS.has(parentBlock.tagName.toUpperCase())) {
      parentBlock = parentBlock.parentElement;
    }
    if (lastBlock !== null && parentBlock !== lastBlock && currentNodes.length > 0) {
      groups.push({ nodes: currentNodes });
      currentNodes = [];
    }
    lastBlock = parentBlock;
    currentNodes.push(unit.textNode);
  }
  if (currentNodes.length > 0) groups.push({ nodes: currentNodes });
  return groups;
}

export interface ExtractedPageResult {
  readonly titulo: string;
  readonly url: string;
  readonly segments: readonly KaraokeTextSegment[];
}

export function extractAndPrepareSegments(origen: 'pagina' | 'seleccion'): ExtractedPageResult {
  restoreDom();
  lastExtractedLang = document.documentElement.lang || '';
  const titulo = document.title || 'Página Web';
  const url = window.location.href;
  let units: readonly RawTextUnit[] = [];

  if (origen === 'seleccion') {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
      const range = sel.getRangeAt(0);
      const common = range.commonAncestorContainer;
      const root = common.nodeType === Node.ELEMENT_NODE ? (common as Element) : common.parentElement ?? document.body;
      units = collectTextNodes(root, range);
    }
  }

  if (units.length === 0) units = collectTextNodes(findReadRoot());

  const groups = groupTextUnits(units);
  const segments: KaraokeTextSegment[] = [];

  let chunkWords: string[] = [];
  let chunkCharLen = 0;
  let currentSegIndex = 0;
  let currentVIdx = 0;

  function finalizeCurrentChunk(): void {
    if (chunkWords.length === 0) return;
    const segText = chunkWords.join(' ');
    segments.push({
      segment_id: `seg-${currentSegIndex}`,
      index: currentSegIndex,
      texto: segText,
    });
    currentSegIndex += 1;
    currentVIdx = 0;
    chunkWords = [];
    chunkCharLen = 0;
  }

  for (const group of groups) {
    for (const textNode of group.nodes) {
      const origText = textNode.textContent ?? '';
      const tokens = tokenizeVisualWords(origText);
      const parent = textNode.parentNode;
      if (tokens.length === 0 || !parent) continue;

      const placeholder = document.createComment(`ll-kw-seg-${currentSegIndex}`);
      parent.replaceChild(placeholder, textNode);
      const insertedNodes: Node[] = [];

      for (const token of tokens) {
        if (!token.isWord) {
          const spaceNode = document.createTextNode(token.text);
          parent.insertBefore(spaceNode, placeholder);
          insertedNodes.push(spaceNode);
          continue;
        }

        const wordText = token.text;
        const projectedLen = chunkCharLen === 0 ? wordText.length : chunkCharLen + 1 + wordText.length;
        const lastWord = chunkWords.length > 0 ? chunkWords[chunkWords.length - 1] : '';
        const prevEndedWithPunct = SENTENCE_END_REGEX.test(lastWord);

        const exceedsMax = projectedLen > MAX_SEGMENT_CHARS;
        const exceedsPunct = projectedLen > PUNCTUATION_SPLIT_CHARS && prevEndedWithPunct;

        if (chunkWords.length > 0 && (exceedsMax || exceedsPunct)) {
          finalizeCurrentChunk();
        }

        const span = document.createElement('span');
        span.className = 'liraloud-kw';
        span.setAttribute('data-ll-seg', `seg-${currentSegIndex}`);
        span.setAttribute('data-ll-vidx', String(currentVIdx));
        span.textContent = wordText;
        parent.insertBefore(span, placeholder);
        insertedNodes.push(span);

        chunkWords.push(wordText);
        chunkCharLen = chunkWords.length === 1 ? wordText.length : chunkCharLen + 1 + wordText.length;
        currentVIdx += 1;
      }

      savedModifications.push({ originalText: origText, insertedNodes, placeholder });
    }

    // Finalize any non-empty chunk at the end of each block group
    finalizeCurrentChunk();
  }

  return { titulo, url, segments };
}

let lastExtractedLang = '';

export function hasDomTextChanged(cachedSegments: readonly KaraokeTextSegment[]): boolean {
  if (cachedSegments.length === 0) return false;

  const currentLang = document.documentElement.lang || '';
  const htmlClass = document.documentElement.className || '';
  const isTranslatedClass = htmlClass.includes('translated-') || document.body?.className.includes('translated-');

  if (lastExtractedLang && currentLang && currentLang !== lastExtractedLang) {
    return true;
  }
  if (isTranslatedClass && (!lastExtractedLang || lastExtractedLang === '')) {
    return true;
  }

  const sampleSpans = document.querySelectorAll<HTMLElement>('.liraloud-kw[data-ll-seg]');
  if (sampleSpans.length === 0) return true;

  // Fast check: sample first few spans against the first cached segment
  const firstSeg = cachedSegments[0];
  if (firstSeg && sampleSpans.length > 0) {
    const firstSpanWord = sampleSpans[0].textContent?.trim() ?? '';
    const firstSegWord = firstSeg.texto.trim().split(/\s+/)[0] ?? '';
    if (firstSpanWord && firstSegWord && firstSpanWord !== firstSegWord) {
      return true;
    }
  }

  return false;
}

export function findNearestWordSpan(
  target: EventTarget | null,
  clientX: number,
  clientY: number
): HTMLElement | null {
  if (!target) return null;
  const targetEl = (target as Node).nodeType === Node.ELEMENT_NODE
    ? (target as HTMLElement)
    : (target as Node).parentElement;
  if (!targetEl) return null;

  const direct = targetEl.closest<HTMLElement>('.liraloud-kw');
  if (direct) return direct;

  const readableBlock = targetEl.closest<HTMLElement>(
    'p, h1, h2, h3, h4, h5, h6, li, blockquote, td, dd, article, section, main, div'
  );
  if (!readableBlock) return null;

  if (
    readableBlock.id === 'liraloud-floating-hud-host' ||
    readableBlock.closest('#liraloud-floating-hud-host') ||
    readableBlock.closest('button, input, textarea, select, nav, header, footer')
  ) {
    return null;
  }

  const spans = readableBlock.querySelectorAll<HTMLElement>('.liraloud-kw');
  if (spans.length === 0 || spans.length > 600) return null;

  let bestSpan: HTMLElement | null = null;
  let minScore = Infinity;

  for (let i = 0; i < spans.length; i += 1) {
    const span = spans[i];
    const r = span.getBoundingClientRect();
    const dy = clientY < r.top ? r.top - clientY : (clientY > r.bottom ? clientY - r.bottom : 0);
    const dx = clientX < r.left ? r.left - clientX : (clientX > r.right ? clientX - r.right : 0);
    // Vertical line proximity first, then horizontal
    const score = dy * 10 + dx;
    if (score < minScore) {
      minScore = score;
      bestSpan = span;
    }
  }

  return bestSpan;
}

