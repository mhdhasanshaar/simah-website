import { DivisionId, Locale } from './universeData';

export type SectionId =
  | 'hero'
  | 'who-we-are'
  | 'simah-in-numbers'
  | 'our-worlds'
  | 'our-services'
  | 'selected-works'
  | 'photography'
  | 'director'
  | 'our-clients'
  | 'lets-create';

export interface NavItem {
  id: Exclude<SectionId, 'simah-in-numbers'>;
  label: Record<Locale, string>;
}

export const SITE_NAV_ITEMS: readonly NavItem[] = [
  { id: 'hero', label: { en: 'Home', ar: 'الرئيسية' } },
  { id: 'who-we-are', label: { en: 'About SIMAH', ar: 'عن سِمة' } },
  { id: 'our-worlds', label: { en: 'Worlds', ar: 'عوالمنا' } },
  { id: 'our-clients', label: { en: 'Clients', ar: 'عملاؤنا' } },
  { id: 'lets-create', label: { en: 'Contact', ar: 'تواصل معنا' } },
];

export const HERO_CONTENT = {
  eyebrow: {
    en: 'SIMAH AGENCY — Marketing Agency in Syria',
    ar: 'SIMAH AGENCY — وكالة تسويق في سوريا',
  },
  headline: {
    en: 'Every Brand Has Its Mark',
    ar: 'لكل علامة سِمة',
  },
  lead: {
    en: 'We uncover what sets your brand apart and shape it into a presence that makes an impact. At SIMAH, we unite marketing strategy, brand building, digital marketing, and creative production to craft integrated solutions driven by market insight and your business goals.',
    ar: 'نبحث عمّا يميّز علامتك في السوق، ونبني عليه هويتها وحملاتها ومحتواها، من أول فكرة حتى قياس النتيجة.',
  },
  primaryCta: {
    en: 'About SIMAH',
    ar: 'استكشف خدماتنا',
  },
  secondaryCta: {
    en: 'View Our Work',
    ar: 'شاهد أعمالنا',
  },
  scrollCue: {
    en: 'Scroll to navigate the universe',
    ar: 'مرّر للتنقل داخل عالم سِمة',
  },
  dragHint: {
    en: 'Drag 3D space to orbit · Click any sculpture or service',
    ar: 'اسحب الفضاء للتدوير · انقر على أي مجسم أو خدمة',
  },
} as const;

export interface WhoWeAreFocusItem {
  index: string;
  label: Record<Locale, string>;
}

export const WHO_WE_ARE_CONTENT = {
  index: '01',
  kicker: { en: 'ABOUT SIMAH', ar: 'عن سِمة' },
  headline: {
    en: 'We See Beyond the Brand, to Craft What Sets It Apart.',
    ar: 'نرى ما وراء العلامة.. لنصنع ما يميّزها.',
  },
  manifesto: {
    en: 'SIMAH is a strategic and creative marketing agency in Syria uniting market research, brand building, digital marketing, and creative production. We begin by understanding each business and its challenges, then transform that insight into integrated strategies and marketing campaigns executed by specialized teams working with one vision and refined through measurable results.',
    ar: 'نبدأ بفهم عملك والناس الذين تريد الوصول إليهم. ندرس السوق ونحدّد ما يجعلهم يختارون علامتك، ثم نبني هويتها ونخطّط حملاتها وننتج محتواها. نتابع النتائج معك لنعرف ما يستحق أن نطوّره.',
  },
  discoverCta: {
    en: "Discover Your Brand's Mark",
    ar: 'ناقش مشروعك معنا',
  },
  focusDisciplines: [
    {
      index: '01',
      label: { en: 'Market Research', ar: 'دراسة الأسواق' },
    },
    {
      index: '02',
      label: { en: 'Brand Building', ar: 'بناء العلامات التجارية' },
    },
    {
      index: '03',
      label: { en: 'Digital Marketing', ar: 'التسويق الرقمي' },
    },
    {
      index: '04',
      label: { en: 'Creative Production', ar: 'الإنتاج الإبداعي' },
    },
  ] satisfies readonly WhoWeAreFocusItem[],
} as const;

export interface SimahNumberMilestone {
  id: string;
  index: string;
  targetValue: number;
  prefix: string;
  headline: Record<Locale, string>;
  description: Record<Locale, string>;
  accentHex: string;
}

