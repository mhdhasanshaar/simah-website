import { ALL_CATALOG_SERVICES } from './servicesCatalog.ts';

import {stories} from './projects.ts';
export {stories};

export const homePage = {
  path: '/', title: 'سِمة | أربعة عوالم متخصّصة في مدار واحد',
  description: 'اكتشف عوالم سِمة في سوريا. وكالة للتسويق، واستوديو للتصوير، ومركز للتدريب، وبودكاست للحوارات السورية.',
};

export const archivePage = {
  path: '/works/', label: 'وكالة سِمة', heading: 'أعمالنا', title: 'أعمال وكالة سِمة وقصص المشاريع',
  description: 'من بناء الهوية إلى إنتاج الفيديو، تصفّح المشاريع واختر ما يشبه فكرتك.',
};

export const divisionPages = {
  agency: archivePage,
  studio: {path:'/photography/',label:'استوديو سِمة', heading:'تصويرنا', title:'تصويرنا | استوديو سِمة',description:'من اللقاءات داخل الاستوديو إلى التصوير في الميدان، شاهد أفلامنا وتغطياتنا وتجارب البث المباشر.'},
  training: {path:'/training/',label:'مركز سِمة للتدريب · دمشق',heading:'من قاعة التدريب',title:'ورش وبرامج مركز سِمة للتدريب في دمشق',description:'كيف يتغيّر معنى الجملة حين تتبدّل نبرة الصوت؟ وكيف تحكي لقطة واحدة قصّة؟ في سِمة، يجرّب المتدرّبون الإجابة بأصواتهم وعدساتهم ورسومهم.'},
  podcast: {path:'/podcast/',label:'بودكاست سِمة',heading:'حوارات من سِمة',title:'حلقات بودكاست سِمة',description:'حوارات سورية نقترب فيها من أسئلة المجتمع والاقتصاد والصحة النفسية عبر تجارب الضيوف ومعارفهم.'},
};

export const worlds = {
  agency: {path:'/agency/', label:'وكالة سِمة',title:'وكالة سِمة | التسويق وبناء العلامات التجارية في سوريا',description:'ندرس السوق، ونبني هويّة علامتك ونخطّط حملاتها ونتابع نتائجها.'},
  studio: {path:'/studio/',label:'استوديو سِمة',title:'استوديو سِمة | التصوير والإنتاج في دمشق',description:'من اختيار الديكور وتوزيع الإضاءة إلى تصوير المنتجات واللقاءات وتغطية الفعاليات.'},
  training: {...divisionPages.training, label:'مركز سِمة للتدريب'},
  podcast: divisionPages.podcast,
};
export const worldIds = Object.keys(worlds) as (keyof typeof worlds)[];
export function worldAt(path: string) {
  return worldIds.find(id => worlds[id].path === path.replace(/\/+$/, '') + '/') ?? null;
}

export const directorPage = {
  path:'/photography/director/', title:'كرسي المخرج | استوديو سِمة',
  description:'جرّب التصوير في استوديو سِمة الثلاثي الأبعاد. وزّع الإضاءة، واختر الخلفية وزاوية الكاميرا، ثم التقط صورتك.',
};

export const photoGalleryPage = {
  path:'/photography/gallery/', title:'معرض الصور | استوديو سِمة',
  description:'تصفّح صور المنتجات والأطعمة والبورتريه والفعاليات من أعمال استوديو سِمة.',
};

export const pages = [
  homePage, worlds.agency, worlds.studio, ...Object.values(divisionPages),
  directorPage, photoGalleryPage,
  {path: '/careers/', title: 'التوظيف | انضمّ إلى فريق سِمة', description: 'عرّفنا بخبرتك وشارك نماذج من أعمالك للتقدّم إلى فرص العمل في سِمة.'},
  {path: '/clients/', title: 'عملاء سِمة', description: 'تعرّف إلى العلامات والجهات التي عملنا معها في قطاعات مختلفة.'},
  {path: '/charter/', title: 'ميثاق سِمة للمعايير والقيم المهنية', description: 'اقرأ ميثاق سِمة للمعايير والقيم المهنية في العمل مع العملاء والشركاء.'},
  ...stories.map(story => ({...story, title: story.title + ' | سِمة'})),
  ...ALL_CATALOG_SERVICES.filter(s=>s.divisionId==="agency" || s.divisionId==="studio").map(service => ({
    path: service.routePath, title: service.name.ar + ' | سِمة', description: service.summary.ar,
  })),
];

export function pageFor(pathname: string) {
  const path = pathname.replace(/\/+$/, '') + '/';
  return pages.find(page => page.path === path) ?? homePage;
}

