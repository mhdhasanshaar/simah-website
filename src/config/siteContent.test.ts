import { pageFor } from './pages';
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SCROLL_CAMERA_KEYFRAMES,
  WORLD_ROUTE,
  progressAtScroll,
  homeScrollStops,
  evaluateScrollCameraRig,
} from './scrollChoreography';
import {
  AGENCY_CATALOG_SERVICES,
  ALL_CATALOG_SERVICES,
  CLIENT_TESTIMONIALS_CONTENT,
  CLIENT_TESTIMONIAL_ITEMS,
  FAQ_SECTION_CONTENT,
  FOOTER_CONTENT,
  HERO_CONTENT,
  LETS_CREATE_COPY,
  PODCAST_CATALOG_SERVICES,
  PRIVACY_POLICY_CONTENT,
  SELECTED_WORKS_ITEMS,
  SERVICES_SECTION_COPY,
  SIMAH_AGENCY_CONTACT,
  SIMAH_IN_NUMBERS_CONTENT,
  SIMAH_SOCIAL_LINKS,
  SITE_NAV_ITEMS,
  STUDIO_CATALOG_SERVICES,
  TRAINING_CATALOG_SERVICES,
  WHO_WE_ARE_CONTENT,
  WORLD_NARRATIVES,
  filterSelectedWorks,
  getCatalogServiceById,
  getCatalogServiceByRoutePath,
  validateContactInquiry,
} from './siteContent';
import {
  SELECTED_WORKS_EXHIBITION_COPY,
  WORKS_ARCHIVE_COPY,
} from './selectedWorksData';
import { WORLD_SPECS } from './universeData';

test('site content defines ordered navigation, works, services and unique client stories', () => {
  assert.deepEqual(SITE_NAV_ITEMS.map(item => item.id), [
    'hero', 'who-we-are', 'our-worlds', 'our-clients', 'lets-create',
  ]);
  assert.equal(SELECTED_WORKS_ITEMS.length, 17);
  assert.equal(filterSelectedWorks('all').length, 17);
  assert.equal(filterSelectedWorks('agency').length, 10);
  assert.equal(filterSelectedWorks('studio').length, 5);
  assert.equal(filterSelectedWorks('podcast').length, 2);
  assert.equal(AGENCY_CATALOG_SERVICES.length, 7);
  assert.equal(STUDIO_CATALOG_SERVICES.length, 4);
  assert.equal(TRAINING_CATALOG_SERVICES.length, 5);
  assert.equal(PODCAST_CATALOG_SERVICES.length, 3);
  assert.equal(ALL_CATALOG_SERVICES.length, 19);
  assert.deepEqual(
    TRAINING_CATALOG_SERVICES.map((s) => s.name.ar),
    [
      'دورة التعليق الصوتي',
      'دورة تصميم الغرافيك',
      'دورة التصوير',
      'دورة الستوري بورد',
      'دورة الموشن غرافيك',
    ],
  );
  for (const srv of ALL_CATALOG_SERVICES) {
    assert.ok(srv.coverImage.startsWith('/covers/') && srv.coverImage.endsWith('.jpg'));
    assert.equal(getCatalogServiceByRoutePath(srv.routePath)?.id, srv.id);
    assert.ok(srv.overview.ar.length >= 2 && srv.deliverables.length >= 3);
  }
  assert.equal(
    AGENCY_CATALOG_SERVICES[0].name.ar,
    'الأبحاث والاستراتيجيات التسويقية',
  );
  assert.equal(
    AGENCY_CATALOG_SERVICES[6].name.ar,
    'التسويق الميداني وتفعيل العلامات التجارية',
  );
  assert.equal(
    getCatalogServiceById('agency-branding')?.routePath,
    '/services/branding/',
  );
  assert.equal(CLIENT_TESTIMONIALS_CONTENT.kicker.ar, 'قصص نجاح');
  assert.deepEqual(
    CLIENT_TESTIMONIAL_ITEMS.map(item => item.youtubeId),
    ['T1F3bo_ykeY', 'mtAko1tqNXA', 'Hzo67TQ8kqY', 'Wfd4l8xd83Q'],
  );
  for (const item of CLIENT_TESTIMONIAL_ITEMS) {
    assert.equal(item.youtubeUrl, `https://youtube.com/shorts/${item.youtubeId}`);
  }
});

