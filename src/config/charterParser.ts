export type CharterBlock =
  | {
      id: string;
      type: 'subheading';
      code: string | null;
      text: string;
    }
  | {
      id: string;
      type: 'paragraph';
      text: string;
    }
  | {
      id: string;
      type: 'bullet';
      label: string | null;
      text: string;
    }
  | {
      id: string;
      type: 'numbered';
      number: string;
      text: string;
    }
  | {
      id: string;
      type: 'table';
      headers: readonly string[];
      rows: readonly {
        id: string;
        cells: readonly string[];
      }[];
    };

export interface CharterSection {
  id: string;
  number: number;
  title: string;
  blocks: readonly CharterBlock[];
}

export interface CharterTocEntry {
  id: string;
  rawText: string;
  sectionNumber: number | null;
  sectionId: string | null;
  isAppendixNote: boolean;
}

export interface ParsedCharterDocument {
  brandTitle: string;
  motto: string;
  titleAr: string;
  titleEn: string;
  lead: string;
  tocHeading: string;
  tocEntries: readonly CharterTocEntry[];
  sections: readonly CharterSection[];
}

export interface HighlightRange {
  start: number;
  end: number;
}

export interface CharterCrossReference {
  phrase: string;
  sectionId: string;
  targetId: string;
  ariaTargetLabel: string;
}

export type InlineTextSegment =
  | {
      type: 'text';
      text: string;
    }
  | {
      type: 'ref';
      text: string;
      sectionId: string;
      targetId: string;
      ariaTargetLabel: string;
    };

export interface CharterSearchMatch {
  id: string;
  sectionId: string | null;
  sectionNumber: number | null;
  sectionTitle: string;
  targetId: string;
  matchKind: 'heading' | 'subheading' | 'clause' | 'bullet' | 'paragraph' | 'table' | 'toc';
  snippetText: string;
  snippetRanges: readonly HighlightRange[];
}

export interface CharterSearchSectionGroup {
  sectionId: string | null;
  sectionNumber: number | null;
  sectionTitle: string;
  matches: readonly CharterSearchMatch[];
}

export interface CharterSearchResponse {
  query: string;
  totalMatches: number;
  sectionCount: number;
  groups: readonly CharterSearchSectionGroup[];
}

/**
 * Explicit internal cross-references verified directly from the Charter document.
 * Ordered longest-first so compound references resolve cleanly without partial shadowing.
 */
export const CHARTER_CROSS_REFERENCES: readonly CharterCrossReference[] = [
  {
    phrase: 'حق عرض الأعمال الوارد في القسم الثاني عشر',
    sectionId: 'section-12',
    targetId: 'section-12-display-right',
    ariaTargetLabel: 'الانتقال إلى حق عرض الأعمال في القسم الثاني عشر',
  },
  {
    phrase: 'قسم المخالفات المكتشفة أثناء التنفيذ',
    sectionId: 'section-10',
    targetId: 'section-10',
    ariaTargetLabel: 'الانتقال إلى القسم العاشر: المخالفات المكتشفة أثناء التنفيذ والحالات الاستثنائية',
  },
  {
    phrase: 'قسم الذكاء الاصطناعي',
    sectionId: 'section-11',
    targetId: 'section-11',
    ariaTargetLabel: 'الانتقال إلى القسم الحادي عشر: الذكاء الاصطناعي والتقنيات الإبداعية',
  },
  {
    phrase: 'قسم مسؤولية الطرفين',
    sectionId: 'section-13',
    targetId: 'section-13',
    ariaTargetLabel: 'الانتقال إلى القسم الثالث عشر: العلاقة مع العملاء والشركاء ومسؤولية الطرفين',
  },
  {
    phrase: 'قسم الصوت',
    sectionId: 'section-7',
    targetId: 'section-7',
    ariaTargetLabel: 'الانتقال إلى القسم السابع: الصوت والموسيقى والتعليق الصوتي',
  },
  {
    phrase: 'القسم الخامس',
    sectionId: 'section-5',
    targetId: 'section-5',
    ariaTargetLabel: 'الانتقال إلى القسم الخامس: التصوير والمظهر العام',
  },
] as const;

function unescapeMarkdown(line: string): string {
  return line.replace(/\\\./g, '.').trim();
}

