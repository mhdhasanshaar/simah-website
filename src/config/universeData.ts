export type FocusTargetId =
  | 'universe'
  | 'core'
  | 'agency'
  | 'studio'
  | 'training'
  | 'podcast';

export type DivisionId = Exclude<FocusTargetId, 'universe' | 'core'>;
export type LightingPresetId = 'obsidian' | 'chromatic' | 'gallery';
export type Locale = 'en' | 'ar';

export type ServiceIconKey =
  | 'identity'
  | 'strategy'
  | 'campaigns'
  | 'content'
  | 'film'
  | 'photography'
  | 'motion'
  | 'direction'
  | 'labs'
  | 'bootcamps'
  | 'workshops'
  | 'shows'
  | 'audio'
  | 'video';

export interface ServiceSpec {
  id: string;
  divisionId: DivisionId;
  icon: ServiceIconKey;
  name: Record<Locale, string>;
  summary: Record<Locale, string>;
}

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface WorldSpec {
  id: Exclude<FocusTargetId, 'universe'>;
  index: string;
  name: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  sculptureTitle: Record<Locale, string>;
  materialNotes: Record<Locale, string>;
  accentHex: string;
  secondaryHex: string;
  position: Vec3Tuple;
  rotationY: number;
  cameraOffset: Vec3Tuple;
  lookAtOffset: Vec3Tuple;
  orbitRadius?: number;
  orbitTiltX?: number;
  orbitTiltZ?: number;
  services: readonly ServiceSpec[];
}

export interface CameraPreset {
  position: Vec3Tuple;
  target: Vec3Tuple;
}

export interface LightingPresetConfig {
  id: LightingPresetId;
  label: Record<Locale, string>;
  backgroundHex: string;
  fogHex: string;
  fogDensity: number;
  exposure: number;
  keyColor: string;
  keyIntensity: number;
  fillSkyColor: string;
  fillGroundColor: string;
  fillIntensity: number;
  rimColor: string;
  rimIntensity: number;
  accentPurpleIntensity: number;
  accentGoldIntensity: number;
  envIntensity: number;
}

export const SIMAH_PALETTE = {
  purple: '#972587',
  gold: '#d8a234',
  lightGray: '#dfdcdd',
  darkGreen: '#223d20',
  pink: '#d794c1',
  deepPlum: '#3d1b43',
  obsidian: '#060509',
} as const;

/**
 * Cinematic telephoto opening vantage point:
 * Elevated subtle 3/4 angle showcasing genuine Z-depth across foreground,
 * monumental center Core, and elevated background sculptures.
 */
export const UNIVERSE_CAMERA_PRESET: CameraPreset = {
  position: { x: 1.15, y: 3.25, z: 18.2 },
  target: { x: 0, y: 0.95, z: -0.2 },
};

/**
 * True three-dimensional spatial constellation:
 * - SIMAH Core dominates center at (0, 1.35, 0) with radius 2.65
 * - Foreground-Left (Agency) and Midground-Right (Studio) sit proud in front
 * - Elevated Background-Left (Training) and Background-Right (Podcast) anchor upper depth
 * Total Z spread = 8.0 units so perspective and parallax feel genuinely sculptural.
 */
