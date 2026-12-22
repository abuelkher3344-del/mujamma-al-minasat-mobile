import {
  AccountProfile,
  AspectRatio,
  ContentCategory,
  ContentDialect,
  ContentLength,
  ContentType,
  HashtagSet,
  PostRecord,
  PostTemplate,
  ScriptTone,
  TargetAudience,
} from '../types';

export interface SelectMeta<T extends string> {
  id: T;
  label: string;
  description: string;
  badge?: string;
}

export const CONTENT_TYPE_OPTIONS: SelectMeta<ContentType>[] = [
  {
    id: 'long_video',
    label: 'فيديو طويل',
    description: 'حلقات يوتيوب الكاملة وشروحات فيسبوك ولينكدإن',
    badge: '16:9',
  },
  {
    id: 'short_reel',
    label: 'ريلز وشورتس',
    description: 'مقاطع عمودية سريعة لـ TikTok وReels وShorts وSpotlight',
    badge: '9:16',
  },
  {
    id: 'image',
    label: 'صورة مفردة',
    description: 'تصميم بصري أو بنر مع تعليق مخصص',
    badge: '1:1 / 4:5',
  },
  {
    id: 'carousel',
    label: 'كاروسيل (شرائح)',
    description: 'ألبوم صور متسلسل لإنستغرام وتيك توك ولينكدإن',
    badge: 'متعدد',
  },
  {
    id: 'text',
    label: 'منشور نصي / ثريد',
    description: 'محتوى فكري أو نقاشي سريع لـ X وثريدز ولينكدإن وواتساب',
    badge: 'نصي',
  },
  {
    id: 'link',
    label: 'مشاركة رابط',
    description: 'مقال أو منتج مع معاينة رابط واضحة',
    badge: 'رابط',
  },
  {
    id: 'story',
    label: 'ستوري (قصة)',
    description: 'قصص عمودية 24 ساعة لإنستغرام وفيسبوك وسناب شات وتيك توك',
    badge: '9:16',
  },
  {
    id: 'thread',
    label: 'ثريد متسلسل',
    description: 'سلسلة منشورات مترابطة لـ X وثريدز وبلوسكاي',
    badge: 'متسلسل',
  },
  {
    id: 'article',
    label: 'مقال',
    description: 'مقال طويل للمدونة أو لينكدإن مع صورة غلاف',
    badge: 'طويل',
  },
];

export const SCRIPT_TONE_OPTIONS: SelectMeta<ScriptTone>[] = [
  {
    id: 'professional',
    label: 'احترافي',
    description: 'أسلوب رصين وموثوق يناسب العلامات التجارية ولينكدإن',
  },
  {
    id: 'energetic',
    label: 'مشوق وحماسي',
    description: 'إيقاع سريع جذاب يخطف الانتباه في أول 3 ثوانٍ',
  },
  {
    id: 'educational',
    label: 'تعليمي مبسط',
    description: 'خطوات عملية واضحة تزيد الحفظ والمشاركة',
  },
  {
    id: 'storytelling',
    label: 'قصصي درامي',
    description: 'سرد مشوّق يبني ارتباطاً عاطفياً عميقاً مع الجمهور',
  },
  {
    id: 'marketing',
    label: 'تسويقي بيعي',
    description: 'يركز على القيمة وحل المشكلة ودعوة الشراء أو الاشتراك',
  },
  {
    id: 'modern_youth',
    label: 'شبابي عصري',
    description: 'لغة حيوية خفيفة قريبة من جمهور تيك توك وريلز وثريدز',
  },
];

export const CONTENT_LENGTH_OPTIONS: SelectMeta<ContentLength>[] = [
  { id: '15s', label: '15 ثانية', description: 'خاطف وسريع مثالي للهوك والقصص', badge: '~35 كلمة' },
  { id: '30s', label: '30 ثانية', description: 'قياسي لـ Reels وShorts وتيك توك', badge: '~70 كلمة' },
  { id: '60s', label: '60 ثانية', description: 'دقيقة كاملة مركزة عالية الإكمال', badge: '~135 كلمة' },
  { id: '3m', label: '3 دقائق', description: 'شرح عميق متوسط الطول لليوتيوب وفيسبوك', badge: '~400 كلمة' },
  { id: '5m', label: '5 دقائق', description: 'حلقة متكاملة بتفاصيل وأمثلة تطبيقية', badge: '~680 كلمة' },
  { id: '10m', label: '10 دقائق', description: 'محتوى موسّع وموثّق ليوتيوب والبودكاست', badge: '~1,350 كلمة' },
  { id: '15m', label: '15 دقيقة', description: 'حلقة مطوّلة شاملة بفصول متدرجة', badge: '~2,000 كلمة' },
];