test('every Arabic mention of SIMAH uses kasra (سِمة) and About SIMAH matches official copy', () => {
  assert.equal(HERO_CONTENT.headline.ar, 'لكل علامة سِمة');
  assert.equal(HERO_CONTENT.primaryCta.ar, 'استكشف خدماتنا');
  assert.equal(HERO_CONTENT.secondaryCta.ar, 'شاهد أعمالنا');
  assert.equal(WHO_WE_ARE_CONTENT.kicker.ar, 'عن سِمة');
  assert.equal(
    WHO_WE_ARE_CONTENT.headline.ar,
    'نرى ما وراء العلامة.. لنصنع ما يميّزها.',
  );
  assert.equal(WHO_WE_ARE_CONTENT.discoverCta.ar, 'ناقش مشروعك معنا');
  assert.equal(SERVICES_SECTION_COPY.headline.ar, 'ما الذي تحتاجه علامتك اليوم؟');
  assert.equal(SIMAH_IN_NUMBERS_CONTENT.kickerLabel, 'سِمة بالأرقام');
  assert.equal(
    SIMAH_IN_NUMBERS_CONTENT.headline.ar,
    'وراء كل رقم… أثر يستحق أن يُروى',
  );
  assert.equal(SIMAH_IN_NUMBERS_CONTENT.items.length, 5);
  assert.equal(SIMAH_IN_NUMBERS_CONTENT.items[0].prefix, '+');
  assert.equal(SIMAH_IN_NUMBERS_CONTENT.items[0].targetValue, 9);
  assert.equal(SIMAH_IN_NUMBERS_CONTENT.items[0].headline.ar, 'سنوات من الخبرة');
  assert.equal(
    SIMAH_IN_NUMBERS_CONTENT.items[0].description.ar,
    'في التسويق وصناعة الحلول الإبداعية',
  );
  assert.equal(SIMAH_IN_NUMBERS_CONTENT.items[1].targetValue, 250);
  assert.equal(SIMAH_IN_NUMBERS_CONTENT.items[1].headline.ar, 'عميل');
  assert.equal(
    SIMAH_IN_NUMBERS_CONTENT.items[1].description.ar,
    'تجارب وشراكات عبر أسواق وقطاعات متنوعة',
  );
  assert.equal(SIMAH_IN_NUMBERS_CONTENT.items[1].headline.en, 'Clients');
  assert.equal(SIMAH_IN_NUMBERS_CONTENT.items[2].targetValue, 1500);
  assert.equal(SIMAH_IN_NUMBERS_CONTENT.items[2].headline.ar, 'مشروع');
  assert.equal(SIMAH_IN_NUMBERS_CONTENT.items[2].headline.en, 'Projects');
  assert.equal(SIMAH_IN_NUMBERS_CONTENT.items[3].targetValue, 30);
  assert.equal(SIMAH_IN_NUMBERS_CONTENT.items[3].headline.ar, 'قطاعاً');
  assert.equal(
    SIMAH_IN_NUMBERS_CONTENT.items[3].description.ar,
    'خبرات متنوعة تمنحنا فهماً أوسع للأسواق وطبيعة الأعمال',
  );
  assert.equal(SIMAH_IN_NUMBERS_CONTENT.items[4].targetValue, 25);
  assert.equal(SIMAH_IN_NUMBERS_CONTENT.items[4].headline.ar, 'متخصصاً');
  assert.equal(
    SIMAH_IN_NUMBERS_CONTENT.items[4].description.ar,
    'خبرات تجمع بين التفكير الاستراتيجي والتخطيط والتنفيذ',
  );

  assert.equal(FAQ_SECTION_CONTENT.kickerLabel, 'الأسئلة الشائعة');
  assert.equal(
    FAQ_SECTION_CONTENT.headline.ar,
    'قبل أن نبدأ… أسئلة تهمّك',
  );
  assert.equal(FAQ_SECTION_CONTENT.items.length, 8);
  assert.equal(
    FAQ_SECTION_CONTENT.items[0].question.ar,
    'ما الخدمات التي تقدمها وكالة سِمة؟',
  );
  assert.equal(
    FAQ_SECTION_CONTENT.items[7].question.ar,
    'هل تضمن سِمة تحقيق نتائج تسويقية محددة؟',
  );
  assert.equal(
    FAQ_SECTION_CONTENT.closingPrompt.ar,
    'عندك سؤال آخر؟',
  );
  assert.equal(FAQ_SECTION_CONTENT.closingCta.ar, 'خلينا نحكي');

  const serialized = JSON.stringify({
    SITE_NAV_ITEMS,
    HERO_CONTENT,
    WHO_WE_ARE_CONTENT,
    SIMAH_IN_NUMBERS_CONTENT,
    WORLD_NARRATIVES,
    ALL_CATALOG_SERVICES,
    SERVICES_SECTION_COPY,
    CLIENT_TESTIMONIALS_CONTENT,
    CLIENT_TESTIMONIAL_ITEMS,
    FAQ_SECTION_CONTENT,
    SIMAH_AGENCY_CONTACT,
    SIMAH_SOCIAL_LINKS,
    LETS_CREATE_COPY,
    FOOTER_CONTENT,
    PRIVACY_POLICY_CONTENT,
    WORLD_SPECS,
    SELECTED_WORKS_ITEMS,
    SELECTED_WORKS_EXHIBITION_COPY,
    WORKS_ARCHIVE_COPY,
  });
  assert.equal(
    serialized.includes('سمة'),
    false,
    'Found bare "سمة" without kasra — every mention must be "سِمة"',
  );
  assert.equal(
    serialized.includes('مستشار SIMAH AI'),
    false,
    'Must never reference مستشار SIMAH AI',
  );
  assert.equal(serialized.includes('سِمة'), true);
});