export const WORLD_SPECS: readonly WorldSpec[] = [
  {
    id: 'core',
    index: '00',
    name: { en: 'SIMAH Core', ar: 'نواة سِمة المركزية' },
    subtitle: {
      en: 'Central Creative Mind',
      ar: 'العقل الإبداعي المركزي',
    },
    sculptureTitle: {
      en: 'Optical Crystal Vessel & Synaptic Architecture',
      ar: 'البنية الزجاجية المركزية وشعار سِمة',
    },
    materialNotes: {
      en: 'Monumental dual-shell optical crystal enclosing the sculpted SIMAH calligraphic monolith, organized geodesic neural filaments, floating refractive glass facets, and a single calibrated titanium-gold meridian.',
      ar: 'كرة زجاجية بصرية مزدوجة الطبقات تحتضن مجسم شعار سِمة الخطي بعمق معدني، مع شبكة هندسية منظمة من المسارات الضوئية وشرائح كريستال عائمة.',
    },
    accentHex: SIMAH_PALETTE.purple,
    secondaryHex: SIMAH_PALETTE.gold,
    position: { x: 0, y: 1.35, z: 0 },
    rotationY: 0,
    cameraOffset: { x: 0.55, y: 0.25, z: 7.85 },
    lookAtOffset: { x: 0, y: -0.35, z: 0 },
    services: [],
  },
  {
    id: 'agency',
    index: '01',
    name: { en: 'SIMAH Agency', ar: 'وكالة سِمة' },
    subtitle: {
      en: 'Brand & Marketing Strategy',
      ar: 'الوكالة التسويقية والاستراتيجية',
    },
    sculptureTitle: {
      en: 'Sculpted Royal Plum & Liquid Gold Monolith',
      ar: 'منحوتة البنفسجي الملكي والذهب المصقول',
    },
    materialNotes: {
      en: 'Deeply extruded official SIMAH Agency calligraphy in mirror-lacquered royal plum with heavy brushed-gold architectural chamfers, floating crystal-gold diacritics, and polished chrome typography.',
      ar: 'تجسيد نحتي عميق للشعار الرسمي لوكالة سِمة بطبقات البنفسجي الملكي اللامع وحواف ذهبية مصقولة وتايبوغرافي كروم بارز.',
    },
    accentHex: SIMAH_PALETTE.purple,
    secondaryHex: SIMAH_PALETTE.gold,
    position: { x: -5.85, y: 0.05, z: 3.45 },
    rotationY: 0.44,
    cameraOffset: { x: 2.05, y: 0.52, z: 6.25 },
    lookAtOffset: { x: 0, y: -0.45, z: 0 },
    orbitRadius: 2.15,
    orbitTiltX: 0.62,
    orbitTiltZ: -0.18,
    services: [
      {
        id: 'agency-identity',
        divisionId: 'agency',
        icon: 'identity',
        name: { en: 'Brand Identity', ar: 'الهوية البصرية' },
        summary: {
          en: 'Distinctive visual systems, art direction, and cohesive brand architecture.',
          ar: 'تصميم أنظمة الهوية البصرية وبناء شخصية العلامة التجارية المتكاملة.',
        },
      },
      {
        id: 'agency-strategy',
        divisionId: 'agency',
        icon: 'strategy',
        name: { en: 'Marketing Strategy', ar: 'الاستراتيجية التسويقية' },
        summary: {
          en: 'Market positioning, audience intelligence, and full-funnel growth blueprints.',
          ar: 'تحليل السوق وبناء خطط النمو والتموضع التنافسي للعلامات التجارية.',
        },
      },
      {
        id: 'agency-campaigns',
        divisionId: 'agency',
        icon: 'campaigns',
        name: { en: 'Digital Campaigns', ar: 'الحملات الرقمية' },
        summary: {
          en: 'High-impact omnichannel launches engineered for measurable conversion.',
          ar: 'إطلاق حملات رقمية متكاملة مصممة لتحقيق أثر قابل للقياس.',
        },
      },
      {
        id: 'agency-content',
        divisionId: 'agency',
        icon: 'content',
        name: { en: 'Creative Content', ar: 'المحتوى الإبداعي' },
        summary: {
          en: 'Editorial storytelling, bilingual copywriting, and cultural social narratives.',
          ar: 'صناعة المحتوى القصصي والإبداعي المتوافق مع صوت العلامة وهويتها.',
        },
      },
    ],
  },
  {
    id: 'studio',
    index: '02',
    name: { en: 'SIMAH Studio', ar: 'استوديو سِمة' },
    subtitle: {
      en: 'Filming · Podcast · Products · Coverage & Live',
      ar: 'تصوير · بودكاست · منتجات · تغطيات وبث مباشر',
    },
    sculptureTitle: {
      en: 'Smoked Crystal Prism & Brushed Gold Clapper',
      ar: 'منشور الكريستال المدخن والكلاكيت الذهبي',
    },
    materialNotes: {
      en: 'Standalone sculptural clapperboard extruded in staggered architectural relief: smoked optical glass corner facets, heavy titanium-plum shutter block, detached champagne-gold slate arm, and solid chrome wordmark.',
      ar: 'مجسم نحتي مستقل لشعار الاستوديو بعمق طبقي: زوايا كريستال مدخن، جسم غالق معدني داكن، ذراع كلاكيت ذهبي بارز، وتايبوغرافي كروم.',
    },
    accentHex: SIMAH_PALETTE.pink,
    secondaryHex: SIMAH_PALETTE.lightGray,
    position: { x: 5.75, y: 0.72, z: 2.35 },
    rotationY: -0.46,
    cameraOffset: { x: -2.1, y: 0.52, z: 6.25 },
    lookAtOffset: { x: 0, y: -0.45, z: 0 },
    orbitRadius: 2.15,
    orbitTiltX: 0.65,
    orbitTiltZ: 0.2,
    services: [
      {
        id: 'studio-podcasts-reels',
        divisionId: 'studio',
        icon: 'video',
        name: {
          en: 'Podcasts, Reels & Lessons',
          ar: 'بودكاست وريلز ودروس أونلاين',
        },
        summary: {
          en: 'Podcasts, interviews, social reels, and online lessons filmed inside equipped studio corners.',
          ar: 'تصوير البودكاست والمقابلات والريلز والدروس الأونلاين داخل الاستوديو.',
        },
      },
      {
        id: 'studio-product-photography',
        divisionId: 'studio',
        icon: 'photography',
        name: { en: 'Product Photography', ar: 'تصوير المنتجات' },
        summary: {
          en: 'Dedicated product corner, black set, and cyclorama lighting for commercial clarity.',
          ar: 'تصوير احترافي للمنتجات ضمن ركن المنتجات والسيت الأسود والكروما.',
        },
      },
      {
        id: 'studio-events-livestream',
        divisionId: 'studio',
        icon: 'film',
        name: {
          en: 'Events, Live & Drone',
          ar: 'تغطيات وبث مباشر ودرون',
        },
        summary: {
          en: "Events and conferences coverage, live streaming, men's weddings, outdoor and drone filming.",
          ar: 'تغطية الفعاليات والمؤتمرات والبث المباشر وأعراس الرجال والتصوير الخارجي والدرون.',
        },
      },
      {
        id: 'studio-space-rental',
        divisionId: 'studio',
        icon: 'direction',
        name: { en: 'Space & Gear Rental', ar: 'تأجير المساحة والمعدات' },
        summary: {
          en: 'Space, decor, and gear rental with or without operator across chroma/cyclorama, black set, podcast, and product corners.',
          ar: 'تأجير مساحة الاستوديو والديكور والمعدات مع مشغّل أو بدونه عبر أركانه الأربعة.',
        },
      },
    ],
  },
  {
    id: 'training',
    index: '03',
    name: { en: 'SIMAH Training', ar: 'مركز سِمة للتدريب' },
    subtitle: {
      en: 'Practical Content Creation Courses',
      ar: 'دورات عملية بصناعة المحتوى',
    },
    sculptureTitle: {
      en: 'Stratified Forest Emerald & Chrome Chevron',
      ar: 'المجسم المعماري الزمردي والكروم',
    },
    materialNotes: {
      en: 'Heavy three-strata chevron monolith crafted from deep forest-emerald lacquer, anodized obsidian structural spine, champagne-gold chamfers, and an aligned crystal front facet paired with architectural stacked metal lettering.',
      ar: 'مجسم السهم المعماري من ثلاث طبقات: الأخضر الزمردي الداكن، عمود أوبسيديان داخلي، حواف ذهبية، وطبقة زجاجية متطابقة مع حروف معدنية بارزة.',
    },
    accentHex: SIMAH_PALETTE.darkGreen,
    secondaryHex: SIMAH_PALETTE.gold,
    position: { x: -4.7, y: 2.65, z: -4.15 },
    rotationY: 0.34,
    cameraOffset: { x: -1.2, y: 0.48, z: 6.05 },
    lookAtOffset: { x: 0, y: -0.45, z: 0 },
    orbitRadius: 2.15,
    orbitTiltX: 0.58,
    orbitTiltZ: -0.14,
    services: [
      {
        id: 'training-voice-over',
        divisionId: 'training',
        icon: 'audio',
        name: { en: 'Voice-Over', ar: 'التعليق الصوتي' },
        summary: {
          en: 'Practical content creation training in vocal delivery and microphone performance.',
          ar: 'دورة عملية بصناعة المحتوى في الإلقاء الصوتي والتعامل مع الميكروفون.',
        },
      },
      {
        id: 'training-graphic-design',
        divisionId: 'training',
        icon: 'identity',
        name: { en: 'Graphic Design', ar: 'تصميم الغرافيك' },
        summary: {
          en: 'Hands-on visual design training in composition, typography, and brand graphics.',
          ar: 'دورة عملية في أسس التصميم والتكوين وتنسيق الخطوط للمحتوى الرقمي.',
        },
      },
      {
        id: 'training-photography',
        divisionId: 'training',
        icon: 'photography',
        name: { en: 'Photography', ar: 'التصوير' },
        summary: {
          en: 'Applied photography training in camera control, framing, and lighting craft.',
          ar: 'دورة عملية في التحكم بالكاميرا وقواعد الكادر وتوزيع الإضاءة.',
        },
      },
      {
        id: 'training-storyboard',
        divisionId: 'training',
        icon: 'content',
        name: { en: 'Storyboard', ar: 'ستوري بورد' },
        summary: {
          en: 'Visual storytelling and shot-sequencing practice before filming or animation.',
          ar: 'دورة عملية لتحويل الأفكار والنصوص إلى مشاهد بصرية متسلسلة.',
        },
      },
      {
        id: 'training-motion-graphics',
        divisionId: 'training',
        icon: 'motion',
        name: { en: 'Motion Graphics', ar: 'الموشن غرافيك' },
        summary: {
          en: 'Practical motion timing, kinetic typography, and scene transition training.',
          ar: 'دورة عملية في مبادئ التحريك وضبط التوقيت وبناء مشاهد الموشن.',
        },
      },
    ],
  },
  {
    id: 'podcast',
    index: '04',
    name: { en: 'SIMAH Podcast', ar: 'بودكاست سِمة' },
    subtitle: {
      en: 'Recording & Filming Episodes & Interviews',
      ar: 'حوارات وقضايا سورية',
    },
    sculptureTitle: {
      en: 'Burnished Liquid Gold & Velvet Plum Sculpture',
      ar: 'منحوتة الذهب السائل والبنفسجي المخملي',
    },
    materialNotes: {
      en: 'Pure two-tone sculptural logo preserving the exact gold notched diamond in heavy mirror-burnished liquid gold alongside deeply beveled velvet deep-plum Arabic calligraphy with rose-chrome side walls.',
      ar: 'تجسيد نحتي أمين لثنائية ألوان الشعار الأصلي: الجوهرة الذهبية المصقولة بعمق ثلاثي الأبعاد بجانب خط «بودكاست سِمة» بالبنفسجي المخملي وحواف كروم وردي.',
    },
    accentHex: SIMAH_PALETTE.gold,
    secondaryHex: SIMAH_PALETTE.gold,
    position: { x: 4.85, y: 2.35, z: -3.75 },
    rotationY: -0.36,
    cameraOffset: { x: 1.2, y: 0.48, z: 6.05 },
    lookAtOffset: { x: 0, y: -0.45, z: 0 },
    orbitRadius: 2.15,
    orbitTiltX: 0.58,
    orbitTiltZ: 0.16,
    services: [
      {
        id: 'podcast-studio-corner',
        divisionId: 'podcast',
        icon: 'shows',
        name: { en: 'Equipped Podcast Corner', ar: 'الصحة النفسية' },
        summary: {
          en: 'A dedicated service and corner inside the Studio featuring professional chairs and mics.',
          ar: 'حوار مع د. ملهم الحراكي عن الصحة النفسية للسوريين.',
        },
      },
      {
        id: 'podcast-video-episodes',
        divisionId: 'podcast',
        icon: 'video',
        name: { en: 'Video Episodes & Interviews', ar: 'الاقتصاد السوري' },
        summary: {
          en: 'Recording and filming visual podcast episodes and interviews inside the studio corner.',
          ar: 'حوار مع د. منذر قحف عن الاقتصاد الإسلامي ومستقبل سوريا.',
        },
      },
      {
        id: 'podcast-editing-on-demand',
        divisionId: 'podcast',
        icon: 'audio',
        name: { en: 'Editing on Demand', ar: 'الدماغ البشري' },
        summary: {
          en: 'Optional audio-visual episode editing and clean mastering available upon request.',
          ar: 'حوار مع د. خالد حمزة عن أثر صدمات الحرب.',
        },
      },
    ],
  },
];