export const TARGET_AUDIENCE_OPTIONS: SelectMeta<TargetAudience>[] = [
  { id: 'entrepreneurs', label: 'رواد الأعمال وأصحاب المشاريع', description: 'يركز على العائد، النمو، والكفاءة التشغيلية' },
  { id: 'shoppers', label: 'المتسوقون والعملاء', description: 'يركز على الفوائد، العروض، وسهولة الشراء' },
  { id: 'students', label: 'الطلاب والمتعلمون', description: 'يركز على التبسيط، الأمثلة، والخطوات العملية' },
  { id: 'creators', label: 'صناع المحتوى والمسوقون', description: 'يركز على الانتشار، الخوارزميات، والأدوات' },
  { id: 'general_gulf_arab', label: 'جمهور عام عربي', description: 'خطاب دافئ شامل يناسب مختلف الفئات' },
];

export const CONTENT_DIALECT_OPTIONS: SelectMeta<ContentDialect>[] = [
  { id: 'narrative_story', label: 'صوت قصصي سردي', description: 'سرد مشوّق ينقل الفكرة كحكاية متماسكة وجذابة', badge: 'سردي' },
  { id: 'documentary_vo', label: 'تعليق وثائقي', description: 'أسلوب معرفي رصين ومشبع بالتفاصيل والتحليل', badge: 'وثائقي' },
  { id: 'calm_voice', label: 'صوت هادئ', description: 'إيقاع مريح متزن يناسب الشروحات والتأملات', badge: 'هادئ' },
  { id: 'reverent_voice', label: 'أصوات خاشعة', description: 'نبرة روحانية مؤثرة ووقورة للمحتوى الإيماني والهادئ', badge: 'خاشع' },
  { id: 'energetic_delivery', label: 'إلقاء حماسي', description: 'طاقة عالية وسرعة إيقاع تخطف الانتباه فوراً', badge: 'حماسي' },
  { id: 'modern_arabic', label: 'عربي فصيح', description: 'عربية فصحى معاصرة واضحة ومفهومة لكل الجمهور', badge: 'فصيح' },
];

export const ASPECT_RATIO_OPTIONS: SelectMeta<AspectRatio>[] = [
  { id: '9:16', label: '9:16 (ريلز / شورتس / تيك توك)', description: 'ملء الشاشة للهواتف ومنصات الفيديو القصير', badge: '1080×1920' },
  { id: '16:9', label: '16:9 (يوتيوب / عرض أفقي)', description: 'المقاس القياسي لفيديوهات يوتيوب والعرض الأفقي', badge: '1920×1080' },
  { id: '1:1', label: '1:1 (منشور مربع)', description: 'ممتاز للكاروسيل والمنشورات السريعة', badge: '1080×1080' },
  { id: '4:5', label: '4:5 (إنستغرام رأسي)', description: 'يأخذ أكبر مساحة في تغذية إنستغرام ولينكدإن', badge: '1080×1350' },
  { id: '4:3', label: '4:3 (عرض كلاسيكي)', description: 'مقاس متوازن للعروض التقديمية والمقالات المصوّرة', badge: '1440×1080' },
  { id: '21:9', label: '21:9 (سينمائي)', description: 'إطار عريض سينمائي للمقاطع المميزة والبانرات', badge: '2560×1080' },
  { id: 'youtube_cover', label: 'غلاف يوتيوب (YouTube Cover)', description: 'قالب بانر رسمي لقنوات يوتيوب بجودة عالية', badge: '2560×1440' },
  { id: 'social_cover', label: 'غلاف فيسبوك / لينكدإن', description: 'قالب عريض مهيأ لصفحات فيسبوك ولينكدإن', badge: '1584×396' },
];

