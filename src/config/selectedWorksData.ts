import type { CameraPreset, DivisionId, Locale, Vec3Tuple } from './universeData.ts';
import {agencyVideos} from './agencyVideos.ts';

export type WorkAspectPreset = 'wide' | 'landscape' | 'editorial' | 'portrait';
export type WorkMediaType = 'image' | 'video';

export interface ProductionDetailRow {
  label: Record<Locale, string>;
  value: Record<Locale, string>;
}

export interface SelectedWorkItem {
  id: string;
  index: string;
  divisionId: DivisionId;
  mediaType: WorkMediaType;
  aspectPreset: WorkAspectPreset;
  yearLabel: string;
  title: Record<Locale, string>;
  category: Record<Locale, string>;
  shortDescriptor: Record<Locale, string>;
  placeholderNotice: Record<Locale, string>;
  description: Record<Locale, string>;
  productionDetails: readonly ProductionDetailRow[];
  /** Lightweight responsive preview for low-res/mobile prefetch */
  thumbSrc: string;
  /** High-craft WebP asset loaded lazily onto 3D exhibition canvas */
  gallerySrc: string;
  /** High-resolution asset shown as fallback/poster */
  fullSrc: string;
  /** Optional direct HTML5 video source */
  videoSrc?: string;
  /** Official YouTube video ID for embedded presentation playback */
  youtubeId?: string;
  /** Canonical YouTube link shared by the agency */
  youtubeUrl?: string;
  imageAlt: Record<Locale, string>;
  accentHex: string;
}

export interface ExhibitionCanvasLayout {
  item: SelectedWorkItem;
  order: number;
  width: number;
  height: number;
  position: Vec3Tuple;
  rotation: Vec3Tuple;
  side: 'left' | 'right';
}

export interface ExhibitionLayoutResult {
  canvases: readonly ExhibitionCanvasLayout[];
  corridorStartZ: number;
  corridorEndZ: number;
  spacingZ: number;
}

export function extractYouTubeVideoId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === 'youtu.be') {
      const id = parsed.pathname.replace(/^\/+/, '').split('/')[0];
      return id || null;
    }
    if (
      parsed.hostname.endsWith('youtube.com') ||
      parsed.hostname.endsWith('youtube-nocookie.com')
    ) {
      if (parsed.pathname.startsWith('/shorts/')) {
        return parsed.pathname.split('/')[2] || null;
      }
      if (parsed.pathname.startsWith('/embed/')) {
        return parsed.pathname.split('/')[2] || null;
      }
      const v = parsed.searchParams.get('v');
      if (v) return v;
    }
  } catch {
    return null;
  }
  return null;
}

export function buildYouTubeEmbedUrl(
  youtubeId: string,
  options?: { autoplay?: boolean; muted?: boolean; loop?: boolean; controls?: boolean },
): string {
  const encodedId = encodeURIComponent(youtubeId);
  const autoplay = options?.autoplay ?? true;
  const muted = options?.muted ?? true;
  const loop = options?.loop ?? true;

  const params = new URLSearchParams({
    rel: '0',
    playsinline: '1',
  });
  if (options?.controls === false) params.set('controls', '0');
  if (autoplay) params.set('autoplay', '1');
  if (muted) params.set('mute', '1');
  if (loop) {
    params.set('loop', '1');
    params.set('playlist', youtubeId);
  }
  return `https://www.youtube.com/embed/${encodedId}?${params.toString()}`;
}

export const SELECTED_WORKS_EXHIBITION_COPY = {
  index: '05',
  kicker: { en: 'Selected Works', ar: 'أعمال مختارة' },
  headline: {
    en: 'Creative Exhibition',
    ar: 'من أعمال الوكالة',
  },
  subheadline: {
    en: 'Leaving the SIMAH orbit to walk through floating spatial studies across film, identity, reels, and audio production.',
    ar: 'مغادرة مدار سِمة للدخول إلى مساحة عرض ثلاثية الأبعاد تضم مختارات من أفلام وإنتاجات سِمة المرئية والصوتية.',
  },
  disclaimer: {
    en: 'Published reels, documentaries, brand films, and vertical productions from SIMAH across 16:9 and 9:16 formats.',
    ar: 'شاهد مختارات من أعمال الوكالة، أو تصفّح الأرشيف حسب نوع العمل.',
  },
  allFilter: { en: 'All Works', ar: 'كل الأعمال' },
  scrollGuide: {
    en: 'Scroll to walk the exhibition · Hover a canvas to focus · Click to watch full video',
    ar: 'مرّر للتجول داخل المعرض · مرّر المؤشر للتركيز · انقر لمشاهدة الفيديو كاملاً',
  },
  mobileGuide: {
    en: 'Scroll through the exhibition · Tap any canvas to watch video',
    ar: 'مرّر لاستعراض المعرض · انقر على أي لوحة لمشاهدة العمل',
  },
  openPresentation: { en: 'Play Video', ar: 'تشغيل الفيديو' },
  viewDetails: { en: 'Project Details', ar: 'تفاصيل العمل' },
  backToVideo: { en: 'Back to Video', ar: 'العودة للفيديو' },
  watchOnYoutube: { en: 'Open on YouTube', ar: 'فتح على يوتيوب' },
  closePresentation: { en: 'Close Video', ar: 'إغلاق الفيديو' },
  prevProject: { en: 'Previous Work', ar: 'العمل السابق' },
  nextProject: { en: 'Next Work', ar: 'العمل التالي' },
  videoBadge: { en: '16:9 Cinema Film', ar: 'فيديو عرضي 16:9' },
  shortBadge: { en: '9:16 Vertical Reel', ar: 'فيديو طولي 9:16' },
  stillBadge: { en: 'Visual Study', ar: 'دراسة بصرية' },
  discussProject: { en: 'Initiate a Similar Project', ar: 'اطلب مشروعاً مشابهاً' },
  exploreDivision: { en: 'Inspect Division in 3D', ar: 'معاينة القسم ثلاثياً' },
  viewAllArchive: { en: 'All Works Archive', ar: 'معرض الأعمال' },
} as const;