export const SIMAH_IN_NUMBERS_CONTENT = {
  index: '02',
  kickerLabel: 'سِمة بالأرقام',
  headline: {
    en: 'Behind Every Number… An Impact Worth Telling',
    ar: 'وراء كل رقم… أثر يستحق أن يُروى',
  },
  items: [
    {
      id: 'years-experience',
      index: '01',
      targetValue: 9,
      prefix: '+',
      headline: {
        en: 'Years of Experience',
        ar: 'سنوات من الخبرة',
      },
      description: {
        en: 'In marketing and crafting creative solutions',
        ar: 'في التسويق وصناعة الحلول الإبداعية',
      },
      accentHex: '#d8a234',
    },
    {
      id: 'clients',
      index: '02',
      targetValue: 250,
      prefix: '+',
      headline: {
        en: 'Clients',
        ar: 'عميل',
      },
      description: {
        en: 'Experiences and partnerships across diverse markets and sectors',
        ar: 'تجارب وشراكات عبر أسواق وقطاعات متنوعة',
      },
      accentHex: '#d794c1',
    },
    {
      id: 'projects',
      index: '03',
      targetValue: 1500,
      prefix: '+',
      headline: {
        en: 'Projects',
        ar: 'مشروع',
      },
      description: {
        en: 'From brand identities to campaigns and content production',
        ar: 'من تصميم الهويات البصرية إلى تنفيذ الحملات وإنتاج المحتوى',
      },
      accentHex: '#d8a234',
    },
    {
      id: 'industries-sectors',
      index: '04',
      targetValue: 30,
      prefix: '+',
      headline: {
        en: 'Sectors',
        ar: 'قطاعاً',
      },
      description: {
        en: 'Diverse expertise giving us broader understanding of markets and business dynamics',
        ar: 'خبرات متنوعة تمنحنا فهماً أوسع للأسواق وطبيعة الأعمال',
      },
      accentHex: '#972587',
    },
    {
      id: 'specialists',
      index: '05',
      targetValue: 25,
      prefix: '+',
      headline: {
        en: 'Specialists',
        ar: 'متخصصاً',
      },
      description: {
        en: 'Expertise uniting strategic thinking, planning, and execution',
        ar: 'خبرات تجمع بين التفكير الاستراتيجي والتخطيط والتنفيذ',
      },
      accentHex: '#d8a234',
    },
  ] satisfies readonly SimahNumberMilestone[],
} as const;

export interface WorldNarrative {
  id: DivisionId;
  disciplineTag: Record<Locale, string>;
  editorialBody: Record<Locale, string>;
  deliverables: Record<Locale, readonly string[]>;
}

export const WORLDS_SECTION_COPY = {
  index: '03',
  kicker: { en: 'Our Worlds', ar: 'عوالمنا' },
  headline: {
    en: 'Four Specialized Divisions. One Orbit.',
    ar: 'أربعة عوالم متخصصة في مدار واحد',
  },
  intro: {
    en: 'Scroll through each division to shift the 3D camera across the SIMAH ecosystem, or jump directly into full 3D orbital inspection.',
    ar: 'تعرّف إلى الوكالة والاستوديو، واكتشف برامج التدريب وحلقات بودكاست سِمة.',
  },
  inspectAction: {
    en: 'Inspect Sculpture in 3D',
    ar: 'معاينة المجسم ثلاثياً',
  },
} as const;

export const WORLD_NARRATIVES: Record<DivisionId, WorldNarrative> = {
  agency: {
    id: 'agency',
    disciplineTag: {
      en: 'Brand Architecture · Strategy · Campaigns',
      ar: 'بناء الهويات · الاستراتيجية · الحملات',
    },
    editorialBody: {
      en: 'The strategic flagship of SIMAH. We architect brand identities, go-to-market systems, and culturally fluent campaigns built to command long-term market equity.',
      ar: 'الذراع الاستراتيجية لـ سِمة؛ نصمم أنظمة الهوية البصرية وخطط النمو والحملات الرقمية التي تبني قيمة مستدامة للعلامات التجارية.',
    },
    deliverables: {
      en: [
        'Visual Identity Systems',
        'Market Positioning',
        'Omnichannel Campaigns',
        'Bilingual Brand Voice',
      ],
      ar: [
        'أنظمة الهوية البصرية',
        'التموضع التسويقي',
        'الحملات الرقمية المتكاملة',
        'صياغة المحتوى ثنائي اللغة',
      ],
    },
  },
  studio: {
    id: 'studio',
    disciplineTag: {
      en: 'Filming · Podcast · Products · Coverage & Live',
      ar: 'تصوير · بودكاست · منتجات · تغطيات وبث مباشر',
    },
    editorialBody: {
      en: 'A dedicated production space offering podcasts & interviews, product photography, reels & online lessons, men’s weddings, events & conferences, live streaming, outdoor & drone filming, and space, decor & equipment rental with or without an operator.',
      ar: 'استوديو متكامل يقدّم البودكاست والمقابلات، تصوير المنتجات، الريلز والدروس الأونلاين، أعراس الرجال، تغطية الفعاليات والمؤتمرات، البث المباشر، التصوير الخارجي والدرون، وتأجير المساحة والديكور والمعدات مع مشغّل أو بدونه.',
    },
    deliverables: {
      en: [
        'Chroma & Cyclorama Corner',
        'Black Set Corner',
        'Podcast Corner',
        'Product Corner',
      ],
      ar: [
        'ركن كروما وسايكلوراما',
        'ركن السيت الأسود',
        'ركن البودكاست',
        'ركن المنتجات',
      ],
    },
  },
  training: {
    id: 'training',
    disciplineTag: {
      en: 'Practical Content Creation Courses',
      ar: 'دورات عملية بصناعة المحتوى',
    },
    editorialBody: {
      en: 'Practical courses in content creation covering our five verified tracks: Voice-Over, Graphic Design, Photography, Storyboard, and Motion Graphics.',
      ar: 'من رسم المشهد الأول إلى تسجيل الصوت وتحريك الصورة، يتدرّب المشاركون على خطوات صناعة المحتوى بالتطبيق العملي.',
    },
    deliverables: {
      en: [
        'Voice-Over · Graphic Design',
        'Photography · Storyboard',
        'Motion Graphics',
      ],
      ar: [
        'التعليق الصوتي · تصميم الغرافيك',
        'التصوير · ستوري بورد',
        'الموشن غرافيك',
      ],
    },
  },
  podcast: {
    id: 'podcast',
    disciplineTag: {
      en: 'Recording & Filming Episodes & Interviews',
      ar: 'حوارات سورية مع ضيوف من مجالات مختلفة',
    },
    editorialBody: {
      en: 'Both a dedicated service and a purpose-built corner inside SIMAH Studio featuring professional chairs and microphones, visual episode & interview filming, and on-demand editing.',
      ar: 'من أثر الحرب على الصحة النفسية إلى مستقبل الاقتصاد، نفتح في كل حلقة سؤالاً جديداً مع ضيف يشاركنا تجربته.',
    },
    deliverables: {
      en: [
        'Dedicated Studio Corner',
        'Professional Chairs & Mics',
        'Video Episodes & Interviews',
        'On-Demand Editing',
      ],
      ar: [
        'الصحة النفسية', 'الاقتصاد السوري', 'المجتمع',
      ],
    },
  },
};

