import type { DivisionId, Locale } from './universeData.ts';

export type ServiceCrestVariant =
  | 'compass'
  | 'monolith'
  | 'signal'
  | 'pulse'
  | 'cinema'
  | 'grid'
  | 'beacon'
  | 'studio-mic'
  | 'studio-product'
  | 'studio-live'
  | 'studio-space'
  | 'train-voice'
  | 'train-graphic'
  | 'train-photo'
  | 'train-storyboard'
  | 'train-motion'
  | 'pod-corner'
  | 'pod-video'
  | 'pod-edit';

export interface ServiceDetailDeliverable {
  index: string;
  title: Record<Locale, string>;
  detail: Record<Locale, string>;
}

export interface ServiceDetailStep {
  step: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
}

export interface CatalogServiceItem {
  id: string;
  divisionId: DivisionId;
  orderIndex: string;
  name: Record<Locale, string>;
  summary: Record<Locale, string>;
  routePath: string;
  relatedWorkDivision?: DivisionId;
  coverImage: string;
  accentHex: string;
  crestVariant: ServiceCrestVariant;
  coverTagline: Record<Locale, string>;
  overview: Record<Locale, readonly string[]>;
  deliverablesHeading: Record<Locale, string>;
  deliverables: readonly ServiceDetailDeliverable[];
  workflowHeading: Record<Locale, string>;
  workflow: readonly ServiceDetailStep[];
  specsBadgeTitle?: Record<Locale, string>;
  specsBadges?: Record<Locale, readonly string[]>;
}