export const WORKS_ARCHIVE_COPY = {
  kickerPrefix: 'WORKS ARCHIVE',
  kickerAr: 'أرشيف الأعمال',
  kickerEn: 'WORKS ARCHIVE — Full Catalogue',
  headline: {
    en: 'All SIMAH Works & Productions',
    ar: 'جميع أعمال سِمة',
  },
  lead: {
    en: 'A dedicated showcase where all SIMAH works will be presented and organized by category and by client entity.',
    ar: 'من بناء الهوية إلى إنتاج الفيديو، تصفّح المشاريع واختر ما يشبه فكرتك.',
  },
  categoryFilterLabel: { en: 'By Category', ar: 'التصنيف حسب الفئة' },
  entityFilterLabel: { en: 'By Client / Entity', ar: 'التصنيف حسب الجهة' },
  comingSoonSlot: { en: 'To be populated', ar: 'سيُضاف قريباً' },
  emptyTitle: {
    en: 'This section is currently empty',
    ar: 'هذا القسم فارغ حالياً',
  },
  emptyBody: {
    en: 'Categorized works organized by discipline and client entity will be published here.',
    ar: 'سيتم لاحقاً إضافة الأعمال كاملةً وتصنيفها حسب الكاتوغري وحسب الجهة.',
  },
  backToExhibition: {
    en: 'Back to Exhibition',
    ar: 'العودة إلى المعرض المختار',
  },
  startProject: {
    en: "Let's Create Together",
    ar: 'لنبدع معاً',
  },
} as const;

/**
 * Declarative portfolio catalog populated with SIMAH's real YouTube films and
 * vertical Shorts interleaved rhythmically between 16:9 wide screens and 9:16
 * vertical monoliths.
 */
