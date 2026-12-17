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
 * Client logos optimized for the gallery. The homepage uses only featured entries.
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
  {id: "the-great-umayyad-mosque", name: {ar: "الجامع الأموي الكبير", en: "The Great Umayyad Mosque"}, logoSrc: "/assets/clients-optimized/the-great-umayyad-mosque.webp", width: 251, height: 259, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "suria-tech-academy-malaysia", name: {ar: "أكاديمية سوريا تك ماليزيا", en: "Suria Tech Academy Malaysia"}, logoSrc: "/assets/clients-optimized/suria-tech-academy-malaysia.webp", width: 336, height: 245, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "arkan", name: {ar: "أركان", en: "ARKAN"}, logoSrc: "/assets/clients-optimized/arkan.webp", width: 360, height: 130, featured: false, shape: "wide", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "starway", name: {ar: "ستار واي", en: "Starway"}, logoSrc: "/assets/clients-optimized/starway.webp", width: 360, height: 214, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "ultra-fresh", name: {ar: "ألترا فريش", en: "Ultra Fresh"}, logoSrc: "/assets/clients-optimized/ultra-fresh.webp", width: 342, height: 227, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "al-sabah", name: {ar: "الصباح", en: "Al Sabah"}, logoSrc: "/assets/clients-optimized/al-sabah.webp", width: 360, height: 211, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "durra", name: {ar: "الدرة", en: "Durra"}, logoSrc: "/assets/clients-optimized/durra.webp", width: 360, height: 197, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "ministry-of-endowments", name: {ar: "وزارة الأوقاف", en: "Ministry of Endowments"}, logoSrc: "/assets/clients-optimized/ministry-of-endowments.webp", width: 335, height: 259, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "labib-education-academy", name: {ar: "أكاديمية لبيب التعليمية", en: "Labib Education Academy"}, logoSrc: "/assets/clients-optimized/labib-education-academy.webp", width: 276, height: 259, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "advanced-media", name: {ar: "أدفانس ميديا", en: "Advanced Media"}, logoSrc: "/assets/clients-optimized/advanced-media.webp", width: 299, height: 259, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "gree", name: {ar: "غري", en: "GREE"}, logoSrc: "/assets/clients-optimized/gree.webp", width: 360, height: 71, featured: false, shape: "wide", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "studiona", name: {ar: "استديونا", en: "Studiona"}, logoSrc: "/assets/clients-optimized/studiona.webp", width: 360, height: 59, featured: false, shape: "wide", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "palmetto-food", name: {ar: "بالميتو", en: "Palmetto Food"}, logoSrc: "/assets/clients-optimized/palmetto-food.webp", width: 360, height: 171, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "altanmya-group", name: {ar: "مجموعة التنمية", en: "Altanmya Group"}, logoSrc: "/assets/clients-optimized/altanmya-group.webp", width: 360, height: 95, featured: false, shape: "wide", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "msarat", name: {ar: "مسارات", en: "Msarat"}, logoSrc: "/assets/clients-optimized/msarat.webp", width: 360, height: 104, featured: false, shape: "wide", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "clesto", name: {ar: "كليستو", en: "Clesto"}, logoSrc: "/assets/clients-optimized/clesto.webp", width: 360, height: 176, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "abjad", name: {ar: "أبجد", en: "ABJAD"}, logoSrc: "/assets/clients-optimized/abjad.webp", width: 297, height: 217, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "sana", name: {ar: "سنا", en: "SANA"}, logoSrc: "/assets/clients-optimized/sana.webp", width: 360, height: 180, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "ghosn", name: {ar: "غصن", en: "Ghosn"}, logoSrc: "/assets/clients-optimized/ghosn.webp", width: 360, height: 153, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "alaa-al-din", name: {ar: "علاء الدين", en: "Alaa Al Din"}, logoSrc: "/assets/clients-optimized/alaa-al-din.webp", width: 208, height: 259, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "basair-al-marefa", name: {ar: "بصائر المعرفة", en: "Basair Al-Marefa"}, logoSrc: "/assets/clients-optimized/basair-al-marefa.webp", width: 360, height: 80, featured: false, shape: "wide", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "alzabrjad", name: {ar: "الزبرجد", en: "Alzabrjad"}, logoSrc: "/assets/clients-optimized/alzabrjad.webp", width: 309, height: 259, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "vasty", name: {ar: "فاستي", en: "VASTY"}, logoSrc: "/assets/clients-optimized/vasty.webp", width: 226, height: 248, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "al-fatih-islamic-association", name: {ar: "جمعية الفتح الإسلامية", en: "al-Fatih Islamic Association"}, logoSrc: "/assets/clients-optimized/al-fatih-islamic-association.webp", width: 168, height: 259, featured: false, shape: "tall", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "can", name: {ar: "كان", en: "Can"}, logoSrc: "/assets/clients-optimized/can.webp", width: 274, height: 259, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "madar", name: {ar: "مدار", en: "Madar"}, logoSrc: "/assets/clients-optimized/madar.webp", width: 348, height: 259, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "hay-al-aqsab-charity", name: {ar: "جمعية حي الأقصاب الخيرية", en: "Hay Al Aqsab Charity"}, logoSrc: "/assets/clients-optimized/hay-al-aqsab-charity.webp", width: 185, height: 259, featured: false, shape: "tall", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "arour-telecom", name: {ar: "عرعور للاتصالات", en: "Arour Telecom"}, logoSrc: "/assets/clients-optimized/arour-telecom.webp", width: 245, height: 237, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "relief-of-the-poor-association", name: {ar: "جمعية إغاثة الفقير", en: "Relief of the Poor Association"}, logoSrc: "/assets/clients-optimized/relief-of-the-poor-association.webp", width: 272, height: 222, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "smile-and-shine", name: {ar: "سمايل آند شاين", en: "Smile and Shine"}, logoSrc: "/assets/clients-optimized/smile-and-shine.webp", width: 233, height: 259, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "mohammad-bashir", name: {ar: "محمد بشير", en: "Mohammad Bashir"}, logoSrc: "/assets/clients-optimized/mohammad-bashir.webp", width: 339, height: 218, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "delicious", name: {ar: "ديليشس", en: "Delicious"}, logoSrc: "/assets/clients-optimized/delicious.webp", width: 343, height: 231, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "al-king", name: {ar: "الكينغ", en: "AL-KING"}, logoSrc: "/assets/clients-optimized/al-king.webp", width: 360, height: 121, featured: false, shape: "wide", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "eldar-dental-clinic", name: {ar: "عيادة إلدار للأسنان", en: "ELDAR Dental Clinic"}, logoSrc: "/assets/clients-optimized/eldar-dental-clinic.webp", width: 178, height: 259, featured: false, shape: "tall", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "dandisco", name: {ar: "دانديسكو", en: "Dandisco"}, logoSrc: "/assets/clients-optimized/dandisco.webp", width: 360, height: 236, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "hiba-green", name: {ar: "هبة", en: "Hiba"}, logoSrc: "/assets/clients-optimized/hiba-green.webp", width: 259, height: 259, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "baraa-owayed", name: {ar: "براء عويد", en: "Baraa Owayed"}, logoSrc: "/assets/clients-optimized/baraa-owayed.webp", width: 221, height: 259, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "golden-core", name: {ar: "غولدن كور", en: "Golden Core"}, logoSrc: "/assets/clients-optimized/golden-core.webp", width: 360, height: 239, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "art-mic", name: {ar: "آرت مايك", en: "Art Mic"}, logoSrc: "/assets/clients-optimized/art-mic.webp", width: 360, height: 101, featured: false, shape: "wide", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "hamzeh", name: {ar: "حمزة", en: "Hamzeh"}, logoSrc: "/assets/clients-optimized/hamzeh.webp", width: 360, height: 71, featured: false, shape: "wide", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "binaa-business-services", name: {ar: "بناء لخدمات الأعمال", en: "Binaa Business Services"}, logoSrc: "/assets/clients-optimized/binaa-business-services.webp", width: 360, height: 69, featured: false, shape: "wide", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "sindian", name: {ar: "سنديان", en: "Sindian"}, logoSrc: "/assets/clients-optimized/sindian.webp", width: 360, height: 128, featured: false, shape: "wide", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "bandaroma", name: {ar: "بانداروما", en: "Bandaroma"}, logoSrc: "/assets/clients-optimized/bandaroma.webp", width: 360, height: 92, featured: false, shape: "wide", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "al-yousufiya", name: {ar: "التربية اليوسفية", en: "Al Yousufiya"}, logoSrc: "/assets/clients-optimized/al-yousufiya.webp", width: 351, height: 219, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "al-bustani", name: {ar: "البستاني", en: "Al Bustani"}, logoSrc: "/assets/clients-optimized/al-bustani.webp", width: 170, height: 259, featured: false, shape: "tall", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "basata", name: {ar: "بساطة", en: "Basata"}, logoSrc: "/assets/clients-optimized/basata.webp", width: 360, height: 121, featured: false, shape: "wide", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "tripton", name: {ar: "تريبتون", en: "Tripton"}, logoSrc: "/assets/clients-optimized/tripton.webp", width: 360, height: 81, featured: false, shape: "wide", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "bee-path", name: {ar: "طريق النحل", en: "Bee Path"}, logoSrc: "/assets/clients-optimized/bee-path.webp", width: 236, height: 259, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "al-sham-amana", name: {ar: "الشام أمانة", en: "Al Sham Amana"}, logoSrc: "/assets/clients-optimized/al-sham-amana.webp", width: 259, height: 259, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "plenty", name: {ar: "بلنتي", en: "Plenty"}, logoSrc: "/assets/clients-optimized/plenty.webp", width: 360, height: 177, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "d-khaled-dental", name: {ar: "عيادة د. خالد للأسنان", en: "D. Khaled Dental"}, logoSrc: "/assets/clients-optimized/d-khaled-dental.webp", width: 156, height: 259, featured: false, shape: "tall", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "rolo-bespoke-design", name: {ar: "رولو", en: "ROLO Bespoke Design"}, logoSrc: "/assets/clients-optimized/rolo-bespoke-design.webp", width: 187, height: 240, featured: false, shape: "tall", opticalScale: 1, idleFilter: "luminous-mono", revealSurface: "velvet"},
  {id: "frichi", name: {ar: "فريشي", en: "FRICHI"}, logoSrc: "/assets/clients-optimized/frichi.webp", width: 139, height: 259, featured: false, shape: "tall", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "imam-azam-association", name: {ar: "جمعية الإمام الأعظم", en: "Imam Azam Association"}, logoSrc: "/assets/clients-optimized/imam-azam-association.webp", width: 360, height: 135, featured: false, shape: "wide", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "basamat-najd-trading", name: {ar: "بصمات نجد للتجارة", en: "Basamat Najd Trading"}, logoSrc: "/assets/clients-optimized/basamat-najd-trading.webp", width: 360, height: 67, featured: false, shape: "wide", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "the-fabrics-collection", name: {ar: "ذا فابريكس كولكشن", en: "The Fabrics Collection"}, logoSrc: "/assets/clients-optimized/the-fabrics-collection.webp", width: 360, height: 146, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "luminous-mono", revealSurface: "velvet"},
  {id: "al-huda-dental-clinic", name: {ar: "عيادة الهدى للأسنان", en: "Al Huda Dental Clinic"}, logoSrc: "/assets/clients-optimized/al-huda-dental-clinic.webp", width: 244, height: 259, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "pioneers-publishing-house", name: {ar: "دار الرواد للنشر", en: "Pioneers Publishing House"}, logoSrc: "/assets/clients-optimized/pioneers-publishing-house.webp", width: 256, height: 259, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "suhair-alhalabi", name: {ar: "سهير الحلبي", en: "Suhair AlHalabi"}, logoSrc: "/assets/clients-optimized/suhair-alhalabi.webp", width: 360, height: 165, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "sac", name: {ar: "ساك", en: "SAC"}, logoSrc: "/assets/clients-optimized/sac.webp", width: 360, height: 223, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "dimatur", name: {ar: "ديماتور", en: "Dimatur"}, logoSrc: "/assets/clients-optimized/dimatur.webp", width: 166, height: 259, featured: false, shape: "tall", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "nahw-ala-al-sabil", name: {ar: "نحو على السبيل", en: "Nahw Ala Al Sabil"}, logoSrc: "/assets/clients-optimized/nahw-ala-al-sabil.webp", width: 330, height: 218, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "kids-and-codes", name: {ar: "كيدز آند كودز", en: "Kids and Codes"}, logoSrc: "/assets/clients-optimized/kids-and-codes.webp", width: 245, height: 248, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "dar-al-sunnah", name: {ar: "دار السنة", en: "Dar Al Sunnah"}, logoSrc: "/assets/clients-optimized/dar-al-sunnah.webp", width: 259, height: 259, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "sana-al-madina", name: {ar: "سنا المدينة", en: "Sana Al Madina"}, logoSrc: "/assets/clients-optimized/sana-al-madina.webp", width: 151, height: 259, featured: false, shape: "tall", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "triple-a", name: {ar: "تريبل إيه", en: "Triple A"}, logoSrc: "/assets/clients-optimized/triple-a.webp", width: 266, height: 259, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "hikayat-jabal", name: {ar: "حكاية جبل", en: "Hikayat Jabal"}, logoSrc: "/assets/clients-optimized/hikayat-jabal.webp", width: 303, height: 259, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "4c-mall-damascus", name: {ar: "فور سي مول دمشق", en: "4C Mall Damascus"}, logoSrc: "/assets/clients-optimized/4c-mall-damascus.webp", width: 183, height: 259, featured: false, shape: "tall", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "cm", name: {ar: "سي إم", en: "CM"}, logoSrc: "/assets/clients-optimized/cm.webp", width: 230, height: 229, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "al-bayt-al-dimashqi", name: {ar: "البيت الدمشقي", en: "Al Bayt Al Dimashqi"}, logoSrc: "/assets/clients-optimized/al-bayt-al-dimashqi.webp", width: 360, height: 215, featured: false, shape: "landscape", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "union-of-charitable-associations", name: {ar: "اتحاد الجمعيات الخيرية", en: "Union of Charitable Associations"}, logoSrc: "/assets/clients-optimized/union-of-charitable-associations.webp", width: 253, height: 259, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "kama-rabbayani", name: {ar: "كما ربياني", en: "Kama Rabbayani"}, logoSrc: "/assets/clients-optimized/kama-rabbayani.webp", width: 290, height: 259, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "kwad-kode", name: {ar: "كواد كود", en: "Kwad Kode"}, logoSrc: "/assets/clients-optimized/kwad-kode.webp", width: 353, height: 128, featured: false, shape: "wide", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
  {id: "cyber-standards", name: {ar: "سايبر ستاندردز", en: "Cyber Standards"}, logoSrc: "/assets/clients-optimized/cyber-standards.webp", width: 234, height: 259, featured: false, shape: "square", opticalScale: 1, idleFilter: "invert-mono", revealSurface: "pearl"},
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
