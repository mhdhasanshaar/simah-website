import { Locale } from './universeData';

export interface FontWeightEntry {
  weight: 500 | 700;
  label: Record<Locale, string>;
  postScriptName: string;
  fileName: string;
  srcUrl: string;
  format: 'opentype';
}

export interface OpenTypeFeatureAuditItem {
  tag: string;
  supported: boolean;
  label: Record<Locale, string>;
  note: Record<Locale, string>;
}

export interface SwashComparisonSample {
  id: string;
  phrase: string;
  focusLetters: string;
  contextLabel: Record<Locale, string>;
}

/**
 * Binary-verified metadata from /public/FONTS/*.otf (OS/2 usWeightClass & name table).
 */
export const THMANYAH_FONT_FAMILY = 'Thmanyah Serif Display';

export const THMANYAH_WEIGHTS: readonly FontWeightEntry[] = [
  {
    weight: 500,
    label: { en: 'Medium', ar: 'متوسط' },
    postScriptName: 'thmanyahserifdisplay-Medium',
    fileName: 'thmanyahserifdisplay-Medium.otf',
    srcUrl: '/FONTS/thmanyahserifdisplay-Medium.otf',
    format: 'opentype',
  },
  {
    weight: 700,
    label: { en: 'Bold', ar: 'عريض' },
    postScriptName: 'thmanyahserifdisplay-Bold',
    fileName: 'thmanyahserifdisplay-Bold.otf',
    srcUrl: '/FONTS/thmanyahserifdisplay-Bold.otf',
    format: 'opentype',
  },
] as const;

/**
 * Verified OpenType GSUB/GPOS features inside thmanyahserifdisplay-*.otf (arab script).
 */
export const THMANYAH_OPENTYPE_AUDIT: readonly OpenTypeFeatureAuditItem[] = [
  {
    tag: 'swsh',
    supported: true,
    label: { en: 'Swash ("swsh" 1)', ar: 'الامتداد الزخرفي (swsh)' },
    note: {
      en: '48 Arabic isolated/final bowls (س ص ف ق ن ي ى ب ت ث م) & ك initial/medial glyphs',
      ar: '48 شكلاً زخرفياً للنهايات الممتدة (س، ص، ق، ن، ي، ت، م) وحرف الكاف',
    },
  },
  {
    tag: 'ss01',
    supported: true,
    label: { en: 'Stylistic Set 01 (ss01)', ar: 'المجموعة الأسلوبية (ss01)' },
    note: {
      en: '52 alternate Arabic display forms paired cleanly with swsh in headlines',
      ar: '52 شكلاً بديلاً للعناوين العربية تُفعّل بتناغم مع swsh في العناوين',
    },
  },
  {
    tag: 'salt',
    supported: true,
    label: { en: 'Stylistic Alternates (salt)', ar: 'البدائل الأسلوبية (salt)' },
    note: {
      en: '76 glyph-level alternate choices across GSUB AlternateSubst lookup',
      ar: '76 بديلاً أسلوبياً للحروف المتصلة والمنفصلة في جدول الخط',
    },
  },
  {
    tag: 'liga / rlig / dlig',
    supported: true,
    label: { en: 'Arabic Ligatures & Shaping', ar: 'الترابط والتركيب العربي' },
    note: {
      en: 'init, medi, fina, ccmp, rlig (3), liga (11), dlig, plus GPOS curs/kern/mark/mkmk',
      ar: 'كامل خصائص الوصل والتركيب (init/medi/fina/liga/dlig) وضبط الحركات (mark)',
    },
  },
  {
    tag: 'cswh',
    supported: false,
    label: { en: 'Contextual Swashes (cswh)', ar: 'الزخرفة السياقية (cswh)' },
    note: {
      en: 'Not present in OTF GSUB table — swsh + ss01 applied selectively to verified glyphs',
      ar: 'غير مضمّنة في جدول الخط؛ لذا يُفعّل swsh وss01 انتقائياً على الكلمات المؤهلة',
    },
  },
] as const;

export const SWASH_COMPARISON_SAMPLES: readonly SwashComparisonSample[] = [
  {
    id: 'meet',
    phrase: 'حيث تلتقي الاستراتيجية بالسينما',
    focusLetters: 'ي',
    contextLabel: { en: 'Hero Display Headline', ar: 'العنوان الرئيسي' },
  },
  {
    id: 'orbit',
    phrase: 'أربعة عوالم متخصصة في مدار واحد',
    focusLetters: 'ي',
    contextLabel: { en: 'Worlds Section Heading', ar: 'عنوان قسم العوالم' },
  },
  {
    id: 'craft',
    phrase: 'كيان إبداعي متكامل يصنع الفارق',
    focusLetters: 'ك · ي · ق',
    contextLabel: { en: 'Editorial Brand Statement', ar: 'جملة تعريفية تحريرية' },
  },
  {
    id: 'craftsmanship',
    phrase: 'فنون التصميم والإنتاج البصري',
    focusLetters: 'ن · ي',
    contextLabel: { en: 'Connected Terminals Study', ar: 'اختبار نهايات الحروف المتصلة' },
  },
] as const;