function stripOuterBold(line: string): string {
  const trimmed = line.trim();
  if (trimmed.startsWith('**') && trimmed.endsWith('**') && trimmed.length > 4) {
    return unescapeMarkdown(trimmed.slice(2, -2));
  }
  return unescapeMarkdown(trimmed);
}

function isTableDividerRow(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.startsWith('|')) return false;
  const cells = trimmed
    .split('|')
    .slice(1, -1)
    .map((c) => c.trim());
  return cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c));
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim();
  const raw = trimmed.startsWith('|') ? trimmed.slice(1) : trimmed;
  const clean = raw.endsWith('|') ? raw.slice(0, -1) : raw;
  return clean.split('|').map((cell) => unescapeMarkdown(cell));
}

/**
 * Lossless parser for SIMAH Professional Standards & Values markdown source.
 * Preserves every heading, subheading, paragraph, bullet, numbered clause,
 * table cell, and TOC entry verbatim so the markdown file remains the single source of truth.
 */
export function parseCharterMarkdown(rawMarkdown: string): ParsedCharterDocument {
  const rawLines = rawMarkdown.replace(/\r\n/g, '\n').split('\n');

  let brandTitle = '';
  let motto = '';
  let titleAr = '';
  let titleEn = '';
  let lead = '';
  let tocHeading = 'فهرس المحتويات';
  const tocEntries: CharterTocEntry[] = [];
  const sections: CharterSection[] = [];

  let cursor = 0;

  // 1. Parse header lines before "فهرس المحتويات"
  const headerLines: string[] = [];
  while (cursor < rawLines.length) {
    const trimmed = rawLines[cursor].trim();
    if (trimmed === '**فهرس المحتويات**' || trimmed === 'فهرس المحتويات') {
      tocHeading = stripOuterBold(trimmed);
      cursor += 1;
      break;
    }
    if (trimmed.length > 0) {
      headerLines.push(stripOuterBold(trimmed));
    }
    cursor += 1;
  }

  brandTitle = headerLines[0] ?? 'سِمة – SIMAH';
  motto = headerLines[1] ?? 'سموٌّ وإتقان';
  titleAr = headerLines[2] ?? 'ميثاق سِمة للمعايير والقيم المهنية';
  titleEn = headerLines[3] ?? 'SIMAH PROFESSIONAL STANDARDS & VALUES';
  lead = headerLines.slice(4).join(' ');

  // 2. Parse verbatim Table of Contents up to Section 1 heading ("**1\. ...**")
  const sectionHeadingRegex = /^\*\*(\d+)\\\.\s+(.+?)\*\*$/;
  let tocIdx = 0;
  while (cursor < rawLines.length) {
    const trimmed = rawLines[cursor].trim();
    if (sectionHeadingRegex.test(trimmed)) {
      break;
    }
    if (trimmed.length > 0) {
      tocIdx += 1;
      const cleanLine = stripOuterBold(trimmed);
      const numberedToc = cleanLine.match(/^(\d+)\.\s+(.+)$/);
      if (numberedToc) {
        const secNum = Number(numberedToc[1]);
        tocEntries.push({
          id: `toc-entry-${tocIdx}`,
          rawText: cleanLine,
          sectionNumber: secNum,
          sectionId: `section-${secNum}`,
          isAppendixNote: false,
        });
      } else {
        tocEntries.push({
          id: `toc-entry-${tocIdx}`,
          rawText: cleanLine,
          sectionNumber: null,
          sectionId: null,
          isAppendixNote: true,
        });
      }
    }
    cursor += 1;
  }

  // 3. Parse all numbered main sections (1..17) and their nested blocks
  let currentSection: {
    id: string;
    number: number;
    title: string;
    blocks: CharterBlock[];
  } | null = null;
  let blockCounter = 0;

  const commitCurrentSection = () => {
    if (currentSection) {
      sections.push({
        id: currentSection.id,
        number: currentSection.number,
        title: currentSection.title,
        blocks: currentSection.blocks,
      });
      currentSection = null;
    }
  };

  while (cursor < rawLines.length) {
    const trimmed = rawLines[cursor].trim();
    if (!trimmed) {
      cursor += 1;
      continue;
    }

    const secMatch = trimmed.match(sectionHeadingRegex);
    if (secMatch) {
      commitCurrentSection();
      const num = Number(secMatch[1]);
      const title = unescapeMarkdown(secMatch[2]);
      currentSection = {
        id: `section-${num}`,
        number: num,
        title,
        blocks: [],
      };
      blockCounter = 0;
      cursor += 1;
      continue;
    }

    if (!currentSection) {
      cursor += 1;
      continue;
    }

    // Markdown table block
    if (trimmed.startsWith('|')) {
      const tableLines: string[] = [];
      while (cursor < rawLines.length && rawLines[cursor].trim().startsWith('|')) {
        tableLines.push(rawLines[cursor].trim());
        cursor += 1;
      }
      if (tableLines.length >= 2) {
        blockCounter += 1;
        const headers = splitTableRow(tableLines[0]);
        const dataLines = isTableDividerRow(tableLines[1])
          ? tableLines.slice(2)
          : tableLines.slice(1);
        const tableId = `${currentSection.id}-table-${blockCounter}`;
        const rows = dataLines.map((rowLine, rIdx) => ({
          id: `${tableId}-row-${rIdx + 1}`,
          cells: splitTableRow(rowLine),
        }));
        currentSection.blocks.push({
          id: tableId,
          type: 'table',
          headers,
          rows,
        });
      }
      continue;
    }

    // Numbered clause: **1\.**  text...
    const numberedMatch = trimmed.match(/^\*\*(\d+)\\\.\*\*\s+(.+)$/);
    if (numberedMatch) {
      blockCounter += 1;
      const clauseNum = numberedMatch[1];
      const text = unescapeMarkdown(numberedMatch[2]);
      currentSection.blocks.push({
        id: `${currentSection.id}-clause-${blockCounter}`,
        type: 'numbered',
        number: clauseNum,
        text,
      });
      cursor += 1;
      continue;
    }

    // Labeled bullet: **•  العنوان:** النص...
    const labeledBulletMatch = trimmed.match(/^\*\*•\s+(.+?):\*\*\s+(.+)$/);
    if (labeledBulletMatch) {
      blockCounter += 1;
      const label = unescapeMarkdown(labeledBulletMatch[1]);
      const text = unescapeMarkdown(labeledBulletMatch[2]);
      const customId =
        currentSection.number === 12 && label === 'حق عرض الأعمال'
          ? 'section-12-display-right'
          : `${currentSection.id}-bullet-${blockCounter}`;
      currentSection.blocks.push({
        id: customId,
        type: 'bullet',
        label,
        text,
      });
      cursor += 1;
      continue;
    }

    // Plain bullet: **•**  النص...
    const plainBulletMatch = trimmed.match(/^\*\*•\*\*\s+(.+)$/);
    if (plainBulletMatch) {
      blockCounter += 1;
      const text = unescapeMarkdown(plainBulletMatch[1]);
      currentSection.blocks.push({
        id: `${currentSection.id}-bullet-${blockCounter}`,
        type: 'bullet',
        label: null,
        text,
      });
      cursor += 1;
      continue;
    }

    // Bold standalone subheading (e.g., **5.1 ظهور النساء**, **14.1 العروض...**, **مسؤوليات العميل**, **القوة القاهرة**)
    if (trimmed.startsWith('**') && trimmed.endsWith('**') && trimmed.length > 4) {
      blockCounter += 1;
      const inner = stripOuterBold(trimmed);
      const codeMatch = inner.match(/^(\d+\.\d+)\s+(.+)$/);
      const subId = codeMatch
        ? `section-${codeMatch[1].replace('.', '-')}`
        : `${currentSection.id}-sub-${blockCounter}`;
      currentSection.blocks.push({
        id: subId,
        type: 'subheading',
        code: codeMatch ? codeMatch[1] : null,
        text: codeMatch ? codeMatch[2] : inner,
      });
      cursor += 1;
      continue;
    }

    // Standard paragraph
    blockCounter += 1;
    currentSection.blocks.push({
      id: `${currentSection.id}-para-${blockCounter}`,
      type: 'paragraph',
      text: unescapeMarkdown(trimmed),
    });
    cursor += 1;
  }

  commitCurrentSection();

  return {
    brandTitle,
    motto,
    titleAr,
    titleEn,
    lead,
    tocHeading,
    tocEntries,
    sections,
  };
}