export {
  AGENCY_CATALOG_SERVICES,
  ALL_CATALOG_SERVICES,
  PODCAST_CATALOG_SERVICES,
  STUDIO_CATALOG_SERVICES,
  TRAINING_CATALOG_SERVICES,
  getCatalogServiceById,
  getCatalogServiceByRoutePath,
  getServicesByDivision,
  type CatalogServiceItem,
  type ServiceCrestVariant,
} from './servicesCatalog';

export const SERVICES_SECTION_COPY = {
  index: '04',
  kickerPrefix: 'WHAT WE DO',
  kicker: {
    en: 'WHAT WE DO — Marketing & Creative Services',
    ar: 'خدمات التسويق والإبداع',
  },
  headline: {
    en: 'Multiple Capabilities. One SIMAH.',
    ar: 'ما الذي تحتاجه علامتك اليوم؟',
  },
  lead: {
    en: 'From marketing strategies and brand building to digital marketing, creative production, studio filming, practical training, and podcast recording—explore each discipline in depth.',
    ar: 'اختر من خدمات الوكالة والاستوديو وشاهد أمثلة من مشاريعنا.',
  },
  viewServiceLabel: { en: 'Explore Service Details', ar: 'عرض تفاصيل الخدمة' },
  requestServiceLabel: { en: 'Request this service', ar: 'طلب هذه الخدمة' },
  divisionFilterAria: {
    en: 'Filter services by division',
    ar: 'تصفية الخدمات حسب القسم',
  },
  divisionSubheadings: {
    agency: {
      en: 'SIMAH Agency — Integrated Marketing & Creative Solutions',
      ar: 'وكالة سِمة — حلول التسويق والإبداع المتكاملة',
    },
    studio: {
      en: 'SIMAH Studio — Filming · Podcast · Products · Coverage & Live (Corners: Chroma & Cyclorama, Black Set, Podcast Corner, Product Corner)',
      ar: 'استوديو سِمة — تصوير · بودكاست · منتجات · تغطيات وبث مباشر (أركانه: كروما وسايكلوراما، سيت أسود، ركن بودكاست، ركن منتجات)',
    },
    training: {
      en: 'SIMAH Training Center — Practical Content Creation Courses (5 Verified Tracks)',
      ar: 'مركز سِمة للتدريب — دورات عملية بصناعة المحتوى',
    },
    podcast: {
      en: 'SIMAH Podcast — Recording & Filming Episodes & Interviews (Inside SIMAH Studio)',
      ar: 'بودكاست سِمة — حوارات سورية مع ضيوف من مجالات مختلفة',
    },
  },
} as const;


export {
  SELECTED_WORKS_CATALOG as SELECTED_WORKS_ITEMS,
  SELECTED_WORKS_EXHIBITION_COPY as SELECTED_WORKS_COPY,
  filterExhibitionWorks as filterSelectedWorks,
  type SelectedWorkItem,
} from './selectedWorksData';


export interface ClientTestimonialItem {
  id: string;
  relatedDivisionId: DivisionId;
  youtubeUrl: string;
  youtubeId: string;
  title: Record<Locale, string>;
  scope: Record<Locale, string>;
  relatedWorkLabel: Record<Locale, string>;
}

export const CLIENT_TESTIMONIALS_CONTENT = {
  index: '08',
  kicker: {
    en: 'SUCCESS STORIES',
    ar: 'قصص نجاح',
  },
  headline: {
    en: 'What We Achieved Together',
    ar: 'شو حقّقنا سوا؟',
  },
  lead: {
    en: 'From capturing a dream come true to achieving results without paid ads, watch the stories behind our work.',
    ar: 'من تغطية لحظة ما بتنتسى لنتائج من دون إعلانات مموّلة، شوفوا حكايتنا مع كل شريك.',
  },
  playAction: { en: 'Play Video', ar: 'تشغيل الفيديو' },
  closeVideoAction: { en: 'Close Player', ar: 'إغلاق الفيديو' },
  openYoutubeAction: { en: 'YouTube', ar: 'يوتيوب' },
} as const;

