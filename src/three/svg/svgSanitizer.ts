export type BrandLogoKey = 'core' | 'agency' | 'studio' | 'training' | 'podcast';

export type LogoLayerRole =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'wordmark'
  | 'wordmark_sub';

// Square frames in the original artwork's coordinates. The header and the
// departing 3D sculpture must keep exactly the same paths, including accents.
type HeaderIcon = { viewBox: string; roles: LogoLayerRole[] };
const agencyIcon: HeaderIcon = { viewBox: '0 14 1208.5 1208.5', roles: ['primary', 'secondary', 'accent'] };
export const headerIcons: Record<BrandLogoKey, HeaderIcon> = {
  core: agencyIcon,
  agency: agencyIcon,
  studio: { viewBox: '172 26 864 864', roles: ['primary', 'secondary', 'accent'] },
  training: { viewBox: '732 358 522 522', roles: ['primary'] },
  podcast: { viewBox: '826 445 350 350', roles: ['accent'] },
};

export function headerIconSvg(key: BrandLogoKey, source: string) {
  const { viewBox, roles } = headerIcons[key];
  const { elements } = sanitizeAndClassifySvg(key, source);
  return buildLayerSvgMarkup(viewBox, elements.filter(element => roles.includes(element.role)));
}

export interface SvgPrimitiveElement {
  tag: 'path' | 'polygon' | 'rect';
  rawElement: string;
  fill: string;
  role: LogoLayerRole;
}

export interface SanitizedLogoSvg {
  key: BrandLogoKey;
  viewBox: string;
  elements: SvgPrimitiveElement[];
  removedDuplicates: number;
}

const PRIMITIVE_REGEX = /<(path|polygon|rect)\b[^>]*?\/>/g;

function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function extractAttr(element: string, attr: string): string {
  const match = element.match(new RegExp(`\\b${attr}="([^"]*)"`));
  return match ? match[1] : '';
}

/**
 * Extracts the approximate vertical range (minY) of a path/polygon/rect
 * purely from its numeric coordinate stream so semantic layers (emblem vs
 * wordmark) can be assigned deterministically without modifying a single
 * coordinate.
 */
export function estimateElementMinY(tag: 'path' | 'polygon' | 'rect', rawElement: string): number {
  if (tag === 'rect') {
    const y = Number.parseFloat(extractAttr(rawElement, 'y') || '0');
    return Number.isFinite(y) ? y : 0;
  }
  if (tag === 'polygon') {
    const points = extractAttr(rawElement, 'points');
    const pairs = points.trim().split(/\s+/);
    let minY = Number.POSITIVE_INFINITY;
    for (const pair of pairs) {
      const parts = pair.split(',');
      if (parts.length >= 2) {
        const y = Number.parseFloat(parts[1]);
        if (Number.isFinite(y) && y < minY) minY = y;
      }
    }
    return Number.isFinite(minY) ? minY : 0;
  }

  // For <path>, read the initial M x,y coordinate (always absolute in Illustrator output)
  const d = extractAttr(rawElement, 'd');
  const moveMatch = d.match(/M\s*(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)/);
  if (moveMatch) {
    return Number.parseFloat(moveMatch[2]);
  }
  return 0;
}