export const CONTENT_CATEGORY_OPTIONS: SelectMeta<ContentCategory>[] = [
  { id: 'tech_ai', label: 'تقنية وذكاء اصطناعي', description: 'شروحات أدوات، تطبيقات، وتطورات تقنية' },
  { id: 'marketing_sales', label: 'تسويق ومبيعات', description: 'استراتيجيات نمو وجذب العملاء' },
  { id: 'education', label: 'تعليم وتطوير مهارات', description: 'دروس مركزة ونصائح عملية' },
  { id: 'ecommerce', label: 'تجارة إلكترونية وعروض', description: 'إطلاق منتجات وعروض موسمية' },
  { id: 'lifestyle', label: 'أسلوب حياة وإلهام', description: 'قصص وتجارب يومية ملهمة' },
  { id: 'news_trends', label: 'أخبار وترند', description: 'تغطيات سريعة للأحداث الرائجة' },
];

export const CTA_TEMPLATE_OPTIONS: { id: string; label: string; description: string; text: string }[] = [
  {
    id: 'cta-save',
    label: 'دعوة للحفظ والمشاركة',
    description: 'ترفع إشارات الخوارزميات في إنستغرام وتيك توك',
    text: '📌 احفظ هذا المنشور للعودة إليه لاحقاً، وشاركه مع صديق يحتاجه اليوم!',
  },
  {
    id: 'cta-comment',
    label: 'دعوة للنقاش في التعليقات',
    description: 'تزيد التعليقات والتفاعل الفوري',
    text: '💬 شاركنا رأيك في التعليقات: ما أكثر نقطة أثارت اهتمامك؟',
  },
  {
    id: 'cta-link',
    label: 'دعوة لزيارة الرابط أو المتجر',
    description: 'تحوّل المشاهدين نحو موقعك أو عرضك',
    text: '🚀 ابدأ الآن عبر الرابط المرفق واستفد من المزايا فوراً!',
  },
  {
    id: 'cta-follow',
    label: 'دعوة للاشتراك والمتابعة',
    description: 'تنمّي قاعدة المتابعين عبر كل المنصات',
    text: '🔔 تابع الحساب وفعّل التنبيهات ليصلك المحتوى الجديد أولاً بأول.',
  },
  {
    id: 'cta-dm',
    label: 'دعوة لإرسال كلمة مفتاحية',
    description: 'ممتازة لأتمتة الرسائل في إنستغرام وواتساب',
    text: '📩 اكتب كلمة "تفاصيل" في التعليقات لنرسل لك الدليل الكامل مباشرة.',
  },
];

export function getBestTimePresets(): { id: string; label: string; description: string; badge: string; getIsoLocal: () => string }[] {
  const makeFuture = (daysAhead: number, hour: number, minute = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    d.setHours(hour, minute, 0, 0);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  };

  return [
    { id: 'peak-evening', label: 'ذروة المساء (8:00 م)', description: 'أعلى تفاعل على تيك توك وإنستغرام ويوتيوب', badge: 'موصى به', getIsoLocal: () => makeFuture(1, 20, 0) },
    { id: 'peak-afternoon', label: 'وقت العصر (4:30 م)', description: 'ممتاز لمحتوى يوتيوب وفيسبوك وتيليجرام', badge: 'تفاعل ثابت', getIsoLocal: () => makeFuture(1, 16, 30) },
    { id: 'peak-morning', label: 'صباح الأعمال (9:30 ص)', description: 'مثالي للينكدإن وX ورواد الأعمال', badge: 'B2B', getIsoLocal: () => makeFuture(1, 9, 30) },
    { id: 'peak-weekend', label: 'نهاية الأسبوع (9:00 م)', description: 'مثالي للفيديوهات الطويلة والقصص', badge: 'أسبوعي', getIsoLocal: () => makeFuture(3, 21, 0) },
  ];
}