export const CLIENT_TESTIMONIAL_ITEMS: readonly ClientTestimonialItem[] = [
  {
    id: 'client-story-01',
    youtubeId: 'T1F3bo_ykeY',
    title: { ar: 'شركاء سِمة', en: 'SIMAH Partners' },
    scope: { ar: 'تجربة العمل معنا', en: 'Working with SIMAH' },
  },
  {
    id: 'client-story-02',
    youtubeId: 'mtAko1tqNXA',
    title: { ar: 'وزارة الأوقاف السورية', en: 'Syrian Ministry of Awqaf' },
    scope: { ar: 'تغطية لحظة تحقّق حلم', en: 'Capturing a dream come true' },
  },
  {
    id: 'client-story-03',
    youtubeId: 'Hzo67TQ8kqY',
    title: { ar: 'أيام زمان', en: 'Ayam Zaman' },
    scope: { ar: 'من أقرب أعمالنا لقلبنا', en: 'A project close to our hearts' },
  },
  {
    id: 'client-story-04',
    youtubeId: 'Wfd4l8xd83Q',
    title: { ar: 'فاستي', en: 'Fasty' },
    scope: { ar: 'نتائج من دون إعلانات مموّلة', en: 'Results without paid ads' },
  },
].map((story): ClientTestimonialItem => ({
  ...story,
  youtubeUrl: `https://youtube.com/shorts/${story.youtubeId}`,
  relatedDivisionId: 'agency',
  relatedWorkLabel: { ar: 'أعمال وكالة سِمة', en: 'Agency Works' },
}));

export interface FaqItem {
  id: string;
  index: string;
  question: Record<Locale, string>;
  answer: Record<Locale, string>;
}

export const FAQ_SECTION_CONTENT = {
  index: '09',
  kickerLabel: 'الأسئلة الشائعة',
  headline: {
    en: 'Before We Begin… Everything on Your Mind',
    ar: 'قبل أن نبدأ… أسئلة تهمّك',
  },
  items: [
    {
      id: 'faq-01',
      index: '01',
      question: {
        en: 'What services does SIMAH Agency offer?',
        ar: 'ما الخدمات التي تقدمها وكالة سِمة؟',
      },
      answer: {
        en: 'We provide marketing research and strategy, branding and visual identity building, social media management, digital paid advertising campaigns, creative production and commercial filming, web design and development, and field marketing and brand activation. Our website also features our Studio, Training, and Podcast divisions.',
        ar: 'نقدم الأبحاث والاستراتيجيات التسويقية، وبناء العلامات التجارية والهوية البصرية، وإدارة وسائل التواصل الاجتماعي، وإدارة الحملات الإعلانية الرقمية، والإنتاج الإبداعي والتصوير الإعلاني، وتصميم وتطوير المواقع الإلكترونية، والتسويق الميداني وتفعيل العلامات التجارية. ويضم موقعنا أيضاً أقسام الاستوديو والتدريب والبودكاست.',
      },
    },
    {
      id: 'faq-02',
      index: '02',
      question: {
        en: 'How does working with SIMAH begin?',
        ar: 'كيف تبدأ رحلة التعاون مع سِمة؟',
      },
      answer: {
        en: 'Our journey begins by understanding the nature of your business, your goals, and the challenges you face. We then discuss your project needs, define the right services and scope of work, and prepare a tailored proposal aligned with your requirements.',
        ar: 'تبدأ رحلتنا بالتعرف على طبيعة أعمالك وأهدافك والتحديات التي تواجهها، ثم نناقش احتياجات المشروع ونحدد الخدمات المناسبة ونطاق العمل، وصولاً إلى إعداد عرض يتناسب مع متطلباتك.',
      },
    },
    {
      id: 'faq-03',
      index: '03',
      question: {
        en: 'Can we engage SIMAH for a single service, or do we need a full package?',
        ar: 'هل يمكن الاستفادة من خدمة واحدة، أم يجب التعاقد على مجموعة خدمات؟',
      },
      answer: {
        en: 'You can request a single specific service or engage a connected suite of services depending on your project needs, and we help you define the most suitable scope of work to achieve your marketing objectives.',
        ar: 'يمكنك طلب خدمة محددة أو الاستفادة من مجموعة خدمات مترابطة بحسب احتياجات مشروعك، ونساعدك على تحديد نطاق العمل الأنسب لتحقيق أهدافك التسويقية.',
      },
    },
    {
      id: 'faq-04',
      index: '04',
      question: {
        en: 'How do you determine the cost of marketing services?',
        ar: 'كيف تحددون تكلفة الخدمات التسويقية؟',
      },
      answer: {
        en: 'Cost varies depending on the nature of the project, the required services, scope of work, timeline, and execution requirements. After understanding your needs, we prepare a clear proposal outlining the scope of services, deliverables, and investment.',
        ar: 'تختلف التكلفة بحسب طبيعة المشروع والخدمات المطلوبة وحجم العمل ومدته ومتطلبات التنفيذ. بعد فهم احتياجاتك نعدّ عرضاً يوضح نطاق الخدمات والمخرجات والتكلفة.',
      },
    },
    {
      id: 'faq-05',
      index: '05',
      question: {
        en: 'Does SIMAH work with both startups and established brands?',
        ar: 'هل تقدم سِمة خدماتها للشركات الناشئة والعلامات التجارية القائمة؟',
      },
      answer: {
        en: 'We work with brands and businesses across different stages—from building an initial market presence to advancing marketing strategies for established brands. The structure of each collaboration is shaped around the project’s goals and needs.',
        ar: 'نعمل مع علامات تجارية ومشاريع في مراحل مختلفة، من بناء الحضور الأولي إلى تطوير استراتيجيات التسويق للعلامات القائمة، وتتحدد طبيعة التعاون وفق أهداف المشروع واحتياجاته.',
      },
    },
    {
      id: 'faq-06',
      index: '06',
      question: {
        en: 'Does SIMAH provide its services both inside and outside Syria?',
        ar: 'هل تقدم سِمة خدماتها داخل سوريا وخارجها؟',
      },
      answer: {
        en: 'SIMAH operates from Syria and brings experience across diverse markets and sectors. Collaboration possibilities can be discussed based on the nature of the service, client location, and execution requirements.',
        ar: 'تعمل سِمة من سوريا ولديها تجارب في أسواق وقطاعات متعددة، ويمكن مناقشة إمكانية التعاون بحسب طبيعة الخدمة وموقع العميل ومتطلبات التنفيذ.',
      },
    },
    {
      id: 'faq-07',
      index: '07',
      question: {
        en: 'How is work tracked and how are results measured?',
        ar: 'كيف تتم متابعة العمل وقياس النتائج؟',
      },
      answer: {
        en: 'We rely on performance indicators aligned with the project’s objectives and the nature of the services delivered, alongside ongoing execution tracking, result analysis, and periodic reporting according to the agreed scope of work.',
        ar: 'نعتمد على مؤشرات أداء تتناسب مع أهداف المشروع وطبيعة الخدمات المقدمة، مع متابعة التنفيذ وتحليل النتائج وإعداد تقارير دورية بحسب نطاق العمل المتفق عليه.',
      },
    },
    {
      id: 'faq-08',
      index: '08',
      question: {
        en: 'Does SIMAH guarantee specific marketing results?',
        ar: 'هل تضمن سِمة تحقيق نتائج تسويقية محددة؟',
      },
      answer: {
        en: 'We work to understand your brand’s needs, the market, and the competition, set clear goals and performance indicators, and continuously refine results based on data and analysis. Outcomes are shaped by the nature of the product or service, budget, and market dynamics, so we do not offer unrealistic guarantees for fixed numbers.',
        ar: 'نعمل على فهم احتياجات علامتك والسوق والمنافسة، ونضع أهدافاً ومؤشرات أداء واضحة، ونحسّن النتائج بالاعتماد على البيانات والتحليل المستمر. تتأثر النتائج بطبيعة المنتج أو الخدمة والميزانية والسوق، لذلك لا نقدم ضمانات غير واقعية لأرقام محددة.',
      },
    },
  ] satisfies readonly FaqItem[],
  closingPrompt: {
    en: 'Have another question? Let’s talk',
    ar: 'عندك سؤال آخر؟ خلينا نحكي',
  },
  closingCta: {
    en: 'Start a Conversation',
    ar: 'تواصل معنا',
  },
} as const;

