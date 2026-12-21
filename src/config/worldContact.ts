import { accounts } from './portfolio.ts';
import { LETS_CREATE_COPY, SIMAH_AGENCY_CONTACT as contact } from './siteContent.ts';

const trainingUrl = accounts.training['واتساب المركز'];
const trainingNumber = new URL(trainingUrl).pathname.slice(1);
const studio = {
  label: LETS_CREATE_COPY.labels.studioWhatsapp,
  url: contact.studioWhatsappUrl, number: contact.studioPhoneDisplay, phone: contact.studioPhoneHref,
};

export const offices = {
  agency: {
    label: LETS_CREATE_COPY.labels.agencyWhatsapp,
    url: contact.whatsappUrl, number: contact.phoneDisplay, phone: contact.phoneHref,
  },
  studio,
  training: {
    label: { ar: 'واتساب مركز سِمة للتدريب', en: 'SIMAH Training WhatsApp' },
    url: trainingUrl, phone: 'tel:+' + trainingNumber,
    number: '+' + trainingNumber.match(/.{1,3}/g)?.join(' '),
  },
  podcast: { ...studio, label: { ar: 'واتساب بودكاست سِمة', en: 'SIMAH Podcast WhatsApp' } },
};

export function inquiryOffice(division?: string) {
  return division === 'training' || division === 'studio' || division === 'podcast'
    ? offices[division] : offices.agency;
}
