import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  CHARTER_CROSS_REFERENCES,
  findHighlightRanges,
  parseCharterMarkdown,
  searchCharterDocument,
  splitTextWithCrossReferences,
} from './charterParser';

const SOURCE_ATTACHED_PATH = path.resolve(
  'public/assets/aistudio/____________________________________________________e76018ed.md',
);
const LOCAL_CHARTER_PATH = path.resolve('src/data/charterDocument.md');

const rawSource = fs.readFileSync(LOCAL_CHARTER_PATH, 'utf8');
const doc = parseCharterMarkdown(rawSource);

test('charterDocument.md is byte-for-byte identical to the attached source file', () => {
  const attachedRaw = fs.readFileSync(SOURCE_ATTACHED_PATH, 'utf8');
  assert.equal(rawSource, attachedRaw);
});

test('parses header, full 18-entry TOC (including internal appendix entry), and all 17 sections in exact order', () => {
  assert.equal(doc.brandTitle, 'سِمة – SIMAH');
  assert.equal(doc.motto, 'سموٌّ وإتقان');
  assert.equal(doc.titleAr, 'ميثاق سِمة للمعايير والقيم المهنية');
  assert.equal(doc.titleEn, 'SIMAH PROFESSIONAL STANDARDS & VALUES');
  assert.ok(doc.lead.includes('وثيقة سياسات ومعايير عمل تنظم قبول المشاريع'));

  assert.equal(doc.tocHeading, 'فهرس المحتويات');
  assert.equal(doc.tocEntries.length, 18);
  assert.equal(
    doc.tocEntries[17].rawText,
    'ملحق داخلي: ملاحظات الإدارة (لا يُنشر للعملاء)',
  );
  assert.equal(doc.tocEntries[17].isAppendixNote, true);

  assert.equal(doc.sections.length, 17);
  for (let i = 0; i < 17; i++) {
    assert.equal(doc.sections[i].number, i + 1);
    assert.equal(doc.sections[i].id, `section-${i + 1}`);
  }
  assert.equal(doc.sections[0].title, 'التعريف بالوثيقة ونطاقها');
  assert.equal(doc.sections[16].title, 'أحكام ختامية');
});

test('preserves every substantive line and table cell verbatim with zero omissions', () => {
  const renderedParts: string[] = [
    doc.brandTitle,
    doc.motto,
    doc.titleAr,
    doc.titleEn,
    doc.lead,
    doc.tocHeading,
    ...doc.tocEntries.map((t) => t.rawText),
  ];

  for (const s of doc.sections) {
    renderedParts.push(`${s.number}. ${s.title}`);
    for (const b of s.blocks) {
      if (b.type === 'subheading') {
        renderedParts.push(b.code ? `${b.code} ${b.text}` : b.text);
      } else if (b.type === 'paragraph') {
        renderedParts.push(b.text);
      } else if (b.type === 'bullet') {
        renderedParts.push(b.label ? `${b.label}: ${b.text}` : b.text);
      } else if (b.type === 'numbered') {
        renderedParts.push(`${b.number}. ${b.text}`);
      } else if (b.type === 'table') {
        renderedParts.push(...b.headers);
        for (const r of b.rows) renderedParts.push(...r.cells);
      }
    }
  }
  const fullRendered = renderedParts.join('\n');

  // Count all tables across sections (Sec 3, 5.1, 5.2, 7, 9, 14.6 => 6 tables)
  const tables = doc.sections.flatMap((s) =>
    s.blocks.filter((b) => b.type === 'table'),
  );
  assert.equal(tables.length, 6);

  // Verify every single non-empty, non-divider line from the source markdown appears in the rendered text
  const lines = rawSource.replace(/\r\n/g, '\n').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (/^\|[\s:-]+\|/.test(trimmed) && !/[أ-يA-Za-z0-9]/.test(trimmed)) continue;

    if (trimmed.startsWith('|')) {
      const cells = trimmed
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim());
      for (const cell of cells) {
        assert.ok(
          fullRendered.includes(cell),
          `Missing table cell in parsed charter: ${cell}`,
        );
      }
      continue;
    }

    const cleaned = trimmed
      .replace(/^\*\*(\d+)\\\.\*\*\s+/, '$1. ')
      .replace(/^\*\*•\s+(.+?):\*\*\s+/, '$1: ')
      .replace(/^\*\*•\*\*\s+/, '')
      .replace(/^\*\*/, '')
      .replace(/\*\*$/, '')
      .replace(/\\\./g, '.')
      .trim();

    assert.ok(
      fullRendered.includes(cleaned),
      `Missing line content in parsed charter: ${cleaned}`,
    );
  }
});