export const SIMAH_AGENCY_CONTACT = {
  phoneDisplay: '+963 989 444 155',
  phoneHref: 'tel:+963989444155',
  whatsappUrl: 'https://wa.me/963989444155',
  studioPhoneDisplay: '+963 989 444 177',
  studioPhoneHref: 'tel:+963989444177',
  studioWhatsappUrl: 'https://wa.me/963989444177',
  emailGeneral: 'info@simahagency.com',
  location: {
    en: 'Damascus, Syria',
    ar: 'دمشق، سوريا',
  },
} as const;

export type SocialGlyphId = 'whatsapp' | 'instagram' | 'facebook' | 'youtube';

export type SocialPlatformId =
  | 'instagram-agency'
  | 'instagram-studio'
  | 'facebook'
  | 'youtube';

export interface SocialPlatformItem {
  id: SocialPlatformId;
  glyph: SocialGlyphId;
  label: Record<Locale, string>;
  url: string;
  handle?: string;
}

export const SIMAH_SOCIAL_LINKS: readonly SocialPlatformItem[] = [
  {
    id: 'instagram-agency',
    glyph: 'instagram',
    label: {
      en: 'SIMAH Agency Instagram (@simahagency)',
      ar: 'إنستغرام الوكالة (@simahagency)',
    },
    url: 'https://www.instagram.com/simahagency/',
    handle: '@simahagency',
  },
  {
    id: 'instagram-studio',
    glyph: 'instagram',
    label: {
      en: 'SIMAH Studio Instagram (@simah.studio_)',
      ar: 'إنستغرام الاستوديو (@simah.studio_)',
    },
    url: 'https://www.instagram.com/simah.studio_/',
    handle: '@simah.studio_',
  },
  {
    id: 'facebook',
    glyph: 'facebook',
    label: {
      en: 'SIMAH Agency Facebook',
      ar: 'فيسبوك الوكالة',
    },
    url: 'https://www.facebook.com/SimahAgency',
  },
  {
    id: 'youtube',
    glyph: 'youtube',
    label: {
      en: 'SIMAH Agency YouTube (@SimahAgency)',
      ar: 'يوتيوب (@SimahAgency)',
    },
    url: 'https://www.youtube.com/@SimahAgency',
    handle: '@SimahAgency',
  },
] as const;

