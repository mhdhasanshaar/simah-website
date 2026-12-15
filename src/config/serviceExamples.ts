import type { CatalogServiceItem } from './servicesCatalog';
import { agencyWorks, studioFilms } from './portfolio';

export function serviceExamples(service: CatalogServiceItem) {
  if (service.divisionId !== 'agency' && service.divisionId !== 'studio') return [];
  const works = service.divisionId === 'agency' ? agencyWorks : studioFilms;
  return works.filter(work => work.service === service.crestVariant);
}

export const serviceQuestions: Record<string, [string, string]> = {
  compass: ['كيف نبدأ إذا كانت بيانات السوق محدودة؟', 'نحدّد القرار الذي تريد اتخاذه، ونراجع ما لديك من معلومات عن عملائك ومنافسيك، ثم نتفق على ما يحتاج إلى بحث إضافي.'],
  monolith: ['هل يمكن تطوير الهوية مع الحفاظ على الشعار؟', 'نراجع أولاً ما يعرفه جمهورك عن العلامة. يمكن أن يقتصر التطوير على الألوان والخطوط والتطبيقات إذا كان الشعار الحالي يفي بالغرض.'],
  signal: ['كيف نختار المنصات المناسبة؟', 'نبدأ بالجمهور الذي تريد الوصول إليه، ونحدّد أين يتابع المحتوى وكيف يتفاعل معه قبل إعداد تقويم النشر.'],
  pulse: ['كيف نعرف أن الحملة حققت هدفها؟', 'نحدّد هدفاً مثل طلبات التواصل أو المبيعات، ثم نقارن النتائج بالإنفاق خلال فترة محددة.'],
  cinema: ['ما الذي نحتاجه قبل التصوير؟', 'نحدّد معك الجمهور والرسالة ومنصات العرض. على هذا الأساس نضع الفكرة وقائمة اللقطات والمقاسات المطلوبة.'],
  grid: ['كيف نحدّد الصفحات المطلوبة؟', 'نرسم المسار من وصول الزائر حتى الإجراء الذي تريده، ثم نختار الصفحات والمحتوى اللازمين لكل خطوة.'],
  beacon: ['كيف نقيس أثر الفعالية؟', 'نختار مؤشرات تناسب الهدف، مثل عدد التجارب أو طلبات المتابعة، ونتفق على طريقة توثيقها قبل الفعالية.'],
};