export const AGENCY_CATALOG_SERVICES: readonly CatalogServiceItem[] = [
  {
    id: 'agency-marketing-strategy',
    divisionId: 'agency',
    orderIndex: '01',
    name: {
      en: 'Marketing Research & Strategy',
      ar: 'الأبحاث والاستراتيجيات التسويقية',
    },
    summary: {
      en: 'We understand markets, audiences, and competition, transforming insight into deliberate marketing decisions.',
      ar: 'نحدّد من يشتري منتجك، وما الذي يرجّح اختياره لك، وأين تجد فرصتك بين المنافسين.',
    },
    routePath: '/services/marketing-strategy/',
    relatedWorkDivision: 'agency',
    coverImage: '/covers/strategy-research.jpg',
    accentHex: '#d8a234',
    crestVariant: 'compass',
    coverTagline: {
      en: 'Market Intelligence · Positioning · Decision Architecture',
      ar: 'دراسة الأسواق · التموضع · صناعة القرار التسويقي',
    },
    overview: {
      en: [
        'Every effective marketing presence begins with clarity before execution. In this service, we study your business model, market dynamics, target audience behavior, and direct competition to uncover where genuine differentiation lives.',
        'Rather than relying on assumptions, we translate research findings into an actionable marketing roadmap that aligns brand messaging, channel priorities, and business growth objectives.',
      ],
      ar: [
        'يبدأ أي حضور تسويقي ناجح من الفهم الدقيق قبل التحرك التنفيذي. نعمل في هذه الخدمة على دراسة طبيعة أعمالك، وبنية السوق، وسلوك الجمهور المستهدف، وخارطة المنافسة لاكتشاف نقاط التميّز الحقيقية.',
        'نحوّل نتائج البحث والتحليل إلى استراتيجية تسويقية واضحة وقابلة للتنفيذ، تربط بين الرسالة الاتصالية، وأولويات القنوات، وأهداف النمو الفعلية لعلامتك التجارية.',
      ],
    },
    deliverablesHeading: {
      en: 'Scope & Strategic Deliverables',
      ar: 'نطاق الخدمة ومخرجاتها الاستراتيجية',
    },
    deliverables: [
      {
        index: '01',
        title: {
          en: 'Market & Competitor Mapping',
          ar: 'دراسة السوق والمنافسين',
        },
        detail: {
          en: 'Structured analysis of category dynamics, competitor positioning, and untapped market opportunities.',
          ar: 'تحليل منهجي لطبيعة القطاع، وتموضع المنافسين، والفرص المتاحة للتميّز داخل السوق.',
        },
      },
      {
        index: '02',
        title: {
          en: 'Audience & Insight Profiling',
          ar: 'فهم الجمهور وسلوك الشراء',
        },
        detail: {
          en: 'Defining target segments, motivations, barriers, and decision triggers across relevant touchpoints.',
          ar: 'تحديد الشرائح المستهدفة ودوافعها واحتياجاتها ونقاط التفاعل الأكثر تأثيراً في قرارها.',
        },
      },
      {
        index: '03',
        title: {
          en: 'Brand Positioning & Value Architecture',
          ar: 'تحديد التموضع والرسائل الأساسية',
        },
        detail: {
          en: 'Articulating what sets your offer apart and establishing clear strategic messaging pillars.',
          ar: 'صياغة القيمة الفارقة لعلامتك وبناء المحاور الاتصالية التي تميّزها في ذهن الجمهور.',
        },
      },
      {
        index: '04',
        title: {
          en: 'Integrated Action Roadmap',
          ar: 'خارطة التنفيذ ومؤشرات القياس',
        },
        detail: {
          en: 'Translating strategy into prioritized marketing initiatives, channel roles, and measurable KPIs.',
          ar: 'تحويل الاستراتيجية إلى خطة عمل مرتّبة الأولويات مع توزيع القنوات ومؤشرات الأداء.',
        },
      },
    ],
    workflowHeading: {
      en: 'How Strategy Takes Shape',
      ar: 'مسار بناء الاستراتيجية في سِمة',
    },
    workflow: [
      {
        step: '01',
        title: { en: 'Discovery & Audit', ar: 'التشخيص وفهم الأعمال' },
        description: {
          en: 'In-depth sessions to understand your business model, current assets, and commercial goals.',
          ar: 'جلسات عمل معمّقة لفهم طبيعة المشروع والوضع الراهن والأهداف المرجوة.',
        },
      },
      {
        step: '02',
        title: { en: 'Research & Synthesis', ar: 'البحث والتحليل واستخلاص الرؤى' },
        description: {
          en: 'Examining audience behavior, market context, and competitive benchmarks to form clear insight.',
          ar: 'تحليل السوق والمنافسة وسلوك الجمهور لاستخلاص الفرص الاستراتيجية.',
        },
      },
      {
        step: '03',
        title: { en: 'Strategic Blueprint', ar: 'صياغة الخارطة الاستراتيجية' },
        description: {
          en: 'Delivering a cohesive strategic framework ready to guide branding, content, and campaigns.',
          ar: 'تسليم منظومة استراتيجية واضحة تقود قرارات الهوية والمحتوى والحملات.',
        },
      },
    ],
  },
  {
    id: 'agency-branding',
    divisionId: 'agency',
    orderIndex: '02',
    name: {
      en: 'Branding & Visual Identity',
      ar: 'بناء العلامات التجارية والهوية البصرية',
    },
    summary: {
      en: 'We develop brand positioning and identity to give brands a clear character and distinctive presence.',
      ar: 'نصمّم ملامح علامتك، من الشعار والألوان إلى شكل العبوة وحضورها على الشاشة.',
    },
    routePath: '/services/branding/',
    relatedWorkDivision: 'agency',
    coverImage: '/covers/branding-identity.jpg',
    accentHex: '#972587',
    crestVariant: 'monolith',
    coverTagline: {
      en: 'Brand Character · Visual Systems · Distinct Presence',
      ar: 'شخصية العلامة · النظام البصري · الحضور المتفرّد',
    },
    overview: {
      en: [
        'A strong brand is far more than a standalone logo—it is a coherent character expressed consistently across every visual and verbal touchpoint. We craft or refresh brand identities that reflect your core essence and command recognition.',
        'From conceptual direction and bespoke logotype systems to Arabic and English typographic pairing, color architecture, and practical guidelines, we equip brands with a resilient visual language built for real-world application.',
      ],
      ar: [
        'العلامة التجارية القوية تتجاوز مجرد شعار منفصل؛ إنها شخصية متكاملة تنعكس باتساق عبر كل نقطة يلتقي فيها الجمهور معك. نصمّم ونطوّر الهويات التجارية لتمنح علامتك حضوراً واضحاً وسهل التمييز.',
        'بدءاً من التوجه الإبداعي وبناء الشعار، مروراً بنظام الألوان والخطوط العربية واللاتينية، وصولاً إلى التطبيقات البصرية ودليل الاستخدام، نؤسس لغة بصرية متماسكة قابلة للتوسع.',
      ],
    },
    deliverablesHeading: {
      en: 'Identity System Components',
      ar: 'مكوّنات بناء العلامة والهوية البصرية',
    },
    deliverables: [
      {
        index: '01',
        title: {
          en: 'Brand Essence & Character',
          ar: 'جوهر العلامة وشخصيتها',
        },
        detail: {
          en: 'Defining brand values, tone of presence, and visual personality direction prior to design.',
          ar: 'تحديد قيم العلامة ونبرتها والتوجه الإبداعي لشخصيتها قبل مرحلة التصميم.',
        },
      },
      {
        index: '02',
        title: {
          en: 'Logo Architecture & Bilingual Marks',
          ar: 'تصميم الشعار والأنظمة الهندسية',
        },
        detail: {
          en: 'Primary, secondary, and responsive emblem variations engineered for digital and print clarity.',
          ar: 'بناء الشعار الأساسي والفرعي والاختصارات وفق نسب مدروسة للطباعة والمنصات الرقمية.',
        },
      },
      {
        index: '03',
        title: {
          en: 'Color, Typography & Visual Language',
          ar: 'الهوية اللونية والتايبوغرافي والأنماط',
        },
        detail: {
          en: 'Cohesive palette hierarchy, curated Arabic/Latin typography, and signature graphic elements.',
          ar: 'اختيار لوحة الألوان المتوازنة وتنسيق الخطوط العربية والإنجليزية والعناصر المساعدة.',
        },
      },
      {
        index: '04',
        title: {
          en: 'Applications & Brand Guidelines',
          ar: 'التطبيقات العملية ودليل الهوية',
        },
        detail: {
          en: 'Stationery, packaging or digital templates, plus a structured brand book ensuring consistency.',
          ar: 'تطبيق الهوية على المطبوعات والمنصات الرقمية مع دليل استخدام يحفظ اتساقها.',
        },
      },
    ],
    workflowHeading: {
      en: 'Identity Creation Stages',
      ar: 'مراحل تصميم الهوية في سِمة',
    },
    workflow: [
      {
        step: '01',
        title: { en: 'Creative Brief & Mood', ar: 'التوجيه الإبداعي والاستكشاف' },
        description: {
          en: 'Translating brand strategy into clear visual territories and creative mood directions.',
          ar: 'تحويل جوهر العلامة إلى مسارات بصرية أولية تحدد الملامح الجمالية.',
        },
      },
      {
        step: '02',
        title: { en: 'Concept Crafting', ar: 'ابتكار المفهوم وتصميم الشعار' },
        description: {
          en: 'Designing, refining, and stress-testing the mark and visual system across real contexts.',
          ar: 'تطوير الفكرة المختارة وصقل الشعار والنظام البصري واختباره عبر تطبيقات واقعية.',
        },
      },
      {
        step: '03',
        title: { en: 'System Handover', ar: 'إطلاق النظام ودليل العلامة' },
        description: {
          en: 'Delivering production-ready files, templates, and complete brand usage guidelines.',
          ar: 'تسليم كافة الملفات الأصلية والتطبيقات ودليل الهوية البصرية الكامل.',
        },
      },
    ],
  },
  {
    id: 'agency-social-media-management',
    divisionId: 'agency',
    orderIndex: '03',
    name: {
      en: 'Social Media Management',
      ar: 'إدارة وسائل التواصل الاجتماعي',
    },
    summary: {
      en: 'We plan, produce, and manage digital presence across social channels to serve brand objectives and strengthen audience connection.',
      ar: 'نختار المنصات التي يستخدمها جمهورك، ونخطط لما سننشره وننتجه ونتابع التفاعل معه.',
    },
    routePath: '/services/social-media-management/',
    relatedWorkDivision: 'agency',
    coverImage: '/covers/digital-media.jpg',
    accentHex: '#d794c1',
    crestVariant: 'signal',
    coverTagline: {
      en: 'Content Strategy · Editorial Production · Channel Management',
      ar: 'تخطيط المحتوى · الإنتاج البصري · إدارة الحضور الرقمي',
    },
    overview: {
      en: [
        'Social channels are daily touchpoints where audiences form living impressions of your brand. We manage social presence with intentional editorial planning rather than random posting.',
        'Our team unites content strategy, copywriting, graphic design, short-form reels coordination, publishing management, and regular performance reviews to keep your voice active, coherent, and purposeful.',
      ],
      ar: [
        'منصات التواصل هي مساحة الحضور اليومي التي يتكوّن عبرها انطباع الجمهور عن علامتك. ندير هذا الحضور عبر تخطيط محتوى مدروس يخدم أهدافك التجارية والاتصالية بعيداً عن النشر العشوائي.',
        'يجمع فريقنا بين إعداد خطط المحتوى، وكتابة النصوص الإبداعية، والتصميم البصري، وتنسيق إنتاج الريلز، وإدارة النشر والتفاعل، مع قراءة مستمرة للنتائج وتطوير الأداء.',
      ],
    },
    deliverablesHeading: {
      en: 'Managed Presence Deliverables',
      ar: 'عناصر إدارة وسائل التواصل الاجتماعي',
    },
    deliverables: [
      {
        index: '01',
        title: {
          en: 'Editorial & Content Calendars',
          ar: 'تخطيط المحتوى والرزنامة الشهرية',
        },
        detail: {
          en: 'Structured content pillars balancing brand storytelling, product highlights, and engagement.',
          ar: 'بناء محاور محتوى متوازنة تغطي القصص التعريفية والمنتجات والرسائل التفاعلية.',
        },
      },
      {
        index: '02',
        title: {
          en: 'Creative Copy & Art Direction',
          ar: 'كتابة المحتوى والتصميم البصري',
        },
        detail: {
          en: 'Tailored Arabic and bilingual copy paired with cohesive feed visuals and short-form video formats.',
          ar: 'صياغة نصوص متوافقة مع نبرة العلامة وتصاميم بصرية ومقاطع ريلز متناسقة.',
        },
      },
      {
        index: '03',
        title: {
          en: 'Publishing & Community Stewardship',
          ar: 'إدارة النشر والتنسيق المستمر',
        },
        detail: {
          en: 'Scheduled publishing workflows, profile optimization, and coordinated audience interaction.',
          ar: 'جدولة النشر، وتحسين واجهة الحسابات، ومتابعة التفاعل وفق توجيهات العلامة.',
        },
      },
      {
        index: '04',
        title: {
          en: 'Periodic Performance Insights',
          ar: 'تقارير الأداء وتطوير المحتوى',
        },
        detail: {
          en: 'Analytical reviews tracking reach, engagement patterns, and insights for continuous refinement.',
          ar: 'قراءة دورية لمؤشرات الوصول والتفاعل لتحسين صيغ المحتوى وتطويرها باستمرار.',
        },
      },
    ],
    workflowHeading: {
      en: 'Monthly Operating Rhythm',
      ar: 'آلية العمل الشهرية',
    },
    workflow: [
      {
        step: '01',
        title: { en: 'Content Direction', ar: 'رسم المحاور وخطة الشهر' },
        description: {
          en: 'Aligning monthly themes and campaign priorities with your commercial calendar.',
          ar: 'تحديد موضوعات الشهر وأولويات الإطلاق بما يواكب أهدافك التسويقية.',
        },
      },
      {
        step: '02',
        title: { en: 'Design & Production', ar: 'الإنتاج والصياغة والاعتماد' },
        description: {
          en: 'Crafting visuals, captions, and video edits ready for client review prior to rollout.',
          ar: 'تنفيذ التصاميم والنصوص والمونتاج ومراجعتها واعتمادها قبل النشر.',
        },
      },
      {
        step: '03',
        title: { en: 'Publish & Optimize', ar: 'النشر والمتابعة والتحليل' },
        description: {
          en: 'Executing the schedule and refining upcoming content based on real engagement data.',
          ar: 'إدارة النشر المنتظم وقراءة مؤشرات الأداء لتوجيه الخطوات التالية.',
        },
      },
    ],
  },
  {
    id: 'agency-paid-advertising',
    divisionId: 'agency',
    orderIndex: '04',
    name: {
      en: 'Digital Paid Advertising',
      ar: 'إدارة الحملات الإعلانية الرقمية',
    },
    summary: {
      en: 'We plan digital campaigns, manage budgets, and analyze performance to optimize reach and measurable results.',
      ar: 'نحدّد هدف الحملة ونختبر الرسائل والجمهور ونوزّع الميزانية وفق النتائج.',
    },
    routePath: '/services/paid-advertising/',
    relatedWorkDivision: 'agency',
    coverImage: '/covers/digital-media.jpg',
    accentHex: '#d8a234',
    crestVariant: 'pulse',
    coverTagline: {
      en: 'Media Planning · Budget Allocation · Performance Analytics',
      ar: 'تخطيط الحملات · إدارة الميزانيات · تحليل الأداء والنتائج',
    },
    overview: {
      en: [
        'Paid media delivers impact when targeting, creative assets, and analytical optimization work together. We structure digital advertising campaigns built around concrete marketing goals—from awareness and reach to lead generation and conversions.',
        'Through disciplined audience segmentation, ongoing testing, and transparent budget stewardship, we continuously monitor campaign data to refine allocation and improve cost efficiency.',
      ],
      ar: [
        'تحقق الإعلانات الرقمية نتائجها الحقيقية عندما يتكامل الاستهداف الدقيق مع الرسالة الإبداعية والتحليل المستمر. نخطط للحملات الإعلانية المدفوعة انطلاقاً من أهدافك الفعلية، سواء لزيادة الانتشار أو استقطاب العملاء المهتمين أو دعم المبيعات.',
        'ندير الميزانيات الإعلانية بانضباط كامل، مع اختبار مستمر للرسائل والشرائح المستهدفة، وتحليل دوري للبيانات لتحسين كفاءة الإنفاق وتعظيم العائد الممكن ضمن معطيات السوق.',
      ],
    },
    deliverablesHeading: {
      en: 'Campaign Management Scope',
      ar: 'محاور إدارة الحملات الإعلانية',
    },
    deliverables: [
      {
        index: '01',
        title: {
          en: 'Media & Funnel Strategy',
          ar: 'تخطيط الحملة وتوزيع القنوات',
        },
        detail: {
          en: 'Selecting campaign objectives, platforms, and audience stages tailored to your product or service.',
          ar: 'اختيار أهداف الحملة والمنصات المناسبة وبناء مسار الاستهداف وفق طبيعة العرض.',
        },
      },
      {
        index: '02',
        title: {
          en: 'Audience & Creative Testing',
          ar: 'ضبط الاستهداف واختبار الصيغ',
        },
        detail: {
          en: 'Structured A/B testing of creative hooks, formats, and audience segments to surface top performers.',
          ar: 'اختبار متعدد للرسائل الإعلانية والشرائح لاكتشاف الصيغ الأكثر فاعلية.',
        },
      },
      {
        index: '03',
        title: {
          en: 'Budget & Bid Stewardship',
          ar: 'إدارة الميزانية وتحسين الإنفاق',
        },
        detail: {
          en: 'Continuous monitoring and reallocation toward higher-performing ad sets and placements.',
          ar: 'متابعة يومية لأداء المجموعات الإعلانية وإعادة توجيه الميزانية نحو المسارات الأفضل.',
        },
      },
      {
        index: '04',
        title: {
          en: 'Performance Reporting',
          ar: 'التقارير الدورية وقراءة النتائج',
        },
        detail: {
          en: 'Clear periodic summaries tracking key metrics and actionable recommendations for the next phase.',
          ar: 'تقارير واضحة تعرض المؤشرات الرئيسية والتوصيات العملية لتطوير الأداء.',
        },
      },
    ],
    workflowHeading: {
      en: 'Performance Optimization Cycle',
      ar: 'دورة تشغيل وتحسين الحملات',
    },
    workflow: [
      {
        step: '01',
        title: { en: 'Setup & Architecture', ar: 'الإعداد وبناء الهيكل الإعلاني' },
        description: {
          en: 'Configuring tracking signals, campaign structure, audiences, and approved ad creatives.',
          ar: 'تهيئة تتبع الأداء وتنظيم الحملات وتجهيز المواد الإبداعية المعتمدة.',
        },
      },
      {
        step: '02',
        title: { en: 'Launch & Monitoring', ar: 'الإطلاق والمراقبة المستمرة' },
        description: {
          en: 'Tracking early signal behavior, cost trends, and audience response across placements.',
          ar: 'مراقبة مؤشرات الاستجابة والتكلفة منذ الساعات الأولى لضبط المسار.',
        },
      },
      {
        step: '03',
        title: { en: 'Refine & Report', ar: 'التحسين وإصدار التقارير' },
        description: {
          en: 'Eliminating waste, scaling stronger variations, and sharing transparent performance reports.',
          ar: 'تقليص الهدر وتعزيز الإعلانات الأعلى كفاءة مع تقارير نتائج دورية.',
        },
      },
    ],
  },
  {
    id: 'agency-creative-production',
    divisionId: 'agency',
    orderIndex: '05',
    name: {
      en: 'Creative Production & Commercial Filming',
      ar: 'الإنتاج الإبداعي والتصوير الإعلاني',
    },
    summary: {
      en: 'We transform ideas into visual experiences through photography, video production, and motion graphics.',
      ar: 'نكتب الفكرة ونصوّرها ونمنتجها لتناسب الشاشة التي يراها عليها جمهورك.',
    },
    routePath: '/services/creative-production/',
    relatedWorkDivision: 'studio',
    coverImage: '/covers/studio-production.jpg',
    accentHex: '#d794c1',
    crestVariant: 'cinema',
    coverTagline: {
      en: 'Commercial Film · Photography · Motion Graphics',
      ar: 'الأفلام الإعلانية · التصوير الاحترافي · الموشن غرافيك',
    },
    overview: {
      en: [
        'Compelling visual production elevates how audiences perceive brand quality. We handle the complete creative production chain—from concept treatment and storyboarding to filming, commercial photography, editing, and motion graphics.',
        'Whether producing flagship brand films, vertical campaign reels, product visuals, or animated explainers, every frame is art-directed to align tightly with your brand identity and marketing goals.',
      ],
      ar: [
        'يرفع الإنتاج البصري الاحترافي من قيمة العلامة التجارية في أعين جمهورها. نتولى في هذه الخدمة سلسلة الإنتاج الإبداعي كاملة، من صياغة الفكرة والسيناريو البصري إلى التصوير والمونتاج والموشن غرافيك.',
        'سواء كان المشروع فيلماً إعلانياً رئيسياً، أو محتوى فيديو قصير للحملات، أو تصوير منتجات وهويات، أو موشن غرافيك تعريفي، نُخرج كل عمل بتناغم كامل مع هوية العلامة وأهدافها.',
      ],
    },
    deliverablesHeading: {
      en: 'Creative Production Capabilities',
      ar: 'مسارات الإنتاج الإبداعي والتصوير',
    },
    deliverables: [
      {
        index: '01',
        title: {
          en: 'Concept & Visual Scripting',
          ar: 'المعالجة الإبداعية والسيناريو',
        },
        detail: {
          en: 'Developing creative treatments, shot lists, storyboards, and unified art direction.',
          ar: 'تطوير الفكرة الإبداعية وكتابة السيناريو والستوري بورد وتحديد الهوية البصرية للمشروع.',
        },
      },
      {
        index: '02',
        title: {
          en: 'Commercial Video & Brand Films',
          ar: 'إنتاج الفيديو والأفلام الإعلانية',
        },
        detail: {
          en: 'Full production execution across widescreen 16:9 cinema pieces and vertical 9:16 campaign reels.',
          ar: 'تنفيذ الأفلام الإعلانية والتوثيقية وإعلانات السوشال ميديا بمختلف الصيغ.',
        },
      },
      {
        index: '03',
        title: {
          en: 'Advertising & Brand Photography',
          ar: 'التصوير الفوتوغرافي الإعلاني',
        },
        detail: {
          en: 'Art-directed studio and on-location photography for campaigns, products, and corporate profiles.',
          ar: 'تصوير فوتوغرافي موجّه فنياً للمنتجات والحملات والملفات التعريفية.',
        },
      },
      {
        index: '04',
        title: {
          en: 'Editing, Color & Motion Graphics',
          ar: 'المونتاج والتلوين والموشن غرافيك',
        },
        detail: {
          en: 'Post-production narrative pacing, color grading, sound design, and animated graphic systems.',
          ar: 'مونتاج احترافي، وتصحيح ألوان، ومؤثرات صوتية، وتصاميم موشن غرافيك متكاملة.',
        },
      },
    ],
    workflowHeading: {
      en: 'Production Pipeline',
      ar: 'مراحل الإنتاج الإبداعي',
    },
    workflow: [
      {
        step: '01',
        title: { en: 'Pre-Production', ar: 'التحضير والتخطيط البصري' },
        description: {
          en: 'Finalizing concept, visual references, locations, casting, and shooting schedule.',
          ar: 'اعتماد الفكرة والمراجع البصرية والمواقع وجدول التصوير والتجهيز الكامل.',
        },
      },
      {
        step: '02',
        title: { en: 'Production Shoot', ar: 'التنفيذ والتصوير' },
        description: {
          en: 'Directed filming and photography with dedicated lighting, camera, and art direction.',
          ar: 'تنفيذ التصوير بإشراف إخراجي وإدارة إضاءة وكاميرا وهندسة مشهد دقيقة.',
        },
      },
      {
        step: '03',
        title: { en: 'Post-Production', ar: 'المونتاج والمعالجة والتسليم' },
        description: {
          en: 'Editing, motion graphics, color grading, and multi-aspect mastering ready for launch.',
          ar: 'إتمام المونتاج والموشن والتلوين وتسليم النسخ النهائية جاهزة للنشر.',
        },
      },
    ],
  },
  {
    id: 'agency-web-design-development',
    divisionId: 'agency',
    orderIndex: '06',
    name: {
      en: 'Web Design & Development',
      ar: 'تصميم وتطوير المواقع الإلكترونية',
    },
    summary: {
      en: 'We design clear digital experiences and build websites that combine usability, performance, and business needs.',
      ar: 'نرتّب مسار الزائر من أول صفحة حتى طلب الخدمة، ونصمّم الموقع ونطوّره على هذا الأساس.',
    },
    routePath: '/services/web-design-development/',
    relatedWorkDivision: 'agency',
    coverImage: '/covers/strategy-research.jpg',
    accentHex: '#972587',
    crestVariant: 'grid',
    coverTagline: {
      en: 'UX Architecture · Bilingual Design · Performance Engineering',
      ar: 'تجربة المستخدم · التصميم المتجاوب · التطوير والأداء',
    },
    overview: {
      en: [
        'Your website is the digital headquarters of your brand. We design and engineer websites that balance visual distinction with clear information hierarchy, responsive accessibility, and business conversion pathways.',
        'With deep care for both Arabic RTL and English LTR typography, smooth interactions, and technical reliability, we build digital platforms tailored to represent your brand credibly across every screen.',
      ],
      ar: [
        'الموقع الإلكتروني هو المقر الرقمي الرسمي لعلامتك التجارية. نصمّم ونطوّر مواقع تجمع بين التميّز البصري ووضوح تجربة المستخدم وسلاسة الأداء عبر مختلف الأجهزة.',
        'نولي عناية خاصة للغة العربية واتجاهها (RTL) جنباً إلى جنب مع الإنجليزية، مع بناء معمارية تقنية مرنة ومهيأة لمحركات البحث ومصممة لخدمة أهداف أعمالك.',
      ],
    },
    deliverablesHeading: {
      en: 'Digital Platform Deliverables',
      ar: 'مخرجات تصميم وتطوير المواقع',
    },
    deliverables: [
      {
        index: '01',
        title: {
          en: 'UX & Information Architecture',
          ar: 'هندسة تجربة المستخدم والمحتوى',
        },
        detail: {
          en: 'Structuring page flows, navigation, and user journeys around clarity and effortless discovery.',
          ar: 'تنظيم الصفحات وهيكلة المحتوى ومسارات التصفح لسهولة الوصول والوضوح.',
        },
      },
      {
        index: '02',
        title: {
          en: 'Bespoke UI & Bilingual Typography',
          ar: 'تصميم الواجهات وثنائية اللغة',
        },
        detail: {
          en: 'Custom visual interfaces engineered natively for Arabic RTL and English LTR reading harmony.',
          ar: 'تصميم واجهات مخصصة تراعي توازن الخطوط العربية واللاتينية في مختلف المقاسات.',
        },
      },
      {
        index: '03',
        title: {
          en: 'Responsive Web Engineering',
          ar: 'البرمجة والتوافق عبر الأجهزة',
        },
        detail: {
          en: 'Clean frontend and interactive development tested across desktop, tablet, and mobile viewports.',
          ar: 'تطوير واجهات متجاوبة سريعة الاستجابة متوافقة مع الحواسيب والأجهزة اللوحية والهواتف.',
        },
      },
      {
        index: '04',
        title: {
          en: 'Technical SEO & Performance Care',
          ar: 'تهيئة الأداء ومحركات البحث',
        },
        detail: {
          en: 'Semantic markup, metadata structure, fast asset loading, and clean technical readiness.',
          ar: 'بنية دلالية سليمة وسرعة تحميل محسّنة وجاهزية تقنية تدعم ظهور الموقع.',
        },
      },
    ],
    workflowHeading: {
      en: 'Web Build Process',
      ar: 'مراحل بناء الموقع الإلكتروني',
    },
    workflow: [
      {
        step: '01',
        title: { en: 'Architecture & Wireframes', ar: 'الهيكلة وتخطيط الصفحات' },
        description: {
          en: 'Defining site map, section priorities, and interactive structure aligned with business needs.',
          ar: 'اعتماد خريطة الموقع وترتيب الأقسام وتجربة التصفح.',
        },
      },
      {
        step: '02',
        title: { en: 'Visual Design & Motion', ar: 'التصميم البصري والحركة' },
        description: {
          en: 'Designing bespoke layouts, brand-faithful styling, and intentional interactive transitions.',
          ar: 'تصميم الواجهات وفق هوية العلامة وتضمين الحركة المدروسة.',
        },
      },
      {
        step: '03',
        title: { en: 'Build, QA & Launch', ar: 'التطوير والاختبار والإطلاق' },
        description: {
          en: 'Developing, testing responsiveness and accessibility across browsers, and launching smoothly.',
          ar: 'برمجة الموقع واختباره بدقة على مختلف الشاشات وإطلاقه رسمياً.',
        },
      },
    ],
  },
  {
    id: 'agency-brand-activation',
    divisionId: 'agency',
    orderIndex: '07',
    name: {
      en: 'Field Marketing & Brand Activation',
      ar: 'التسويق الميداني وتفعيل العلامات التجارية',
    },
    summary: {
      en: 'We bring brands into spaces of direct engagement with their audience through field campaigns and events.',
      ar: 'نخطّط للقاء علامتك بجمهورها في المتاجر والفعاليات، من تجربة المنتج إلى متابعة الاهتمام به.',
    },
    routePath: '/services/brand-activation/',
    relatedWorkDivision: 'agency',
    coverImage: '/covers/branding-identity.jpg',
    accentHex: '#d8a234',
    crestVariant: 'beacon',
    coverTagline: {
      en: 'Experiential Presence · Events · Direct Audience Engagement',
      ar: 'التواجد الميداني · الفعاليات · التفاعل المباشر مع الجمهور',
    },
    overview: {
      en: [
        'Digital awareness becomes deeper when audiences experience a brand in physical space. We plan and execute field marketing initiatives and brand activations that spark memorable face-to-face connection.',
        'From concept design and event branding to on-ground execution and live visual documentation, we bridge physical brand presence seamlessly with your wider marketing ecosystem.',
      ],
      ar: [
        'تترسخ العلاقة مع العلامة التجارية عندما يلتقيها الجمهور في المساحات الواقعية. نخطط وننفذ حملات التسويق الميداني وتفعيل العلامات التجارية لصناعة تفاعل حي يترك أثراً حقيقياً.',
        'من تصميم فكرة التفعيل وهوية الجناح أو الفعالية، إلى التنظيم الميداني والتوثيق البصري والربط مع الحضور الرقمي، نحرص على أن يكون حضورك الميداني امتداداً متسقاً لشخصية علامتك.',
      ],
    },
    deliverablesHeading: {
      en: 'Activation & Field Capabilities',
      ar: 'مكوّنات التسويق الميداني والفعاليات',
    },
    deliverables: [
      {
        index: '01',
        title: {
          en: 'Activation Concept & Experience',
          ar: 'ابتكار فكرة التفعيل والتجربة',
        },
        detail: {
          en: 'Designing participatory field ideas that express your brand character and invite audience engagement.',
          ar: 'تصميم مفاهيم ميدانية تفاعلية تجسّد شخصية العلامة وتجذب مشاركة الجمهور.',
        },
      },
      {
        index: '02',
        title: {
          en: 'Event & Booth Visual Presence',
          ar: 'الهوية البصرية للفعاليات والأجنحة',
        },
        detail: {
          en: 'Environmental graphics, branded touchpoints, giveaways, and cohesive on-site presentation.',
          ar: 'تجهيز العناصر البصرية والأجنحة التفاعلية والمواد المرافقة باتساق تام مع الهوية.',
        },
      },
      {
        index: '03',
        title: {
          en: 'Field Operations & Supervision',
          ar: 'التنظيم والإشراف الميداني',
        },
        detail: {
          en: 'Coordinating ground logistics, trained brand teams, and smooth real-time visitor flow.',
          ar: 'إدارة الجوانب اللوجستية وتنسيق الفرق الميدانية لضمان انسيابية التفاعل.',
        },
      },
      {
        index: '04',
        title: {
          en: 'Coverage & Digital Amplification',
          ar: 'التغطية البصرية والربط الرقمي',
        },
        detail: {
          en: 'Capturing live photography and video moments to extend field impact across digital channels.',
          ar: 'توثيق الفعالية بصرياً وإعادة توظيفها عبر المنصات الرقمية لتعظيم الأثر.',
        },
      },
    ],
    workflowHeading: {
      en: 'Activation Execution Flow',
      ar: 'خطوات تنفيذ التفعيل الميداني',
    },
    workflow: [
      {
        step: '01',
        title: { en: 'Concept & Planning', ar: 'التخطيط وتصميم التجربة' },
        description: {
          en: 'Setting objectives, audience touchpoints, visual setup, and operational plan.',
          ar: 'تحديد أهداف التواجد الميداني وتصميم نقاط التفاعل والخطط التشغيلية.',
        },
      },
      {
        step: '02',
        title: { en: 'Preparation & Branding', ar: 'التجهيز البصري واللوجستي' },
        description: {
          en: 'Producing branded materials, coordinating venues, and briefing field teams.',
          ar: 'إنتاج التجهيزات البصرية وتنسيق المواقع وتدريب الفريق الميداني.',
        },
      },
      {
        step: '03',
        title: { en: 'Live Activation & Capture', ar: 'التنفيذ الميداني والتوثيق' },
        description: {
          en: 'Running the on-ground experience, capturing live content, and wrapping with review notes.',
          ar: 'تشغيل الفعالية على الأرض وتوثيق التفاعل ورفع خلاصة الملاحظات.',
        },
      },
    ],
  },
];