const ARABIC_DIACRITIC_REGEX = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/;

function normalizeCharForArabicSearch(ch: string): string {
  switch (ch) {
    case 'أ':
    case 'إ':
    case 'آ':
    case 'ٱ':
      return 'ا';
    case 'ة':
      return 'ه';
    case 'ى':
      return 'ي';
    case 'ؤ':
      return 'و';
    case 'ئ':
      return 'ي';
    case '٠':
      return '0';
    case '١':
      return '1';
    case '٢':
      return '2';
    case '٣':
      return '3';
    case '٤':
      return '4';
    case '٥':
      return '5';
    case '٦':
      return '6';
    case '٧':
      return '7';
    case '٨':
      return '8';
    case '٩':
      return '9';
    default:
      return ch.toLowerCase();
  }
}

/**
 * Normalizes Arabic text for flexible diacritic-insensitive and variant-tolerant matching
 * while preserving an exact character-span mapping back to the original string so
 * highlighting never corrupts Arabic shaping or diacritics.
 */
export function normalizeArabicWithMap(text: string): {
  normalized: string;
  startMap: number[];
  endMap: number[];
} {
  let normalized = '';
  const startMap: number[] = [];
  const endMap: number[] = [];

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ARABIC_DIACRITIC_REGEX.test(ch)) {
      // Attach trailing diacritic to the previous base letter's original end span
      if (endMap.length > 0) {
        endMap[endMap.length - 1] = i + 1;
      }
      continue;
    }
    normalized += normalizeCharForArabicSearch(ch);
    startMap.push(i);
    endMap.push(i + 1);
  }

  return { normalized, startMap, endMap };
}

