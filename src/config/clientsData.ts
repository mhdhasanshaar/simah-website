import { Locale } from './universeData';

export type ClientIdleFilterMode = 'invert-mono' | 'luminous-mono';
export type ClientRevealSurface = 'pearl' | 'velvet';
export type ClientLogoShape = 'wide' | 'landscape' | 'square' | 'tall';

export interface ClientBrandItem {
  id: string;
  name: Record<Locale, string>;
  /** Optimized transparent WebP logo sized for display dimensions */
  logoSrc: string;
  /** Natural pixel width of the optimized WebP asset */
  width: number;
  /** Natural pixel height of the optimized WebP asset */
  height: number;
  /** Curated selection displayed in the homepage Clients preview section */
  featured: boolean;
  /** Natural logo proportions category to preserve aspect ratio without cropping */
  shape: ClientLogoShape;
  /** Calibrated optical scale factor compensating for transparent padding inside source assets */
  opticalScale: number;
  /** Monochrome filter mode for idle state on dark obsidian surfaces */
  idleFilter: ClientIdleFilterMode;
  /** Illuminated surface backing on hover/active so original brand colors remain 100% legible */
  revealSurface: ClientRevealSurface;
}

export const CLIENTS_SECTION_COPY = {
  eyebrowLatin: 'OUR CLIENTS',
  eyebrowAr: 'عملاؤنا',
  eyebrowEn: 'OUR CLIENTS',
  headlineArPrefix: 'علامات تجمعها',
  headlineArAccent: 'سِمتنا',
  headlineEn: 'Brands United by Our Mark',
  lead: {
    ar: 'شراكات حقيقية مع علامات ومؤسسات رائدة جمعتها رؤية واضحة وحضور يصنع الأثر.',
    en: 'Genuine partnerships with leading brands and institutions united by clarity, craft, and lasting presence.',
  },
  exploreAllCta: {
    ar: 'اكتشف جميع عملائنا',
    en: 'Explore All Our Clients',
  },
  touchHint: {
    ar: 'مرّر أو انقر على أي علامة لإظهار هويتها اللونية',
    en: 'Hover or tap any mark to reveal its brand colors',
  },
  curatedCounterLabel: {
    ar: 'مختارات من شركاء النجاح',
    en: 'Curated partner showcase',
  },
} as const;

export const CLIENTS_PAGE_COPY = {
  backToHome: {
    ar: 'العودة إلى الرئيسية',
    en: 'Back to Home',
  },
  eyebrowLatin: 'OUR CLIENTS',
  eyebrowAr: 'عملاؤنا',
  eyebrowEn: 'OUR CLIENTS',
  headlineArPrefix: 'علامات تجمعها',
  headlineArAccent: 'سِمتنا',
  headlineEn: 'Brands United by Our Mark',
  lead: {
    ar: 'نعتز بثقة كل علامة ومؤسسة شاركتنا رحلة البناء والإبداع؛ هنا تجتمع العلامات التي حملت سِمتنا، تليها تجارب عملائنا كما يروونها بأنفسهم.',
    en: 'We value the trust of every brand and institution that partnered with us—here is the complete collection of our clients, followed by their stories in their own words.',
  },
  brandsCountLabel: {
    ar: 'علامة وشريك نجاح',
    en: 'Brands & Partners',
  },
  revealInstruction: {
    ar: 'مرّر المؤشر أو انقر على أي شعار لكشف ألوانه الأصلية',
    en: 'Hover or tap any logo to reveal its original brand colors',
  },
  startProjectCta: {
    ar: 'ابدأ مشروعك معنا',
    en: 'Start a Project With Us',
  },
} as const;

/**
 * Verified catalog of all 23 real SIMAH client logos (optimized transparent WebP assets;
 * original high-resolution PNG files remain untouched in public/assets/aistudio/).
 */