export const DEFAULT_HASHTAG_SETS: HashtagSet[] = [
  {
    id: 'hs-tech',
    name: 'تقنية وذكاء اصطناعي',
    category: 'تقنية',
    tags: ['#الذكاء_الاصطناعي', '#تقنية', '#أدوات_رقمية', '#إنتاجية', '#تطوير_الذات'],
  },
  {
    id: 'hs-marketing',
    name: 'تسويق وصناعة المحتوى',
    category: 'تسويق',
    tags: ['#صناعة_المحتوى', '#تسويق_رقمي', '#ريادة_الأعمال', '#نمو_الحسابات', '#سوشيال_ميديا'],
  },
  {
    id: 'hs-education',
    name: 'تعليم وشروحات سريعة',
    category: 'تعليم',
    tags: ['#تعلم_بذكاء', '#شروحات', '#نصائح_يومية', '#مهارات_المستقبل', '#معرفة'],
  },
  {
    id: 'hs-ecommerce',
    name: 'إطلاق منتج وعروض',
    category: 'تجارة',
    tags: ['#إطلاق_جديد', '#جودة_عالية', '#تجارة_إلكترونية', '#عروض_خاصة', '#تسوق_الآن'],
  },
  {
    id: 'hs-story',
    name: 'قصص وبودكاست',
    category: 'إلهام',
    tags: ['#بودكاست_عربي', '#قصة_نجاح', '#إلهام', '#تجربة_واقعية', '#محتوى_هادف'],
  },
];

export const DEFAULT_POST_TEMPLATES: PostTemplate[] = [
  {
    id: 'tpl-product-launch',
    name: 'قالب إطلاق ميزة أو منتج جديد',
    category: 'تسويق',
    contentType: 'short_reel',
    tone: 'marketing',
    aspectRatio: '9:16',
    title: 'أخيراً وصل التحديث الذي طلبه الجميع 🚀',
    caption:
      'بعد أسابيع من العمل المتواصل، نكشف اليوم عن النسخة الجديدة المصممة لتوفير نصف وقتك اليومي.\n\nأبرز 3 مزايا ستحصل عليها فوراً:\n1️⃣ سرعة إنجاز مضاعفة بواجهة عربية صافية\n2️⃣ جدولة ونشر متزامن لجميع حساباتك\n3️⃣ تقارير أداء واضحة في شاشة واحدة',
    cta: 'جرّب النسخة الآن وأخبرنا بأكثر ميزة أعجبتك في التعليقات!',
    suggestedPlatforms: ['youtube', 'instagram', 'tiktok', 'facebook', 'threads'],
    tags: ['#إطلاق_جديد', '#إنتاجية', '#صناعة_المحتوى'],
  },
  {
    id: 'tpl-quick-tutorial',
    name: 'قالب فيديو تعليمي في 60 ثانية',
    category: 'تعليم',
    contentType: 'long_video',
    tone: 'educational',
    aspectRatio: '16:9',
    title: '3 أخطاء تمنع انتشار محتواك (وكيف تصلحها اليوم)',
    caption:
      'في هذا الشرح العملي نستعرض أهم 3 أخطاء يقع فيها صناع المحتوى عند النشر المتعدد، مع خطوات تطبيقية سريعة لرفع معدل المشاهدات والاحتفاظ بالجمهور.',
    cta: 'احفظ المنشور للعودة إليه لاحقاً وشاركه مع صديق مهتم.',
    suggestedPlatforms: ['youtube', 'facebook', 'telegram', 'linkedin'],
    tags: ['#شروحات', '#صناعة_المحتوى', '#نمو_الحسابات'],
  },
  {
    id: 'tpl-carousel-tips',
    name: 'قالب كاروسيل خطوات متسلسلة',
    category: 'إنستغرام',
    contentType: 'carousel',
    tone: 'professional',
    aspectRatio: '4:5',
    title: 'خارطة النشر الأسبوعي الذكي لـ 11 منصة',
    caption:
      'اسحب الشرائح لاكتشاف كيف توزع فكرة واحدة على مدار الأسبوع بدون إرهاق:\n• السبت: فيديو رئيسي عميق\n• الإثنين: مقطع ريلز مركز\n• الأربعاء: كاروسيل تلخيصي\n• الجمعة: سؤال تفاعلي للجمهور',
    cta: 'أي يوم تفضل فيه النشر عادة؟ شاركنا جدولك!',
    suggestedPlatforms: ['instagram', 'facebook', 'tiktok', 'linkedin'],
    tags: ['#تسويق_رقمي', '#سوشيال_ميديا', '#تنظيم_الوقت'],
  },
  {
    id: 'tpl-story-post',
    name: 'قالب منشور قصصي ملهم',
    category: 'تفاعل',
    contentType: 'text',
    tone: 'storytelling',
    aspectRatio: '1:1',
    title: 'الدرس الأهم بعد نشر 100 حلقة متواصلة',
    caption:
      'عندما بدأنا لم تكن الأدوات مثالية ولا التفاعل فورياً، لكن الالتزام بالتحسين البسيط كل أسبوع صنع الفارق الحقيقي.\n\nالاستمرارية الهادئة تتفوق دائماً على الحماس المؤقت.',
    cta: 'ما العادة التي تتمنى الاستمرار عليها هذا الشهر؟',
    suggestedPlatforms: ['facebook', 'x', 'threads', 'telegram', 'whatsapp'],
    tags: ['#قصة_نجاح', '#إلهام', '#محتوى_هادف'],
  },
];

