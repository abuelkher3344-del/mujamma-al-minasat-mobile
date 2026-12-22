import { ContentType, PlatformCredentials, PlatformId, PlatformSettings, PlatformSpec } from '../types';

/** Display order used across the sidebar, publisher toggles, connections and settings. */
export const PLATFORM_ORDER: PlatformId[] = [
  'youtube',
  'facebook',
  'instagram',
  'tiktok',
  'x',
  'snapchat',
  'telegram',
  'whatsapp',
  'linkedin',
  'threads',
  'bluesky',
  'pinterest',
  'website',
  'gbp',
];

export const SHORT_VIDEO_PLATFORMS: PlatformId[] = ['youtube', 'tiktok', 'instagram', 'facebook', 'snapchat'];

export const FAST_SOCIAL_PLATFORMS: PlatformId[] = [
  'x',
  'telegram',
  'whatsapp',
  'threads',
  'bluesky',
  'linkedin',
  'pinterest',
];

/** Platforms that have their own dedicated sidebar entry (Meta & YouTube & Web are grouped workspaces). */
export const META_PLATFORMS: PlatformId[] = ['facebook', 'instagram'];
export const WEB_PLATFORMS: PlatformId[] = ['website', 'gbp'];

export const PLATFORM_SPECS: Record<PlatformId, PlatformSpec> = {
  youtube: {
    id: 'youtube',
    nameAr: 'يوتيوب',
    nameEn: 'YouTube',
    category: 'primary',
    group: 'video',
    apiLabel: 'YouTube Data API v3',
    oauthStandard: 'OAuth 2.0 + Google Identity',
    brandColor: '#FF0033',
    badgeBgClass: 'bg-rose-500/15 dark:bg-rose-500/20',
    badgeTextClass: 'text-rose-600 dark:text-rose-300',
    titleLimit: 100,
    captionLimit: 5000,
    hashtagLimit: 15,
    supportedContentTypes: ['long_video', 'short_reel', 'text'],
    recommendedRatios: ['16:9', '9:16'],
    requiresMediaForVideo: true,
    capabilitySummary: 'فيديوهات طويلة، Shorts، منشورات المجتمع، قوائم التشغيل والصور المصغرة',
    setupSteps: [
      'أنشئ مشروعاً في Google Cloud Console وفعّل YouTube Data API v3.',
      'أصدر OAuth 2.0 Client ID وAPI Key وأضف نطاق تطبيقك في Redirect URIs.',
      'ألصق Client ID وClient Secret وAPI Key هنا ثم اضغط اختبار الاتصال.',
    ],
  },
  facebook: {
    id: 'facebook',
    nameAr: 'فيسبوك',
    nameEn: 'Facebook',
    category: 'primary',
    group: 'social',
    apiLabel: 'Meta Graph API v21',
    oauthStandard: 'OAuth 2.0 + Page Token',
    brandColor: '#1877F2',
    badgeBgClass: 'bg-blue-500/15 dark:bg-blue-500/20',
    badgeTextClass: 'text-blue-600 dark:text-blue-300',
    titleLimit: 120,
    captionLimit: 63206,
    hashtagLimit: 12,
    supportedContentTypes: ['text', 'image', 'carousel', 'short_reel', 'long_video', 'story', 'link'],
    recommendedRatios: ['16:9', '9:16', '4:5', '1:1'],
    requiresMediaForVideo: true,
    capabilitySummary: 'الصفحات، الريلز، القصص، الفيديو الطويل، الصور، النصوص والروابط + Messenger',
    setupSteps: [
      'أنشئ تطبيق Business في Meta for Developers وأضف Facebook Login.',
      'استخرج Page Access Token طويل الأمد بصلاحية pages_manage_posts و pages_messaging.',
      'أدخل App ID وPage ID وAccess Token لحساب الصفحة النشط.',
    ],
  },
  instagram: {
    id: 'instagram',
    nameAr: 'إنستغرام',
    nameEn: 'Instagram',
    category: 'primary',
    group: 'social',
    apiLabel: 'Instagram Graph API',
    oauthStandard: 'OAuth 2.0 + Business Account',
    brandColor: '#E1306C',
    brandGradient: 'linear-gradient(45deg, #F58529 0%, #DD2A7B 45%, #8134AF 75%, #515BD4 100%)',
    badgeBgClass: 'bg-pink-500/15 dark:bg-pink-500/20',
    badgeTextClass: 'text-pink-600 dark:text-pink-300',
    titleLimit: 100,
    captionLimit: 2200,
    hashtagLimit: 30,
    supportedContentTypes: ['short_reel', 'image', 'carousel', 'story'],
    recommendedRatios: ['9:16', '4:5', '1:1'],
    requiresMediaForVideo: true,
    capabilitySummary: 'الريلز، القصص، الصور، والكاروسيل حتى 10 شرائح + رسائل Direct',
    setupSteps: [
      'حوّل حساب إنستغرام إلى Business أو Creator واربطه بصفحة فيسبوك.',
      'أضف Instagram Graph API في Meta for Developers واستخرج Instagram Business ID.',
      'أدخل Meta App ID والـ Access Token بصلاحية instagram_content_publish.',
    ],
  },
  tiktok: {
    id: 'tiktok',
    nameAr: 'تيك توك',
    nameEn: 'TikTok',
    category: 'primary',
    group: 'video',
    apiLabel: 'TikTok Content Posting API',
    oauthStandard: 'OAuth 2.0 PKCE',
    brandColor: '#111111',
    brandGradient: 'linear-gradient(135deg, #25F4EE 0%, #111111 45%, #111111 55%, #FE2C55 100%)',
    badgeBgClass: 'bg-cyan-500/15 dark:bg-cyan-500/20',
    badgeTextClass: 'text-cyan-700 dark:text-cyan-300',
    titleLimit: 90,
    captionLimit: 2200,
    hashtagLimit: 10,
    supportedContentTypes: ['short_reel', 'carousel', 'image', 'story'],
    recommendedRatios: ['9:16', '1:1', '4:5'],
    requiresMediaForVideo: true,
    capabilitySummary: 'حساب شخصي وتجاري: فيديوهات قصيرة، معارض صور، وقصص سريعة الانتشار',
    setupSteps: [
      'افتح TikTok for Developers وأنشئ تطبيقاً جديداً مع Content Posting API.',
      'فعّل صلاحيات video.publish وvideo.upload واحصل على الموافقة.',
      'انسخ Client Key وClient Secret وأضفهما في حقول تيك توك.',
    ],
  },
  x: {
    id: 'x',
    nameAr: 'إكس',
    nameEn: 'X (Twitter)',
    category: 'extensible',
    group: 'social',
    apiLabel: 'X API v2',
    oauthStandard: 'OAuth 2.0 User Context',
    brandColor: '#0F1419',
    badgeBgClass: 'bg-slate-500/15 dark:bg-slate-400/20',
    badgeTextClass: 'text-slate-700 dark:text-slate-200',
    titleLimit: 80,
    captionLimit: 280,
    hashtagLimit: 4,
    supportedContentTypes: ['text', 'thread', 'image', 'short_reel', 'link'],
    recommendedRatios: ['16:9', '1:1', '4:5'],
    requiresMediaForVideo: false,
    capabilitySummary: 'تغريدات، ثريدات متسلسلة، صور، فيديو، وروابط بحد 280 حرفاً',
    setupSteps: [
      'افتح X Developer Portal وأنشئ مشروعاً مع تفعيل User Authentication Read & Write.',
      'انسخ OAuth 2.0 Client ID وUser Access / Bearer Token.',
      'ألصق البيانات واضغط اختبار الاتصال للتحقق الفوري.',
    ],
  },
  snapchat: {
    id: 'snapchat',
    nameAr: 'سناب شات',
    nameEn: 'Snapchat',
    category: 'extensible',
    group: 'video',
    apiLabel: 'Snapchat Public Profile API',
    oauthStandard: 'OAuth 2.0',
    brandColor: '#FFFC00',
    badgeBgClass: 'bg-amber-500/15 dark:bg-amber-400/20',
    badgeTextClass: 'text-amber-700 dark:text-amber-300',
    titleLimit: 60,
    captionLimit: 250,
    hashtagLimit: 5,
    supportedContentTypes: ['short_reel', 'story', 'image'],
    recommendedRatios: ['9:16'],
    requiresMediaForVideo: true,
    capabilitySummary: 'Spotlight، القصص العامة، واللقطات العمودية بمقاس 9:16',
    setupSteps: [
      'ادخل إلى Snap Kit Developer Portal وأنشئ تطبيقاً لصلاحيات Public Profile.',
      'فعّل نشر المحتوى العمودي 9:16 واستخرج Client ID وAccess Token.',
      'أدخل المعرفات هنا واربط رابط ملفك العام في سناب شات.',
    ],
  },
  telegram: {
    id: 'telegram',
    nameAr: 'تيليجرام',
    nameEn: 'Telegram',
    category: 'extensible',
    group: 'messaging',
    apiLabel: 'Telegram Bot API',
    oauthStandard: 'Bot Token + Channel ID',
    brandColor: '#26A5E4',
    badgeBgClass: 'bg-sky-500/15 dark:bg-sky-500/20',
    badgeTextClass: 'text-sky-600 dark:text-sky-300',
    titleLimit: 120,
    captionLimit: 4096,
    hashtagLimit: 10,
    supportedContentTypes: ['text', 'image', 'carousel', 'short_reel', 'long_video', 'link'],
    recommendedRatios: ['16:9', '9:16', '1:1', '4:5'],
    requiresMediaForVideo: false,
    capabilitySummary: 'بث فوري للقنوات والمجموعات عبر البوت مع دعم النصوص والوسائط والروابط',
    setupSteps: [
      'افتح @BotFather في تيليجرام وأنشئ بوتاً جديداً بالأمر /newbot.',
      'أضف البوت كمشرف (Admin) داخل قناتك بصلاحية النشر.',
      'ألصق Bot Token ومعرّف القناة (@channel أو -100...) في البطاقة.',
    ],
  },
  whatsapp: {
    id: 'whatsapp',
    nameAr: 'واتساب',
    nameEn: 'WhatsApp Business',
    category: 'extensible',
    group: 'messaging',
    apiLabel: 'WhatsApp Cloud API',
    oauthStandard: 'Meta System User Token',
    brandColor: '#25D366',
    badgeBgClass: 'bg-emerald-500/15 dark:bg-emerald-500/20',
    badgeTextClass: 'text-emerald-700 dark:text-emerald-300',
    titleLimit: 90,
    captionLimit: 1024,
    hashtagLimit: 5,
    supportedContentTypes: ['text', 'image', 'short_reel', 'link'],
    recommendedRatios: ['1:1', '9:16', '16:9'],
    requiresMediaForVideo: false,
    capabilitySummary: 'القنوات وواتساب الأعمال: تحديثات، رسائل عملاء، وقوالب معتمدة',
    setupSteps: [
      'من لوحة Meta Business فعّل منتج WhatsApp Cloud API.',
      'انسخ Phone Number ID / Channel ID وPermanent System Access Token.',
      'أدخل البيانات ثم اختبر الجاهزية قبل تفعيل الإرسال الفعلي.',
    ],
  },
  linkedin: {
    id: 'linkedin',
    nameAr: 'لينكدإن',
    nameEn: 'LinkedIn',
    category: 'extensible',
    group: 'social',
    apiLabel: 'LinkedIn Marketing API',
    oauthStandard: 'OAuth 2.0 + w_member_social',
    brandColor: '#0A66C2',
    badgeBgClass: 'bg-sky-600/15 dark:bg-sky-500/20',
    badgeTextClass: 'text-sky-700 dark:text-sky-300',
    titleLimit: 120,
    captionLimit: 3000,
    hashtagLimit: 6,
    supportedContentTypes: ['text', 'image', 'carousel', 'long_video', 'article', 'link'],
    recommendedRatios: ['16:9', '1:1', '4:5'],
    requiresMediaForVideo: false,
    capabilitySummary: 'منشورات ومقالات احترافية للملفات الشخصية وصفحات الشركات',
    setupSteps: [
      'أنشئ تطبيقاً في LinkedIn Developer Portal واطلب صلاحية Share on LinkedIn.',
      'احصل على Client ID وOAuth Access Token بصلاحية w_member_social.',
      'أضف رابط ملفك أو صفحتك في لينكدإن مع مفاتيح الربط.',
    ],
  },
  threads: {
    id: 'threads',
    nameAr: 'ثريدز',
    nameEn: 'Threads',
    category: 'extensible',
    group: 'social',
    apiLabel: 'Threads Publishing API',
    oauthStandard: 'OAuth 2.0 + threads_content_publish',
    brandColor: '#000000',
    badgeBgClass: 'bg-purple-500/15 dark:bg-purple-500/20',
    badgeTextClass: 'text-purple-700 dark:text-purple-300',
    titleLimit: 80,
    captionLimit: 500,
    hashtagLimit: 5,
    supportedContentTypes: ['text', 'thread', 'image', 'carousel', 'short_reel'],
    recommendedRatios: ['4:5', '9:16', '1:1'],
    requiresMediaForVideo: false,
    capabilitySummary: 'منشورات نصية وحوارات متسلسلة مع صور وفيديو قصير',
    setupSteps: [
      'فعّل حالة Threads API داخل تطبيقك في Meta for Developers.',
      'امنح صلاحيات threads_basic وthreads_content_publish.',
      'أدخل Threads App ID وAccess Token ثم اختبر الاتصال.',
    ],
  },
  bluesky: {
    id: 'bluesky',
    nameAr: 'بلوسكاي',
    nameEn: 'Bluesky',
    category: 'extensible',
    group: 'social',
    apiLabel: 'AT Protocol (atproto)',
    oauthStandard: 'Handle + App Password',
    brandColor: '#0085FF',
    badgeBgClass: 'bg-blue-500/15 dark:bg-blue-500/20',
    badgeTextClass: 'text-blue-600 dark:text-blue-300',
    titleLimit: 80,
    captionLimit: 300,
    hashtagLimit: 5,
    supportedContentTypes: ['text', 'thread', 'image', 'link'],
    recommendedRatios: ['16:9', '1:1', '4:5'],
    requiresMediaForVideo: false,
    capabilitySummary: 'منشورات لامركزية بحد 300 حرف، ثريدات وصور وروابط مع بطاقات معاينة',
    setupSteps: [
      'من إعدادات Bluesky افتح Privacy & Security ثم App Passwords.',
      'أنشئ App Password جديدة خاصة بمجمع المنصات.',
      'أدخل المعرّف (handle.bsky.social) وكلمة مرور التطبيق ثم اختبر الاتصال.',
    ],
  },
  pinterest: {
    id: 'pinterest',
    nameAr: 'بينتيريست',
    nameEn: 'Pinterest',
    category: 'extensible',
    group: 'social',
    apiLabel: 'Pinterest API v5',
    oauthStandard: 'OAuth 2.0 + pins:write',
    brandColor: '#E60023',
    badgeBgClass: 'bg-rose-600/15 dark:bg-rose-500/20',
    badgeTextClass: 'text-rose-700 dark:text-rose-300',
    titleLimit: 100,
    captionLimit: 500,
    hashtagLimit: 8,
    supportedContentTypes: ['image', 'short_reel', 'carousel', 'link'],
    recommendedRatios: ['9:16', '4:5', '1:1'],
    requiresMediaForVideo: true,
    capabilitySummary: 'دبابيس بصرية ولوحات أفكار عالية البحث لجلب زيارات دائمة',
    setupSteps: [
      'ادخل إلى Pinterest Developers وأنشئ تطبيقاً بصلاحيات pins:write وboards:read.',
      'استخرج App ID وAccess Token لحساب الأعمال في بينتيريست.',
      'أضف رابط اللوحة الرئيسية والمفاتيح في بطاقة بينتيريست.',
    ],
  },
  website: {
    id: 'website',
    nameAr: 'المواقع والمدونات',
    nameEn: 'Website & Blog',
    category: 'extensible',
    group: 'web',
    apiLabel: 'WordPress REST / Webhook',
    oauthStandard: 'Application Password / API Token',
    brandColor: '#21759B',
    badgeBgClass: 'bg-cyan-600/15 dark:bg-cyan-500/20',
    badgeTextClass: 'text-cyan-700 dark:text-cyan-300',
    titleLimit: 160,
    captionLimit: 100000,
    hashtagLimit: 12,
    supportedContentTypes: ['article', 'text', 'image', 'long_video', 'link'],
    recommendedRatios: ['16:9', '1:1'],
    requiresMediaForVideo: false,
    capabilitySummary: 'نشر المقالات على WordPress والمدونات عبر REST API أو Webhook + تحليلات الزيارات',
    setupSteps: [
      'في لوحة WordPress افتح المستخدمين ثم كلمات مرور التطبيقات وأنشئ كلمة جديدة.',
      'أدخل رابط الموقع (https://example.com) ورمز التطبيق في الحقول.',
      'لأي منصة أخرى استخدم رابط Webhook يستقبل JSON بالعنوان والمحتوى.',
    ],
  },
  gbp: {
    id: 'gbp',
    nameAr: 'نشاطي التجاري على Google',
    nameEn: 'Google Business Profile',
    category: 'extensible',
    group: 'web',
    apiLabel: 'Google Business Profile API',
    oauthStandard: 'OAuth 2.0 + business.manage',
    brandColor: '#4285F4',
    badgeBgClass: 'bg-blue-500/15 dark:bg-blue-500/20',
    badgeTextClass: 'text-blue-600 dark:text-blue-300',
    titleLimit: 58,
    captionLimit: 1500,
    hashtagLimit: 0,
    supportedContentTypes: ['text', 'image', 'link'],
    recommendedRatios: ['4:5', '1:1', '16:9'],
    requiresMediaForVideo: false,
    capabilitySummary: 'تحديثات وعروض وفعاليات على الخرائط والبحث + الرد على المراجعات',
    setupSteps: [
      'فعّل My Business Business Information API و Account Management API في Google Cloud.',
      'امنح صلاحية business.manage عبر OAuth واحصل على Access Token.',
      'أدخل Location ID الخاص بالفرع ثم اختبر الاتصال.',
    ],
  },
};