function polygonSignature(rawElement: string): string {
  const pts = extractAttr(rawElement, 'points')
    .trim()
    .split(/\s+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .sort();
  return `polygon:${pts.join('|')}`;
}

function isAgencyDuplicateOverlayPath(d: string): boolean {
  const trimmed = d.trim();
  // Exact Illustrator open/partial duplicate overlays in simah agency.svg:
  // - Top/bottom half open paths of the notched chevron diamond (M342.5,363.1 and M269.1,363.1 without z)
  // - Coplanar shading sub-segments of the two main calligraphic ribbons
  if (trimmed.startsWith('M342.5,363.1')) return true;
  if (trimmed.startsWith('M269.1,363.1') && !trimmed.endsWith('z')) return true;
  if (trimmed.startsWith('M707.1,746.2')) return true;
  if (trimmed.startsWith('M438.4,799.3')) return true;
  if (trimmed.startsWith('M621.7,441.3')) return true;
  if (trimmed.startsWith('M238.3,696.8')) return true;
  return false;
}

function classifyElement(
  key: BrandLogoKey,
  tag: 'path' | 'polygon' | 'rect',
  rawElement: string,
  fill: string,
): LogoLayerRole | null {
  const minY = estimateElementMinY(tag, rawElement);
  const d = tag === 'path' ? extractAttr(rawElement, 'd').trim() : '';

  if (key === 'core' || key === 'agency') {
    // Wordmark "SIMAH AGENCY" sits at y >= 860
    if (minY >= 855) {
      return key === 'core' ? null : 'wordmark';
    }
    // Lower-right diagonal flourish stroke
    if (d.startsWith('M1087.9,655')) {
      return 'accent';
    }
    // Twin geometric diamond diacritics
    if (tag === 'rect' || d.startsWith('M269.1,363.1')) {
      return 'secondary';
    }
    return 'primary';
  }

  if (key === 'studio') {
    // Shared-S SIMAH / STUDIO wordmark starts at y >= 1015
    if (minY >= 1015) {
      return 'wordmark';
    }
    // Top angled cinema clapper arm & diagonal slate beam
    if (d.startsWith('M860.6,156.6')) {
      return 'accent';
    }
    if (tag === 'polygon') {
      const pts = extractAttr(rawElement, 'points').trim();
      if (pts.startsWith('438.1,707')) return 'primary';
      if (pts.startsWith('362.7,414.3')) {
        return 'accent';
      }
      return 'secondary';
    }
    // Main geometric shutter / cinema body
    return 'primary';
  }

  if (key === 'training') {
    // Bold right-hand faceted chevron pentagon
    if (tag === 'polygon') {
      return 'primary';
    }
    // Stacked typography: SIMAH (y~402-570), TRAINING (y~633-698), CENTER (y~751-807)
    if (minY < 600) {
      return 'accent';
    }
    if (minY < 720) {
      return 'wordmark';
    }
    return 'wordmark_sub';
  }

  // podcast: preserves original two-color identity (#D7A132 gold diamond + #3D1B43 deep plum Arabic calligraphy)
  if (fill.toUpperCase() === '#D7A132') {
    return 'accent';
  }
  // Small geometric diamond diacritics & tiny diamond dot
  if (
    tag === 'rect' ||
    tag === 'polygon' ||
    d.startsWith('M138.6,646.6') ||
    d.startsWith('M104.4,441.7')
  ) {
    return 'secondary';
  }
  return 'primary';
}

/**
 * Parses and deduplicates an original SIMAH SVG file into clean semantic layer
 * primitives while preserving every original coordinate, curve, and transform.
 */
export function sanitizeAndClassifySvg(
  key: BrandLogoKey,
  svgSource: string,
): SanitizedLogoSvg {
  const viewBoxMatch = svgSource.match(/viewBox="([^"]+)"/);
  const viewBox = viewBoxMatch ? viewBoxMatch[1] : '0 0 1208.5 1237.3';

  const seenPolygons = new Set<string>();
  const elements: SvgPrimitiveElement[] = [];
  let removedDuplicates = 0;

  for (const match of svgSource.matchAll(PRIMITIVE_REGEX)) {
    const tag = match[1] as 'path' | 'polygon' | 'rect';
    const rawElement = match[0];
    const fill = extractAttr(rawElement, 'fill') || '#972587';

    if ((key === 'core' || key === 'agency') && tag === 'path') {
      const d = extractAttr(rawElement, 'd');
      if (isAgencyDuplicateOverlayPath(d)) {
        removedDuplicates += 1;
        continue;
      }
    }

    if (tag === 'polygon') {
      const sig = polygonSignature(rawElement);
      if (seenPolygons.has(sig)) {
        removedDuplicates += 1;
        continue;
      }
      seenPolygons.add(sig);
    }

    const role = classifyElement(key, tag, rawElement, fill);
    if (!role) {
      continue;
    }

    elements.push({
      tag,
      rawElement: normalizeWhitespace(rawElement),
      fill,
      role,
    });
  }

  return {
    key,
    viewBox,
    elements,
    removedDuplicates,
  };
}

/**
 * Reassembles a classified subset of primitives into a standalone valid SVG
 * document for Three.js SVGLoader while keeping exact original viewBox and geometry.
 */
export function buildLayerSvgMarkup(
  viewBox: string,
  elements: SvgPrimitiveElement[],
): string {
  const body = elements.map((e) => e.rawElement).join('\n  ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">\n  ${body}\n</svg>`;
}