export const SIMAH_CLIENTS_CATALOG: readonly ClientBrandItem[] = [
  {
    id: 'syria-international-islamic-bank',
    name: {
      ar: 'بنك سورية الدولي الإسلامي',
      en: 'Syria International Islamic Bank',
    },
    logoSrc: '/assets/clients-optimized/syria-international-islamic-bank.webp',
    width: 280,
    height: 280,
    featured: true,
    shape: 'square',
    opticalScale: 1.16,
    idleFilter: 'luminous-mono',
    revealSurface: 'pearl',
  },
  {
    id: 'albaraka',
    name: {
      ar: 'بنك البركة',
      en: 'alBaraka',
    },
    logoSrc: '/assets/clients-optimized/albaraka.webp',
    width: 400,
    height: 197,
    featured: true,
    shape: 'landscape',
    opticalScale: 1.08,
    idleFilter: 'invert-mono',
    revealSurface: 'pearl',
  },
  {
    id: 'madar-group',
    name: {
      ar: 'مجموعة مدار',
      en: 'Madar Group',
    },
    logoSrc: '/assets/clients-optimized/madar-group.webp',
    width: 391,
    height: 220,
    featured: true,
    shape: 'landscape',
    opticalScale: 1.05,
    idleFilter: 'invert-mono',
    revealSurface: 'pearl',
  },
  {
    id: 'murad-sweets',
    name: {
      ar: 'حلويات مراد',
      en: 'Murad Sweets',
    },
    logoSrc: '/assets/clients-optimized/murad-sweets.webp',
    width: 279,
    height: 280,
    featured: true,
    shape: 'square',
    opticalScale: 1.08,
    idleFilter: 'invert-mono',
    revealSurface: 'pearl',
  },
  {
    id: 'diadora',
    name: {
      ar: 'ديادورا',
      en: 'Diadora',
    },
    logoSrc: '/assets/clients-optimized/diadora.webp',
    width: 420,
    height: 140,
    featured: true,
    shape: 'wide',
    opticalScale: 1.06,
    idleFilter: 'invert-mono',
    revealSurface: 'pearl',
  },
  {
    id: 'new-horizons',
    name: {
      ar: 'نيو هورايزنز',
      en: 'New Horizons',
    },
    logoSrc: '/assets/clients-optimized/new-horizons.webp',
    width: 400,
    height: 197,
    featured: true,
    shape: 'landscape',
    opticalScale: 1.04,
    idleFilter: 'invert-mono',
    revealSurface: 'pearl',
  },
  {
    id: 'lotus',
    name: {
      ar: 'اللوتس للعطور الفاخرة',
      en: 'Lotus Luxury Perfumes',
    },
    logoSrc: '/assets/clients-optimized/lotus.webp',
    width: 280,
    height: 250,
    featured: true,
    shape: 'square',
    opticalScale: 1.12,
    idleFilter: 'luminous-mono',
    revealSurface: 'velvet',
  },
  {
    id: 'rewayah',
    name: {
      ar: 'رواية',
      en: 'Rewayah',
    },
    logoSrc: '/assets/clients-optimized/rewayah.webp',
    width: 280,
    height: 280,
    featured: true,
    shape: 'square',
    opticalScale: 1.02,
    idleFilter: 'luminous-mono',
    revealSurface: 'pearl',
  },
  {
    id: 'tarkeys',
    name: {
      ar: 'منصة تركيز',
      en: 'TarKeys',
    },
    logoSrc: '/assets/clients-optimized/tarkeys.webp',
    width: 420,
    height: 128,
    featured: true,
    shape: 'wide',
    opticalScale: 1.02,
    idleFilter: 'luminous-mono',
    revealSurface: 'pearl',
  },
  {
    id: 'bader-al-deen',
    name: {
      ar: 'حلويات بدر الدين',
      en: 'Bader Al Deen Sweets',
    },
    logoSrc: '/assets/clients-optimized/bader-al-deen.webp',
    width: 400,
    height: 226,
    featured: true,
    shape: 'landscape',
    opticalScale: 1.16,
    idleFilter: 'luminous-mono',
    revealSurface: 'velvet',
  },
  {
    id: 'alhafez',
    name: {
      ar: 'مجموعة الحافظ',
      en: 'ALHAFEZ Group',
    },
    logoSrc: '/assets/clients-optimized/alhafez.webp',
    width: 300,
    height: 300,
    featured: false,
    shape: 'square',
    opticalScale: 1.38,
    idleFilter: 'luminous-mono',
    revealSurface: 'pearl',
  },
  {
    id: 'rankoussi',
    name: {
      ar: 'رنكوسي',
      en: 'Rankoussi',
    },
    logoSrc: '/assets/clients-optimized/rankoussi.webp',
    width: 420,
    height: 148,
    featured: false,
    shape: 'wide',
    opticalScale: 1.08,
    idleFilter: 'luminous-mono',
    revealSurface: 'pearl',
  },
  {
    id: 'hiba',
    name: {
      ar: 'المعهد العالي لإدارة الأعمال',
      en: 'HIBA',
    },
    logoSrc: '/assets/clients-optimized/hiba.webp',
    width: 300,
    height: 300,
    featured: false,
    shape: 'square',
    opticalScale: 1.24,
    idleFilter: 'invert-mono',
    revealSurface: 'pearl',
  },
  {
    id: 'star-vision',
    name: {
      ar: 'ستار فيجن',
      en: 'Star Vision',
    },
    logoSrc: '/assets/clients-optimized/star-vision.webp',
    width: 400,
    height: 183,
    featured: false,
    shape: 'landscape',
    opticalScale: 1.04,
    idleFilter: 'luminous-mono',
    revealSurface: 'pearl',
  },
  {
    id: 'bravo',
    name: {
      ar: 'برافو',
      en: 'Bravo',
    },
    logoSrc: '/assets/clients-optimized/bravo.webp',
    width: 242,
    height: 280,
    featured: false,
    shape: 'square',
    opticalScale: 1.14,
    idleFilter: 'luminous-mono',
    revealSurface: 'pearl',
  },
  {
    id: 'mawthuq',
    name: {
      ar: 'موثوق',
      en: 'Mawthuq',
    },
    logoSrc: '/assets/clients-optimized/mawthuq.webp',
    width: 280,
    height: 280,
    featured: false,
    shape: 'square',
    opticalScale: 1.08,
    idleFilter: 'luminous-mono',
    revealSurface: 'pearl',
  },
  {
    id: 'wasel',
    name: {
      ar: 'واصل',
      en: 'WASEL',
    },
    logoSrc: '/assets/clients-optimized/wasel.webp',
    width: 359,
    height: 96,
    featured: false,
    shape: 'wide',
    opticalScale: 0.96,
    idleFilter: 'invert-mono',
    revealSurface: 'pearl',
  },
  {
    id: 'starter',
    name: {
      ar: 'ستارتر',
      en: 'Starter',
    },
    logoSrc: '/assets/clients-optimized/starter.webp',
    width: 242,
    height: 169,
    featured: false,
    shape: 'landscape',
    opticalScale: 0.96,
    idleFilter: 'invert-mono',
    revealSurface: 'pearl',
  },
  {
    id: 'aloula-academy',
    name: {
      ar: 'أكاديمية الأولى',
      en: 'Aloula Academy',
    },
    logoSrc: '/assets/clients-optimized/aloula-academy.webp',
    width: 360,
    height: 231,
    featured: false,
    shape: 'landscape',
    opticalScale: 0.96,
    idleFilter: 'luminous-mono',
    revealSurface: 'pearl',
  },
  {
    id: 'ethanola',
    name: {
      ar: 'إيتانولا',
      en: 'Ethanola',
    },
    logoSrc: '/assets/clients-optimized/ethanola.webp',
    width: 367,
    height: 260,
    featured: false,
    shape: 'landscape',
    opticalScale: 1.14,
    idleFilter: 'luminous-mono',
    revealSurface: 'pearl',
  },
  {
    id: 'hamd',
    name: {
      ar: 'حمد',
      en: 'HAMD',
    },
    logoSrc: '/assets/clients-optimized/hamd.webp',
    width: 320,
    height: 285,
    featured: false,
    shape: 'square',
    opticalScale: 1.42,
    idleFilter: 'luminous-mono',
    revealSurface: 'velvet',
  },
  {
    id: 'fitness-group-syria',
    name: {
      ar: 'فيتنس غروب سوريا',
      en: 'Fitness Group Syria',
    },
    logoSrc: '/assets/clients-optimized/fitness-group-syria.webp',
    width: 180,
    height: 280,
    featured: false,
    shape: 'tall',
    opticalScale: 0.96,
    idleFilter: 'luminous-mono',
    revealSurface: 'pearl',
  },
  {
    id: 'new-vision-school',
    name: {
      ar: 'مدرسة الرؤية الجديدة',
      en: 'New Vision School',
    },
    logoSrc: '/assets/clients-optimized/new-vision-school.webp',
    width: 300,
    height: 300,
    featured: false,
    shape: 'square',
    opticalScale: 1.2,
    idleFilter: 'invert-mono',
    revealSurface: 'pearl',
  },
];

const preloadedLogoUrls = new Set<string>();

/**
 * Eagerly preloads and decodes each unique client logo once so hover/tap color
 * reveals happen instantaneously with zero repeat network requests.
 */
export function preloadClientLogos(clients: readonly ClientBrandItem[]): void {
  if (typeof window === 'undefined') return;
  for (const client of clients) {
    if (preloadedLogoUrls.has(client.logoSrc)) continue;
    preloadedLogoUrls.add(client.logoSrc);
    const img = new window.Image();
    img.decoding = 'async';
    img.src = client.logoSrc;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {
        // Ignore decode errors for aborted navigations; onError in component handles fallbacks
      });
    }
  }
}

export function getFeaturedClients(): readonly ClientBrandItem[] {
  return SIMAH_CLIENTS_CATALOG.filter((client) => client.featured);
}

export function getAllClients(): readonly ClientBrandItem[] {
  return SIMAH_CLIENTS_CATALOG;
}

export function isClientsLocation(pathname: string, hash: string): boolean {
  const cleanPath = pathname.replace(/\/+$/, '');
  return cleanPath === '/clients' || hash === '#clients-page';
}