// ───────────────────────── Content formats (labels shown on toggles) ─────────────────────────

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  long_video: 'فيديو طويل',
  short_reel: 'ريلز',
  image: 'صورة',
  carousel: 'كاروسيل',
  text: 'بوست',
  link: 'رابط',
  story: 'ستوري',
  thread: 'ثريد',
  article: 'مقال',
};

/** Platform-aware label (YouTube shorts are "شورتس", Snapchat is "Spotlight"...). */
export function getFormatLabel(platform: PlatformId, type: ContentType): string {
  if (type === 'short_reel') {
    if (platform === 'youtube') return 'شورتس';
    if (platform === 'snapchat') return 'سبوتلايت';
    if (platform === 'tiktok') return 'فيديو قصير';
    if (platform === 'pinterest') return 'فيديو بن';
    return 'ريلز';
  }
  if (type === 'text') {
    if (platform === 'x') return 'تغريدة';
    if (platform === 'youtube') return 'منشور مجتمع';
    if (platform === 'gbp') return 'تحديث';
  }
  if (type === 'image' && platform === 'pinterest') return 'بن صورة';
  return CONTENT_TYPE_LABELS[type];
}

export const FORMAT_DEFAULT_RATIO: Record<ContentType, '16:9' | '9:16' | '1:1' | '4:5'> = {
  long_video: '16:9',
  short_reel: '9:16',
  story: '9:16',
  image: '1:1',
  carousel: '4:5',
  text: '1:1',
  thread: '1:1',
  link: '16:9',
  article: '16:9',
};