test('Arabic search handles diacritics, partial words, numbers, tables, and appendix TOC entry', () => {
  // Searching without kasra ("سمة") matches "سِمة" and keeps exact highlight span covering the kasra
  const simahRes = searchCharterDocument(doc, 'سمة');
  assert.ok(simahRes.totalMatches > 40);
  const ranges = findHighlightRanges('ميثاق سِمة للمعايير', 'سمة');
  assert.equal(ranges.length, 1);
  assert.equal('ميثاق سِمة للمعايير'.slice(ranges[0].start, ranges[0].end), 'سِمة');

  // Partial Arabic word matching
  const aiRes = searchCharterDocument(doc, 'الذكاء');
  const aiSectionIds = aiRes.groups.map((g) => g.sectionId);
  assert.ok(aiSectionIds.includes('section-4'));
  assert.ok(aiSectionIds.includes('section-11'));

  // Arabic-Indic numerals match Western numerals in Section 15 (72 ساعة)
  const hoursRes = searchCharterDocument(doc, '٧٢ ساعة');
  assert.ok(hoursRes.groups.some((g) => g.sectionId === 'section-15'));

  // Table cell search (e.g. "60 يوماً" inside Section 14.6 table)
  const tableRes = searchCharterDocument(doc, '60 يوماً');
  assert.ok(
    tableRes.groups.some(
      (g) =>
        g.sectionId === 'section-14' &&
        g.matches.some((m) => m.matchKind === 'table'),
    ),
  );

  // Appendix note in TOC is searchable
  const appendixRes = searchCharterDocument(doc, 'ملاحظات الإدارة');
  assert.equal(appendixRes.totalMatches, 1);
  assert.equal(appendixRes.groups[0].matches[0].matchKind, 'toc');
});

test('resolves all explicit internal cross-references without altering text or linking ordinary words', () => {
  assert.equal(CHARTER_CROSS_REFERENCES.length, 6);

  const sec12 = doc.sections.find((s) => s.number === 12);
  assert.ok(
    sec12?.blocks.some((b) => b.id === 'section-12-display-right'),
    'Section 12 must expose dedicated anchor id section-12-display-right',
  );

  // Collect all cross-reference links detected across the entire document
  const foundRefs: { fromSection: number; phrase: string; targetId: string }[] = [];
  const inspectText = (secNum: number, text: string) => {
    const segments = splitTextWithCrossReferences(text);
    // Re-joining all segments must match the original text character-for-character
    assert.equal(segments.map((s) => s.text).join(''), text);
    for (const seg of segments) {
      if (seg.type === 'ref') {
        foundRefs.push({
          fromSection: secNum,
          phrase: seg.text,
          targetId: seg.targetId,
        });
      }
    }
  };

  for (const s of doc.sections) {
    for (const b of s.blocks) {
      if (b.type === 'paragraph' || b.type === 'numbered' || b.type === 'bullet') {
        inspectText(s.number, b.text);
      } else if (b.type === 'table') {
        for (const r of b.rows) {
          for (const c of r.cells) inspectText(s.number, c);
        }
      }
    }
  }

  assert.deepEqual(foundRefs, [
    { fromSection: 4, phrase: 'قسم الذكاء الاصطناعي', targetId: 'section-11' },
    {
      fromSection: 4,
      phrase: 'قسم المخالفات المكتشفة أثناء التنفيذ',
      targetId: 'section-10',
    },
    { fromSection: 5, phrase: 'قسم الصوت', targetId: 'section-7' },
    { fromSection: 6, phrase: 'القسم الخامس', targetId: 'section-5' },
    { fromSection: 8, phrase: 'قسم مسؤولية الطرفين', targetId: 'section-13' },
    { fromSection: 9, phrase: 'القسم الخامس', targetId: 'section-5' },
    {
      fromSection: 15,
      phrase: 'حق عرض الأعمال الوارد في القسم الثاني عشر',
      targetId: 'section-12-display-right',
    },
  ]);
});