export const SELECTED_WORKS_CATALOG: readonly SelectedWorkItem[] = [
  {
    id: 'work-yt-Pb9MvfDK-nc',
    index: '01',
    divisionId: 'studio',
    mediaType: 'video',
    aspectPreset: 'wide',
    yearLabel: '2025 · 16:9 SHOWREEL',
    youtubeId: 'Pb9MvfDK-nc',
    youtubeUrl: 'https://youtu.be/Pb9MvfDK-nc?si=ODH6EDK0JR_H5e_N',
    title: {
      en: 'Simah Studio Showreel 2025',
      ar: 'عرض أعمال استوديو سِمة 2025',
    },
    category: {
      en: 'SIMAH Studio · Commercial Film',
      ar: 'استوديو سِمة · الإنتاج السينمائي',
    },
    shortDescriptor: {
      en: 'Flagship cinematography, commercial direction, and visual craft reel',
      ar: 'خلاصة الإنتاج السينمائي والإعلاني والإخراج البصري في استوديو سِمة',
    },
    placeholderNotice: {
      en: 'SIMAH Studio Official Release · 16:9 Showreel',
      ar: 'إصدار رسمي من استوديو سِمة · عرض سينمائي 16:9',
    },
    description: {
      en: 'The 2025 showreel from SIMAH Studio showcasing commercial films, dynamic lighting setups, brand storytelling, and cinema-grade post-production.',
      ar: 'العرض السنوي الرسمي لاستوديو سِمة 2025، يجمع مختارات من الأفلام الإعلانية والإخراج السينمائي وإدارة الإضاءة والمونتاج.',
    },
    productionDetails: [
      {
        label: { en: 'Division', ar: 'القسم' },
        value: { en: 'SIMAH Studio', ar: 'استوديو سِمة' },
      },
      {
        label: { en: 'Format', ar: 'الصيغة' },
        value: { en: '16:9 Widescreen Showreel', ar: 'فيديو عرضي 16:9' },
      },
      {
        label: { en: 'Channel', ar: 'القناة' },
        value: { en: 'Simah Agency · وكالة سِمة', ar: 'Simah Agency · وكالة سِمة' },
      },
    ],
    thumbSrc: '/works/yt-Pb9MvfDK-nc-thumb.webp',
    gallerySrc: '/works/yt-Pb9MvfDK-nc.webp',
    fullSrc: '/works/yt-Pb9MvfDK-nc.webp',
    imageAlt: {
      en: 'Simah Studio Showreel 2025 video thumbnail',
      ar: 'صورة عرض أعمال استوديو سِمة 2025',
    },
    accentHex: '#d8a234',
  },
  {
    id: 'work-yt-cIDRSgS5Heo',
    index: '02',
    divisionId: 'agency',
    mediaType: 'video',
    aspectPreset: 'portrait',
    yearLabel: 'REBRAND · 9:16 SHORT',
    youtubeId: 'cIDRSgS5Heo',
    youtubeUrl: 'https://youtube.com/shorts/cIDRSgS5Heo?si=XbBeFqDKs1zey5Ss',
    title: {
      en: 'Sakaker Al-Sabah — Rebranding',
      ar: 'سكاكر الصباح — إعادة بناء الهوية',
    },
    category: {
      en: 'SIMAH Agency · Brand Identity',
      ar: 'وكالة سِمة · الهوية البصرية',
    },
    shortDescriptor: {
      en: 'Vertical brand transformation & visual identity showcase',
      ar: 'رحلة تطوير وتحديث الهوية البصرية لعلامة سكاكر الصباح',
    },
    placeholderNotice: {
      en: 'SIMAH Agency Case Reel · 9:16 Vertical Format',
      ar: 'حالة دراسية من وكالة سِمة · فيديو طولي 9:16',
    },
    description: {
      en: 'A vertical brand reveal presenting the refreshed visual identity, packaging direction, and cohesive design language for Sakaker Al-Sabah.',
      ar: 'عرض مرئي طولي يوثّق إعادة بناء الهوية البصرية لعلامة سكاكر الصباح وتطوير نظامها اللوني وتطبيقاتها.',
    },
    productionDetails: [
      {
        label: { en: 'Division', ar: 'القسم' },
        value: { en: 'SIMAH Agency', ar: 'وكالة سِمة' },
      },
      {
        label: { en: 'Format', ar: 'الصيغة' },
        value: { en: '9:16 Vertical Short', ar: 'فيديو طولي 9:16' },
      },
      {
        label: { en: 'Scope', ar: 'النطاق' },
        value: { en: 'Rebranding & Brand Reveal', ar: 'إعادة تصميم الهوية البصرية' },
      },
    ],
    thumbSrc: '/works/yt-cIDRSgS5Heo-thumb.webp',
    gallerySrc: '/works/yt-cIDRSgS5Heo.webp',
    fullSrc: '/works/yt-cIDRSgS5Heo.webp',
    imageAlt: {
      en: 'Sakaker Al-Sabah Rebranding vertical video thumbnail',
      ar: 'فيديو إعادة بناء هوية سكاكر الصباح',
    },
    accentHex: '#d794c1',
  },
  {
    id: 'work-yt-FY_sEh7MV5E',
    index: '03',
    divisionId: 'studio',
    mediaType: 'video',
    aspectPreset: 'wide',
    yearLabel: 'DOCUMENTARY · 16:9 FILM',
    youtubeId: 'FY_sEh7MV5E',
    youtubeUrl: 'https://youtu.be/FY_sEh7MV5E?si=LrBail2EMha3txK9',
    title: {
      en: 'Barzeh.. Memory of Generations',
      ar: 'برزة.. ذاكرة أجيال من المواجهة',
    },
    category: {
      en: 'SIMAH Studio · Documentary Film',
      ar: 'استوديو سِمة · الفيلم الوثائقي',
    },
    shortDescriptor: {
      en: 'Documentary storytelling & historical narrative cinema',
      ar: 'عمل وثائقي يروي ذاكرة الأجيال بأسلوب سردي سينمائي',
    },
    placeholderNotice: {
      en: 'SIMAH Studio Documentary · 16:9 Feature Film',
      ar: 'إنتاج وثائقي من استوديو سِمة · عرض سينمائي 16:9',
    },
    description: {
      en: 'Documentary production by SIMAH exploring generational memory and resilience in Barzeh through archival storytelling and field cinematography.',
      ar: 'فيلم وثائقي من إنتاج سِمة يوثّق ذاكرة أجيال من المواجهة في برزة عبر السرد البصري والتصوير الميداني.',
    },
    productionDetails: [
      {
        label: { en: 'Division', ar: 'القسم' },
        value: { en: 'SIMAH Studio', ar: 'استوديو سِمة' },
      },
      {
        label: { en: 'Format', ar: 'الصيغة' },
        value: { en: '16:9 Documentary Film', ar: 'فيلم وثائقي 16:9' },
      },
      {
        label: { en: 'Channel', ar: 'القناة' },
        value: { en: 'Simah Agency · وكالة سِمة', ar: 'Simah Agency · وكالة سِمة' },
      },
    ],
    thumbSrc: '/works/yt-FY_sEh7MV5E-thumb.webp',
    gallerySrc: '/works/yt-FY_sEh7MV5E.webp',
    fullSrc: '/works/yt-FY_sEh7MV5E.webp',
    imageAlt: {
      en: 'Barzeh Memory of Generations documentary thumbnail',
      ar: 'صورة الفيلم الوثائقي برزة ذاكرة أجيال من المواجهة',
    },
    accentHex: '#e5c67b',
  },
  {
    id: 'work-yt-2UxDMbz5wWY',
    index: '04',
    divisionId: 'agency',
    mediaType: 'video',
    aspectPreset: 'wide',
    yearLabel: '2023 · 16:9 SHOWREEL',
    youtubeId: '2UxDMbz5wWY',
    youtubeUrl: 'https://youtu.be/2UxDMbz5wWY',
    title: {
      en: 'Simah Agency Showreel 2023',
      ar: 'عرض أعمال وكالة سِمة 2023',
    },
    category: {
      en: 'SIMAH Agency · Brand & Campaigns',
      ar: 'وكالة سِمة · العلامات والحملات',
    },
    shortDescriptor: {
      en: 'Integrated identity systems, campaigns, and multi-sector works',
      ar: 'محفظة متكاملة من مشاريع الهوية والحملات التسويقية المتنوعة',
    },
    placeholderNotice: {
      en: 'SIMAH Agency Official Release · 16:9 Showreel',
      ar: 'إصدار رسمي من وكالة سِمة · عرض أعمال 16:9',
    },
    description: {
      en: 'An agency retrospective gathering selected branding systems, digital campaign launches, and visual production milestones across client sectors.',
      ar: 'عرض مرئي يوثّق أبرز مشاريع وكالة سِمة في بناء العلامات التجارية والحملات التسويقية المتكاملة.',
    },
    productionDetails: [
      {
        label: { en: 'Division', ar: 'القسم' },
        value: { en: 'SIMAH Agency', ar: 'وكالة سِمة' },
      },
      {
        label: { en: 'Format', ar: 'الصيغة' },
        value: { en: '16:9 Agency Reel', ar: 'فيديو عرضي 16:9' },
      },
      {
        label: { en: 'Channel', ar: 'القناة' },
        value: { en: 'Simah Agency · وكالة سِمة', ar: 'Simah Agency · وكالة سِمة' },
      },
    ],
    thumbSrc: '/works/yt-2UxDMbz5wWY-thumb.webp',
    gallerySrc: '/works/yt-2UxDMbz5wWY.webp',
    fullSrc: '/works/yt-2UxDMbz5wWY.webp',
    imageAlt: {
      en: 'Simah Agency Showreel 2023 video thumbnail',
      ar: 'صورة عرض أعمال وكالة سِمة 2023',
    },
    accentHex: '#c95db8',
  },
  {
    id: 'work-yt-5eQCphFSKZc',
    index: '05',
    divisionId: 'agency',
    mediaType: 'video',
    aspectPreset: 'portrait',
    yearLabel: 'CAMPAIGN · 9:16 SHORT',
    youtubeId: '5eQCphFSKZc',
    youtubeUrl: 'https://youtube.com/shorts/5eQCphFSKZc?si=clfXCM9We6PQ3VLs',
    title: {
      en: 'Smile & Shine Dental Clinic',
      ar: 'عيادة Smile & Shine لطب الأسنان',
    },
    category: {
      en: 'SIMAH Agency · Social Campaign',
      ar: 'وكالة سِمة · الحملات الرقمية',
    },
    shortDescriptor: {
      en: 'Vertical medical brand commercial & fast-paced social storytelling',
      ar: 'إعلان طولي سريع الإيقاع لعيادة Smile & Shine لطب الأسنان',
    },
    placeholderNotice: {
      en: 'SIMAH Client Campaign · 9:16 Vertical Format',
      ar: 'حملة رقمية من سِمة · فيديو طولي 9:16',
    },
    description: {
      en: 'Short-form vertical commercial produced for Smile & Shine Dental Clinic, tailored for mobile-first social media engagement.',
      ar: 'إنتاج إعلاني قصير بصيغة طولية مخصصة لمنصات التواصل الاجتماعي لصالح عيادة Smile & Shine لطب الأسنان.',
    },
    productionDetails: [
      {
        label: { en: 'Division', ar: 'القسم' },
        value: { en: 'SIMAH Agency', ar: 'وكالة سِمة' },
      },
      {
        label: { en: 'Format', ar: 'الصيغة' },
        value: { en: '9:16 Vertical Short', ar: 'فيديو طولي 9:16' },
      },
      {
        label: { en: 'Sector', ar: 'القطاع' },
        value: { en: 'Healthcare & Dental', ar: 'الرعاية الطبية' },
      },
    ],
    thumbSrc: '/works/yt-5eQCphFSKZc-thumb.webp',
    gallerySrc: '/works/yt-5eQCphFSKZc.webp',
    fullSrc: '/works/yt-5eQCphFSKZc.webp',
    imageAlt: {
      en: 'Smile & Shine Dental Clinic vertical reel thumbnail',
      ar: 'فيديو عيادة Smile & Shine لطب الأسنان',
    },
    accentHex: '#d8a234',
  },
  {
    id: 'work-yt-jcktzNAWQnA',
    index: '06',
    divisionId: 'studio',
    mediaType: 'video',
    aspectPreset: 'wide',
    yearLabel: 'PRODUCTION · 16:9 FILM',
    youtubeId: 'jcktzNAWQnA',
    youtubeUrl: 'https://youtu.be/jcktzNAWQnA?si=HqYn6NX48tYxcQCk',
    title: {
      en: 'Advanced Media in Syria — Video Production',
      ar: 'الإنتاج المرئي المتقدم في سوريا',
    },
    category: {
      en: 'SIMAH Studio · Video Production',
      ar: 'استوديو سِمة · الإنتاج المرئي',
    },
    shortDescriptor: {
      en: 'Multi-crew cinematography, gear workflow, and studio craftsmanship',
      ar: 'استعراض قدرات التصوير والمعدات الاحترافية وفرق الإنتاج الميداني',
    },
    placeholderNotice: {
      en: 'SIMAH Studio Showcase · 16:9 Production Film',
      ar: 'إنتاج مرئي من استوديو سِمة · عرض 16:9',
    },
    description: {
      en: 'Behind-the-scenes and capability showcase highlighting advanced video production standards, camera movement, and on-set execution in Syria.',
      ar: 'عرض لقدرات الإنتاج المرئي المتقدم في استوديو سِمة، يبرز معايير التصوير الاحترافي وتنفيذ المواقع الميدانية في سوريا.',
    },
    productionDetails: [
      {
        label: { en: 'Division', ar: 'القسم' },
        value: { en: 'SIMAH Studio', ar: 'استوديو سِمة' },
      },
      {
        label: { en: 'Format', ar: 'الصيغة' },
        value: { en: '16:9 Widescreen Film', ar: 'فيديو عرضي 16:9' },
      },
      {
        label: { en: 'Scope', ar: 'النطاق' },
        value: { en: 'Cinematography & Set Workflow', ar: 'التصوير السينمائي والإنتاج' },
      },
    ],
    thumbSrc: '/works/yt-jcktzNAWQnA-thumb.webp',
    gallerySrc: '/works/yt-jcktzNAWQnA.webp',
    fullSrc: '/works/yt-jcktzNAWQnA.webp',
    imageAlt: {
      en: 'Advanced Media in Syria Video Production thumbnail',
      ar: 'فيديو الإنتاج المرئي المتقدم في سوريا',
    },
    accentHex: '#d794c1',
  },
  {
    id: 'work-yt--lWoW9vwHC0',
    index: '07',
    divisionId: 'agency',
    mediaType: 'video',
    aspectPreset: 'wide',
    yearLabel: 'COVERAGE · 16:9 FILM',
    youtubeId: '-lWoW9vwHC0',
    youtubeUrl: 'https://youtu.be/-lWoW9vwHC0?si=3BievgfvZlhHu4U7',
    title: {
      en: 'Days Passed & Legacy Remained — Damascus Closing Report',
      ar: 'انقضت الأيام وبقي الأثر — التقرير الختامي بدمشق',
    },
    category: {
      en: 'SIMAH Agency · Event Documentary',
      ar: 'وكالة سِمة · التغطية الوثائقية',
    },
    shortDescriptor: {
      en: 'Closing documentary report for Majalis Sahih Imam Muslim in Damascus',
      ar: 'التقرير الختامي لمجالس سماع صحيح الإمام مسلم في دمشق',
    },
    placeholderNotice: {
      en: 'SIMAH Documentary Coverage · 16:9 Widescreen',
      ar: 'تغطية وثائقية من سِمة · عرض 16:9',
    },
    description: {
      en: 'Closing documentary report capturing the atmosphere, scholarly gatherings, and enduring cultural impact of the Sahih Imam Muslim sessions in Damascus.',
      ar: 'التقرير الختامي المصوّر لمجالس سماع صحيح الإمام مسلم بدمشق، يوثّق الأجواء العلمية والروحانية والحضور الواسع.',
    },
    productionDetails: [
      {
        label: { en: 'Division', ar: 'القسم' },
        value: { en: 'SIMAH Agency', ar: 'وكالة سِمة' },
      },
      {
        label: { en: 'Format', ar: 'الصيغة' },
        value: { en: '16:9 Closing Report Film', ar: 'تقرير وثائقي 16:9' },
      },
      {
        label: { en: 'Location', ar: 'الموقع' },
        value: { en: 'Damascus', ar: 'دمشق' },
      },
    ],
    thumbSrc: '/works/yt--lWoW9vwHC0-thumb.webp',
    gallerySrc: '/works/yt--lWoW9vwHC0.webp',
    fullSrc: '/works/yt--lWoW9vwHC0.webp',
    imageAlt: {
      en: 'Damascus closing documentary report thumbnail',
      ar: 'التقرير الختامي لمجالس سماع صحيح الإمام مسلم بدمشق',
    },
    accentHex: '#d8a234',
  },
  {
    id: 'work-yt-xKHO7B2wejc',
    index: '08',
    divisionId: 'studio',
    mediaType: 'video',
    aspectPreset: 'portrait',
    yearLabel: 'LIVE · 9:16 SHORT',
    youtubeId: 'xKHO7B2wejc',
    youtubeUrl: 'https://youtube.com/shorts/xKHO7B2wejc?si=eYbXZkTm6Vi6ELsJ',
    title: {
      en: 'Unrepeatable Moments — Live Broadcast Readiness',
      ar: 'في لحظات ما بتنعاد… والـ Live لازم يكون جاهز إلها',
    },
    category: {
      en: 'SIMAH Studio · Live Production',
      ar: 'استوديو سِمة · البث المباشر',
    },
    shortDescriptor: {
      en: 'Multi-camera live broadcast operations & real-time engineering',
      ar: 'جاهزية فرق البث المباشر وتغطية اللحظات الفارقة بدقة عالية',
    },
    placeholderNotice: {
      en: 'SIMAH Live Production Reel · 9:16 Vertical',
      ar: 'مقطع بث مباشر من استوديو سِمة · فيديو طولي 9:16',
    },
    description: {
      en: 'A vertical glimpse inside SIMAH’s live broadcast engineering team capturing unrepeatable stage and public moments in real time.',
      ar: 'لقطة طولية من كواليس البث المباشر في سِمة، تبرز استعداد الفرق التقنية والتصوير الفوري للأحداث الحية.',
    },
    productionDetails: [
      {
        label: { en: 'Division', ar: 'القسم' },
        value: { en: 'SIMAH Studio', ar: 'استوديو سِمة' },
      },
      {
        label: { en: 'Format', ar: 'الصيغة' },
        value: { en: '9:16 Vertical Short', ar: 'فيديو طولي 9:16' },
      },
      {
        label: { en: 'Scope', ar: 'النطاق' },
        value: { en: 'Live Broadcast & Switching', ar: 'البث المباشر والإخراج الفوري' },
      },
    ],
    thumbSrc: '/works/yt-xKHO7B2wejc-thumb.webp',
    gallerySrc: '/works/yt-xKHO7B2wejc.webp',
    fullSrc: '/works/yt-xKHO7B2wejc.webp',
    imageAlt: {
      en: 'Live broadcast readiness vertical video thumbnail',
      ar: 'فيديو جاهزية البث المباشر من استوديو سِمة',
    },
    accentHex: '#c95db8',
  },
  {
    id: 'work-yt-VKxcvoF3KB0',
    index: '09',
    divisionId: 'podcast',
    mediaType: 'video',
    aspectPreset: 'wide',
    yearLabel: 'AUDIO · 16:9 RELEASE',
    youtubeId: 'VKxcvoF3KB0',
    youtubeUrl: 'https://youtu.be/VKxcvoF3KB0?si=9pX9x-T3E_7KFZH2',
    title: {
      en: 'Revival of Hadith Sciences — Official Nasheed',
      ar: 'إحياء لعلوم الحديث الشريف — أنشودة مجالس صحيح الإمام مسلم',
    },
    category: {
      en: 'SIMAH Podcast · Acoustic & Vocal',
      ar: 'بودكاست سِمة · الصوت والإنشاد',
    },
    shortDescriptor: {
      en: 'Vocal mastering, cultural lyricism, and broadcast film production',
      ar: 'عمل إنشادي وصوتي متكامل لمجالس صحيح الإمام مسلم',
    },
    placeholderNotice: {
      en: 'SIMAH Audio & Visual Production · 16:9',
      ar: 'إنتاج صوتي ومرئي من سِمة · عرض 16:9',
    },
    description: {
      en: 'An original vocal and visual production celebrating the Majalis of Sahih Imam Muslim, uniting acoustic studio mastering with dignified art direction.',
      ar: 'إنتاج صوتي ومرئي خاص بمجالس صحيح الإمام مسلم، يجمع بين الإخراج الفني والهندسة الصوتية الرصينة.',
    },
    productionDetails: [
      {
        label: { en: 'Division', ar: 'القسم' },
        value: { en: 'SIMAH Podcast & Audio', ar: 'بودكاست سِمة والصوتيات' },
      },
      {
        label: { en: 'Format', ar: 'الصيغة' },
        value: { en: '16:9 Vocal Release', ar: 'عمل صوتي ومرئي 16:9' },
      },
      {
        label: { en: 'Channel', ar: 'القناة' },
        value: { en: 'Simah Agency · وكالة سِمة', ar: 'Simah Agency · وكالة سِمة' },
      },
    ],
    thumbSrc: '/works/yt-VKxcvoF3KB0-thumb.webp',
    gallerySrc: '/works/yt-VKxcvoF3KB0.webp',
    fullSrc: '/works/yt-VKxcvoF3KB0.webp',
    imageAlt: {
      en: 'Majalis Sahih Imam Muslim Nasheed video thumbnail',
      ar: 'أنشودة مجالس صحيح الإمام مسلم',
    },
    accentHex: '#d8a234',
  },
  {
    id: 'work-yt-9qVUA9RmHzg',
    index: '10',
    divisionId: 'studio',
    mediaType: 'video',
    aspectPreset: 'wide',
    yearLabel: 'BROADCAST · 16:9 FILM',
    youtubeId: '9qVUA9RmHzg',
    youtubeUrl: 'https://youtu.be/9qVUA9RmHzg?si=nwzMuzoCV8BFlTcA',
    title: {
      en: 'From the Heart of the Umayyad Mosque',
      ar: 'من قلب جامع بني أمية — براعم الإنشاد',
    },
    category: {
      en: 'SIMAH Studio · Cultural Coverage',
      ar: 'استوديو سِمة · التغطيات الثقافية',
    },
    shortDescriptor: {
      en: 'Live cultural stage filming from the historic Umayyad Mosque',
      ar: 'تغطية مرئية وصوتية حية من رحاب الجامع الأموي الكبير',
    },
    placeholderNotice: {
      en: 'SIMAH Cultural Production · 16:9 Film',
      ar: 'تغطية ثقافية من سِمة · عرض 16:9',
    },
    description: {
      en: 'Filmed inside the historic Umayyad Mosque courtyard and prayer hall, capturing young vocalists performing before scholars and officials.',
      ar: 'تغطية ميدانية من قلب الجامع الأموي بدمشق، توثّق أداء البراعم في محفل علمي وثقافي بحضور العلماء والوزراء.',
    },
    productionDetails: [
      {
        label: { en: 'Division', ar: 'القسم' },
        value: { en: 'SIMAH Studio', ar: 'استوديو سِمة' },
      },
      {
        label: { en: 'Format', ar: 'الصيغة' },
        value: { en: '16:9 Live Coverage', ar: 'تغطية حية 16:9' },
      },
      {
        label: { en: 'Location', ar: 'الموقع' },
        value: { en: 'Umayyad Mosque, Damascus', ar: 'الجامع الأموي، دمشق' },
      },
    ],
    thumbSrc: '/works/yt-9qVUA9RmHzg-thumb.webp',
    gallerySrc: '/works/yt-9qVUA9RmHzg.webp',
    fullSrc: '/works/yt-9qVUA9RmHzg.webp',
    imageAlt: {
      en: 'From the Heart of the Umayyad Mosque video thumbnail',
      ar: 'فيديو من قلب جامع بني أمية',
    },
    accentHex: '#e5c67b',
  },
  {
    id: 'work-yt-EiY3SbUnVBk',
    index: '11',
    divisionId: 'agency',
    mediaType: 'video',
    aspectPreset: 'portrait',
    yearLabel: 'SOCIAL · 9:16 SHORT',
    youtubeId: 'EiY3SbUnVBk',
    youtubeUrl: 'https://youtube.com/shorts/EiY3SbUnVBk?si=v1APZV03Pnx_vDgq',
    title: {
      en: 'We Apologize — SIMAH Culture Reel',
      ar: 'نحنا منعتذر — ريلز سِمة',
    },
    category: {
      en: 'SIMAH Agency · Creative Content',
      ar: 'وكالة سِمة · المحتوى الإبداعي',
    },
    shortDescriptor: {
      en: 'Humorous short-form social reel crafted for brand relatability',
      ar: 'محتوى رقمي قصير بأسلوب إبداعي قريب من الجمهور',
    },
    placeholderNotice: {
      en: 'SIMAH Creative Content · 9:16 Vertical Short',
      ar: 'محتوى إبداعي من وكالة سِمة · فيديو طولي 9:16',
    },
    description: {
      en: 'Short-form narrative reel highlighting SIMAH’s human creative culture, conversational tone, and agile social video pacing.',
      ar: 'ريلز إبداعي قصير يعكس روح فريق سِمة وأسلوبه العفوي في صناعة المحتوى الاجتماعي سريع التفاعل.',
    },
    productionDetails: [
      {
        label: { en: 'Division', ar: 'القسم' },
        value: { en: 'SIMAH Agency', ar: 'وكالة سِمة' },
      },
      {
        label: { en: 'Format', ar: 'الصيغة' },
        value: { en: '9:16 Vertical Short', ar: 'فيديو طولي 9:16' },
      },
      {
        label: { en: 'Scope', ar: 'النطاق' },
        value: { en: 'Social Content & Scripting', ar: 'صناعة المحتوى والسيناريو' },
      },
    ],
    thumbSrc: '/works/yt-EiY3SbUnVBk-thumb.webp',
    gallerySrc: '/works/yt-EiY3SbUnVBk.webp',
    fullSrc: '/works/yt-EiY3SbUnVBk.webp',
    imageAlt: {
      en: 'We Apologize SIMAH vertical reel thumbnail',
      ar: 'فيديو نحنا منعتذر من وكالة سِمة',
    },
    accentHex: '#d794c1',
  },
  {
    id: 'work-yt-h_G3EPO1luY',
    index: '12',
    divisionId: 'podcast',
    mediaType: 'video',
    aspectPreset: 'wide',
    yearLabel: 'ACOUSTIC · 16:9 RELEASE',
    youtubeId: 'h_G3EPO1luY',
    youtubeUrl: 'https://youtu.be/h_G3EPO1luY?si=8MJx-oKhnLY42HJW',
    title: {
      en: 'Qalbi Min Zanbi — Ammar Sarsar (Acapella)',
      ar: 'قلبي من ذنبي — عمار صرصر (بدون موسيقى)',
    },
    category: {
      en: 'SIMAH Podcast · Studio Audio',
      ar: 'بودكاست سِمة · الإنتاج الصوتي',
    },
    shortDescriptor: {
      en: 'Pure acapella vocal recording & atmospheric studio film',
      ar: 'تسجيل صوتي خالص بدون موسيقى وإخراج بصري هادئ',
    },
    placeholderNotice: {
      en: 'Studiona Records Release · 16:9 Acoustic Film',
      ar: 'إصدار Studiona Records · إنتاج صوتي ومرئي 16:9',
    },
    description: {
      en: 'Pure acapella vocal performance by Ammar Sarsar recorded and mastered for atmospheric listening alongside minimal nocturnal cinema visuals.',
      ar: 'عمل إنشادي صافي الأداء بدون موسيقى بصوت عمار صرصر، مع هندسة صوتية متقنة وكادرات تصويرية هادئة.',
    },
    productionDetails: [
      {
        label: { en: 'Division', ar: 'القسم' },
        value: { en: 'SIMAH Podcast & Audio', ar: 'بودكاست سِمة والصوتيات' },
      },
      {
        label: { en: 'Format', ar: 'الصيغة' },
        value: { en: '16:9 Acapella Release', ar: 'إصدار صوتي مرئي 16:9' },
      },
      {
        label: { en: 'Label', ar: 'الإنتاج' },
        value: { en: 'Studiona Records', ar: 'Studiona Records' },
      },
    ],
    thumbSrc: '/works/yt-h_G3EPO1luY-thumb.webp',
    gallerySrc: '/works/yt-h_G3EPO1luY.webp',
    fullSrc: '/works/yt-h_G3EPO1luY.webp',
    imageAlt: {
      en: 'Qalbi Min Zanbi Ammar Sarsar video thumbnail',
      ar: 'فيديو قلبي من ذنبي عمار صرصر',
    },
    accentHex: '#d8a234',
  },
  ...agencyVideos.filter(video=>video.feature).flatMap<SelectedWorkItem>(({id,feature,title,tags,description,image},i)=>{
    if(!feature) return [];
    const src=image ?? '/works/'+id+'.jpg';
    const caption={ar:title,en:feature.title};
    const summary={ar:description,en:feature.description};
    return [{
      id:'work-yt-'+id,index:String(13+i),divisionId:'agency',
      mediaType:'video',aspectPreset:'wide',yearLabel:'16:9',youtubeId:id,
      youtubeUrl:'https://youtu.be/'+id,title:caption,category:{ar:tags[0],en:feature.category},
      shortDescriptor:summary,description:summary,placeholderNotice:caption,productionDetails:[],
      thumbSrc:src,gallerySrc:src,fullSrc:src,imageAlt:caption,accentHex:'#f6cf78',
    }];
  }),
];