export const STUDIO_CATALOG_SERVICES: readonly CatalogServiceItem[] = [
  {
    id: 'studio-podcasts-reels',
    divisionId: 'studio',
    orderIndex: '01',
    name: {
      en: 'Podcasts, Interviews, Reels & Online Lessons',
      ar: 'البودكاست والمقابلات والريلز والدروس الأونلاين',
    },
    summary: {
      en: 'Dedicated studio filming for podcasts, interviews, social reels, and structured online courses & lessons.',
      ar: 'تصوير حلقات البودكاست والمقابلات، وإنتاج الريلز والدروس الأونلاين داخل تجهيزات استوديو سِمة المتكاملة.',
    },
    routePath: '/services/studio/podcasts-reels/',
    relatedWorkDivision: 'studio',
    coverImage: '/covers/studio-production.jpg',
    accentHex: '#d794c1',
    crestVariant: 'studio-mic',
    coverTagline: {
      en: 'SIMAH Studio · Filming · Podcasts · Reels · Online Lessons',
      ar: 'استوديو سِمة — تصوير · بودكاست · منتجات · تغطيات وبث مباشر',
    },
    specsBadgeTitle: {
      en: 'Equipped Studio Corners',
      ar: 'أركان استوديو سِمة',
    },
    specsBadges: {
      en: ['Chroma & Cyclorama', 'Black Set', 'Podcast Corner', 'Product Corner'],
      ar: ['كروما وسايكلوراما', 'سيت أسود', 'ركن بودكاست', 'ركن منتجات'],
    },
    overview: {
      en: [
        'SIMAH Studio provides a prepared indoor production environment specifically built for spoken, educational, and social video formats. From multi-angle podcast sessions and guest interviews to high-retention reels and structured online lessons, every setup is tuned for clarity.',
        'Whether you bring your own presenter or collaborate with our crew, our corners—including the dedicated Podcast Corner, Black Set, and Chroma & Cyclorama—give your content distinct visual mood and clean audio isolation.',
      ],
      ar: [
        'يوفّر استوديو سِمة بيئة تصوير مهيأة خصيصاً لمحتوى الحوار والتعليم والمنصات الرقمية؛ تشمل تسجيل وتصوير البودكاست والمقابلات، وتصوير الريلز السريعة، وإنتاج الدروس والكورسات الأونلاين بجودة احترافية.',
        'بفضل تنوع أركان الاستوديو (كروما وسايكلوراما، سيت أسود، ركن بودكاست، ركن منتجات)، يمكن الانتقال بسلاسة بين الخلفيات البصرية وأساليب الإضاءة بما يناسب طبيعة كل حلقة أو درس.',
      ],
    },
    deliverablesHeading: {
      en: 'Formats Covered in Studio',
      ar: 'التخصصات المشمولة في هذه الخدمة',
    },
    deliverables: [
      {
        index: '01',
        title: { en: 'Podcasts & Interviews', ar: 'بودكاست ومقابلات' },
        detail: {
          en: 'Multi-camera visual framing and crisp studio audio capture in the dedicated Podcast Corner.',
          ar: 'تصوير وتسجيل الحلقات الحوارية والمقابلات داخل ركن البودكاست المجهز.',
        },
      },
      {
        index: '02',
        title: { en: 'Social Reels Production', ar: 'تصوير ريلز احترافية' },
        detail: {
          en: 'Vertical framing, crisp lighting transitions, and paced visual setups built for short-form reach.',
          ar: 'تصوير مقاطع طولية مخصّصة للمنصات الرقمية بإضاءة مدروسة وإيقاع بصري واضح.',
        },
      },
      {
        index: '03',
        title: { en: 'Online Courses & Lessons', ar: 'تصوير دروس أونلاين' },
        detail: {
          en: 'Controlled studio acoustics and clean visual backdrops ideal for trainers and educational platforms.',
          ar: 'بيئة تصوير هادئة وإضاءة ثابتة مخصصة لتصوير الدروس التعليمية والمناهج الرقمية.',
        },
      },
      {
        index: '04',
        title: { en: 'Black Set & Chroma Flexibility', ar: 'مرونة السيت الأسود والكروما' },
        detail: {
          en: 'Switch between dramatic dark setups or seamless chroma and cyclorama backgrounds.',
          ar: 'إمكانية التصوير في السيت الأسود الدرامي أو خلفية الكروما والسايكلوراما.',
        },
      },
    ],
    workflowHeading: {
      en: 'Session Booking & Shoot Flow',
      ar: 'آلية التصوير داخل الاستوديو',
    },
    workflow: [
      {
        step: '01',
        title: { en: 'Corner & Format Selection', ar: 'تحديد الركن وصيغة التصوير' },
        description: {
          en: 'Choosing the suitable studio corner, lighting mood, and camera angles for your recording.',
          ar: 'اختيار الركن المناسب وتحديد توزيع الكاميرات والإضاءة حسب طبيعة المادة.',
        },
      },
      {
        step: '02',
        title: { en: 'Studio Recording Session', ar: 'جلسة التصوير والتسجيل' },
        description: {
          en: 'Managed filming and audio monitoring ensuring consistent picture and vocal clarity.',
          ar: 'تنفيذ التصوير والتسجيل الصوتي بدقة مع متابعة جودة الصورة والصوت.',
        },
      },
      {
        step: '03',
        title: { en: 'Footage Delivery or Post', ar: 'التسليم أو المونتاج اللاحق' },
        description: {
          en: 'Receiving raw mastered files or proceeding with tailored editing upon request.',
          ar: 'تسليم المواد المصورة أو استكمال المونتاج والتجهيز للنشر عند الطلب.',
        },
      },
    ],
  },
  {
    id: 'studio-product-photography',
    divisionId: 'studio',
    orderIndex: '02',
    name: {
      en: 'Product & Commercial Photography',
      ar: 'تصوير المنتجات والتصوير الإعلاني',
    },
    summary: {
      en: 'Dedicated product corner, cyclorama, and dark set photography engineered for precision textures and lighting.',
      ar: 'تصوير احترافي للمنتجات ضمن ركن المنتجات المتخصص والسيت الأسود والسايكلوراما لإبراز التفاصيل.',
    },
    routePath: '/services/studio/product-photography/',
    relatedWorkDivision: 'studio',
    coverImage: '/covers/studio-production.jpg',
    accentHex: '#d8a234',
    crestVariant: 'studio-product',
    coverTagline: {
      en: 'SIMAH Studio · Product Corner · Cyclorama · Dark Set',
      ar: 'استوديو سِمة — تصوير منتجات · سيت أسود · كروما وسايكلوراما',
    },
    specsBadgeTitle: {
      en: 'Equipped Studio Corners',
      ar: 'أركان استوديو سِمة',
    },
    specsBadges: {
      en: ['Product Corner', 'Chroma & Cyclorama', 'Black Set', 'Podcast Corner'],
      ar: ['ركن منتجات', 'كروما وسايكلوراما', 'سيت أسود', 'ركن بودكاست'],
    },
    overview: {
      en: [
        'Product visuals directly influence brand perception and customer trust. Inside SIMAH Studio’s dedicated Product Corner, we combine controlled studio lighting, surface styling, and precision optics to showcase packaging, textures, and silhouettes clearly.',
        'Whether you need clean e-commerce product shots on a seamless cyclorama or moody advertising compositions inside our Black Set, each session is tailored to the material and identity of your product.',
      ],
      ar: [
        'تعكس صورة المنتج جودة علامتك التجارية قبل أن يجرّبه العميل. في ركن المنتجات المخصّص داخل استوديو سِمة، نوظّف الإضاءة الاستوديوية الدقيقة وتنسيق المشاهد لإبراز خامات المنتج وتفاصيله بوضوح.',
        'سواء احتاج مشروعك إلى صور نظيفة على خلفية السايكلوراما والكرومـا أو مشاهد إعلانية داكنة داخل السيت الأسود، نُعدّ كل جلسة تصوير بما ينسجم مع طبيعة المنتج وهويته.',
      ],
    },
    deliverablesHeading: {
      en: 'Product Photography Capabilities',
      ar: 'مزايا ومخرجات تصوير المنتجات',
    },
    deliverables: [
      {
        index: '01',
        title: { en: 'Dedicated Product Corner', ar: 'ركن المنتجات المخصّص' },
        detail: {
          en: 'Tailored tabletop sets, diffusers, and lighting modifiers designed for sharp material rendering.',
          ar: 'تجهيز مخصص لتصوير المنتجات مع تحكم دقيق بالانعكاسات والإضاءة وتفاصيل الخامات.',
        },
      },
      {
        index: '02',
        title: { en: 'Seamless Cyclorama & Chroma', ar: 'كروما وسايكلوراما متصلة' },
        detail: {
          en: 'Clean curved backgrounds for isolated catalog shots or flexible digital compositing.',
          ar: 'خلفيات منحنية متصلة لصور الكتالوج النظيفة أو تطبيقات العزل والمونتاج.',
        },
      },
      {
        index: '03',
        title: { en: 'Dramatic Black Set', ar: 'التصوير في السيت الأسود' },
        detail: {
          en: 'High-contrast luxury lighting isolating highlights against deep shadow.',
          ar: 'إضاءة درامية فاخرة تبرز خطوط المنتج ولمعانه على خلفية داكنة متوازنة.',
        },
      },
      {
        index: '04',
        title: { en: 'Print & Digital Output', ar: 'صور جاهزة للطباعة والمنصات' },
        detail: {
          en: 'Color-calibrated high-resolution stills formatted for campaigns, stores, and social feeds.',
          ar: 'تسليم صور عالية الدقة ومصححة الألوان للاستخدام الإعلاني والرقمي والطباعي.',
        },
      },
    ],
    workflowHeading: {
      en: 'Product Session Workflow',
      ar: 'خطوات جلسة تصوير المنتجات',
    },
    workflow: [
      {
        step: '01',
        title: { en: 'Styling & Mood Setup', ar: 'تنسيق المشهد والإضاءة' },
        description: {
          en: 'Preparing surfaces, props, and lighting angles matched to product materials.',
          ar: 'تحضير الخلفيات والعناصر المساعدة وضبط زوايا الإضاءة بحسب مادة المنتج.',
        },
      },
      {
        step: '02',
        title: { en: 'Precision Studio Shoot', ar: 'التصوير الفوتوغرافي الدقيق' },
        description: {
          en: 'Capturing crisp multi-angle frames, detail close-ups, and hero compositions.',
          ar: 'التقاط اللقطات الرئيسية والزوايا المتنوعة والتفاصيل الدقيقة.',
        },
      },
      {
        step: '03',
        title: { en: 'Retouching & Delivery', ar: 'المعالجة اللونية والتسليم' },
        description: {
          en: 'Refining color accuracy, clean surfaces, and exporting multi-ratio assets.',
          ar: 'تنظيف التفاصيل وضبط الألوان وتصدير الصور بالمقاسات المطلوبة.',
        },
      },
    ],
  },
  {
    id: 'studio-events-livestream',
    divisionId: 'studio',
    orderIndex: '03',
    name: {
      en: "Events, Live Broadcast, Men's Weddings & Drone",
      ar: 'تغطية الفعاليات والبث المباشر وأعراس الرجال والدرون',
    },
    summary: {
      en: "Field and aerial production covering events & conferences, live streaming, men's weddings, and outdoor drone filming.",
      ar: 'تغطية الفعاليات والمؤتمرات، البث المباشر، تصوير أعراس الرجال، والتصوير الخارجي والدرون باحترافية متكاملة.',
    },
    routePath: '/services/studio/events-livestream/',
    relatedWorkDivision: 'studio',
    coverImage: '/covers/studio-production.jpg',
    accentHex: '#972587',
    crestVariant: 'studio-live',
    coverTagline: {
      en: "SIMAH Studio · Events · Live Broadcast · Outdoor & Drone · Men's Weddings",
      ar: 'استوديو سِمة — تغطيات · بث مباشر · أعراس رجال · تصوير خارجي ودرون',
    },
    specsBadgeTitle: {
      en: 'Equipped Studio Corners',
      ar: 'أركان استوديو سِمة',
    },
    specsBadges: {
      en: ['Chroma & Cyclorama', 'Black Set', 'Podcast Corner', 'Product Corner'],
      ar: ['كروما وسايكلوراما', 'سيت أسود', 'ركن بودكاست', 'ركن منتجات'],
    },
    overview: {
      en: [
        'Beyond indoor stage walls, SIMAH Studio deploys experienced camera crews and field production gear wherever moments unfold. We cover conferences, corporate events, live broadcasts, men’s weddings, outdoor shoots, and aerial drone cinematography.',
        'Every field assignment combines reliable technical execution with responsive framing so key moments, speakers, architecture, and scale are documented cleanly as they happen.',
      ],
      ar: [
        'يمتد عمل استوديو سِمة خارج جدران الاستوديو ليغطي اللحظات والفعاليات في مواقعها الحقيقية عبر فرق تصوير ومعدات ميدانية متكاملة تشمل تغطية الفعاليات والمؤتمرات، والبث المباشر، وتصوير أعراس الرجال، والتصوير الخارجي والدرون.',
        'تُدار كل تغطية ميدانية بتخطيط مسبق للزوايا والتجهيزات الصوتية والضوئية لضمان توثيق الحدث بسلاسة ودقة في وقته الفعلي.',
      ],
    },
    deliverablesHeading: {
      en: 'Field & Broadcast Offerings',
      ar: 'مجالات التغطية والبث الميداني',
    },
    deliverables: [
      {
        index: '01',
        title: { en: 'Events & Conferences Coverage', ar: 'تغطية الفعاليات والمؤتمرات' },
        detail: {
          en: 'Multi-angle photography and video documentation capturing keynotes, atmosphere, and highlights.',
          ar: 'توثيق فوتوغرافي ومرئي شامل للجلسات واللحظات الرئيسية وأجواء الفعاليات.',
        },
      },
      {
        index: '02',
        title: { en: 'Live Streaming Production', ar: 'خدمات البث المباشر' },
        detail: {
          en: 'Multi-camera switching, clean audio feeds, and stable broadcast setup for real-time audiences.',
          ar: 'إدارة البث المباشر متعدد الكاميرات مع ربط صوتي واضح واستقرار تقني متواصل.',
        },
      },
      {
        index: '03',
        title: { en: "Men's Weddings Documentation", ar: 'تصوير أعراس الرجال' },
        detail: {
          en: 'Dedicated photography and cinematic video coverage tailored with respect and clean craft.',
          ar: 'تغطية فوتوغرافية وسينمائية مخصّصة لأعراس الرجال بأسلوب راقٍ وإخراج متقن.',
        },
      },
      {
        index: '04',
        title: { en: 'Outdoor & Drone Filming', ar: 'تصوير خارجي ودرون' },
        detail: {
          en: 'Dynamic ground cinema and aerial drone perspectives capturing scale, sites, and landscapes.',
          ar: 'لقطات سينمائية ميدانية وجوية بالدرون لإبراز المواقع والمشاريع والمشاهد المفتوحة.',
        },
      },
    ],
    workflowHeading: {
      en: 'Field Coverage Coordination',
      ar: 'مراحل التنسيق والتنفيذ الميداني',
    },
    workflow: [
      {
        step: '01',
        title: { en: 'Site & Run-of-Show Prep', ar: 'معاينة الموقع وجدول الحدث' },
        description: {
          en: 'Mapping camera positions, power/network requirements for live feeds, and key timeline cues.',
          ar: 'دراسة الموقع وتوزيع الكاميرات وتنسيق متطلبات البث واللقطات الأساسية.',
        },
      },
      {
        step: '02',
        title: { en: 'Live Crew Execution', ar: 'التنفيذ الميداني المباشر' },
        description: {
          en: 'Simultaneous ground, audio, aerial, or live-switched capture throughout the schedule.',
          ar: 'التصوير المتزامن أو البث المباشر طوال مدة الفعالية عبر فريق متخصص.',
        },
      },
      {
        step: '03',
        title: { en: 'Highlight & Archive Delivery', ar: 'إعداد الملخصات وتسليم المواد' },
        description: {
          en: 'Delivering organized event archives, highlight reels, or edited coverage packages.',
          ar: 'تسليم أرشيف الصور والفيديو أو مقاطع التلخيص والمونتاج وفق الاتفاق.',
        },
      },
    ],
  },
  {
    id: 'studio-space-rental',
    divisionId: 'studio',
    orderIndex: '04',
    name: {
      en: 'Studio Space, Decor & Equipment Rental',
      ar: 'تأجير مساحة الاستوديو والديكور والمعدات',
    },
    summary: {
      en: 'Rent SIMAH Studio’s equipped space, custom decor setups, and gear with or without an operator across all four corners.',
      ar: 'تأجير مساحة الاستوديو والديكور والمعدات مع مشغّل أو بدونه، تشمل الأركان الأربعة: كروما وسايكلوراما، سيت أسود، ركن بودكاست، ركن منتجات.',
    },
    routePath: '/services/studio/space-equipment-rental/',
    relatedWorkDivision: 'studio',
    coverImage: '/covers/studio-production.jpg',
    accentHex: '#d8a234',
    crestVariant: 'studio-space',
    coverTagline: {
      en: 'SIMAH Studio · Space Rental · With or Without Operator',
      ar: 'استوديو سِمة — تأجير مساحة وديكور ومعدات مع مشغّل أو بدونه',
    },
    specsBadgeTitle: {
      en: 'Four Dedicated Studio Corners',
      ar: 'الأركان الأربعة المتوفرة داخل الاستوديو',
    },
    specsBadges: {
      en: ['Chroma & Cyclorama', 'Black Set', 'Podcast Corner', 'Product Corner'],
      ar: ['كروما وسايكلوراما', 'سيت أسود', 'ركن بودكاست', 'ركن منتجات'],
    },
    overview: {
      en: [
        'Crews, creators, and production partners can book SIMAH Studio’s full indoor space along with lighting, set decor, and production equipment—available flexibly either with an operator or without an operator depending on your team’s setup.',
        'Bookings provide access to any of the studio’s four specialized corners: Chroma & Cyclorama, Black Set, Podcast Corner, and Product Corner—all ready in a controlled acoustic and lighting environment.',
      ],
      ar: [
        'نُتيح لفرق الإنتاج وصنّاع المحتوى والشركات حجز مساحة استوديو سِمة وتجهيزات الديكور ومعدات التصوير والإضاءة بمرونة كاملة، سواء مع مشغّل تقني مرافق أو بدون مشغّل لفرق العمل المستقلة.',
        'تضم المساحة أربعة أركان رئيسية مجهزة لتلبية مختلف أنماط التصوير: ركن الكروما والسايكلوراما، والسيت الأسود، وركن البودكاست، وركن المنتجات.',
      ],
    },
    deliverablesHeading: {
      en: 'Available Corners & Rental Flexibility',
      ar: 'الأركان وخيارات الحجز المتاحة',
    },
    deliverables: [
      {
        index: '01',
        title: { en: 'Chroma & Cyclorama Corner', ar: 'ركن كروما وسايكلوراما' },
        detail: {
          en: 'Continuous curved floor-to-wall background and chroma keying setup for versatile shoots.',
          ar: 'خلفية سايكلوراما متصلة وكروما مهيأة لمختلف مشاهد العزل والتصوير الإعلاني.',
        },
      },
      {
        index: '02',
        title: { en: 'Black Set Corner', ar: 'السيت الأسود' },
        detail: {
          en: 'Dark matte backdrop ideal for moody portraits, dramatic interviews, and low-key lighting.',
          ar: 'بيئة تصوير داكنة مخصّصة للإطلالات الدرامية والمقابلات والإضاءة المركّزة.',
        },
      },
      {
        index: '03',
        title: { en: 'Podcast & Product Corners', ar: 'ركن بودكاست وركن منتجات' },
        detail: {
          en: 'Purpose-built seating and mics for podcast shoots alongside a tabletop setup for products.',
          ar: 'ركن مجهز بكراسٍ وميكروفونات للبودكاست إلى جانب ركن مخصص لتصوير المنتجات.',
        },
      },
      {
        index: '04',
        title: { en: 'With or Without Operator', ar: 'تأجير مع مشغّل أو بدونه' },
        detail: {
          en: 'Rent space, decor, and gear standalone or add a studio operator to handle cameras and lighting.',
          ar: 'مرونة كاملة في تأجير المساحة والديكور والمعدات بمفردها أو بوجود مشغّل مختص.',
        },
      },
    ],
    workflowHeading: {
      en: 'Studio Reservation Process',
      ar: 'خطوات حجز مساحة الاستوديو',
    },
    workflow: [
      {
        step: '01',
        title: { en: 'Specify Corners & Gear', ar: 'تحديد الركن والمعدات المطلوبة' },
        description: {
          en: 'Confirm which studio corner(s), decor arrangement, and equipment package your shoot needs.',
          ar: 'اختيار الأركان المطلوبة والديكور والمعدات وتحديد ما إذا كنت تحتاج مشغّلاً.',
        },
      },
      {
        step: '02',
        title: { en: 'Slot Confirmation', ar: 'تأكيد الموعد وتجهيز القاعة' },
        description: {
          en: 'Reserving your time window with pre-staged lighting and corner readiness upon arrival.',
          ar: 'اعتماد موعد التصوير وتجهيز الركن المحدد قبل وصول الفريق.',
        },
      },
      {
        step: '03',
        title: { en: 'Production Session', ar: 'تنفيذ جلسة التصوير' },
        description: {
          en: 'Smooth studio access with technical support available as booked.',
          ar: 'استخدام مريح ومجهز للمساحة طوال فترة الحجز.',
        },
      },
    ],
  },
];

