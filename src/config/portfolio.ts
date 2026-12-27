import {filterExhibitionWorks} from './selectedWorksData.ts';
import {agencyVideos} from './agencyVideos.ts';
import type {DivisionId} from './universeData';

export type Work = {
  title:string; kind:string; image:string; url:string; video?:string; service?:string;
};

function design(slug:string,title:string,kind:string,project:string,service:string):Work {
  return {title,kind,image:'/works/'+slug+'.png',url:'https://www.behance.net/gallery/'+project,service};
}
function video(id:string,title:string,kind:string,service?:string):Work {
  return {title,kind,image:'/works/'+id+'.jpg',url:'https://www.youtube.com/watch?v='+id,video:id,service};
}
function fromFilm(id:string,kind:string,service?:string):Work {
  const film = [...filterExhibitionWorks('agency'), ...filterExhibitionWorks('studio')].find(x=>x.youtubeId===id)!;
  return {...video(id,film.title.ar,kind,service),image:film.gallerySrc};
}
const identity='الهوية البصرية', social='محتوى المنصات', ads='الإعلانات', motion='الموشن غرافيك', reports='التقارير والتغطيات';
export const agencyWorks:Work[] = [
  design('arkan','أركان',identity,'129324995/Arkan-Logo-visual-identity','monolith'),
  design('vasty','فاستي',social,'138621281/VASTY-plus-size-menswear-Company-Social-Media-design','signal'),
  video('2Qw3bTcyjzA','أوليفا في عامها الخامس والعشرين',ads,'cinema'),
  video('TLUePGcS_Yk','برافو',motion,'cinema'),
  fromFilm('cIDRSgS5Heo',identity,'monolith'),
  design('fitness','فيتنس غروب',social,'96348315/Fitness-Group-Social-Media-Design','signal'),
  video('3m_71FHaiKE','بنك البركة في فود ستريت',reports,'beacon'),
  design('msarat','مسارات أونلاين',identity,'122129283/MsaratOnline-Visual-Identity','monolith'),
  fromFilm('5eQCphFSKZc',ads,'pulse'),
  video('6KRoaFZFFP0','إنجازات جمعية حيّ الأقصاب 2024',motion,'cinema'),
  design('crs','النادي الصيفي — CRS',social,'121260437/CRS-Summer-Club-social-media-Campaign','signal'),
  video('0uCl1cG3x1c','افتتاح مركز غسيل الكلى',reports,'beacon'),
  design('academic','التطوير الأكاديمي',identity,'111062513/Academic-Education-Development-Logo-visual-identity','monolith'),
  fromFilm('EiY3SbUnVBk',social,'signal'),
  fromFilm('-lWoW9vwHC0',reports,'beacon'),
  video('HboCmS1CukE','المؤتمر الحديثي العالمي الأول',ads,'cinema'),
  fromFilm('2UxDMbz5wWY','مختارات سنوية','cinema'),
  ...agencyVideos.map(({id,title,tags,image})=>{
    const item = video(id,title,tags[0]);
    return {...item,image:image ?? item.image};
  }),
];
export const studioFilms = [
  fromFilm('Pb9MvfDK-nc','إنتاج مرئي'),
  fromFilm('FY_sEh7MV5E','أفلام وثائقية'),
  fromFilm('xKHO7B2wejc','تغطيات وبث مباشر','studio-live'),
  fromFilm('jcktzNAWQnA','إنتاج مرئي'),
  fromFilm('9qVUA9RmHzg','تغطيات وبث مباشر','studio-live'),
];
export const featuredFilms:Work[] = [
  agencyWorks.find(item=>item.video==='0uCl1cG3x1c')!,
  video('U2UBP4tPpzE','رسالة العلم والإيمان · مدرسة عبد الغني النابلسي','فيلم تعريفي'),
  video('8f5JBRof2U4','ساحة الأمويين من الأعلى','تصوير جوي'),
  video('LQqAv8X-QRo','صلاة عيد الفطر في مصلّى الجندي المجهول','تغطية'),
  video('ttFDhjUhgpA','تحضيرات فعالية Let’s Meet','كواليس'),
];
export const episodes = [
  video('51KdIuxQQ_w','د. خالد حمزة','الدماغ البشري وأثر صدمات الحرب'),
  video('k-2Nw00Of1U','د. منذر قحف','الاقتصاد الإسلامي ومستقبل سوريا'),
  video('Bbbi3wVC7yA','د. ملهم الحراكي','الصحة النفسية للسوريين وبناء الوطن'),
];
export const trainingCampaign=design('training','حملة التعريف بالدورات',social,'197607297/Social-MediaTraining-center','signal');
export const lesson=video('RkEp-DbWDxs','خمسة اختصارات لتسريع المونتاج في بريمير','من قناة وكالة سِمة');
export const accounts:Record<DivisionId,Record<string,string>> = {
  agency:{'إنستغرام':'https://www.instagram.com/simahagency/','فيسبوك':'https://www.facebook.com/SimahAgency/','يوتيوب':'https://www.youtube.com/@SimahAgency','بيهانس':'https://www.behance.net/simah-agency','لينكدإن':'https://www.linkedin.com/company/simahagency','واتساب':'https://wa.me/963989444155'},
  studio:{'إنستغرام':'https://www.instagram.com/simah.studio_/','فيسبوك':'https://www.facebook.com/StudioSimah/','واتساب الحجز':'https://wa.me/963989444177'},
  training:{'فيسبوك':'https://www.facebook.com/SimahTraining/','إنستغرام':'https://www.instagram.com/simah.training.center/','لينكدإن':'https://linkedin.com/company/simahtraining','واتساب المركز':'https://wa.me/963989444196'},
  podcast:{'إنستغرام':'https://www.instagram.com/simahpodcast/','فيسبوك':'https://www.facebook.com/simahpodcastt/'},
};