export const LIGHTING_PRESETS: Record<LightingPresetId, LightingPresetConfig> = {
  obsidian: {
    id: 'obsidian',
    label: { en: 'Obsidian', ar: 'أوبسيديان' },
    backgroundHex: '#060509',
    fogHex: '#060509',
    fogDensity: 0.011,
    exposure: 0.85,
    keyColor: '#fff4e4',
    keyIntensity: 1.59,
    fillSkyColor: '#8d75a8',
    fillGroundColor: '#0e0814',
    fillIntensity: 0.26,
    rimColor: '#c884f5',
    rimIntensity: 1.53,
    accentPurpleIntensity: 1.32,
    accentGoldIntensity: 1.23,
    envIntensity: 0.72,
  },
  chromatic: {
    id: 'chromatic',
    label: { en: 'Chromatic', ar: 'كروماتيك' },
    backgroundHex: '#090510',
    fogHex: '#090510',
    fogDensity: 0.0105,
    exposure: 0.92,
    keyColor: '#f7deff',
    keyIntensity: 1.6,
    fillSkyColor: '#c074b2',
    fillGroundColor: '#190826',
    fillIntensity: 0.36,
    rimColor: '#e6b249',
    rimIntensity: 1.85,
    accentPurpleIntensity: 2.4,
    accentGoldIntensity: 2.1,
    envIntensity: 0.85,
  },
  gallery: {
    id: 'gallery',
    label: { en: 'Gallery', ar: 'معرض' },
    backgroundHex: '#100e16',
    fogHex: '#100e16',
    fogDensity: 0.009,
    exposure: 0.96,
    keyColor: '#ffffff',
    keyIntensity: 1.9,
    fillSkyColor: '#d9d2e6',
    fillGroundColor: '#1d1826',
    fillIntensity: 0.48,
    rimColor: '#f5d9a6',
    rimIntensity: 1.35,
    accentPurpleIntensity: 1.25,
    accentGoldIntensity: 1.32,
    envIntensity: 0.95,
  },
};

