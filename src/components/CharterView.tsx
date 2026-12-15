import { InnerHeader } from './SiteHeader';
import {
  ArrowUpLeft,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  CornerDownLeft,
  Search,
  X,
} from 'lucide-react';
import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CharterBlock,
  CharterSearchMatch,
  CharterSection,
  HighlightRange,
  findHighlightRanges,
  parseCharterMarkdown,
  searchCharterDocument,
  sliceTextByHighlightRanges,
  splitTextWithCrossReferences,
} from '../config/charterParser';
import { SIMAH_AGENCY_CONTACT } from '../config/siteContent';
import { Locale } from '../config/universeData';
import charterMarkdownRaw from '../data/charterDocument.md?raw';

interface CharterViewProps {
  locale: Locale;
  onBackToSite: () => void;
  onNavigateContact: () => void;
}

function renderHighlightedString(
  text: string,
  ranges: readonly HighlightRange[],
  keyPrefix: string,
) {
  const pieces = sliceTextByHighlightRanges(text, ranges);
  return pieces.map((piece, idx) =>
    piece.highlighted ? (
      <mark
        key={`${keyPrefix}-h-${idx}`}
        className="rounded-[2px] bg-[#d8a234]/28 px-0.5 text-[#fff4d4] underline decoration-[#d8a234]/70 decoration-1 underline-offset-2"
      >
        {piece.text}
      </mark>
    ) : (
      <Fragment key={`${keyPrefix}-t-${idx}`}>{piece.text}</Fragment>
    ),
  );
}

interface CharterInlineTextProps {
  text: string;
  searchQuery: string;
  onJumpToReference: (sectionId: string, targetId: string) => void;
  enableCrossReferences?: boolean;
}

function CharterInlineText({
  text,
  searchQuery,
  onJumpToReference,
  enableCrossReferences = true,
}: CharterInlineTextProps) {
  const segments = useMemo(
    () =>
      enableCrossReferences
        ? splitTextWithCrossReferences(text)
        : [{ type: 'text' as const, text }],
    [text, enableCrossReferences],
  );

  const hasQuery = searchQuery.trim().length > 0;

  return (
    <>
      {segments.map((segment, idx) => {
        const ranges = hasQuery
          ? findHighlightRanges(segment.text, searchQuery)
          : [];
        const content =
          ranges.length > 0
            ? renderHighlightedString(segment.text, ranges, `seg-${idx}`)
            : segment.text;

        if (segment.type === 'ref') {
          return (
            <button
              key={`ref-${idx}-${segment.targetId}`}
              type="button"
              onClick={() =>
                onJumpToReference(segment.sectionId, segment.targetId)
              }
              aria-label={segment.ariaTargetLabel}
              className="group/ref inline cursor-pointer rounded-[2px] px-0.5 text-[#f6cf78] underline decoration-[#d8a234]/65 decoration-[1.5px] underline-offset-[5px] transition-colors hover:bg-[#d8a234]/12 hover:text-[#fff2cc] hover:decoration-[#f6cf78]"
            >
              <span>{content}</span>
              <CornerDownLeft
                className="mr-1 inline-block h-3.5 w-3.5 align-middle text-[#d8a234]/80 transition-transform group-hover/ref:-translate-x-0.5 group-hover/ref:text-[#f6cf78]"
                aria-hidden="true"
              />
            </button>
          );
        }

        return <Fragment key={`txt-${idx}`}>{content}</Fragment>;
      })}
    </>
  );
}