export const TRAINING_CATALOG_SERVICES: readonly CatalogServiceItem[] = [
  {
    id: 'training-voice-over',
    divisionId: 'training',
    orderIndex: '01',
    name: {
      en: 'Voice-Over Course',
      ar: 'دورة التعليق الصوتي',
    },
    summary: {
      en: 'Practical content-creation training focused on vocal delivery, microphone technique, and expressive performance.',
      ar: 'دورة عملية في صناعة المحتوى تركز على مهارات الإلقاء، وضبط نبرة الصوت، والتعامل الاحترافي مع الميكروفون.',
    },
    routePath: '/services/training/voice-over/',
    relatedWorkDivision: 'podcast',
    coverImage: '/covers/training-craft.jpg',
    accentHex: '#d8a234',
    crestVariant: 'train-voice',
    coverTagline: {
      en: 'SIMAH Training Center · Practical Content Creation Courses',
      ar: 'مركز سِمة للتدريب — دورات عملية بصناعة المحتوى',
    },
    specsBadgeTitle: {
      en: 'Verified Training Focus',
      ar: 'مسار الدورة المعتمد',
    },
    specsBadges: {
      en: ['Practical Content Creation', 'Live Studio Mic Practice', 'Vocal Control'],
      ar: ['دورات عملية بصناعة المحتوى', 'تطبيق صوتي عملي', 'تقنيات الأداء والميكروفون'],
    },
    overview: {
      en: [
        'Part of SIMAH Training Center’s practical courses in content creation, the Voice-Over course trains participants directly on vocal presence, pacing, articulation, and emotional adaptation across commercial, documentary, and digital content scripts.',
        'Rather than staying purely theoretical, trainees practice inside real studio recording conditions to develop confidence, microphone discipline, and clean vocal delivery.',
      ],
      ar: [
        'ضمن مسار الدورات العملية بصناعة المحتوى في مركز سِمة للتدريب، تؤهّل دورة التعليق الصوتي المتدربين على توظيف الصوت بأسلوب احترافي عبر الإعلانات والوثائقيات والمحتوى الرقمي.',
        'يركز التدريب على الممارسة الفعلية وضبط التنفس ومخارج الحروف وتنويع الأداء بما يتناسب مع كل نص، مع تطبيق عملي يعزّز الثقة أمام الميكروفون.',
      ],
    },
    deliverablesHeading: {
      en: 'Core Practical Modules',
      ar: 'محاور التطبيق العملي في الدورة',
    },
    deliverables: [
      {
        index: '01',
        title: { en: 'Breath & Articulation Foundations', ar: 'التحكم بالتنفس ومخارج الحروف' },
        detail: {
          en: 'Vocal warm-ups, clarity drills, and steady pacing control for natural Arabic and commercial reading.',
          ar: 'تمارين ضبط النفس ووضوح النطق وسلاسة الإيقاع في القراءة الإبداعية.',
        },
      },
      {
        index: '02',
        title: { en: 'Tone & Script Interpretation', ar: 'تحليل النص وتنويع الأداء' },
        detail: {
          en: 'Adapting delivery across promotional spots, narration, corporate reels, and conversational formats.',
          ar: 'قراءة السياق الإعلاني أو الوثائقي وتلوين النبرة بما يخدم الفكرة والجمهور.',
        },
      },
      {
        index: '03',
        title: { en: 'Studio Microphone Practice', ar: 'التطبيق العملي أمام الميكروفون' },
        detail: {
          en: 'Hands-on recording practice mastering distance, proximity control, and studio vocal presence.',
          ar: 'تدريب تطبيقي على تقنيات الوقوف أمام الميكروفون وضبط المسافة والصوت.',
        },
      },
    ],
    workflowHeading: {
      en: 'Practical Learning Approach',
      ar: 'منهجية التدريب العملي',
    },
    workflow: [
      {
        step: '01',
        title: { en: 'Vocal Assessment', ar: 'تشخيص الخامة والأداء الأولي' },
        description: {
          en: 'Understanding vocal range, strengths, and focus areas for each participant.',
          ar: 'التعرّف على طبيعة الصوت ونقاط القوة والجوانب القابلة للتطوير.',
        },
      },
      {
        step: '02',
        title: { en: 'Guided Script Drills', ar: 'تطبيقات عملية على نصوص متنوعة' },
        description: {
          en: 'Live recording exercises with direct instructor feedback across real content styles.',
          ar: 'تمارين إلقاء وتسجيل مباشرة مع توجيه فردي لكل متدرب.',
        },
      },
      {
        step: '03',
        title: { en: 'Sample Recording Practice', ar: 'تنفيذ نماذج صوتية تطبيقية' },
        description: {
          en: 'Building confidence through structured practical voice-over recordings.',
          ar: 'إنجاز نماذج أداء صوتي عملية تعكس تطور المتدرب.',
        },
      },
    ],
  },
  {
    id: 'training-graphic-design',
    divisionId: 'training',
    orderIndex: '02',
    name: {
      en: 'Graphic Design Course',
      ar: 'دورة تصميم الغرافيك',
    },
    summary: {
      en: 'Hands-on content creation training covering visual hierarchy, typography, composition, and brand-ready design.',
      ar: 'دورة عملية في صناعة المحتوى تغطي قواعد التصميم البصري، وتنسيق الخطوط والألوان، وبناء التصاميم الإعلانية.',
    },
    routePath: '/services/training/graphic-design/',
    relatedWorkDivision: 'agency',
    coverImage: '/covers/training-craft.jpg',
    accentHex: '#972587',
    crestVariant: 'train-graphic',
    coverTagline: {
      en: 'SIMAH Training Center · Practical Content Creation Courses',
      ar: 'مركز سِمة للتدريب — دورات عملية بصناعة المحتوى',
    },
    specsBadgeTitle: {
      en: 'Verified Training Focus',
      ar: 'مسار الدورة المعتمد',
    },
    specsBadges: {
      en: ['Practical Content Creation', 'Layout & Visual Hierarchy', 'Typography & Color'],
      ar: ['دورات عملية بصناعة المحتوى', 'التكوين والتايبوغرافي', 'تطبيقات تصميم واقعية'],
    },
    overview: {
      en: [
        'Good graphic design organizes visual communication with clarity and taste. As one of SIMAH Training Center’s practical content creation courses, Graphic Design bridges design fundamentals with real digital and social campaign briefs.',
        'Participants work directly on composition, color harmony, Arabic and Latin typography, and visual problem-solving so their designs serve clear brand messages.',
      ],
      ar: [
        'التصميم الغرافيكي الناجح ينظّم الرسالة البصرية بوضوح وذوق احترافي. تركز دورة تصميم الغرافيك ضمن دورات مركز سِمة العملية بصناعة المحتوى على الربط المباشر بين أساسيات التصميم وتطبيقاته الواقعية في الحملات والمحتوى الرقمي.',
        'يتدرّب المشاركون عملياً على التكوين المتوازن، وتنسيق الألوان والخطوط العربية واللاتينية، وبناء تصاميم تخدم فكرة تسويقية واضحة.',
      ],
    },
    deliverablesHeading: {
      en: 'Core Practical Modules',
      ar: 'محاور التطبيق العملي في الدورة',
    },
    deliverables: [
      {
        index: '01',
        title: { en: 'Composition & Visual Hierarchy', ar: 'التكوين والتوازن البصري' },
        detail: {
          en: 'Controlling grids, spacing, contrast, and focal flow so messages read effortlessly.',
          ar: 'إتقان توزيع العناصر والمساحات البيضاء والتباين لتوجيه عين المشاهد.',
        },
      },
      {
        index: '02',
        title: { en: 'Color Systems & Typography', ar: 'أنظمة الألوان وتنسيق الخطوط' },
        detail: {
          en: 'Selecting harmonious palettes and pairing readable Arabic display and body type.',
          ar: 'بناء لوحات لونية متناغمة واختيار الخطوط العربية المناسبة لطبيعة التصميم.',
        },
      },
      {
        index: '03',
        title: { en: 'Content & Campaign Designs', ar: 'تطبيقات المحتوى والإعلانات' },
        detail: {
          en: 'Creating practical social graphics and brand-consistent visual layouts from concept to export.',
          ar: 'تنفيذ تصاميم إعلانية ورقمية متكاملة من الفكرة حتى التصدير الصحيح.',
        },
      },
    ],
    workflowHeading: {
      en: 'Practical Learning Approach',
      ar: 'منهجية التدريب العملي',
    },
    workflow: [
      {
        step: '01',
        title: { en: 'Visual Thinking Basics', ar: 'ترسيخ أسس التفكير البصري' },
        description: {
          en: 'Translating brief objectives into clear layout ideas before opening tools.',
          ar: 'فهم الرسالة المطلوبة وتحويلها إلى مسودة بصرية واضحة قبل التنفيذ.',
        },
      },
      {
        step: '02',
        title: { en: 'Guided Workshop Practice', ar: 'ورش تصميم وتطبيق مباشر' },
        description: {
          en: 'Step-by-step design exercises critiqued collaboratively to sharpen taste and speed.',
          ar: 'تطبيق عملي مستمر مع مراجعة التصاميم وتصحيح الملاحظات بشكل مباشر.',
        },
      },
      {
        step: '03',
        title: { en: 'Applied Design Pieces', ar: 'إخراج أعمال تطبيقية مكتملة' },
        description: {
          en: 'Producing clean, real-world graphic pieces ready for digital content workflows.',
          ar: 'إنجاز تصاميم تطبيقية متماسكة صالحة للاستخدام العملي.',
        },
      },
    ],
  },
  {
    id: 'training-photography',
    divisionId: 'training',
    orderIndex: '03',
    name: {
      en: 'Photography Course',
      ar: 'دورة التصوير',
    },
    summary: {
      en: 'Practical content creation training in camera control, framing, studio lighting, and visual storytelling.',
      ar: 'دورة عملية في صناعة المحتوى تتناول التحكم بالكاميرا، وقواعد الكادر، وإدارة الإضاءة، والتصوير العملي.',
    },
    routePath: '/services/training/photography/',
    relatedWorkDivision: 'studio',
    coverImage: '/covers/training-craft.jpg',
    accentHex: '#d794c1',
    crestVariant: 'train-photo',
    coverTagline: {
      en: 'SIMAH Training Center · Practical Content Creation Courses',
      ar: 'مركز سِمة للتدريب — دورات عملية بصناعة المحتوى',
    },
    specsBadgeTitle: {
      en: 'Verified Training Focus',
      ar: 'مسار الدورة المعتمد',
    },
    specsBadges: {
      en: ['Practical Content Creation', 'Camera & Exposure Control', 'Lighting & Framing'],
      ar: ['دورات عملية بصناعة المحتوى', 'التحكم بالكاميرا والإضاءة', 'تطبيقات تصوير ميدانية'],
    },
    overview: {
      en: [
        'Photography training at SIMAH Training Center focuses on seeing light intentionally and mastering technical camera settings through real hands-on shooting practice.',
        'Trainees learn exposure triangles, lens selection, framing geometry, natural vs. studio lighting control, and practical shooting workflows suited for modern content creation.',
      ],
      ar: [
        'تركز دورة التصوير في مركز سِمة للتدريب على فهم الضوء والتحكم الكامل بإعدادات الكاميرا عبر الممارسة المباشرة في مواقع وتجهيزات حقيقية.',
        'يتعلّم المتدرب مثلث التعريض، واختيار العدسات، وتكوين الكادر، والتعامل مع الإضاءة الطبيعية والصناعية لالتقاط صور وفيديوهات احترافية تخدم صناعة المحتوى.',
      ],
    },
    deliverablesHeading: {
      en: 'Core Practical Modules',
      ar: 'محاور التطبيق العملي في الدورة',
    },
    deliverables: [
      {
        index: '01',
        title: { en: 'Camera Mechanics & Exposure', ar: 'التحكم بالكاميرا ومثلث التعريض' },
        detail: {
          en: 'Mastering aperture, shutter speed, ISO, white balance, and manual focus control.',
          ar: 'فهم فتحة العدسة وسرعة الغالق وحساسية الضوء وتوازن الألوان بالتطبيق المباشر.',
        },
      },
      {
        index: '02',
        title: { en: 'Composition & Visual Framing', ar: 'قواعد التكوين وبناء الكادر' },
        detail: {
          en: 'Using perspective, focal length, depth of field, and clean framing to guide viewer focus.',
          ar: 'توظيف الزوايا والعدسات وعمق الميدان لصناعة لقطات متوازنة ومعبّرة.',
        },
      },
      {
        index: '03',
        title: { en: 'Lighting Craft & Practice', ar: 'توزيع الإضاءة والتصوير العملي' },
        detail: {
          en: 'Shaping key, fill, and rim lighting across portraits, products, and content scenes.',
          ar: 'تجربة عملية على توزيع الإضاءة وتصوير المشاهد والمنتجات مباشرة.',
        },
      },
    ],
    workflowHeading: {
      en: 'Practical Learning Approach',
      ar: 'منهجية التدريب العملي',
    },
    workflow: [
      {
        step: '01',
        title: { en: 'Technical Foundations', ar: 'فهم الأدوات والإعدادات' },
        description: {
          en: 'Demystifying camera settings and lens characteristics through live demonstrations.',
          ar: 'التعرّف العملي على مكونات الكاميرا وخصائص العدسات بالشرح المباشر.',
        },
      },
      {
        step: '02',
        title: { en: 'Hands-On Shooting Labs', ar: 'تطبيقات تصوير ميدانية' },
        description: {
          en: 'Practicing framing and lighting setups under guided supervision.',
          ar: 'جلسات تصوير عملية لتطبيق توزيع الإضاءة وضبط الكادرات.',
        },
      },
      {
        step: '03',
        title: { en: 'Frame Review & Refinement', ar: 'مراجعة اللقطات وتطوير العين البصرية' },
        description: {
          en: 'Evaluating captured images together to sharpen exposure consistency and composition.',
          ar: 'تقييم الصور الملتقطة وتحليلها لتعزيز الدقة البصرية.',
        },
      },
    ],
  },
  {
    id: 'training-storyboard',
    divisionId: 'training',
    orderIndex: '04',
    name: {
      en: 'Storyboard Course',
      ar: 'دورة الستوري بورد',
    },
    summary: {
      en: 'Practical content creation training in visual storytelling, shot sequencing, and pre-production planning.',
      ar: 'دورة عملية في صناعة المحتوى لتعلّم تحويل الأفكار والنصوص إلى مشاهد بصرية متسلسلة وجاهزة للتنفيذ.',
    },
    routePath: '/services/training/storyboard/',
    relatedWorkDivision: 'studio',
    coverImage: '/covers/training-craft.jpg',
    accentHex: '#d8a234',
    crestVariant: 'train-storyboard',
    coverTagline: {
      en: 'SIMAH Training Center · Practical Content Creation Courses',
      ar: 'مركز سِمة للتدريب — دورات عملية بصناعة المحتوى',
    },
    specsBadgeTitle: {
      en: 'Verified Training Focus',
      ar: 'مسار الدورة المعتمد',
    },
    specsBadges: {
      en: ['Practical Content Creation', 'Visual Storytelling', 'Pre-Production Planning'],
      ar: ['دورات عملية بصناعة المحتوى', 'تقطيع المشاهد واللقطات', 'التخطيط قبل الإنتاج'],
    },
    overview: {
      en: [
        'Every cohesive video, motion piece, or commercial starts on a storyboard before a camera rolls or a frame is animated. This practical course equips content creators to translate written ideas into structured visual sequences.',
        'Participants practice shot sizing, camera angle selection, pacing continuity, and clear visual communication between writers, directors, designers, and editors.',
      ],
      ar: [
        'يبدأ كل فيديو متماسك أو إعلان أو عمل موشن من مرحلة الستوري بورد قبل انطلاق التصوير أو التحريك. تدرّب هذه الدورة العملية المشاركين على ترجمة النصوص والأفكار إلى تسلسل بصري واضح ومقنع.',
        'يتمرّن المتدرب على اختيار أحجام اللقطات وزوايا الكاميرا والانتقالات المنطقية بين المشاهد، مما يسهّل التنفيذ ويرفع جودة العمل النهائي.',
      ],
    },
    deliverablesHeading: {
      en: 'Core Practical Modules',
      ar: 'محاور التطبيق العملي في الدورة',
    },
    deliverables: [
      {
        index: '01',
        title: { en: 'Script-to-Visual Breakdown', ar: 'تحليل النص وتقطيع المشاهد' },
        detail: {
          en: 'Breaking scripts down into visual beats, key moments, and clear narrative transitions.',
          ar: 'تحويل السيناريو المكتوب إلى نقاط بصرية مترابطة تخدم السرد والإيقاع.',
        },
      },
      {
        index: '02',
        title: { en: 'Shot Sizes & Camera Language', ar: 'لغة الكاميرا وأحجام اللقطات' },
        detail: {
          en: 'Choosing wide, medium, close-up, and movement directions intentionally for emotional clarity.',
          ar: 'اختيار اللقطات والزوايا وحركة الكاميرا بما يخدم المعنى والشعور المطلوب.',
        },
      },
      {
        index: '03',
        title: { en: 'Production-Ready Storyboards', ar: 'إعداد لوحات ستوري بورد متكاملة' },
        detail: {
          en: 'Building clean storyboard frames with action notes, audio cues, and framing specs for teams.',
          ar: 'إخراج ستوري بورد عملي مرفق بملاحظات الحركة والصوت ليقود فريق التصوير أو الموشن.',
        },
      },
    ],
    workflowHeading: {
      en: 'Practical Learning Approach',
      ar: 'منهجية التدريب العملي',
    },
    workflow: [
      {
        step: '01',
        title: { en: 'Visual Reading of Scripts', ar: 'القراءة البصرية للنصوص' },
        description: {
          en: 'Analyzing sample briefs and scripts to uncover visual storytelling opportunities.',
          ar: 'قراءة نصوص واقعية واستكشاف أفضل الصيغ البصرية لتجسيدها.',
        },
      },
      {
        step: '02',
        title: { en: 'Sequencing Exercises', ar: 'تمارين بناء التسلسل والمشاهد' },
        description: {
          en: 'Sketching and assembling shot sequences with guided pacing feedback.',
          ar: 'رسم وتنظيم تسلسل اللقطات ومناقشة إيقاع الانتقالات بشكل عملي.',
        },
      },
      {
        step: '03',
        title: { en: 'Complete Board Critique', ar: 'مراجعة واعتماد اللوحة الكاملة' },
        description: {
          en: 'Presenting a finished storyboard structured for real film or motion production.',
          ar: 'عرض لوحة ستوري بورد مكتملة جاهزة للانتقال إلى مرحلة التنفيذ.',
        },
      },
    ],
  },
  {
    id: 'training-motion-graphics',
    divisionId: 'training',
    orderIndex: '05',
    name: {
      en: 'Motion Graphics Course',
      ar: 'دورة الموشن غرافيك',
    },
    summary: {
      en: 'Practical content creation training in kinetic animation principles, timing, visual storytelling, and scene assembly.',
      ar: 'دورة عملية في صناعة المحتوى تركّز على مبادئ التحريك، وضبط التوقيت والإيقاع، وبناء مشاهد الموشن غرافيك.',
    },
    routePath: '/services/training/motion-graphics/',
    relatedWorkDivision: 'studio',
    coverImage: '/covers/training-craft.jpg',
    accentHex: '#223d20',
    crestVariant: 'train-motion',
    coverTagline: {
      en: 'SIMAH Training Center · Practical Content Creation Courses',
      ar: 'مركز سِمة للتدريب — دورات عملية بصناعة المحتوى',
    },
    specsBadgeTitle: {
      en: 'Verified Training Focus',
      ar: 'مسار الدورة المعتمد',
    },
    specsBadges: {
      en: ['Practical Content Creation', 'Animation Timing & Easing', 'Visual Scene Transitions'],
      ar: ['دورات عملية بصناعة المحتوى', 'قواعد التحريك والإيقاع', 'بناء المشاهد المتحركة'],
    },
    overview: {
      en: [
        'Motion graphics turns static brand visuals and complex information into dynamic, memorable stories. This practical course builds real animation craft—from clean asset preparation and keyframe easing to smooth scene transitions.',
        'Designed around practical content creation workflows, participants learn how to direct motion purposefully so typography, icons, and illustrations move with polish and clear narrative timing.',
      ],
      ar: [
        'يحوّل الموشن غرافيك العناصر البصرية الثابتة والأفكار المركّبة إلى قصص متحركة سهلة الفهم والتذكّر. تركز هذه الدورة العملية على إتقان صناعة المشاهد المتحركة من تجهيز الملفات وحتى الإخراج النهائي.',
        'يتدرّب المشارك عملياً على مبادئ التحريك، ومنحنيات السرعة، والانتقالات السلسة، وتنسيق العناصر والتايبوغرافي لإنتاج محتوى موشن احترافي يخدم الرسالة التسويقية.',
      ],
    },
    deliverablesHeading: {
      en: 'Core Practical Modules',
      ar: 'محاور التطبيق العملي في الدورة',
    },
    deliverables: [
      {
        index: '01',
        title: { en: 'Animation Principles & Timing', ar: 'قواعد التحريك والتوقيت' },
        detail: {
          en: 'Mastering easing curves, anticipation, follow-through, and weight in motion.',
          ar: 'فهم منحنيات السرعة وسلاسة الحركة وبناء الإيقاع الطبيعي للعناصر.',
        },
      },
      {
        index: '02',
        title: { en: 'Asset Prep & Kinetic Type', ar: 'تجهيز الملفات وتحريك النصوص' },
        detail: {
          en: 'Structuring vector layers cleanly and animating expressive Arabic and Latin typography.',
          ar: 'تحضير الطبقات الهندسية بشكل صحيح وتحريك العناوين والنصوص بأسلوب متناسق.',
        },
      },
      {
        index: '03',
        title: { en: 'Scene Transitions & Rendering', ar: 'الانتقالات وبناء المشهد النهائي' },
        detail: {
          en: 'Connecting scenes fluidly with audio pacing and exporting clean deliverables for digital media.',
          ar: 'ربط المشاهد بانتقالات ذكية ومزامنتها مع الصوت وتصدير العمل بجودة عالية.',
        },
      },
    ],
    workflowHeading: {
      en: 'Practical Learning Approach',
      ar: 'منهجية التدريب العملي',
    },
    workflow: [
      {
        step: '01',
        title: { en: 'Scene Breakdown & Prep', ar: 'تجهيز العناصر وتخطيط الحركة' },
        description: {
          en: 'Organizing visual artwork and mapping movement sequence before keyframing.',
          ar: 'تنظيم طبقات التصميم وتحديد مسار الحركة قبل بدء التحريك.',
        },
      },
      {
        step: '02',
        title: { en: 'Interactive Motion Drills', ar: 'تطبيقات تحريك عملية متدرّجة' },
        description: {
          en: 'Building kinetic elements, transitions, and scenes with hands-on instructor review.',
          ar: 'تنفيذ تمارين تحريك وانتقالات متعددة بإشراف ومراجعة مستمرة.',
        },
      },
      {
        step: '03',
        title: { en: 'Finished Motion Scene', ar: 'إخراج مشهد موشن متكامل' },
        description: {
          en: 'Assembling a complete animated sequence tuned with sound timing and visual polish.',
          ar: 'دمج المشاهد وضبط الإيقاع النهائي لإخراج مقطع متكامل.',
        },
      },
    ],
  },
];