export function getWorldSpec(
  id: Exclude<FocusTargetId, 'universe'>,
): WorldSpec {
  const found = WORLD_SPECS.find((w) => w.id === id);
  if (!found) {
    throw new Error(`Unknown world spec: ${id}`);
  }
  return found;
}

export function getServiceById(serviceId: string): ServiceSpec | null {
  for (const world of WORLD_SPECS) {
    const found = world.services.find((s) => s.id === serviceId);
    if (found) return found;
  }
  return null;
}

export function getCameraPresetForTarget(target: FocusTargetId): CameraPreset {
  if (target === 'universe') {
    return UNIVERSE_CAMERA_PRESET;
  }
  const spec = getWorldSpec(target);
  return {
    position: {
      x: spec.position.x + spec.cameraOffset.x,
      y: spec.position.y + spec.cameraOffset.y,
      z: spec.position.z + spec.cameraOffset.z,
    },
    target: {
      x: spec.position.x + spec.lookAtOffset.x,
      y: spec.position.y + spec.lookAtOffset.y,
      z: spec.position.z + spec.lookAtOffset.z,
    },
  };
}

export function computeMinimumWorldClearance(): number {
  let minDistance = Number.POSITIVE_INFINITY;
  for (let i = 0; i < WORLD_SPECS.length; i++) {
    for (let j = i + 1; j < WORLD_SPECS.length; j++) {
      const a = WORLD_SPECS[i].position;
      const b = WORLD_SPECS[j].position;
      const d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      if (d < minDistance) minDistance = d;
    }
  }
  return minDistance;
}

export function computeDepthSpread(): number {
  let minZ = Number.POSITIVE_INFINITY;
  let maxZ = Number.NEGATIVE_INFINITY;
  for (const w of WORLD_SPECS) {
    if (w.position.z < minZ) minZ = w.position.z;
    if (w.position.z > maxZ) maxZ = w.position.z;
  }
  return maxZ - minZ;
}