// Curate the agency reel independently of the original division and archive.
const agencySequence = [
  '2UxDMbz5wWY', '-lWoW9vwHC0', '4FwFpPXe7so', 'h_G3EPO1luY',
  'jcktzNAWQnA', 'W78W8aDoxlA', '-x2Zbb4nEso', '9AL2UhCctBE',
];
export const AGENCY_FILMS = agencySequence.map((id,i):SelectedWorkItem=>{
  const film=SELECTED_WORKS_CATALOG.find(item=>item.youtubeId===id);
  if(!film) throw new Error('Missing agency film: '+id);
  const title=id==='jcktzNAWQnA' ? {...film.title,ar:'أدفانس ميديا في سوريا'} : film.title;
  return {...film,index:String(i+1).padStart(2,'0'),divisionId:'agency',title};
});

export function filterExhibitionWorks(
  division: DivisionId | 'all',
): readonly SelectedWorkItem[] {
  if (division === 'all') return SELECTED_WORKS_CATALOG;
  return SELECTED_WORKS_CATALOG.filter((item) => item.divisionId === division);
}

export function getGalleryAspectDimensions(preset: WorkAspectPreset): {
  width: number;
  height: number;
} {
  switch (preset) {
    case 'wide':
      return { width: 3.85, height: 2.17 };
    case 'landscape':
      return { width: 3.45, height: 2.59 };
    case 'editorial':
      return { width: 3.15, height: 2.52 };
    case 'portrait':
      return { width: 1.7, height: 3.02 };
  }
}