export function normalizeArabicQuery(query: string): string {
  return normalizeArabicWithMap(query.trim())
    .normalized.replace(/\s+/g, ' ')
    .trim();
}

function mergeRanges(ranges: HighlightRange[]): HighlightRange[] {
  if (ranges.length <= 1) return ranges;
  const sorted = [...ranges].sort((a, b) => a.start - b.start || a.end - b.end);
  const merged: HighlightRange[] = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = sorted[i];
    if (curr.start <= prev.end) {
      prev.end = Math.max(prev.end, curr.end);
    } else {
      merged.push({ ...curr });
    }
  }
  return merged;
}

/**
 * Computes exact highlight spans in the original text for an Arabic/Latin search query.
 * Supports full phrase matches as well as multi-word partial-word matching.
 */
export function findHighlightRanges(
  originalText: string,
  rawQuery: string,
): HighlightRange[] {
  const normalizedQuery = normalizeArabicQuery(rawQuery);
  if (!normalizedQuery) return [];

  const { normalized, startMap, endMap } = normalizeArabicWithMap(originalText);
  if (!normalized) return [];

  const tokens = normalizedQuery.split(' ').filter((t) => t.length > 0);
  if (tokens.length === 0) return [];

  // Every token in a multi-word query must appear in this text block
  for (const token of tokens) {
    if (!normalized.includes(token)) {
      return [];
    }
  }

  const rawRanges: HighlightRange[] = [];

  // Prefer full-phrase occurrences if present, plus every individual token occurrence
  const searchTerms =
    tokens.length > 1 && normalized.includes(normalizedQuery)
      ? [normalizedQuery, ...tokens]
      : tokens;

  for (const term of searchTerms) {
    let fromIndex = 0;
    while (fromIndex < normalized.length) {
      const idx = normalized.indexOf(term, fromIndex);
      if (idx === -1) break;
      const lastNormIdx = idx + term.length - 1;
      rawRanges.push({
        start: startMap[idx],
        end: endMap[lastNormIdx],
      });
      fromIndex = idx + term.length;
    }
  }

  return mergeRanges(rawRanges);
}