test('contact section & footer contain verified SIMAH direct channels, 4 official social links, and 4 division links without placeholders', () => {
  assert.equal(SIMAH_AGENCY_CONTACT.phoneDisplay, '+963 989 444 155');
  assert.equal(SIMAH_AGENCY_CONTACT.whatsappUrl, 'https://wa.me/963989444155');
  assert.equal(SIMAH_AGENCY_CONTACT.studioPhoneDisplay, '+963 989 444 177');
  assert.equal(
    SIMAH_AGENCY_CONTACT.studioWhatsappUrl,
    'https://wa.me/963989444177',
  );
  assert.equal(SIMAH_AGENCY_CONTACT.emailGeneral, 'info@simahagency.com');
  assert.equal(SIMAH_AGENCY_CONTACT.location.en, 'Damascus, Syria');
  assert.equal(SIMAH_AGENCY_CONTACT.location.ar, 'دمشق، سوريا');

  assert.deepEqual(
    SIMAH_SOCIAL_LINKS.map((item) => ({ id: item.id, url: item.url })),
    [
      {
        id: 'instagram-agency',
        url: 'https://www.instagram.com/simahagency/',
      },
      {
        id: 'instagram-studio',
        url: 'https://www.instagram.com/simah.studio_/',
      },
      {
        id: 'facebook',
        url: 'https://www.facebook.com/SimahAgency',
      },
      {
        id: 'youtube',
        url: 'https://www.youtube.com/@SimahAgency',
      },
    ],
  );

  assert.equal(
    LETS_CREATE_COPY.reviewBody.ar,
    'اختر واتساب أو البريد لفتح مسوّدة رسالتك في التطبيق، ثم اضغط على إرسال هناك. لم تُرسل الرسالة بعد.',
  );
  assert.equal(
    FOOTER_CONTENT.description.ar,
    'تجمع سِمة بين التسويق والتصوير والتدريب والبودكاست في دمشق.',
  );
  assert.equal(FOOTER_CONTENT.navLinks.length, 6);
  assert.equal(FOOTER_CONTENT.navLinks[5].id, 'careers');
  assert.equal(FOOTER_CONTENT.navLinks[5].target.href, '/careers/');
  assert.ok(!SITE_NAV_ITEMS.some(item => item.label.ar === 'التوظيف'));
  assert.deepEqual(
    FOOTER_CONTENT.divisionLinks.map((d) => d.label.ar),
    ['وكالة سِمة', 'استوديو سِمة', 'مركز سِمة للتدريب', 'بودكاست سِمة'],
  );
  assert.equal(
    FOOTER_CONTENT.copyright.ar,
    '© SIMAH AGENCY — جميع الحقوق محفوظة',
  );
  assert.equal(PRIVACY_POLICY_CONTENT.sections.length, 5);

  const collectValues = (val: unknown): string[] => {
    if (typeof val === 'string') return [val];
    if (Array.isArray(val)) return val.flatMap(collectValues);
    if (val && typeof val === 'object') {
      return Object.values(val).flatMap(collectValues);
    }
    return [];
  };
  const allCopyValues = collectValues({
    SIMAH_AGENCY_CONTACT,
    SIMAH_SOCIAL_LINKS,
    LETS_CREATE_COPY,
    FOOTER_CONTENT,
    PRIVACY_POLICY_CONTENT,
  }).join(' | ');
  assert.equal(
    /placeholder|نص تجريبي|قابلة للتحديث/i.test(allCopyValues),
    false,
  );
});