export const PODCAST_CATALOG_SERVICES: readonly CatalogServiceItem[] = [
  {
    id: 'podcast-studio-corner',
    divisionId: 'podcast',
    orderIndex: '01',
    name: {
      en: 'Equipped Podcast Corner inside Studio',
      ar: 'ركن البودكاست الاحترافي داخل الاستوديو',
    },
    summary: {
      en: 'A dedicated service and corner inside SIMAH Studio equipped with professional seating and studio microphones.',
      ar: 'خدمة وركن متخصّص داخل استوديو سِمة، مجهز بكراسٍ مريحة وميكروفونات احترافية لتسجيل الحلقات والمقابلات.',
    },
    routePath: '/services/podcast/studio-corner/',
    relatedWorkDivision: 'podcast',
    coverImage: '/covers/podcast-sound.jpg',
    accentHex: '#d8a234',
    crestVariant: 'pod-corner',
    coverTagline: {
      en: 'SIMAH Podcast · Studio Service & Dedicated Podcast Corner',
      ar: 'بودكاست سِمة — تسجيل وتصوير حلقات ومقابلات داخل الاستوديو',
    },
    specsBadgeTitle: {
      en: 'Podcast Corner Setup',
      ar: 'تجهيزات ركن البودكاست',
    },
    specsBadges: {
      en: ['Inside SIMAH Studio', 'Professional Chairs & Mics', 'Audio Clarity'],
      ar: ['ركن داخل الاستوديو', 'كراسٍ وميكروفونات احترافية', 'تسجيل مريح وواضح'],
    },
    overview: {
      en: [
        'SIMAH Podcast operates both as a dedicated service and a purpose-built corner inside SIMAH Studio—giving creators, executives, and hosts an inviting, ready-to-record setting without technical friction.',
        'Equipped with professional studio microphones and ergonomic seating arranged for natural dialogue, the space keeps hosts and guests relaxed while capturing crisp vocal presence.',
      ],
      ar: [
        'بودكاست سِمة هو خدمة وركن مخصّص داخل استوديو سِمة، صُمّم ليمنح صانعي البودكاست والضيوف بيئة حوارية مريحة وجاهزة للتسجيل الفوري دون تعقيدات تقنية.',
        'يضم الركن كراسٍ مريحة وميكروفونات احترافية ومحيطاً مضبوطاً يبرز دفء الصوت ووضوحه طوال الحوار.',
      ],
    },
    deliverablesHeading: {
      en: 'Podcast Corner Specifications',
      ar: 'مكوّنات ركن البودكاست',
    },
    deliverables: [
      {
        index: '01',
        title: { en: 'Dedicated Studio Corner', ar: 'ركن مخصّص داخل الاستوديو' },
        detail: {
          en: 'Integrated visual nook inside SIMAH Studio styled cleanly for on-camera conversations.',
          ar: 'مساحة مستقلة ومهيأة داخل الاستوديو بتصميم يلائم التصوير الحواري.',
        },
      },
      {
        index: '02',
        title: { en: 'Professional Microphones', ar: 'ميكروفونات احترافية' },
        detail: {
          en: 'Broadcast-quality microphones positioned and balanced for rich vocal clarity across speakers.',
          ar: 'ميكروفونات احترافية مضبوطة لالتقاط الأصوات بنقاء وتوازن واضح بين المتحدثين.',
        },
      },
      {
        index: '03',
        title: { en: 'Ergonomic Host & Guest Seating', ar: 'كراسٍ وتجهيز حواري مريح' },
        detail: {
          en: 'Thoughtfully arranged chairs encouraging relaxed posture and natural conversational pacing.',
          ar: 'كراسٍ مريحة وترتيب جلوس مدروس يشجع على الحوار الطبيعي المريح.',
        },
      },
    ],
    workflowHeading: {
      en: 'Recording Session Experience',
      ar: 'تجربة جلسة التسجيل',
    },
    workflow: [
      {
        step: '01',
        title: { en: 'Pre-Set Acoustic & Seating Check', ar: 'تجهيز الركن والميكروفونات' },
        description: {
          en: 'Microphones, seating positions, and sound levels are tested before guests arrive.',
          ar: 'ضبط مستويات الصوت وتجهيز الميكروفونات والمقاعد قبل بدء الجلسة.',
        },
      },
      {
        step: '02',
        title: { en: 'Uninterrupted Conversation', ar: 'تسجيل الحوار بسلاسة' },
        description: {
          en: 'Hosts and guests focus purely on dialogue while sound is monitored cleanly.',
          ar: 'تركيز الضيوف ومقدّم الحلقة على الحوار مع متابعة تقنية مستمرة.',
        },
      },
      {
        step: '03',
        title: { en: 'Clean Master Audio', ar: 'تسليم التسجيل الصوتي' },
        description: {
          en: 'Organized multi-track or mixed audio files delivered ready for publishing or editing.',
          ar: 'توفير الملفات الصوتية واضحة ومنظمة وجاهزة للمونتاج أو النشر.',
        },
      },
    ],
  },
  {
    id: 'podcast-video-episodes',
    divisionId: 'podcast',
    orderIndex: '02',
    name: {
      en: 'Video Episodes & Interviews Filming',
      ar: 'تسجيل وتصوير حلقات مرئية ومقابلات',
    },
    summary: {
      en: 'Multi-angle visual capture and warm lighting setup for full video podcast episodes and guest interviews.',
      ar: 'تسجيل وتصوير الحلقات المرئية والمقابلات داخل ركن البودكاست بإضاءة متوازنة وزوايا متعددة.',
    },
    routePath: '/services/podcast/video-episodes/',
    relatedWorkDivision: 'podcast',
    coverImage: '/covers/podcast-sound.jpg',
    accentHex: '#972587',
    crestVariant: 'pod-video',
    coverTagline: {
      en: 'SIMAH Podcast · Multi-Angle Visual Episodes & Interviews',
      ar: 'بودكاست سِمة — تصوير حلقات مرئية ومقابلات',
    },
    specsBadgeTitle: {
      en: 'Podcast Production Specs',
      ar: 'عناصر التصوير المرئي',
    },
    specsBadges: {
      en: ['Video Podcast Filming', 'Interviews Framing', 'Wide & Vertical Ready'],
      ar: ['تصوير حلقات مرئية', 'مقابلات حوارية', 'مناسب للعرضي والطولي'],
    },
    overview: {
      en: [
        'Modern audiences watch podcasts as much as they listen to them. We record and film full video episodes and interviews inside SIMAH Studio’s Podcast Corner with balanced framing, controlled lighting, and synchronized audio.',
        'Whether your show is built for long-form YouTube episodes or bite-sized interview reels, camera framing accommodates clean wide shots and crisp vertical crops effortlessly.',
      ],
      ar: [
        'أصبح البودكاست المرئي ركيزة أساسية في الوصول الرقمي. نوفر في ركن البودكاست داخل الاستوديو تسجيل وتصوير الحلقات المرئية والمقابلات بزوايا مدروسة وإضاءة تبرز المتحدثين بهدوء وجاذبية.',
        'تتيح طريقة التصوير استخدام المادة سواء للحلقات الطويلة أو لاقتطاع مقاطع قصيرة للمنصات الرقمية مع تزامن تام للصوت والصورة.',
      ],
    },
    deliverablesHeading: {
      en: 'Visual Podcast Deliverables',
      ar: 'مزايا تصوير الحلقات والمقابلات',
    },
    deliverables: [
      {
        index: '01',
        title: { en: 'Balanced Multi-Angle Framing', ar: 'توزيع مدروس لزوايا التصوير' },
        detail: {
          en: 'Framing host and guest angles clearly for dynamic conversational cuts.',
          ar: 'تغطية زوايا المقدّم والضيف بوضوح يسهّل الانتقال البصري خلال الحوار.',
        },
      },
      {
        index: '02',
        title: { en: 'Controlled Studio Lighting', ar: 'إضاءة دافئة ومريحة للعين' },
        detail: {
          en: 'Atmospheric depth and flattering key illumination tailored to the Podcast Corner.',
          ar: 'إضاءة مدروسة تمنح الخلفية عمقاً وتُظهر الوجوه بشكل طبيعي ومتوازن.',
        },
      },
      {
        index: '03',
        title: { en: 'Synced Audio-Video Capture', ar: 'تزامن دقيق للصوت والصورة' },
        detail: {
          en: 'Pairing studio microphone feeds seamlessly with camera visuals for clean editing.',
          ar: 'ربط الصوت المسجل عبر الميكروفونات الاحترافية مع لقطات الكاميرات بدقة.',
        },
      },
    ],
    workflowHeading: {
      en: 'Filming & Interview Flow',
      ar: 'خطوات تصوير الحلقة المرئية',
    },
    workflow: [
      {
        step: '01',
        title: { en: 'Camera & Light Calibration', ar: 'تثبيت الكادرات وضبط الإضاءة' },
        description: {
          en: 'Aligning camera angles, backdrop depth, and microphone positions before rolling.',
          ar: 'مراجعة الكادرات وعمق الخلفية ومواقع الميكروفونات قبل بدء التسجيل.',
        },
      },
      {
        step: '02',
        title: { en: 'Full Episode Recording', ar: 'تصوير وتسجيل الحلقة كاملة' },
        description: {
          en: 'Smooth continuous capture for episodes, roundtables, or one-on-one interviews.',
          ar: 'تصوير متواصل ومريح للحلقات الكاملة أو المقابلات الفردية.',
        },
      },
      {
        step: '03',
        title: { en: 'Raw or Edited Handoff', ar: 'التسليم أو استكمال المونتاج' },
        description: {
          en: 'Handing over synchronized files or proceeding directly into on-demand episode editing.',
          ar: 'تسليم الملفات المتزامنة أو الانتقال مباشرة لخدمة المونتاج عند الطلب.',
        },
      },
    ],
  },
  {
    id: 'podcast-editing-on-demand',
    divisionId: 'podcast',
    orderIndex: '03',
    name: {
      en: 'On-Demand Episode Editing',
      ar: 'مونتاج الحلقات عند الطلب',
    },
    summary: {
      en: 'Optional full audio-visual post-production, pacing cuts, and clip preparation delivered upon request.',
      ar: 'خدمة مونتاج اختيارية عند الطلب لتنقية الصوت وتنسيق لقطات الفيديو وتجهيز الحلقات للنشر.',
    },
    routePath: '/services/podcast/editing-on-demand/',
    relatedWorkDivision: 'podcast',
    coverImage: '/covers/podcast-sound.jpg',
    accentHex: '#d794c1',
    crestVariant: 'pod-edit',
    coverTagline: {
      en: 'SIMAH Podcast · Flexible Post-Production & Editing Upon Request',
      ar: 'بودكاست سِمة — مونتاج عند الطلب للحلقات والمقاطع',
    },
    specsBadgeTitle: {
      en: 'On-Demand Post Options',
      ar: 'خيارات المونتاج عند الطلب',
    },
    specsBadges: {
      en: ['Available Upon Request', 'Episode Assembly', 'Audio & Color Balance'],
      ar: ['خدمة اختيارية عند الطلب', 'تجهيز الحلقة الكاملة', 'تنسيق الصوت والألوان'],
    },
    overview: {
      en: [
        'Not every creator needs the exact same post-production package. That is why SIMAH Podcast offers episode editing cleanly on demand—book only recording space, or add full editing whenever you want a publish-ready final episode.',
        'Our editing covers multi-camera angle switching, voice level balancing, cleanup of pauses, color harmony, and optional social short excerpts tailored to your channel formats.',
      ],
      ar: [
        'نمنحك في بودكاست سِمة حرية الاختيار الكاملة: يمكنك الاكتفاء بالتسجيل والتصوير، أو طلب خدمة مونتاج الحلقات عند الطلب للحصول على نسخة نهائية جاهزة للنشر.',
        'يشمل المونتاج تنسيق التنقل بين الكاميرات، وموازنة مستويات الصوت ونقائه، وتوحيد الألوان، وإمكانية استخراج مقاطع قصيرة للمنصات الرقمية.',
      ],
    },
    deliverablesHeading: {
      en: 'Included When Editing Is Requested',
      ar: 'ما يشمله المونتاج عند طلبه',
    },
    deliverables: [
      {
        index: '01',
        title: { en: 'Multi-Camera Pacing & Assembly', ar: 'مونتاج الحوار واللقطات' },
        detail: {
          en: 'Seamless cuts between speaker angles keeping conversational flow natural and engaging.',
          ar: 'تنظيم الانتقالات بين زوايا المتحدثين ومعالجة الوقفات الطويلة بسلاسة.',
        },
      },
      {
        index: '02',
        title: { en: 'Vocal Balancing & Clarity', ar: 'موازنة وتصفية الصوت' },
        detail: {
          en: 'Consistent loudness, background attenuation, and clean vocal leveling across guests.',
          ar: 'ضبط توازن مستويات الصوت بين المشاركين وتنقية الخلفية السمعية.',
        },
      },
      {
        index: '03',
        title: { en: 'Publish-Ready Mastering', ar: 'تصدير النسخة النهائية' },
        detail: {
          en: 'Color-graded 16:9 episodes and optional vertical highlight cuts prepared for rollout.',
          ar: 'تصحيح ألوان متناسق وتصدير الحلقة الكاملة أو مقاطع مختارة جاهزة للرفع.',
        },
      },
    ],
    workflowHeading: {
      en: 'On-Demand Post Workflow',
      ar: 'آلية تنفيذ المونتاج عند الطلب',
    },
    workflow: [
      {
        step: '01',
        title: { en: 'Editing Brief Selection', ar: 'تحديد متطلبات المونتاج' },
        description: {
          en: 'Confirming pacing preferences, intro/outro elements, and clip deliverables.',
          ar: 'الاتفاق على أسلوب المونتاج والهوية المضافة وعدد المقاطع المطلوبة.',
        },
      },
      {
        step: '02',
        title: { en: 'Assembly & Audio Polish', ar: 'التوليف والمعالجة الصوتية' },
        description: {
          en: 'Synchronizing tracks, cutting angles, balancing dialogue, and grading visuals.',
          ar: 'مزامنة المسارات وتنسيق الزوايا ومعالجة الصوت والألوان.',
        },
      },
      {
        step: '03',
        title: { en: 'Review & Final Export', ar: 'المراجعة والتسليم النهائي' },
        description: {
          en: 'Applying any fine notes and exporting final broadcast-ready files.',
          ar: 'اعتماد النسخة بعد المراجعة وتسليم الملفات النهائية جاهزة للنشر.',
        },
      },
    ],
  },
];

export const ALL_CATALOG_SERVICES: readonly CatalogServiceItem[] = [
  ...AGENCY_CATALOG_SERVICES,
  ...STUDIO_CATALOG_SERVICES,
  ...TRAINING_CATALOG_SERVICES,
  ...PODCAST_CATALOG_SERVICES,
];

export function getServicesByDivision(
  divisionId: DivisionId,
): readonly CatalogServiceItem[] {
  switch (divisionId) {
    case 'agency':
      return AGENCY_CATALOG_SERVICES;
    case 'studio':
      return STUDIO_CATALOG_SERVICES;
    case 'training':
      return TRAINING_CATALOG_SERVICES;
    case 'podcast':
      return PODCAST_CATALOG_SERVICES;
  }
}

export function getCatalogServiceById(
  serviceId: string,
): CatalogServiceItem | null {
  return ALL_CATALOG_SERVICES.find((srv) => srv.id === serviceId) ?? null;
}

export function getCatalogServiceByRoutePath(
  pathname: string,
): CatalogServiceItem | null {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return (
    ALL_CATALOG_SERVICES.find((srv) => srv.routePath === normalized) ?? null
  );
}