function buildContextualSnippet(
  fullText: string,
  ranges: readonly HighlightRange[],
  maxLength = 195,
): { snippetText: string; snippetRanges: HighlightRange[] } {
  if (fullText.length <= maxLength || ranges.length === 0) {
    return {
      snippetText: fullText,
      snippetRanges: ranges.map((r) => ({ ...r })),
    };
  }

  const first = ranges[0];
  const leadWindow = 58;
  let sliceStart = Math.max(0, first.start - leadWindow);
  if (sliceStart > 0) {
    const nextSpace = fullText.indexOf(' ', sliceStart);
    if (nextSpace !== -1 && nextSpace < first.start) {
      sliceStart = nextSpace + 1;
    }
  }

  let sliceEnd = Math.min(fullText.length, sliceStart + maxLength);
  if (sliceEnd < fullText.length) {
    const lastSpace = fullText.lastIndexOf(' ', sliceEnd);
    if (lastSpace > first.end) {
      sliceEnd = lastSpace;
    }
  }

  const prefix = sliceStart > 0 ? '… ' : '';
  const suffix = sliceEnd < fullText.length ? ' …' : '';
  const snippetText = `${prefix}${fullText.slice(sliceStart, sliceEnd).trim()}${suffix}`;
  const trimmedLeading = fullText.slice(sliceStart, sliceEnd).length - fullText.slice(sliceStart, sliceEnd).trimStart().length;
  const offset = prefix.length - sliceStart - trimmedLeading;

  const snippetRanges: HighlightRange[] = [];
  for (const r of ranges) {
    if (r.end <= sliceStart || r.start >= sliceEnd) continue;
    const s = Math.max(prefix.length, r.start + offset);
    const e = Math.min(snippetText.length - suffix.length, r.end + offset);
    if (e > s) {
      snippetRanges.push({ start: s, end: e });
    }
  }

  return { snippetText, snippetRanges };
}

/**
 * Searches across the entire Charter document (all 17 sections, headings, subheadings,
 * paragraphs, numbered clauses, bullets, tables, and the TOC appendix line).
 */
export function searchCharterDocument(
  doc: ParsedCharterDocument,
  rawQuery: string,
): CharterSearchResponse {
  const cleaned = rawQuery.trim();
  const normalizedQuery = normalizeArabicQuery(cleaned);
  if (!normalizedQuery) {
    return {
      query: cleaned,
      totalMatches: 0,
      sectionCount: 0,
      groups: [],
    };
  }

  const groups: CharterSearchSectionGroup[] = [];
  let totalMatches = 0;

  for (const section of doc.sections) {
    const sectionMatches: CharterSearchMatch[] = [];
    const fullHeading = `${section.number}. ${section.title}`;

    const headingRanges = findHighlightRanges(fullHeading, cleaned);
    if (headingRanges.length > 0) {
      sectionMatches.push({
        id: `${section.id}-heading-match`,
        sectionId: section.id,
        sectionNumber: section.number,
        sectionTitle: section.title,
        targetId: section.id,
        matchKind: 'heading',
        snippetText: fullHeading,
        snippetRanges: headingRanges,
      });
    }

    for (const block of section.blocks) {
      if (block.type === 'subheading') {
        const display = block.code ? `${block.code} ${block.text}` : block.text;
        const ranges = findHighlightRanges(display, cleaned);
        if (ranges.length > 0) {
          const { snippetText, snippetRanges } = buildContextualSnippet(display, ranges);
          sectionMatches.push({
            id: `${block.id}-match`,
            sectionId: section.id,
            sectionNumber: section.number,
            sectionTitle: section.title,
            targetId: block.id,
            matchKind: 'subheading',
            snippetText,
            snippetRanges,
          });
        }
      } else if (block.type === 'paragraph') {
        const ranges = findHighlightRanges(block.text, cleaned);
        if (ranges.length > 0) {
          const { snippetText, snippetRanges } = buildContextualSnippet(block.text, ranges);
          sectionMatches.push({
            id: `${block.id}-match`,
            sectionId: section.id,
            sectionNumber: section.number,
            sectionTitle: section.title,
            targetId: block.id,
            matchKind: 'paragraph',
            snippetText,
            snippetRanges,
          });
        }
      } else if (block.type === 'bullet') {
        const fullText = block.label ? `${block.label}: ${block.text}` : block.text;
        const ranges = findHighlightRanges(fullText, cleaned);
        if (ranges.length > 0) {
          const { snippetText, snippetRanges } = buildContextualSnippet(fullText, ranges);
          sectionMatches.push({
            id: `${block.id}-match`,
            sectionId: section.id,
            sectionNumber: section.number,
            sectionTitle: section.title,
            targetId: block.id,
            matchKind: 'bullet',
            snippetText,
            snippetRanges,
          });
        }
      } else if (block.type === 'numbered') {
        const fullText = `${block.number}. ${block.text}`;
        const ranges = findHighlightRanges(fullText, cleaned);
        if (ranges.length > 0) {
          const { snippetText, snippetRanges } = buildContextualSnippet(fullText, ranges);
          sectionMatches.push({
            id: `${block.id}-match`,
            sectionId: section.id,
            sectionNumber: section.number,
            sectionTitle: section.title,
            targetId: block.id,
            matchKind: 'clause',
            snippetText,
            snippetRanges,
          });
        }
      } else if (block.type === 'table') {
        for (const row of block.rows) {
          const rowText = row.cells.join(' — ');
          const ranges = findHighlightRanges(rowText, cleaned);
          if (ranges.length > 0) {
            const { snippetText, snippetRanges } = buildContextualSnippet(rowText, ranges);
            sectionMatches.push({
              id: `${row.id}-match`,
              sectionId: section.id,
              sectionNumber: section.number,
              sectionTitle: section.title,
              targetId: row.id,
              matchKind: 'table',
              snippetText,
              snippetRanges,
            });
          }
        }
      }
    }

    if (sectionMatches.length > 0) {
      totalMatches += sectionMatches.length;
      groups.push({
        sectionId: section.id,
        sectionNumber: section.number,
        sectionTitle: section.title,
        matches: sectionMatches,
      });
    }
  }

  // Also search non-section appendix TOC entries (e.g. "ملحق داخلي: ملاحظات الإدارة")
  const appendixMatches: CharterSearchMatch[] = [];
  for (const entry of doc.tocEntries) {
    if (!entry.isAppendixNote) continue;
    const ranges = findHighlightRanges(entry.rawText, cleaned);
    if (ranges.length > 0) {
      appendixMatches.push({
        id: `${entry.id}-match`,
        sectionId: null,
        sectionNumber: null,
        sectionTitle: doc.tocHeading,
        targetId: entry.id,
        matchKind: 'toc',
        snippetText: entry.rawText,
        snippetRanges: ranges,
      });
    }
  }

  if (appendixMatches.length > 0) {
    totalMatches += appendixMatches.length;
    groups.push({
      sectionId: null,
      sectionNumber: null,
      sectionTitle: doc.tocHeading,
      matches: appendixMatches,
    });
  }

  return {
    query: cleaned,
    totalMatches,
    sectionCount: groups.length,
    groups,
  };
}