export const LETS_CREATE_COPY = {
  index: '10',
  kicker: { en: "Let's Create", ar: 'لنبدع معاً' },
  headline: {
    en: 'Initiate a Conversation with SIMAH Agency',
    ar: 'شو ببالك؟',
  },
  lead: {
    en: 'Share your project goals, preferred scope, or inquiry details. Our team will review your request and follow up directly via your provided contact details.',
    ar: 'احكِ لنا عن فكرتك، أو تواصل مباشرةً مع الفريق المناسب.',
  },
  contactHeading: {
    en: 'Direct Contact — SIMAH Agency',
    ar: 'بيانات التواصل المباشر — وكالة سِمة',
  },
  labels: {
    agencyWhatsapp: {
      en: 'SIMAH Agency WhatsApp',
      ar: 'واتساب وكالة سِمة',
    },
    studioWhatsapp: {
      en: 'SIMAH Studio & Podcast WhatsApp',
      ar: 'واتساب استوديو سِمة',
    },
    whatsappAction: { en: 'Message on WhatsApp', ar: 'مراسلة واتساب' },
    generalEmail: { en: 'General Email', ar: 'البريد العام' },
    location: { en: 'Location', ar: 'الموقع' },
  },
  formLabels: {
    name: { en: 'Your Name', ar: 'الاسم الكامل' },
    namePlaceholder: { en: 'Full name', ar: 'الاسم الكامل' },
    phone: { en: 'Phone or WhatsApp Number', ar: 'رقم الهاتف أو الواتساب' },
    phonePlaceholder: { en: '+963 9XX XXX XXX', ar: '+963 9XX XXX XXX' },
    email: { en: 'Email (Optional)', ar: 'البريد الإلكتروني' },
    emailPlaceholder: { en: 'name@company.com', ar: 'name@company.com' },
    organization: {
      en: 'Company / Brand (Optional)',
      ar: 'الجهة أو العلامة التجارية (اختياري)',
    },
    organizationPlaceholder: {
      en: 'Organization name',
      ar: 'اسم الجهة أو العلامة',
    },
    division: { en: 'Section / Scope', ar: 'القسم المعني' },
    selectedService: { en: 'Selected Service', ar: 'الخدمة المطلوبة' },
    clearService: { en: 'Clear selected service', ar: 'إلغاء تحديد الخدمة' },
    brief: { en: 'Project Brief', ar: 'نبذة عن المشروع أو الاستفسار' },
    briefPlaceholder: {
      en: 'Describe your project goals, marketing needs, or inquiry...',
      ar: 'صف أهدافك أو المشروع أو الاستفسار الذي تود مناقشته...',
    },
    submit: { en: 'Send Project Inquiry', ar: 'مراجعة الرسالة' },
    reset: { en: 'Submit Another Brief', ar: 'مسح البيانات' },
    privacyNotePrefix: {
      en: 'The information you share is used to respond to your inquiry and discuss your project, in accordance with our published ',
      ar: 'تُستخدم المعلومات التي تشاركها للرد على استفسارك ومناقشة مشروعك، وفق ',
    },
    privacyNoteLink: {
      en: 'SIMAH Professional Standards & Values',
      ar: 'ميثاق سِمة للمعايير والقيم المهنية',
    },
    privacyNoteSuffix: {
      en: '.',
      ar: ' المنشور.',
    },
  },
  divisionOptions: [
    { id: 'studio', label: { en: 'SIMAH Studio', ar: 'استوديو سِمة' } },
    {
      id: 'agency',
      label: {
        en: 'SIMAH Agency — Strategy & Marketing',
        ar: 'وكالة سِمة — الاستراتيجية والتسويق',
      },
    },
    {
      id: 'all',
      label: {
        en: 'Integrated Agency Services',
        ar: 'مجموعة خدمات متكاملة',
      },
    },
    {
      id: 'training',
      label: { en: 'SIMAH Training Center', ar: 'مركز سِمة للتدريب' },
    },
    {
      id: 'podcast',
      label: { en: 'SIMAH Podcast', ar: 'بودكاست سِمة' },
    },
  ],
  reviewTitle: {
    en: 'Request Received',
    ar: 'راجع رسالتك قبل الإرسال',
  },
  reviewBody: {
    en: 'Thank you for your submission. We have received your request, and our team will reach out to you via the contact details you provided.',
    ar: 'اختر واتساب أو البريد لفتح مسوّدة رسالتك في التطبيق، ثم اضغط على إرسال هناك. لم تُرسل الرسالة بعد.',
  },
} as const;

