import {siteUrl} from '../sitePath';
import {useRef, useState} from 'react';
import {ChevronLeft, ChevronRight, X} from 'lucide-react';
import '../styles/stills.css';

const categories = ['الكل','أطعمة ومشروبات','منتجات','بورتريه','فعاليات'];
const shots: [number,number,string][] = [
  [1,1,'خيط من العسل فوق الشمع'],
  [9,2,'حذاء رياضي بإضاءة فيروزية'],
  [21,4,'ابتسامات وسط المعرض'],
  [11,3,'سترة حمراء بين صفوف البدلات'],
  [7,1,'برغر في يد الطاهي'],
  [18,2,'علبة تمر الزبرجد مع القهوة'],
  [4,1,'عصير الفراولة على الخشب'],
  [13,4,'فرقة الكورال على المسرح'],
  [6,1,'طبقات الكنافة والقشطة والفستق'],
  [3,1,'مكسرات بالعسل'],
  [22,4,'حوار عند جناح المعرض'],
  [10,2,'علبة هدايا العسل'],
  [12,3,'بورتريه بالمعطف الجملي'],
  [8,1,'ساندويش وبطاطا ودجز'],
  [14,1,'شوكولا وقهوة'],
  [23,4,'شرح مجسّم للزوّار'],
  [2,2,'مرطبان عسل على الخشب'],
  [5,1,'كنافة مراد بالفستق'],
  [16,2,'تغليف التمور باللون الأخضر'],
  [19,1,'تشكيلة تمور محشوّة في علبة دائرية'],
  [15,1,'تمور محشوّة بالمكسّرات'],
  [17,2,'علبة الزبرجد البيضاء'],
  [20,1,'تمور بالشوكولا والفستق مع القهوة'],
];

export function StudioPhotos({preview=false}:{preview?:boolean}) {
  const [category,setCategory] = useState(0);
  const [index,setIndex] = useState(0);
  const modal = useRef<HTMLDialogElement>(null);
  const start = useRef(0);
  const list = shots.filter(([,kind])=>!category || category===kind);
  const [id,,alt] = list[index];
  const move = (step:number)=>setIndex(i=>(i+step+list.length)%list.length);

  return <div className="stills" dir="rtl">
    <div className="kind-filter" role="group" aria-label="تصنيف الصور">
      {categories.map((name,i)=><button key={name} aria-pressed={category===i}
        onClick={()=>{setCategory(i);setIndex(0)}}>{name}</button>)}
    </div>
    <div className="still-grid">
      {list.slice(0,preview?6:undefined).map(([key,,description],i)=>
        <button key={key} className={[1,2,11,12].includes(key)?'portrait':''}
          onClick={()=>{setIndex(i);modal.current?.showModal()}}>
          <img loading="lazy" src={siteUrl('/stills/'+key+'-800.webp')} alt={description}/>
        </button>)}
    </div>
    <dialog className="still-view" ref={modal} aria-label="عرض الصور"
      onKeyDown={e=>{
        e.stopPropagation();
        if(e.key==='ArrowLeft') move(1);
        if(e.key==='ArrowRight') move(-1);
      }}
      onTouchStart={e=>{start.current=e.touches[0].clientX}}
      onTouchEnd={e=>{
        const dx=e.changedTouches[0].clientX-start.current;
        if(Math.abs(dx)>55) move(Math.sign(dx));
      }}
      onClick={e=>{if(e.target===e.currentTarget)modal.current?.close()}}>
      <button aria-label="إغلاق" onClick={()=>modal.current?.close()}><X/></button>
      <img key={id} loading="lazy" src={siteUrl('/stills/'+id+'-1920.webp')} alt={alt}/>
      <div>
        <button aria-label="الصورة السابقة" onClick={()=>move(-1)}><ChevronRight/></button>
        <span dir="ltr" aria-live="polite">{index+1} / {list.length}</span>
        <button aria-label="الصورة التالية" onClick={()=>move(1)}><ChevronLeft/></button>
      </div>
    </dialog>
  </div>;
}
