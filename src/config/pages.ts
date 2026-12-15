import { ALL_CATALOG_SERVICES } from './servicesCatalog.ts';

export const stories = [
  {
    path: '/works/fasty/', client: 'فاستي',
    title: 'فاستي — من المتجر إلى الشاشة',
    description: 'كيف ننقل اهتمام فريق فاستي بزبائنه من المتجر إلى فيسبوك وإنستغرام؟',
    body: 'ركّزنا على توفّر المقاسات في رسالة واحدة «بفاستي، مقاسك موجود… وأناقتك ما عليها تنازل». بنينا عليها محتوى منتظماً لفيسبوك وإنستغرام، بلغة قريبة من زبائن المتجر.',
    scope: 'صياغة الرسالة وإدارة محتوى المنصات',
    service: '/services/social-media-management/',
  },
  {
    path: '/works/al-sabah/', client: 'الصباح',
    title: 'الصباح — من دراسة السوق إلى الترويج الميداني',
    description: 'كيف يتعرّف جمهور الحلويات إلى علامة الصباح في المتجر وعلى الشاشة؟',
    body: 'بدأنا بدراسة السوق وجمهور الحلويات. ربطنا ما تعلّمناه بالترويج الميداني، ثم عملنا على محتوى المنصات والإنتاج البصري حتى يتعرّف الناس إلى العلامة في المتجر وعلى الشاشة.',
    scope: 'دراسة السوق والترويج والإنتاج البصري',
    service: '/services/brand-activation/',
  },
];

export const homePage = {
  path: '/', title: 'سِمة — وكالة تسويق استراتيجية وإبداعية في سوريا',
  description: 'سِمة وكالة تسويق استراتيجية وإبداعية في سوريا تجمع بين دراسة الأسواق، وبناء العلامات التجارية، والتسويق الرقمي، والإنتاج الإبداعي.',
};

export const archivePage = {
  path: '/works/', label: 'وكالة سِمة', heading: 'أعمالنا', title: 'أعمال وكالة سِمة وقصص المشاريع',
  description: 'من بناء الهوية إلى إنتاج الفيديو، تصفّح المشاريع واختر ما يشبه فكرتك.',
};

export const divisionPages = {
  agency: archivePage,
  studio: {path:'/photography/',label:'استوديو سِمة', heading:'تصويرنا', title:'تصويرنا | استوديو سِمة',description:'من اللقاءات داخل الاستوديو إلى التصوير في الميدان، شاهد أفلامنا وتغطياتنا وتجارب البث المباشر.'},
  training: {path:'/training/',label:'مركز سِمة للتدريب',heading:'من قاعة التدريب',title:'برامج وإنجازات مركز سِمة للتدريب',description:'مساحة يتعلّم فيها الشباب كيف يحوّلون أفكارهم إلى صورة وصوت. هنا محطات من برامج المركز ومواد للتعلّم.'},
  podcast: {path:'/podcast/',label:'بودكاست سِمة',heading:'حوارات من سِمة',title:'حلقات بودكاست سِمة',description:'حوارات سورية نقترب فيها من أسئلة المجتمع والاقتصاد والصحة النفسية عبر تجارب الضيوف ومعارفهم.'},
};

export const pages = [
  homePage, ...Object.values(divisionPages),
  {path: '/careers/', title: 'التوظيف | انضمّ إلى فريق سِمة', description: 'عرّفنا بخبرتك وشارك نماذج من أعمالك للتقدّم إلى فرص العمل في سِمة.'},
  {path: '/clients/', title: 'عملاء سِمة', description: 'تعرّف إلى العلامات والجهات التي عملنا معها في قطاعات مختلفة.'},
  {path: '/charter/', title: 'ميثاق سِمة للمعايير والقيم المهنية', description: 'اقرأ ميثاق سِمة للمعايير والقيم المهنية في العمل مع العملاء والشركاء.'},
  ...stories.map(story => ({...story, title: story.title + ' | وكالة سِمة'})),
  ...ALL_CATALOG_SERVICES.filter(s=>s.divisionId==="agency" || s.divisionId==="studio").map(service => ({
    path: service.routePath, title: service.name.ar + ' | سِمة', description: service.summary.ar,
  })),
];

export function pageFor(pathname: string) {
  const path = pathname.replace(/\/+$/, '') + '/';
  return pages.find(page => page.path === path) ?? homePage;
}