test('contact inquiry validator requires a contact method, and validates fields', () => {
  const invalid = validateContactInquiry({
    name: 'A',
    phone: '',
    email: 'not-an-email',
    organization: '',
    division: 'agency',
    brief: 'too short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name?.en);
  const inquiry = {name: 'سارة', phone: '', email: '', organization: '', division: 'agency', brief: 'أريد تطوير هوية علامتي التجارية'};
  assert.ok(validateContactInquiry(inquiry).errors.phone?.ar);
  assert.ok(validateContactInquiry({...inquiry, email: 'name@example.com'}).valid);
  assert.ok(validateContactInquiry({...inquiry, phone: '+٩٦٣ ٩٨٩ ٤٤٤ ١٥٥'}).valid);
  assert.ok(validateContactInquiry({...inquiry, phone: '۰۹۸۹۴۴۴۱۵۵'}).valid);
  assert.ok(!validateContactInquiry({...inquiry, phone: '999'}).valid);
  assert.ok(invalid.errors.email?.ar);
  assert.ok(invalid.errors.brief?.en);

  const validWithPhoneOnly = validateContactInquiry({
    name: 'Layla Al-Mansoor',
    phone: '+963 989 444 155',
    email: '',
    organization: 'Qaf Cultural Group',
    division: 'agency',
    brief: 'We need a brand strategy and visual identity refresh for Q3.',
  });
  assert.equal(validWithPhoneOnly.valid, true);
  assert.deepEqual(validWithPhoneOnly.errors, {});
});

test('scroll camera choreography interpolates smoothly and mirrors X cleanly for Arabic RTL', () => {
  assert.equal(SCROLL_CAMERA_KEYFRAMES[0].progress, 0);
  assert.equal(
    SCROLL_CAMERA_KEYFRAMES[SCROLL_CAMERA_KEYFRAMES.length - 1].progress,
    1,
  );

  const heroRig = evaluateScrollCameraRig(0, 'en');
  assert.equal(heroRig.veilOpacity, 0);
  assert.equal(heroRig.focusWorld, null);

  const midEn = evaluateScrollCameraRig(0.24, 'en');
  const midAr = evaluateScrollCameraRig(0.24, 'ar');
  assert.equal(midEn.position.x, midAr.position.x);
  assert.equal(midEn.position.y, midAr.position.y);
  assert.equal(midEn.position.z, midAr.position.z);

  const activeDivisionRig = evaluateScrollCameraRig(0.45, 'en', 'podcast');
  assert.equal(activeDivisionRig.focusWorld, 'podcast');
});

test('careers opens a standalone page exclusively through the footer', () => {
  const links = FOOTER_CONTENT.navLinks.filter(link => link.id === 'careers');
  assert.equal(links.length, 1);
  const page = pageFor(links[0].target.href);
  assert.equal(page.path, '/careers/');
  assert.equal(pageFor('/careers').path, page.path);
  assert.ok(page.title.includes('التوظيف'));
  assert.ok(SITE_NAV_ITEMS.every(item => item.label.ar !== links[0].label.ar));
});

test('home camera follows the nearest perimeter route and retraces it on reverse scroll', () => {
  const stops = SCROLL_CAMERA_KEYFRAMES.map(({ progress }, i) => ({ y: i * 480, progress }));
  assert.deepEqual(WORLD_ROUTE, ['agency', 'training', 'podcast', 'studio']);
  const rig = (y: number) => evaluateScrollCameraRig(progressAtScroll(stops, y), 'ar');
  assert.equal(progressAtScroll(stops, -10), 0);
  assert.equal(progressAtScroll(stops, 5000), 1);
  WORLD_ROUTE.forEach((id, i) => {
    const y = (4 + i) * 480;
    assert.equal(rig(y).focusWorld, id);
    assert.equal(rig(y).chapterBlend, 1);
    assert.ok(rig(y).stackedTarget);
  });
  const samples = Array.from({length: 193}, (_, i) => 1680 + 10 * i);
  const forward = samples.map(rig);
  assert.deepEqual(samples.slice().reverse().map(rig).reverse(), forward);
  for (let i = 1; i < forward.length; i++) {
    for (const key of ['position', 'target', 'stackedTarget'] as const) {
      const a = forward[i - 1][key]!, b = forward[i][key]!;
      assert.ok(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 0.6);
    }
  }
});

test('the last logo stays in view while the studio card crosses the phone viewport', () => {
  const stops = homeScrollStops(
    {top: 714, height: 492}, {top: 1205, height: 1408},
    [3079, 3652, 4224, 4767].map((top, i) => ({top, height: [266, 266, 236, 324][i]})),
    {top: 2613, height: 2613}, 8275, 9797, 713, true,
  );
  for (const y of [4460, 4503, 4640, 4503, 4460]) {
    assert.equal(evaluateScrollCameraRig(progressAtScroll(stops, y), 'ar').focusWorld, 'studio');
  }
  assert.equal(evaluateScrollCameraRig(progressAtScroll(stops, 5312), 'ar').focusWorld, null);
});