function getClassificationCellTone(cellText: string): {
  textClass: string;
  dotClass: string;
} | null {
  const trimmed = cellText.trim();
  if (trimmed === 'مقبول') {
    return {
      textClass: 'font-semibold text-[#9ed39a]',
      dotClass: 'bg-[#4f8f4b]',
    };
  }
  if (trimmed.startsWith('مقبول بشروط')) {
    return {
      textClass: 'font-semibold text-[#e6c88a]',
      dotClass: 'bg-[#d8a234]/85',
    };
  }
  if (
    trimmed.includes('يحتاج إلى مراجعة') ||
    trimmed.includes('مراجعة إدارية') ||
    trimmed.includes('مراجعة قبل القبول')
  ) {
    return {
      textClass: 'font-semibold text-[#f6cf78]',
      dotClass: 'bg-[#d8a234]',
    };
  }
  if (trimmed.startsWith('غير مقبول')) {
    return {
      textClass: 'font-semibold text-[#e593c9]',
      dotClass: 'bg-[#972587]',
    };
  }
  return null;
}

function getMatchKindLabel(kind: CharterSearchMatch['matchKind']): string {
  switch (kind) {
    case 'heading':
      return 'عنوان قسم';
    case 'subheading':
      return 'عنوان فرعي';
    case 'clause':
      return 'بند';
    case 'bullet':
      return 'نقطة';
    case 'table':
      return 'جدول';
    case 'toc':
      return 'فهرس المحتويات';
    default:
      return 'فقرة';
  }
}