// ───────────────────────── Credentials form definitions ─────────────────────────

export type CredentialKey = Exclude<keyof PlatformCredentials, 'platformUrls'>;

export interface CredentialFieldSpec {
  key: CredentialKey;
  label: string;
  placeholder: string;
  secret?: boolean;
}

export const PLATFORM_CREDENTIAL_FIELDS: Record<PlatformId, CredentialFieldSpec[]> = {
  youtube: [
    { key: 'youtubeClientId', label: 'OAuth 2.0 Client ID', placeholder: 'xxxx.apps.googleusercontent.com' },
    { key: 'youtubeClientSecret', label: 'Client Secret', placeholder: 'GOCSPX-...', secret: true },
    { key: 'youtubeApiKey', label: 'YouTube Data API v3 Key', placeholder: 'AIzaSy...', secret: true },
  ],
  facebook: [
    { key: 'metaAppId', label: 'Meta App ID', placeholder: '123456789012345' },
    { key: 'metaPageId', label: 'Facebook Page ID', placeholder: '1029384756' },
    { key: 'metaAccessToken', label: 'Page Access Token', placeholder: 'EAA...', secret: true },
  ],
  instagram: [
    { key: 'metaAppId', label: 'Meta App ID', placeholder: '123456789012345' },
    { key: 'instagramBusinessId', label: 'Instagram Business Account ID', placeholder: '178414...' },
    { key: 'metaAccessToken', label: 'Instagram Graph Access Token', placeholder: 'EAA...', secret: true },
  ],
  tiktok: [
    { key: 'tiktokClientKey', label: 'TikTok Client Key', placeholder: 'aw...' },
    { key: 'tiktokClientSecret', label: 'TikTok Client Secret', placeholder: '••••••••', secret: true },
  ],
  x: [
    { key: 'xClientId', label: 'X OAuth 2.0 Client ID', placeholder: 'c29tZ...' },
    { key: 'xBearerToken', label: 'User Access / Bearer Token', placeholder: 'AAAA...', secret: true },
  ],
  snapchat: [
    { key: 'snapchatClientId', label: 'Snapchat Client ID', placeholder: 'snap-client-...' },
    { key: 'snapchatAccessToken', label: 'Snapchat Access Token', placeholder: '••••••••', secret: true },
  ],
  telegram: [
    { key: 'telegramBotToken', label: 'Telegram Bot Token', placeholder: '123456:ABC-DEF...', secret: true },
    { key: 'telegramChannelId', label: 'Channel Username / Chat ID', placeholder: '@my_channel أو -100...' },
  ],
  whatsapp: [
    { key: 'whatsappPhoneId', label: 'Phone Number / Channel ID', placeholder: '1084920384...' },
    { key: 'whatsappAccessToken', label: 'System User Access Token', placeholder: 'EAA...', secret: true },
  ],
  linkedin: [
    { key: 'linkedinClientId', label: 'LinkedIn Client ID', placeholder: '86abcd...' },
    { key: 'linkedinAccessToken', label: 'OAuth 2.0 Access Token', placeholder: 'AQV...', secret: true },
  ],
  threads: [
    { key: 'threadsAppId', label: 'Threads App ID', placeholder: '987654321...' },
    { key: 'threadsAccessToken', label: 'Threads Access Token', placeholder: 'THQWJ...', secret: true },
  ],
  bluesky: [
    { key: 'blueskyHandle', label: 'Bluesky Handle', placeholder: 'name.bsky.social' },
    { key: 'blueskyAppPassword', label: 'App Password', placeholder: 'xxxx-xxxx-xxxx-xxxx', secret: true },
  ],
  pinterest: [
    { key: 'pinterestAppId', label: 'Pinterest App ID', placeholder: '1492038...' },
    { key: 'pinterestAccessToken', label: 'Pinterest Access Token', placeholder: 'pina_...', secret: true },
  ],
  website: [
    { key: 'websiteUrl', label: 'رابط الموقع / Webhook', placeholder: 'https://example.com' },
    { key: 'websiteApiToken', label: 'Application Password / API Token', placeholder: 'xxxx xxxx xxxx', secret: true },
  ],
  gbp: [
    { key: 'gbpLocationId', label: 'Location ID', placeholder: 'locations/1234567890' },
    { key: 'gbpAccessToken', label: 'OAuth Access Token', placeholder: 'ya29...', secret: true },
  ],
};