export const SANDBOX_SAMPLE_COVERS: { id: string; label: string; url: string; ratio: AspectRatio }[] = [
  {
    id: 'cover-navy-studio',
    label: 'استوديو سليت وزمردي 16:9',
    ratio: '16:9',
    url:
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="55%" stop-color="#115e59"/><stop offset="100%" stop-color="#10b981"/></linearGradient></defs><rect width="1280" height="720" fill="url(#g)"/><circle cx="1050" cy="140" r="210" fill="#2dd4bf" fill-opacity="0.16"/><circle cx="220" cy="600" r="240" fill="#34d399" fill-opacity="0.14"/><rect x="110" y="130" width="1060" height="460" rx="38" fill="#FFFFFF" fill-opacity="0.06" stroke="#34d399" stroke-opacity="0.34" stroke-width="2"/><text x="640" y="340" text-anchor="middle" fill="#F8FAFC" font-family="Cairo, sans-serif" font-size="62" font-weight="700">مجمع المنصات Studio Pro</text><text x="640" y="425" text-anchor="middle" fill="#A7F3D0" font-family="Tajawal, sans-serif" font-size="34">نشر موحد • 14 منصة • ذكاء اصطناعي متكامل</text></svg>`,
      ),
  },
  {
    id: 'cover-vertical-reel',
    label: 'غلاف ريلز وشورتس عمودي 9:16',
    ratio: '9:16',
    url:
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 1280"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="55%" stop-color="#0f766e"/><stop offset="100%" stop-color="#10b981"/></linearGradient></defs><rect width="720" height="1280" fill="url(#g)"/><circle cx="360" cy="480" r="220" fill="#34d399" fill-opacity="0.18"/><rect x="70" y="380" width="580" height="420" rx="44" fill="#FFFFFF" fill-opacity="0.08" stroke="#34d399" stroke-opacity="0.34" stroke-width="2"/><text x="360" y="565" text-anchor="middle" fill="#FFFFFF" font-family="Cairo, sans-serif" font-size="54" font-weight="700">3 أسرار للنمو السريع</text><text x="360" y="645" text-anchor="middle" fill="#A7F3D0" font-family="Tajawal, sans-serif" font-size="30">في 45 ثانية فقط</text></svg>`,
      ),
  },
  {
    id: 'cover-square-carousel',
    label: 'غلاف كاروسيل 1:1 / 4:5',
    ratio: '4:5',
    url:
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1125"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#065f46"/></linearGradient></defs><rect width="900" height="1125" fill="url(#g)"/><rect x="64" y="64" width="772" height="997" rx="48" fill="#0f172a" fill-opacity="0.55" stroke="#34d399" stroke-opacity="0.38" stroke-width="2"/><circle cx="720" cy="200" r="140" fill="#34d399" fill-opacity="0.2"/><text x="450" y="520" text-anchor="middle" fill="#F8FAFC" font-family="Cairo, sans-serif" font-size="54" font-weight="700">دليل المحتوى المتكامل</text><text x="450" y="605" text-anchor="middle" fill="#A7F3D0" font-family="Tajawal, sans-serif" font-size="32">اسحب لليمين لقراءة الخطوات</text></svg>`,
      ),
  },
];

export const INITIAL_ACCOUNTS: AccountProfile[] = [
  {
    id: 'acc-main-workspace',
    name: 'مساحة العمل الرئيسية',
    handle: '@workspace',
    role: 'الحساب الأساسي لإدارة المنصات',
    avatarInitials: 'م',
    accentColor: '#10B981',
    connectedPlatforms: [],
    followersCount: 0,
    monthlyViews: 0,
  },
];

function isoRelativeDays(daysOffset: number, hour = 18, minute = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

export function createInitialPosts(): PostRecord[] {
  return [
    {
      id: 'post-seed-1',
      accountId: 'acc-main-workspace',
      title: 'منشور تجريبي 1 — فيديو تعليمي',
      caption:
        'في هذه الحلقة نشرح منهجية العمل الموحد لتحويل الفكرة الواحدة إلى فيديو يوتيوب، ومقطع ريلز، ومنشور تفاعلي متزامن مع الحفاظ على أعلى جودة.',
      contentType: 'long_video',
      category: 'tech_ai',
      tone: 'educational',
      aspectRatio: '16:9',
      media: [
        {
          id: 'm-seed-1',
          name: 'حلقة-النظام-الموحد.mp4',
          kind: 'video',
          url: SANDBOX_SAMPLE_COVERS[0].url,
          sizeLabel: '48.2 MB',
        },
      ],
      thumbnailUrl: SANDBOX_SAMPLE_COVERS[0].url,
      hashtags: ['#صناعة_المحتوى', '#إنتاجية', '#يوتيوب'],
      platforms: ['youtube', 'facebook', 'telegram', 'linkedin'],
      platformOverrides: {},
      mode: 'sandbox',
      status: 'published',
      publishedAt: isoRelativeDays(-2, 19, 30),
      createdAt: isoRelativeDays(-2, 18, 0),
      metrics: { views: 48200, likes: 3940, comments: 412, shares: 685 },
      deliveries: [
        {
          platform: 'youtube',
          status: 'published',
          formattedText: 'كيف تبني نظام نشر يومي لجميع منصاتك في 15 دقيقة فقط',
          externalUrl: 'https://youtube.com/watch?v=sandbox-demo-1',
          retryCount: 0,
          updatedAt: isoRelativeDays(-2, 19, 30),
        },
        {
          platform: 'facebook',
          status: 'published',
          formattedText: 'في هذه الحلقة نشرح منهجية العمل الموحد...',
          externalUrl: 'https://facebook.com/sandbox-demo-1',
          retryCount: 0,
          updatedAt: isoRelativeDays(-2, 19, 30),
        },
        {
          platform: 'telegram',
          status: 'published',
          formattedText: 'حلقة جديدة على القناة حول بناء نظام النشر اليومي',
          externalUrl: 'https://t.me/sandbox_demo/101',
          retryCount: 0,
          updatedAt: isoRelativeDays(-2, 19, 30),
        },
        {
          platform: 'linkedin',
          status: 'published',
          formattedText: 'كيف تبني نظام نشر يومي لفرق المحتوى الحديثة...',
          externalUrl: 'https://linkedin.com/feed/sandbox-1',
          retryCount: 0,
          updatedAt: isoRelativeDays(-2, 19, 30),
        },
      ],
    },
    {
      id: 'post-seed-2',
      accountId: 'acc-main-workspace',
      title: 'منشور تجريبي 2 — مقطع قصير مجدول',
      caption:
        'الخطاف البصري في أول 3 ثوانٍ هو سر تضاعف المشاهدات في TikTok وInstagram Reels. طبّق هذه القاعدة في الفيديو القادم!',
      contentType: 'short_reel',
      category: 'marketing_sales',
      tone: 'energetic',
      aspectRatio: '9:16',
      media: [
        {
          id: 'm-seed-2',
          name: 'ريلز-أسرار-الانتشار.mp4',
          kind: 'video',
          url: SANDBOX_SAMPLE_COVERS[1].url,
          sizeLabel: '14.6 MB',
        },
      ],
      thumbnailUrl: SANDBOX_SAMPLE_COVERS[1].url,
      hashtags: ['#ريلز', '#تيك_توك', '#نمو_الحسابات'],
      platforms: ['tiktok', 'instagram', 'youtube', 'facebook', 'threads'],
      platformOverrides: {},
      mode: 'sandbox',
      status: 'scheduled',
      scheduledFor: isoRelativeDays(2, 20, 0),
      createdAt: isoRelativeDays(-1, 14, 0),
      metrics: { views: 0, likes: 0, comments: 0, shares: 0 },
      deliveries: [
        { platform: 'tiktok', status: 'scheduled', formattedText: 'الخطاف البصري في أول 3 ثوانٍ...', retryCount: 0, updatedAt: isoRelativeDays(-1, 14, 0) },
        { platform: 'instagram', status: 'scheduled', formattedText: 'الخطاف البصري في أول 3 ثوانٍ...', retryCount: 0, updatedAt: isoRelativeDays(-1, 14, 0) },
        { platform: 'youtube', status: 'scheduled', formattedText: '3 أسرار تجعل المشاهد يكمل الفيديو للنهاية #Shorts', retryCount: 0, updatedAt: isoRelativeDays(-1, 14, 0) },
        { platform: 'facebook', status: 'scheduled', formattedText: '3 أسرار تجعل المشاهد يكمل الفيديو للنهاية', retryCount: 0, updatedAt: isoRelativeDays(-1, 14, 0) },
        { platform: 'threads', status: 'scheduled', formattedText: 'الخطاف البصري في أول 3 ثوانٍ هو سر تضاعف المشاهدات...', retryCount: 0, updatedAt: isoRelativeDays(-1, 14, 0) },
      ],
    },
    {
      id: 'post-seed-3',
      accountId: 'acc-main-workspace',
      title: 'منشور تجريبي 3 — بطاقات متسلسلة',
      caption:
        'كيف تحول فكرة رئيسية واحدة إلى جدول متكامل يغطي كل المنصات بدون ضغط أو تكرار ممل.',
      contentType: 'carousel',
      category: 'education',
      tone: 'professional',
      aspectRatio: '4:5',
      media: [
        { id: 'm-seed-3a', name: 'شريحة-1.png', kind: 'image', url: SANDBOX_SAMPLE_COVERS[2].url, sizeLabel: '1.2 MB' },
        { id: 'm-seed-3b', name: 'شريحة-2.png', kind: 'image', url: SANDBOX_SAMPLE_COVERS[0].url, sizeLabel: '1.1 MB' },
      ],
      thumbnailUrl: SANDBOX_SAMPLE_COVERS[2].url,
      hashtags: ['#كاروسيل', '#تسويق_رقمي', '#سوشيال_ميديا'],
      platforms: ['instagram', 'facebook', 'tiktok'],
      platformOverrides: {},
      mode: 'sandbox',
      status: 'failed',
      createdAt: isoRelativeDays(-1, 11, 20),
      metrics: { views: 14100, likes: 1120, comments: 89, shares: 164 },
      deliveries: [
        {
          platform: 'instagram',
          status: 'published',
          formattedText: 'كيف تحول فكرة رئيسية واحدة إلى جدول متكامل...',
          externalUrl: 'https://instagram.com/p/sandbox-demo-3',
          retryCount: 0,
          updatedAt: isoRelativeDays(-1, 11, 22),
        },
        {
          platform: 'facebook',
          status: 'published',
          formattedText: 'كيف تحول فكرة رئيسية واحدة إلى جدول متكامل...',
          externalUrl: 'https://facebook.com/sandbox-demo-3',
          retryCount: 0,
          updatedAt: isoRelativeDays(-1, 11, 22),
        },
        {
          platform: 'tiktok',
          status: 'failed',
          formattedText: 'كيف تحول فكرة رئيسية واحدة إلى جدول متكامل...',
          errorMessage: 'انتهت مهلة الاتصال المؤقتة بخادم TikTok Content API (504). جاهز لإعادة المحاولة الفورية.',
          retryCount: 1,
          updatedAt: isoRelativeDays(-1, 11, 23),
        },
      ],
    },
    {
      id: 'post-seed-4',
      accountId: 'acc-main-workspace',
      title: 'منشور تجريبي 4 — مشاركة رابط مجدول',
      caption:
        'مقال تفاعلي يجمع أفضل الأدوات المجانية والاحترافية لكتابة السكربت وتوليد الصور المصغرة بدقة عالية.',
      linkUrl: 'https://afaq.digital/ai-tools-2026',
      contentType: 'link',
      category: 'tech_ai',
      tone: 'marketing',
      aspectRatio: '16:9',
      media: [],
      thumbnailUrl: SANDBOX_SAMPLE_COVERS[0].url,
      hashtags: ['#الذكاء_الاصطناعي', '#أدوات_رقمية'],
      platforms: ['facebook', 'x', 'telegram', 'linkedin'],
      platformOverrides: {},
      mode: 'sandbox',
      status: 'scheduled',
      scheduledFor: isoRelativeDays(5, 17, 30),
      createdAt: isoRelativeDays(0, 9, 0),
      metrics: { views: 0, likes: 0, comments: 0, shares: 0 },
      deliveries: [
        { platform: 'facebook', status: 'scheduled', formattedText: 'ملخص أدوات الذكاء الاصطناعي لصناع المحتوى 2026', retryCount: 0, updatedAt: isoRelativeDays(0, 9, 0) },
        { platform: 'x', status: 'scheduled', formattedText: 'ملخص أدوات الذكاء الاصطناعي لصناع المحتوى 2026 #الذكاء_الاصطناعي', retryCount: 0, updatedAt: isoRelativeDays(0, 9, 0) },
        { platform: 'telegram', status: 'scheduled', formattedText: 'ملخص أدوات الذكاء الاصطناعي لصناع المحتوى 2026', retryCount: 0, updatedAt: isoRelativeDays(0, 9, 0) },
        { platform: 'linkedin', status: 'scheduled', formattedText: 'ملخص أدوات الذكاء الاصطناعي لصناع المحتوى 2026', retryCount: 0, updatedAt: isoRelativeDays(0, 9, 0) },
      ],
    },
    {
      id: 'post-seed-5',
      accountId: 'acc-main-workspace',
      title: 'منشور تجريبي 5 — حلقة منشورة',
      caption:
        'الدرس الافتتاحي للدورة الجديدة: كيف تصمم هوية بصرية متماسكة تجعل محتواك معروفاً من النظرة الأولى.',
      contentType: 'long_video',
      category: 'education',
      tone: 'educational',
      aspectRatio: '16:9',
      media: [
        { id: 'm-seed-5', name: 'الدرس-الأول.mp4', kind: 'video', url: SANDBOX_SAMPLE_COVERS[0].url, sizeLabel: '62.0 MB' },
      ],
      thumbnailUrl: SANDBOX_SAMPLE_COVERS[0].url,
      hashtags: ['#تعلم_بذكاء', '#تصميم', '#مهارات_المستقبل'],
      platforms: ['youtube', 'facebook', 'whatsapp'],
      platformOverrides: {},
      mode: 'sandbox',
      status: 'published',
      publishedAt: isoRelativeDays(-4, 16, 0),
      createdAt: isoRelativeDays(-4, 15, 20),
      metrics: { views: 22900, likes: 1850, comments: 204, shares: 310 },
      deliveries: [
        { platform: 'youtube', status: 'published', formattedText: 'مقدمة مسار احتراف التصميم والمونتاج السريع', externalUrl: 'https://youtube.com/watch?v=sandbox-academy-1', retryCount: 0, updatedAt: isoRelativeDays(-4, 16, 0) },
        { platform: 'facebook', status: 'published', formattedText: 'الدرس الافتتاحي للدورة الجديدة...', externalUrl: 'https://facebook.com/sandbox-academy-1', retryCount: 0, updatedAt: isoRelativeDays(-4, 16, 0) },
        { platform: 'whatsapp', status: 'published', formattedText: 'إشعار الدرس الافتتاحي للدورة الجديدة', externalUrl: 'https://whatsapp.com/channel/sandbox-1', retryCount: 0, updatedAt: isoRelativeDays(-4, 16, 0) },
      ],
    },
  ];
}