export function CharterView({
  locale,
  onBackToSite,
  onNavigateContact,
}: CharterViewProps) {
  const isArabicUi = locale === 'ar';
  const ContactArrow = isArabicUi ? ArrowUpLeft : ArrowUpRight;

  const charterDoc = useMemo(
    () => parseCharterMarkdown(charterMarkdownRaw),
    [],
  );

  const [openSections, setOpenSections] = useState<ReadonlySet<string>>(
    () => new Set(['section-1']),
  );
  const [tocOpen, setTocOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedTargetId, setHighlightedTargetId] = useState<string | null>(
    null,
  );

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  const searchResults = useMemo(
    () => searchCharterDocument(charterDoc, searchQuery),
    [charterDoc, searchQuery],
  );

  const matchedSectionIds = useMemo(() => {
    const ids = new Set<string>();
    for (const group of searchResults.groups) {
      if (group.sectionId) ids.add(group.sectionId);
    }
    return ids;
  }, [searchResults.groups]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (searchQuery.trim().length > 0) {
          setSearchQuery('');
        } else {
          onBackToSite();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBackToSite, searchQuery]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const toggleSection = useCallback((sectionId: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  }, []);

  const handleExpandAll = useCallback(() => {
    setOpenSections(new Set(charterDoc.sections.map((s) => s.id)));
  }, [charterDoc.sections]);

  const handleCollapseAll = useCallback(() => {
    setOpenSections(new Set());
  }, []);

  const triggerDestinationHighlight = useCallback((targetId: string) => {
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    // Reset briefly so repeated clicks on the same target replay the pulse cleanly
    setHighlightedTargetId(null);
    window.requestAnimationFrame(() => {
      setHighlightedTargetId(targetId);
      highlightTimerRef.current = window.setTimeout(() => {
        setHighlightedTargetId(null);
      }, 2400);
    });
  }, []);

  const scrollToDestination = useCallback(
    (targetId: string, block: ScrollLogicalPosition) => {
      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';

      // Wait two animation frames so newly expanded accordion panels have final layout height
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const targetEl = document.getElementById(targetId);
          if (!targetEl) return;
          targetEl.scrollIntoView({ behavior, block });
          triggerDestinationHighlight(targetId);
        });
      });
    },
    [triggerDestinationHighlight],
  );

  const handleJumpToSectionOrTarget = useCallback(
    (sectionId: string | null, targetId: string) => {
      if (sectionId) {
        setOpenSections((prev) => {
          if (prev.has(sectionId)) return prev;
          const next = new Set(prev);
          next.add(sectionId);
          return next;
        });
      } else {
        setTocOpen(true);
      }

      const isSectionHeadingTarget = sectionId !== null && targetId === sectionId;
      scrollToDestination(targetId, isSectionHeadingTarget ? 'start' : 'center');
    },
    [scrollToDestination],
  );

  const handleResetSearch = useCallback(() => {
    setSearchQuery('');
    searchInputRef.current?.focus();
  }, []);

  const allExpanded = openSections.size === charterDoc.sections.length;
  const allCollapsed = openSections.size === 0;
  const activeQuery = searchQuery.trim();

  const renderBlock = (block: CharterBlock, section: CharterSection) => {
    const isHighlighted = highlightedTargetId === block.id;
    const highlightClasses = isHighlighted
      ? 'charter-target-pulse rounded-sm'
      : '';

    if (block.type === 'subheading') {
      return (
        <div
          key={block.id}
          id={block.id}
          className={`scroll-mt-28 mt-7 mb-3 first:mt-1 flex items-center gap-3 border-b border-white/10 pb-2.5 transition-colors ${highlightClasses}`}
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rotate-45 rounded-[2px] bg-[#d8a234]"
          />
          <h3 className="ar-display-h3 text-[1.1rem] font-semibold leading-[1.45] text-[#f6cf78] sm:text-[1.18rem]">
            {block.code && (
              <span
                dir="ltr"
                className="ml-2 inline-block font-mono text-[0.88em] font-semibold tracking-normal text-[#d794c1] tabular-nums"
              >
                {block.code}
              </span>
            )}
            <CharterInlineText
              text={block.text}
              searchQuery={activeQuery}
              onJumpToReference={handleJumpToSectionOrTarget}
              enableCrossReferences={false}
            />
          </h3>
        </div>
      );
    }

    if (block.type === 'paragraph') {
      return (
        <p
          key={block.id}
          id={block.id}
          className={`ar-body scroll-mt-28 px-2 py-1 text-[0.96875rem] leading-[1.95] text-[#dfd9e1] sm:text-[1rem] ${highlightClasses}`}
        >
          <CharterInlineText
            text={block.text}
            searchQuery={activeQuery}
            onJumpToReference={handleJumpToSectionOrTarget}
          />
        </p>
      );
    }

    if (block.type === 'numbered') {
      return (
        <div
          key={block.id}
          id={block.id}
          className={`scroll-mt-28 flex items-start gap-3.5 px-2.5 py-2 transition-colors ${highlightClasses}`}
        >
          <span
            dir="ltr"
            className="mt-1 inline-flex h-6 min-w-[1.65rem] shrink-0 items-center justify-center border border-[#d8a234]/35 bg-[#150f20] px-1.5 font-mono text-[0.71875rem] font-semibold text-[#f6cf78] tabular-nums"
          >
            {block.number}
          </span>
          <p className="ar-body flex-1 text-[0.96875rem] leading-[1.95] text-[#e4dfe6] sm:text-[1rem]">
            <CharterInlineText
              text={block.text}
              searchQuery={activeQuery}
              onJumpToReference={handleJumpToSectionOrTarget}
            />
          </p>
        </div>
      );
    }

    if (block.type === 'bullet') {
      return (
        <div
          key={block.id}
          id={block.id}
          className={`scroll-mt-28 flex items-start gap-3.5 px-2.5 py-2 transition-colors ${highlightClasses}`}
        >
          <span
            aria-hidden="true"
            className="mt-[0.72rem] h-1.5 w-1.5 shrink-0 rotate-45 rounded-[1.5px] bg-[#d794c1]"
          />
          <p className="ar-body flex-1 text-[0.96875rem] leading-[1.95] text-[#dfd9e1] sm:text-[1rem]">
            {block.label && (
              <strong className="ml-1.5 font-semibold text-[#f5f2f4]">
                <CharterInlineText
                  text={`${block.label}:`}
                  searchQuery={activeQuery}
                  onJumpToReference={handleJumpToSectionOrTarget}
                  enableCrossReferences={false}
                />
              </strong>
            )}
            <CharterInlineText
              text={block.text}
              searchQuery={activeQuery}
              onJumpToReference={handleJumpToSectionOrTarget}
            />
          </p>
        </div>
      );
    }

    // Responsive architectural table: single DOM node per row (grid on desktop, stacked labeled cards on mobile)
    const gridColsClass =
      block.headers.length === 2
        ? 'md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]'
        : 'md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)_minmax(0,1.55fr)]';

    return (
      <div
        key={block.id}
        id={block.id}
        role="table"
        aria-label={section.title}
        className="my-5 overflow-hidden border border-white/12 bg-[#0b0812]/90"
      >
        {/* Desktop Column Headers */}
        <div
          role="row"
          className={`hidden border-b border-[#d8a234]/22 bg-[#160f22]/90 md:grid ${gridColsClass}`}
        >
          {block.headers.map((header, hIdx) => (
            <div
              key={`${block.id}-hdr-${hIdx}`}
              role="columnheader"
              className="ar-meta px-4 py-3 text-[0.8125rem] font-semibold text-[#f6cf78]"
            >
              <CharterInlineText
                text={header}
                searchQuery={activeQuery}
                onJumpToReference={handleJumpToSectionOrTarget}
                enableCrossReferences={false}
              />
            </div>
          ))}
        </div>

        {/* Rows */}
        <div role="rowgroup" className="divide-y divide-white/10">
          {block.rows.map((row) => {
            const rowHighlighted = highlightedTargetId === row.id;
            return (
              <div
                key={row.id}
                id={row.id}
                role="row"
                className={`scroll-mt-28 grid grid-cols-1 gap-3 px-4 py-4 transition-colors md:gap-0 md:p-0 ${gridColsClass} ${
                  rowHighlighted
                    ? 'charter-target-pulse'
                    : 'hover:bg-white/[0.02]'
                }`}
              >
                {row.cells.map((cell, cIdx) => {
                  const headerLabel = block.headers[cIdx] ?? '';
                  const tone = getClassificationCellTone(cell);
                  const isFirstCol = cIdx === 0;

                  return (
                    <div
                      key={`${row.id}-c-${cIdx}`}
                      role="cell"
                      className="md:border-l md:border-white/[0.07] md:px-4 md:py-3.5 md:last:border-l-0"
                    >
                      {/* Mobile column caption */}
                      <span className="ar-meta mb-1 block text-[0.71875rem] font-semibold text-[#d8a234]/85 md:hidden">
                        {headerLabel}
                      </span>

                      <div
                        className={`ar-body text-[0.90625rem] leading-[1.82] sm:text-[0.9375rem] ${
                          tone
                            ? tone.textClass
                            : isFirstCol
                              ? 'font-medium text-[#f5f2f4]'
                              : 'text-[#d5cdd8]'
                        }`}
                      >
                        {tone ? (
                          <span className="inline-flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className={`mt-[0.58rem] h-1.5 w-1.5 shrink-0 rotate-45 rounded-[1.5px] ${tone.dotClass}`}
                            />
                            <span>
                              <CharterInlineText
                                text={cell}
                                searchQuery={activeQuery}
                                onJumpToReference={handleJumpToSectionOrTarget}
                              />
                            </span>
                          </span>
                        ) : (
                          <CharterInlineText
                            text={cell}
                            searchQuery={activeQuery}
                            onJumpToReference={handleJumpToSectionOrTarget}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      dir={isArabicUi ? 'rtl' : 'ltr'}
      className="relative min-h-screen w-full overflow-x-clip bg-[#060509] text-[#f5f2f4]"
    >
      {/* Subtle SIMAH Ambient Plum & Gold Atmospheric Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 42% at 50% 0%, rgba(151, 37, 135, 0.16) 0%, rgba(61, 27, 67, 0.1) 42%, rgba(6, 5, 9, 0) 76%), radial-gradient(circle at 14% 24%, rgba(216, 162, 52, 0.06) 0%, rgba(6, 5, 9, 0) 42%)',
        }}
      />

      <InnerHeader onBack={onBackToSite} onContact={onNavigateContact} />

      {/* Authoritative Arabic Charter Content Container */}
      <main
        dir="rtl"
        lang="ar"
        className="relative z-10 mx-auto max-w-4xl px-4 pt-12 pb-28 sm:px-8 sm:pt-16 lg:px-10"
      >
        {/* Editorial Document Masthead */}
        <div className="border-b border-white/12 pb-10 sm:pb-12">
          <div className="flex flex-wrap items-center gap-3">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rotate-45 rounded-[2.5px] bg-gradient-to-br from-[#f6cf78] via-[#d8a234] to-[#972587]"
            />
            <span className="ar-meta text-xs font-semibold text-[#f6cf78]">
              {charterDoc.brandTitle}
            </span>
            <span className="text-white/25" aria-hidden="true">
              ·
            </span>
            <span className="ar-meta text-xs font-medium text-[#d794c1]">
              {charterDoc.motto}
            </span>
          </div>

          <h1 className="ar-display-h1 mt-5 text-[2rem] font-bold leading-[1.22] text-[#f5f2f4] sm:text-[2.75rem] lg:text-[3.1rem]">
            {charterDoc.titleAr}
          </h1>

          <p
            dir="ltr"
            className="mt-3 text-right font-mono text-[0.6875rem] font-medium tracking-[0.22em] text-[#d8a234]/85 uppercase sm:text-xs"
          >
            {charterDoc.titleEn}
          </p>

          <p className="ar-body mt-5 max-w-[66ch] text-[0.96875rem] leading-[1.9] text-[#cfc5d1] sm:text-[1.03125rem]">
            {charterDoc.lead}
          </p>
        </div>

        {/* Prominent Full-Document Arabic Search Bar */}
        <section
          aria-label="البحث في ميثاق سِمة"
          className="mt-8 border border-white/12 bg-[#0d0915]/95 p-4 sm:p-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <label htmlFor="charter-search-input" className="sr-only">
                ابحث في نصوص وبنود وجداول الميثاق
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#d8a234]"
              />
              <input
                ref={searchInputRef}
                id="charter-search-input"
                type="text"
                role="searchbox"
                inputMode="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث في الميثاق (مثال: الذكاء الاصطناعي، التصوير، التعديلات، 72 ساعة، السرية...)"
                className="ar-body h-12 w-full border border-white/14 bg-[#07050c] pr-11 pl-4 text-[0.9375rem] text-[#f5f2f4] placeholder:text-[#8f8397] transition-colors focus:border-[#d8a234]/75 focus:outline-none"
              />
            </div>

            {activeQuery.length > 0 && (
              <button
                type="button"
                onClick={handleResetSearch}
                className="inline-flex h-12 items-center justify-center gap-2 border border-white/15 bg-[#161022] px-4 text-xs font-semibold text-[#f5f2f4] transition-colors hover:border-[#d8a234]/55 hover:text-[#f6cf78] whitespace-nowrap shrink-0"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="ar-meta">مسح البحث</span>
              </button>
            )}
          </div>

          {/* Search Status & Live Results Panel */}
          {activeQuery.length > 0 ? (
            <div className="mt-4 border-t border-white/10 pt-4">
              {searchResults.totalMatches === 0 ? (
                <div className="flex flex-col items-start justify-between gap-3 py-3 sm:flex-row sm:items-center">
                  <p className="ar-body text-sm text-[#cfc5d1]">
                    لم يتم العثور على نتائج مطابقة لعبارة «
                    <span className="font-semibold text-[#f6cf78]">
                      {activeQuery}
                    </span>
                    » داخل بنود الميثاق.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetSearch}
                    className="ar-meta text-xs font-semibold text-[#f6cf78] underline decoration-[#d8a234]/60 underline-offset-4 hover:text-white whitespace-nowrap shrink-0"
                  >
                    إعادة تعيين البحث
                  </button>
                </div>
              ) : (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                    <p className="ar-meta text-xs text-[#cfc5d1]">
                      تم العثور على{' '}
                      <span className="font-mono font-semibold text-[#f6cf78] tabular-nums">
                        {searchResults.totalMatches}
                      </span>{' '}
                      {searchResults.totalMatches === 1 ? 'نتيجة' : 'نتائج'} في{' '}
                      <span className="font-mono font-semibold text-[#d794c1] tabular-nums">
                        {searchResults.sectionCount}
                      </span>{' '}
                      {searchResults.sectionCount === 1 ? 'قسم' : 'أقسام'} —
                      اضغط على أي نتيجة للانتقال مباشرة إلى البند.
                    </p>
                  </div>

                  <div className="max-h-[21.25rem] space-y-4 overflow-y-auto pl-1">
                    {searchResults.groups.map((group) => (
                      <div
                        key={group.sectionId ?? 'toc-group'}
                        className="border border-white/10 bg-[#090610]/90"
                      >
                        <div className="flex items-center justify-between gap-2 border-b border-white/8 bg-[#130d1e]/90 px-3.5 py-2">
                          <span className="ar-meta text-xs font-semibold text-[#f6cf78]">
                            {group.sectionNumber !== null
                              ? `${group.sectionNumber}. ${group.sectionTitle}`
                              : group.sectionTitle}
                          </span>
                          <span className="font-mono text-[0.6875rem] text-[#b7aab9] tabular-nums">
                            {group.matches.length}
                          </span>
                        </div>
                        <ul className="divide-y divide-white/[0.06]">
                          {group.matches.map((match) => (
                            <li key={match.id}>
                              <button
                                type="button"
                                onClick={() =>
                                  handleJumpToSectionOrTarget(
                                    match.sectionId,
                                    match.targetId,
                                  )
                                }
                                className="group flex w-full items-start justify-between gap-3 px-3.5 py-2.5 text-right transition-colors hover:bg-[#191127]"
                              >
                                <div className="min-w-0 flex-1">
                                  <span className="ar-meta mb-1 block text-[0.6875rem] text-[#d794c1]">
                                    {getMatchKindLabel(match.matchKind)}
                                  </span>
                                  <p className="ar-body text-[0.84375rem] leading-[1.75] text-[#e4dfe6]">
                                    {renderHighlightedString(
                                      match.snippetText,
                                      match.snippetRanges,
                                      match.id,
                                    )}
                                  </p>
                                </div>
                                <CornerDownLeft
                                  className="mt-1 h-4 w-4 shrink-0 text-[#d8a234]/70 transition-transform group-hover:-translate-x-0.5 group-hover:text-[#f6cf78]"
                                  aria-hidden="true"
                                />
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="ar-meta mt-2.5 text-xs text-[#9c92a0]">
              يدعم البحث الجزئي وتجاهل التشكيل (مثل كتابة «سمة» أو «سِمة»)
              والأرقام العربية والإنجليزية في كافة الأقسام والجداول.
            </p>
          )}
        </section>

        {/* Controls Bar: Collapsible TOC + Expand All / Collapse All */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
          <button
            type="button"
            onClick={() => setTocOpen((prev) => !prev)}
            aria-expanded={tocOpen}
            aria-controls="charter-toc-panel"
            className="inline-flex h-10 items-center gap-2.5 border border-white/14 bg-[#100b19] px-4 text-xs font-semibold text-[#f5f2f4] transition-colors hover:border-[#d8a234]/55 hover:text-[#f6cf78] whitespace-nowrap shrink-0"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#d8a234]" aria-hidden="true" />
            <span className="ar-meta">{charterDoc.tocHeading}</span>
            <span className="font-mono text-[0.6875rem] text-[#9c92a0] tabular-nums">
              ({charterDoc.tocEntries.length})
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[#b7aab9] transition-transform duration-200 ${
                tocOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExpandAll}
              disabled={allExpanded}
              className="inline-flex h-10 items-center gap-1.5 border border-white/12 bg-[#0d0915] px-3.5 text-xs font-medium text-[#dfd9e1] transition-colors hover:border-[#d8a234]/50 hover:text-[#f6cf78] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <ChevronsUpDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="ar-meta">توسيع الكل</span>
            </button>
            <button
              type="button"
              onClick={handleCollapseAll}
              disabled={allCollapsed}
              className="inline-flex h-10 items-center gap-1.5 border border-white/12 bg-[#0d0915] px-3.5 text-xs font-medium text-[#dfd9e1] transition-colors hover:border-[#d8a234]/50 hover:text-[#f6cf78] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <ChevronsDownUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="ar-meta">طيّ الكل</span>
            </button>
          </div>
        </div>

        {/* Collapsible Verbatim Table of Contents (All 18 Entries) */}
        <div
          id="charter-toc-panel"
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
            tocOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <nav
              aria-label={charterDoc.tocHeading}
              className="mt-4 border border-white/12 bg-[#0b0812]/95 p-4 sm:p-6"
            >
              <h2 className="ar-meta mb-4 text-xs font-semibold text-[#f6cf78]">
                {charterDoc.tocHeading}
              </h2>
              <ol className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
                {charterDoc.tocEntries.map((entry) => {
                  const isHighlighted = highlightedTargetId === entry.id;
                  if (entry.isAppendixNote || !entry.sectionId) {
                    return (
                      <li
                        key={entry.id}
                        id={entry.id}
                        className={`scroll-mt-28 sm:col-span-2 mt-2 border-t border-white/10 pt-3 px-2 py-1.5 ${
                          isHighlighted ? 'charter-target-pulse' : ''
                        }`}
                      >
                        <span className="ar-meta flex items-center gap-2 text-xs text-[#a89cab]">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 shrink-0 rotate-45 rounded-[1.5px] bg-[#972587]"
                          />
                          <span>
                            <CharterInlineText
                              text={entry.rawText}
                              searchQuery={activeQuery}
                              onJumpToReference={handleJumpToSectionOrTarget}
                              enableCrossReferences={false}
                            />
                          </span>
                        </span>
                      </li>
                    );
                  }

                  return (
                    <li key={entry.id} id={entry.id} className="scroll-mt-28">
                      <button
                        type="button"
                        onClick={() => {
                          setTocOpen(false);
                          handleJumpToSectionOrTarget(
                            entry.sectionId,
                            entry.sectionId!,
                          );
                        }}
                        className="group flex w-full items-start gap-2.5 py-1.5 text-right text-[0.84375rem] leading-[1.65] text-[#cfc5d1] transition-colors hover:text-[#f6cf78]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rotate-45 rounded-[1.5px] bg-[#d8a234]/60 transition-colors group-hover:bg-[#f6cf78]"
                        />
                        <span className="ar-body">
                          <CharterInlineText
                            text={entry.rawText}
                            searchQuery={activeQuery}
                            onJumpToReference={handleJumpToSectionOrTarget}
                            enableCrossReferences={false}
                          />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>
        </div>

        {/* All 17 Expandable / Collapsible Main Sections */}
        <div className="mt-8 space-y-3.5" data-testid="charter-sections-list">
          {charterDoc.sections.map((section) => {
            const isOpen = openSections.has(section.id);
            const isSectionHighlighted = highlightedTargetId === section.id;
            const hasSearchMatch =
              activeQuery.length > 0 && matchedSectionIds.has(section.id);
            const panelId = `${section.id}-panel`;
            const buttonId = `${section.id}-trigger`;

            return (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={buttonId}
                className={`scroll-mt-24 border transition-colors duration-200 ${
                  isOpen
                    ? 'border-[#d8a234]/30 bg-[#0d0916]/95'
                    : hasSearchMatch
                      ? 'border-[#d8a234]/45 bg-[#100b1a]/90'
                      : 'border-white/10 bg-[#0a0711]/85 hover:border-white/18'
                } ${isSectionHighlighted ? 'charter-target-pulse' : ''}`}
              >
                <h2 className="m-0">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleSection(section.id)}
                    className="group flex w-full items-center justify-between gap-4 px-4 py-4.5 text-right transition-colors sm:px-6 sm:py-5"
                  >
                    <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 shrink-0 rotate-45 rounded-[2px] transition-colors duration-200 ${
                          isOpen
                            ? 'bg-gradient-to-br from-[#f6cf78] to-[#972587]'
                            : hasSearchMatch
                              ? 'bg-[#d8a234]'
                              : 'border border-[#d8a234]/55 bg-transparent group-hover:border-[#f6cf78] group-hover:bg-[#d8a234]/30'
                        }`}
                      />

                      <span className="ar-display-h2 text-[1.08rem] font-semibold leading-[1.45] text-[#f5f2f4] transition-colors group-hover:text-[#fff6dc] sm:text-[1.22rem]">
                        <span
                          dir="ltr"
                          className="ml-2 inline-block font-mono text-[0.9em] font-semibold text-[#f6cf78] tabular-nums"
                        >
                          {section.number}.
                        </span>
                        <CharterInlineText
                          text={section.title}
                          searchQuery={activeQuery}
                          onJumpToReference={handleJumpToSectionOrTarget}
                          enableCrossReferences={false}
                        />
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      {hasSearchMatch && !isOpen && (
                        <span className="ar-meta hidden text-[0.6875rem] font-medium text-[#f6cf78] sm:inline">
                          تطابق
                        </span>
                      )}
                      <span
                        aria-hidden="true"
                        className={`inline-flex h-8 w-8 items-center justify-center border transition-all duration-200 ${
                          isOpen
                            ? 'border-[#d8a234]/45 bg-[#191025] text-[#f6cf78]'
                            : 'border-white/12 bg-transparent text-[#a89cab] group-hover:border-white/25 group-hover:text-[#f5f2f4]'
                        }`}
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-300 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </span>
                    </div>
                  </button>
                </h2>

                {/* Smooth Collapsible Panel */}
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    isOpen
                      ? 'grid-rows-[1fr] opacity-100'
                      : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="border-t border-white/10 px-4 pt-5 pb-6 sm:px-7 sm:pt-6 sm:pb-8">
                      <div className="space-y-3">
                        {section.blocks.map((block) =>
                          renderBlock(block, section),
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        {/* Institutional Closing Footer Strip */}
        <footer className="mt-14 border-t border-white/12 pt-8">
          <div className="flex flex-col items-start justify-between gap-6 border border-white/12 bg-[#0d0915]/90 p-6 sm:flex-row sm:items-center sm:p-7">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rotate-45 rounded-[2px] bg-[#d8a234]"
                />
                <span className="ar-meta text-xs font-semibold text-[#f6cf78]">
                  سِمة – SIMAH · {charterDoc.motto}
                </span>
              </div>
              <p className="ar-body text-sm leading-relaxed text-[#cfc5d1]">
                للاستفسار حول بنود الميثاق أو التوضيحات التعاقدية قبل بدء المشروع،
                يسعدنا تواصلك المباشر مع فريق سِمة.
              </p>
              <p className="ar-meta text-xs text-[#9c92a0]">
                <bdi dir="ltr">{SIMAH_AGENCY_CONTACT.emailGeneral}</bdi>
                <span className="mx-2 text-white/25" aria-hidden="true">
                  ·
                </span>
                <span>{SIMAH_AGENCY_CONTACT.location.ar}</span>
              </p>
            </div>

            <button
              type="button"
              onClick={onNavigateContact}
              className="inline-flex h-11 items-center gap-2 border border-[#d8a234] bg-[#d8a234] px-5 text-sm font-semibold text-[#0b0811] transition-colors hover:bg-[#e5b34c] whitespace-nowrap shrink-0"
            >
              <span className="ar-meta">تواصل مع سِمة</span>
              <ContactArrow className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
}