export const PLATFORM_URL_PLACEHOLDERS: Record<PlatformId, string> = {
  youtube: 'https://youtube.com/@yourchannel',
  facebook: 'https://facebook.com/yourpage',
  instagram: 'https://instagram.com/yourhandle',
  tiktok: 'https://tiktok.com/@youraccount',
  x: 'https://x.com/yourhandle',
  snapchat: 'https://snapchat.com/add/yourhandle',
  telegram: 'https://t.me/yourchannel',
  whatsapp: 'https://whatsapp.com/channel/...',
  linkedin: 'https://linkedin.com/in/yourprofile',
  threads: 'https://threads.net/@yourhandle',
  bluesky: 'https://bsky.app/profile/name.bsky.social',
  pinterest: 'https://pinterest.com/yourboards',
  website: 'https://yourblog.com',
  gbp: 'https://g.page/yourbusiness',
};

// ───────────────────────── Per-platform default settings ─────────────────────────

export function createDefaultPlatformSettings(platform: PlatformId): PlatformSettings {
  const spec = PLATFORM_SPECS[platform];
  return {
    defaultFormat: spec.supportedContentTypes[0],
    autoHashtags: spec.hashtagLimit > 0,
    defaultHashtags: spec.hashtagLimit > 0 ? '#مجمع_المنصات' : '',
    signature: '',
    watermark: spec.group === 'video',
    scheduleWindowStart: '09:00',
    scheduleWindowEnd: '22:00',
    autoReplyEnabled: false,
    autoReplyRules: [
      {
        id: `rule-${platform}-price`,
        keyword: 'السعر',
        reply: 'أهلاً بك! أرسلنا لك التفاصيل والأسعار في الرسائل الخاصة 🌟',
      },
    ],
    notifyOnComment: true,
  };
}

export function createAllDefaultPlatformSettings(): Record<PlatformId, PlatformSettings> {
  return PLATFORM_ORDER.reduce(
    (acc, pid) => {
      acc[pid] = createDefaultPlatformSettings(pid);
      return acc;
    },
    {} as Record<PlatformId, PlatformSettings>,
  );
}