export interface ContactInquiryInput {
  name: string;
  phone: string;
  email: string;
  organization: string;
  division: string;
  brief: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<
    Record<'name' | 'phone' | 'email' | 'brief', Record<Locale, string>>
  >;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_ALLOWED_PATTERN = /^\+?[\d\s\-().]+$/;

export function validateContactInquiry(
  input: ContactInquiryInput,
): ContactValidationResult {
  const errors: ContactValidationResult['errors'] = {};

  if (input.name.trim().length < 2) {
    errors.name = {
      en: 'Please enter at least 2 characters for your name.',
      ar: 'يرجى إدخال اسم لا يقل عن حرفين.',
    };
  }

  const trimmedPhone = input.phone.trim().replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15));
  const phoneDigits = trimmedPhone.replace(/\D/g, '');
  if (!trimmedPhone && !input.email.trim()) {
    errors.phone = {
      en: 'Please enter your phone or WhatsApp number.',
      ar: 'أدخل رقم هاتفك أو بريدك الإلكتروني لنتمكن من التواصل معك.',
    };
  } else if (trimmedPhone && (
    !PHONE_ALLOWED_PATTERN.test(trimmedPhone) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 16
  )) {
    errors.phone = {
      en: 'Please enter a valid phone or WhatsApp number (7–16 digits).',
      ar: 'يرجى إدخال رقم هاتف أو واتساب صحيح (من 7 إلى 16 رقماً).',
    };
  }

  const trimmedEmail = input.email.trim();
  if (trimmedEmail.length > 0 && !EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = {
      en: 'Please enter a valid email address or leave this field empty.',
      ar: 'يرجى إدخال بريد إلكتروني صحيح أو ترك الحقل فارغاً.',
    };
  }

  if (input.brief.trim().length < 12) {
    errors.brief = {
      en: 'Please share at least a brief sentence (12+ characters) about your project.',
      ar: 'اكتب تفاصيل أكثر لنعرف كيف نساعدك، 12 حرفاً على الأقل.',
    };
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export type FooterNavTarget =
  | { type: 'section'; sectionId: SectionId; href: string }
  | { type: 'careers'; href: '/careers/' };

export interface FooterNavLink {
  id: string;
  label: Record<Locale, string>;
  target: FooterNavTarget;
}

export interface FooterDivisionLink {
  id: DivisionId;
  href: string;
  label: Record<Locale, string>;
}

export const FOOTER_CONTENT = {
  description: {
    en: 'SIMAH — A strategic and creative marketing agency in Syria. We understand your business and develop your brand’s presence.',
    ar: 'تجمع سِمة بين التسويق والتصوير والتدريب والبودكاست في دمشق.',
  },
  headings: {
    navigation: { en: 'Main Navigation', ar: 'التنقل الرئيسي' },
    services: { en: 'Agency Services', ar: 'خدمات الوكالة' },
    divisions: { en: 'Our Divisions', ar: 'أقسامنا' },
  },
  navLinks: [
    {
      id: 'home',
      label: { en: 'Home', ar: 'الرئيسية' },
      target: { type: 'section', sectionId: 'hero', href: '#hero' },
    },
    {
      id: 'about',
      label: { en: 'About SIMAH', ar: 'عن سِمة' },
      target: {
        type: 'section',
        sectionId: 'who-we-are',
        href: '#who-we-are',
      },
    },
    {
      id: 'divisions',
      label: { en: 'Our Divisions', ar: 'أقسامنا' },
      target: {
        type: 'section',
        sectionId: 'our-worlds',
        href: '#our-worlds',
      },
    },
    {
      id: 'works',
      label: { en: 'Our Works', ar: 'أعمالنا' },
      target: {
        type: 'section',
        sectionId: 'selected-works',
        href: '/agency/#selected-works',
      },
    },
    {
      id: 'contact',
      label: { en: 'Contact Us', ar: 'تواصل معنا' },
      target: {
        type: 'section',
        sectionId: 'lets-create',
        href: '#lets-create',
      },
    },
    {
      id: 'careers',
      label: { en: 'Careers', ar: 'التوظيف' },
      target: { type: 'careers', href: '/careers/' },
    },
  ] satisfies readonly FooterNavLink[],
  divisionLinks: [
    {
      id: 'agency',
      href: '/agency/',
      label: { en: 'SIMAH Agency', ar: 'وكالة سِمة' },
    },
    {
      id: 'studio',
      href: '/studio/',
      label: { en: 'SIMAH Studio', ar: 'استوديو سِمة' },
    },
    {
      id: 'training',
      href: '/training/',
      label: { en: 'SIMAH Training Center', ar: 'مركز سِمة للتدريب' },
    },
    {
      id: 'podcast',
      href: '/podcast/',
      label: { en: 'SIMAH Podcast', ar: 'بودكاست سِمة' },
    },
  ] satisfies readonly FooterDivisionLink[],
  copyright: {
    en: '© SIMAH AGENCY — All Rights Reserved',
    ar: '© SIMAH AGENCY — جميع الحقوق محفوظة',
  },
} as const;

export interface PrivacyPolicySection {
  id: string;
  index: string;
  title: Record<Locale, string>;
  paragraphs: Record<Locale, readonly string[]>;
  bullets?: Record<Locale, readonly string[]>;
}

export const PRIVACY_POLICY_CONTENT = {
  backToSite: { en: 'Back to SIMAH', ar: 'العودة إلى الموقع' },
  kicker: { en: 'LEGAL & PRIVACY', ar: 'الخصوصية والشفافية' },
  title: { en: 'Privacy Policy', ar: 'سياسة الخصوصية' },
  intro: {
    en: 'At SIMAH AGENCY, we respect your privacy and handle the inquiry details you share with clarity and care. This policy explains what information is collected through our contact form and how it is used.',
    ar: 'نحترم في وكالة سِمة (SIMAH AGENCY) خصوصيتك ونتعامل بوضوح ومسؤولية مع البيانات التي تشاركها معنا. توضّح هذه الصفحة نوع المعلومات التي يجمعها نموذج التواصل وطريقة استخدامها وكيفية طلب حذفها.',
  },
  sections: [
    {
      id: 'collected-data',
      index: '01',
      title: {
        en: 'Information Collected Through the Contact Form',
        ar: 'المعلومات التي يجمعها نموذج التواصل',
      },
      paragraphs: {
        en: [
          'When you submit an inquiry through the contact form on our website, we collect only the details you voluntarily enter in the form fields:',
        ],
        ar: [
          'عند إرسال طلب تواصل عبر نموذج الاتصال في الموقع، نجمع فقط البيانات التي تدخلها طوعاً في حقول النموذج:',
        ],
      },
      bullets: {
        en: [
          'Full name.',
          'Phone or WhatsApp number (required for communication).',
          'Email address (optional when a phone number is provided).',
          'Company or brand name (optional).',
          'Selected division or service and the project brief you write.',
        ],
        ar: [
          'الاسم الكامل.',
          'رقم الهاتف أو الواتساب (مطلوب للتواصل).',
          'البريد الإلكتروني (اختياري عند تزويد رقم الهاتف).',
          'اسم الجهة أو العلامة التجارية (اختياري).',
          'القسم أو الخدمة المختارة وتفاصيل المشروع أو الاستفسار التي تكتبها.',
        ],
      },
    },
    {
      id: 'purpose-and-use',
      index: '02',
      title: {
        en: 'Why We Collect This Information and How It Is Used',
        ar: 'سبب جمع المعلومات وكيفية استخدامها',
      },
      paragraphs: {
        en: [
          'Your submitted information is used solely to review your inquiry, understand your project scope, and contact you via the phone, WhatsApp, or email details you provided to discuss collaboration.',
          'We do not use your contact details for unsolicited mass mailings unrelated to your request.',
        ],
        ar: [
          'تُستخدم المعلومات التي تقدمها حصراً لمراجعة استفسارك، وفهم متطلبات مشروعك، والتواصل معك عبر رقم الهاتف أو الواتساب أو البريد الإلكتروني الذي زودتنا به لمناقشة إمكانية التعاون.',
          'لا نستخدم بياناتك لإرسال مراسلات ترويجية عشوائية خارج نطاق استفسارك.',
        ],
      },
    },
    {
      id: 'storage-and-handling',
      index: '03',
      title: {
        en: 'How Submitted Information Is Handled and Protected',
        ar: 'حفظ المعلومات المقدّمة وحمايتها',
      },
      paragraphs: {
        en: [
          'Information entered in the contact form is used within the application interface to organize your inquiry summary and route communication with our team.',
          'Access to inquiry records received by SIMAH AGENCY is limited to authorized team members responsible for responding to client inquiries and managing project discussions.',
        ],
        ar: [
          'تُستخدم البيانات المدخلة في النموذج لتنظيم ملخص طلبك وتسهيل متابعته مع فريق وكالة سِمة عبر قنوات التواصل المعتمدة.',
          'يقتصر الاطلاع على بيانات الاستفسارات الواردة إلى وكالة سِمة على أعضاء الفريق المعنيين بالرد على الطلبات ومناقشة المشاريع، مع الالتزام بعدم مشاركتها خارج نطاق العمل على طلبك.',
        ],
      },
    },
    {
      id: 'no-sale',
      index: '04',
      title: {
        en: 'No Sale of Personal Information to Third Parties',
        ar: 'عدم بيع المعلومات الشخصية لأطراف ثالثة',
      },
      paragraphs: {
        en: [
          'SIMAH AGENCY does not sell, rent, or trade your personal information or contact details to any third parties under any circumstances.',
        ],
        ar: [
          'لا تقوم وكالة سِمة (SIMAH AGENCY) ببيع أو تأجير أو المتاجرة بمعلوماتك الشخصية أو بيانات التواصل الخاصة بك مع أي أطراف ثالثة تحت أي ظرف.',
        ],
      },
    },
    {
      id: 'deletion-requests',
      index: '05',
      title: {
        en: 'Requesting Access or Deletion of Your Information',
        ar: 'كيفية طلب حذف معلوماتك',
      },
      paragraphs: {
        en: [
          'You may request to review, update, or delete any personal information you have shared with us at any time by contacting us directly at:',
        ],
        ar: [
          'يحق لك في أي وقت طلب الاطلاع على البيانات التي شاركتها معنا أو تعديلها أو حذفها نهائياً عبر إرسال رسالة إلى البريد الإلكتروني الرسمي:',
        ],
      },
    },
  ] satisfies readonly PrivacyPolicySection[],
  contactCta: { en: 'Go to Contact Form', ar: 'الانتقال إلى نموذج التواصل' },
} as const;