/** Fit the available stage, letting the lens follow a change of format continuously. */
export function computeGalleryCameraFov(
  viewportAspect: number,
  frameFraction: number,
  layout: ExhibitionLayoutResult,
  progress: number,
): number {
  const {canvases, corridorStartZ} = layout;
  const cursor = Math.max(0, Math.min(1, progress)) * Math.max(0, canvases.length - 1);
  const from = canvases[Math.floor(cursor)]?.width ?? 0;
  const to = canvases[Math.ceil(cursor)]?.width ?? 0;
  const width = lerp(from, to, cursor % 1) + .68;
  const height = (viewportAspect < .85 ? 4.65 : 3.95) / Math.max(.1, frameFraction);
  const span = Math.max(height, width / Math.max(.32, viewportAspect));
  return Math.min(95, 360 / Math.PI * Math.atan(span / (2 * corridorStartZ)));
}

/**
 * Generates an asymmetrical, art-directed spatial exhibition layout for any
 * arbitrary list of projects. Adding, removing, or reordering entries keeps
 * comfortable spacing and natural left/right cadence automatically.
 */
export function computeExhibitionLayout(
  items: readonly SelectedWorkItem[],
  viewportAspect = 1.6,
): ExhibitionLayoutResult {
  const spacingZ = 6.8;
  const safeAspect = Math.max(viewportAspect, 0.42);
  const isCompact = safeAspect < 0.85;
  const spreadScale = Math.min(1, Math.max(.68, safeAspect / 1.15));

  // Subtle deterministic harmonic variations so layout feels curated rather than grid-locked
  const xVariations = [1.72, 1.92, 1.54, 1.88, 1.62, 1.96, 1.56];
  const yVariations = [0.12, 0.34, -0.06, 0.26, 0.04, 0.3, -0.04];
  const yawAngles = [0.2, 0.16, 0.22, 0.15, 0.19, 0.16, 0.21];
  const pitchAngles = [0.018, -0.02, 0.024, -0.016, 0.018, -0.018, 0.022];
  const rollAngles = [-0.012, 0.01, -0.008, 0.012, -0.01, 0.009, -0.012];

  const canvases: ExhibitionCanvasLayout[] = items.map((item, idx) => {
    const dims = getGalleryAspectDimensions(item.aspectPreset);
    // Keep the bottom edge above the floor, with space for the bevel and idle float.
    const canvasSizeScale = isCompact
      ? (item.aspectPreset === 'portrait' ? 1.3 : 1.08)
      : 3.32 / dims.height;
    const isLeft = idx % 2 === 0;
    const xBase = xVariations[idx % xVariations.length];
    const x = (isLeft ? -xBase : xBase) * spreadScale;
    const y = yVariations[idx % yVariations.length] * (isCompact ? 0.55 : 1);
    const z = -idx * spacingZ;

    const rotY =
      (isLeft ? 1 : -1) *
      yawAngles[idx % yawAngles.length] *
      (0.35 + 0.65 * spreadScale);
    const rotX = pitchAngles[idx % pitchAngles.length];
    const rotZ = rollAngles[idx % rollAngles.length];

    return {
      item,
      order: idx,
      width: dims.width * canvasSizeScale,
      height: dims.height * canvasSizeScale,
      position: { x, y, z },
      rotation: { x: rotX, y: rotY, z: rotZ },
      side: isLeft ? 'left' : 'right',
    };
  });

  const lastZ = canvases.length > 0 ? canvases[canvases.length - 1].position.z : 0;
  const idealViewingDist = isCompact ? 11.8 : 10.2;
  const corridorStartZ = idealViewingDist;
  const corridorEndZ = lastZ + idealViewingDist;

  return {
    canvases,
    corridorStartZ,
    corridorEndZ: Math.min(corridorStartZ, corridorEndZ),
    spacingZ,
  };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Evaluates smooth exhibition camera motion as the visitor scrolls through
 * Selected Works (progress in [0, 1]). Keeps rotation ultra-restrained so the
 * visitor always clearly knows where to look next.
 */
export function computeGalleryCameraRig(
  rawProgress: number,
  layout: ExhibitionLayoutResult,
  viewportAspect = 1.6,
): CameraPreset {
  const p = Math.max(0, Math.min(1, rawProgress));
  const camZ = lerp(layout.corridorStartZ, layout.corridorEndZ, p);

  const safeAspect = Math.max(viewportAspect, 0.42);
  const isCompact = safeAspect < 0.85;
  const idealDist = isCompact ? 11.8 : 10.2;

  // Follow adjacent viewing positions continuously, including at the midpoint.
  const cursor = p * Math.max(0, layout.canvases.length - 1);
  const from = layout.canvases[Math.floor(cursor)];
  const to = layout.canvases[Math.ceil(cursor)];
  const x = from && to ? lerp(from.position.x, to.position.x, cursor % 1) : 0;
  const y = from && to ? lerp(from.position.y, to.position.y, cursor % 1) : 0;
  return {
    position: { x: x * (isCompact ? .74 : .26), y: .52 + .14 * Math.sin(p * Math.PI * 2), z: camZ },
    target: { x: x * .93, y, z: camZ - idealDist },
  };
}

/** Only walk while pinned. Reserve the same reading time for both endpoints. */
export function exhibitionProgress(scroll: number, runway: number, height: number, count: number) {
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  const blend = Math.min(clamp(1 + scroll / (.9 * height)), clamp(1 - (scroll - runway) / (.55 * height)));
  const last = Math.max(0, count - 1);
  const cursor = clamp(scroll / Math.max(1, runway)) * count - .5;
  const index = Math.floor(cursor);
  const t = clamp((cursor - index - .12) / .76);
  const progress = last ? clamp((index + t * t * (3 - 2 * t)) / last) : 0;
  return { blend, progress };
}

/**
 * Returns IDs of projects inside the active visibility / prefetch window around
 * cameraZ so off-screen canvases stay lazy until approached and release GPU
 * texture memory when scrolled far behind.
 */
export function selectVisibleExhibitionWindow(
  layout: ExhibitionLayoutResult,
  cameraZ: number,
  lookAheadDistance = 24.5,
  trailDistance = 4.5,
): { activeIds: Set<string>; disposeIds: Set<string> } {
  const activeIds = new Set<string>();
  const disposeIds = new Set<string>();

  for (const canvas of layout.canvases) {
    // Canvases extend along -Z; ahead of camera means canvas.z < cameraZ
    const deltaFromCam = cameraZ - canvas.position.z;
    if (deltaFromCam >= -trailDistance && deltaFromCam <= lookAheadDistance) {
      activeIds.add(canvas.item.id);
    } else if (
      deltaFromCam < -trailDistance - 5 ||
      deltaFromCam > lookAheadDistance + 8
    ) {
      disposeIds.add(canvas.item.id);
    }
  }

  return { activeIds, disposeIds };
}