/**
 * Splits a clause or cell into plain text and explicit internal cross-reference links.
 * Never alters any character of the source text and never converts ordinary words into links.
 */
export function splitTextWithCrossReferences(text: string): InlineTextSegment[] {
  const segments: InlineTextSegment[] = [];
  let cursor = 0;

  while (cursor < text.length) {
    let bestMatch: {
      index: number;
      rule: CharterCrossReference;
    } | null = null;

    for (const rule of CHARTER_CROSS_REFERENCES) {
      const idx = text.indexOf(rule.phrase, cursor);
      if (idx === -1) continue;
      if (
        !bestMatch ||
        idx < bestMatch.index ||
        (idx === bestMatch.index && rule.phrase.length > bestMatch.rule.phrase.length)
      ) {
        bestMatch = { index: idx, rule };
      }
    }

    if (!bestMatch) {
      segments.push({ type: 'text', text: text.slice(cursor) });
      break;
    }

    if (bestMatch.index > cursor) {
      segments.push({ type: 'text', text: text.slice(cursor, bestMatch.index) });
    }

    segments.push({
      type: 'ref',
      text: bestMatch.rule.phrase,
      sectionId: bestMatch.rule.sectionId,
      targetId: bestMatch.rule.targetId,
      ariaTargetLabel: bestMatch.rule.ariaTargetLabel,
    });

    cursor = bestMatch.index + bestMatch.rule.phrase.length;
  }

  return segments.length > 0 ? segments : [{ type: 'text', text }];
}

/**
 * Splits a text string into alternating plain and highlighted substrings using exact ranges.
 */
export function sliceTextByHighlightRanges(
  text: string,
  ranges: readonly HighlightRange[],
): readonly { text: string; highlighted: boolean }[] {
  if (ranges.length === 0) {
    return [{ text, highlighted: false }];
  }

  const pieces: { text: string; highlighted: boolean }[] = [];
  let cursor = 0;

  for (const r of ranges) {
    const start = Math.max(cursor, Math.min(text.length, r.start));
    const end = Math.max(start, Math.min(text.length, r.end));
    if (start > cursor) {
      pieces.push({ text: text.slice(cursor, start), highlighted: false });
    }
    if (end > start) {
      pieces.push({ text: text.slice(start, end), highlighted: true });
    }
    cursor = end;
  }

  if (cursor < text.length) {
    pieces.push({ text: text.slice(cursor), highlighted: false });
  }

  return pieces;
}
