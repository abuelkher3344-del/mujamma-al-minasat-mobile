import { DEMO_PLATFORM_LINKS } from '../constants/platformLinks';
import { PLATFORM_ORDER, PLATFORM_SPECS } from '../constants/platforms';
import {
  AdCampaign,
  ContentType,
  InboxThread,
  PlatformId,
  Sentiment,
  SmartLinkPage,
  YouTubeVideo,
} from '../types';

// ───────────────────────── Deterministic pseudo-random helpers ─────────────────────────

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededRandom(seed: string): () => number {
  let a = hashString(seed) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DAY = 86_400_000;

export const shortDateFmt = new Intl.DateTimeFormat('ar-u-nu-latn', { day: 'numeric', month: 'short' });
export const dateTimeFmt = new Intl.DateTimeFormat('ar-u-nu-latn', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatCompact(value: number): string {
  if (Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (Math.abs(value) >= 1_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return `${Math.round(value)}`;
}

export function formatPercent(value: number, digits = 1): string {
  return `${value.toFixed(digits)}%`;
}

export function formatCurrency(value: number): string {
  return `$${value.toLocaleString('en-US', { maximumFractionDigits: value >= 100 ? 0 : 2 })}`;
}

export function relativeTimeAr(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return 'الآن';
  if (mins < 60) return `منذ ${mins} د`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `منذ ${hours} س`;
  const days = Math.round(hours / 24);
  if (days < 30) return `منذ ${days} يوم`;
  return shortDateFmt.format(new Date(iso));
}

// ───────────────────────── Analytics ─────────────────────────

export interface SeriesPoint {
  date: string;
  label: string;
  followers: number;
  reach: number;
  impressions: number;
  engagement: number;
  views: number;
}

export interface NamedValue {
  name: string;
  value: number;
  code?: string;
}

export interface TopContentItem {
  id: string;
  platform: PlatformId;
  title: string;
  format: ContentType;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  engagementRate: number;
  publishedAt: string;
}

export interface PlatformAnalytics {
  platform: PlatformId | 'all';
  followers: number;
  followersDelta: number;
  followersDeltaPct: number;
  reach: number;
  reachDeltaPct: number;
  impressions: number;
  views: number;
  engagement: number;
  engagementRate: number;
  engagementDeltaPct: number;
  postsCount: number;
  clicks: number;
  series: SeriesPoint[];
  countries: NamedValue[];
  cities: NamedValue[];
  languages: NamedValue[];
  gender: { male: number; female: number; other: number };
  ages: NamedValue[];
  topContent: TopContentItem[];
  sentiment: { positive: number; neutral: number; negative: number };
  formatBreakdown: NamedValue[];
  /** 7 days × 8 three-hour slots engagement heat (0–1). */
  bestTimes: number[][];
}

const PLATFORM_SCALE: Record<PlatformId, number> = {
  youtube: 1.6,
  facebook: 1.3,
  instagram: 1.45,
  tiktok: 1.9,
  x: 0.7,
  snapchat: 0.6,
  telegram: 0.45,
  whatsapp: 0.4,
  linkedin: 0.35,
  threads: 0.3,
  bluesky: 0.12,
  pinterest: 0.28,
  website: 0.55,
  gbp: 0.18,
};

const COUNTRIES: NamedValue[] = [
  { name: 'السعودية', code: 'SA', value: 0 },
  { name: 'مصر', code: 'EG', value: 0 },
  { name: 'الإمارات', code: 'AE', value: 0 },
  { name: 'الكويت', code: 'KW', value: 0 },
  { name: 'المغرب', code: 'MA', value: 0 },
  { name: 'أخرى', code: '--', value: 0 },
];

const CITIES = ['الرياض', 'القاهرة', 'جدة', 'دبي', 'الكويت', 'الدار البيضاء', 'الدمام', 'الإسكندرية'];
const LANGUAGES = ['العربية', 'English', 'Français', 'Türkçe'];
const AGE_RANGES = ['13-17', '18-24', '25-34', '35-44', '45-54', '55+'];

const SAMPLE_TITLES = [
  'كيف تبني نظام نشر يومي في 15 دقيقة',
  '5 أدوات ذكاء اصطناعي تختصر عليك ساعات العمل',
  'أخطاء تقتل وصول منشوراتك (وكيف تتجنبها)',
  'خطة محتوى رمضان كاملة جاهزة للتنفيذ',
  'خلف الكواليس: يوم في الاستوديو',
  'شرح سريع: الإعلانات الممولة بميزانية صغيرة',
  'تحدي 30 يوم نشر — النتائج الحقيقية',
  'أفضل أوقات النشر لجمهور الخليج',
];

export function getPlatformAnalytics(platform: PlatformId | 'all', rangeDays = 30, accountId = 'main'): PlatformAnalytics {
  const rand = seededRandom(`${accountId}-${platform}-${rangeDays}`);
  const scale = platform === 'all' ? 6.5 : PLATFORM_SCALE[platform];
  const baseFollowers = Math.round(18000 * scale + rand() * 9000 * scale);
  const series: SeriesPoint[] = [];
  let followers = baseFollowers;
  const now = Date.now();
  for (let i = rangeDays - 1; i >= 0; i--) {
    const date = new Date(now - i * DAY);
    const weekday = date.getDay();
    const weekendBoost = weekday === 4 || weekday === 5 ? 1.25 : 1;
    const growth = Math.round((40 + rand() * 120) * scale * weekendBoost);
    followers += growth;
    const reach = Math.round((2200 + rand() * 4200) * scale * weekendBoost);
    series.push({
      date: date.toISOString(),
      label: shortDateFmt.format(date),
      followers,
      reach,
      impressions: Math.round(reach * (1.4 + rand() * 0.6)),
      engagement: Math.round(reach * (0.035 + rand() * 0.05)),
      views: Math.round(reach * (0.8 + rand() * 0.9)),
    });
  }
  const reachTotal = series.reduce((s, p) => s + p.reach, 0);
  const impressions = series.reduce((s, p) => s + p.impressions, 0);
  const engagement = series.reduce((s, p) => s + p.engagement, 0);
  const views = series.reduce((s, p) => s + p.views, 0);
  const followersDelta = followers - baseFollowers;

  const countryWeights = [38, 22, 14, 8, 6, 12].map((w) => w * (0.75 + rand() * 0.5));
  const cwSum = countryWeights.reduce((a, b) => a + b, 0);
  const countries = COUNTRIES.map((c, idx) => ({ ...c, value: Math.round((countryWeights[idx] / cwSum) * 1000) / 10 }));

  const cities = CITIES.map((name) => ({ name, value: Math.round(rand() * 900 + 120) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
  const cityTotal = cities.reduce((s, c) => s + c.value, 0);
  cities.forEach((c) => (c.value = Math.round((c.value / cityTotal) * 1000) / 10));

  const langRaw = [78, 15, 4, 3].map((w) => w * (0.85 + rand() * 0.3));
  const langSum = langRaw.reduce((a, b) => a + b, 0);
  const languages = LANGUAGES.map((name, i) => ({ name, value: Math.round((langRaw[i] / langSum) * 1000) / 10 }));

  const male = Math.round(48 + rand() * 18);
  const other = 2;
  const ageRaw = [4, 27, 34, 19, 10, 6].map((w) => w * (0.8 + rand() * 0.4));
  const ageSum = ageRaw.reduce((a, b) => a + b, 0);
  const ages = AGE_RANGES.map((name, i) => ({ name, value: Math.round((ageRaw[i] / ageSum) * 1000) / 10 }));

  const platformsForContent: PlatformId[] = platform === 'all' ? PLATFORM_ORDER.slice(0, 6) : [platform];
  const topContent: TopContentItem[] = SAMPLE_TITLES.slice(0, 6).map((title, idx) => {
    const pid = platformsForContent[idx % platformsForContent.length];
    const formats = PLATFORM_SPECS[pid].supportedContentTypes;
    const v = Math.round((4000 + rand() * 60000) * PLATFORM_SCALE[pid]);
    const likes = Math.round(v * (0.04 + rand() * 0.06));
    const comments = Math.round(likes * (0.05 + rand() * 0.12));
    const shares = Math.round(likes * (0.08 + rand() * 0.2));
    return {
      id: `top-${platform}-${idx}`,
      platform: pid,
      title,
      format: formats[idx % formats.length],
      views: v,
      likes,
      comments,
      shares,
      engagementRate: ((likes + comments + shares) / v) * 100,
      publishedAt: new Date(now - (idx * 3 + 1) * DAY).toISOString(),
    };
  }).sort((a, b) => b.views - a.views);

  const pos = Math.round(55 + rand() * 20);
  const neg = Math.round(5 + rand() * 9);
  const formatsAvail = platform === 'all' ? (['short_reel', 'long_video', 'image', 'carousel', 'text'] as ContentType[]) : PLATFORM_SPECS[platform].supportedContentTypes;
  const fRaw = formatsAvail.map(() => 10 + rand() * 50);
  const fSum = fRaw.reduce((a, b) => a + b, 0);

  const bestTimes = Array.from({ length: 7 }, (_, d) =>
    Array.from({ length: 8 }, (_, slot) => {
      const eveningBoost = slot >= 6 ? 0.35 : slot >= 4 ? 0.15 : 0;
      const weekendBoost = d === 4 || d === 5 ? 0.15 : 0;
      return Math.min(1, 0.12 + rand() * 0.45 + eveningBoost + weekendBoost);
    }),
  );

  return {
    platform,
    followers,
    followersDelta,
    followersDeltaPct: (followersDelta / baseFollowers) * 100,
    reach: reachTotal,
    reachDeltaPct: -6 + rand() * 28,
    impressions,
    views,
    engagement,
    engagementRate: (engagement / reachTotal) * 100,
    engagementDeltaPct: -4 + rand() * 16,
    postsCount: Math.round(rangeDays * (0.4 + rand() * 0.8) * (platform === 'all' ? 5 : 1)),
    clicks: Math.round(reachTotal * (0.012 + rand() * 0.02)),
    series,
    countries,
    cities,
    languages,
    gender: { male, female: 100 - male - other, other },
    ages,
    topContent,
    sentiment: { positive: pos, negative: neg, neutral: 100 - pos - neg },
    formatBreakdown: formatsAvail.map((f, i) => ({ name: f, value: Math.round((fRaw[i] / fSum) * 1000) / 10 })),
    bestTimes,
  };
}

export interface WebsiteAnalytics {
  sessions: number;
  users: number;
  pageviews: number;
  bounceRate: number;
  avgDurationSec: number;
  conversions: number;
  series: { label: string; sessions: number; pageviews: number }[];
  sources: NamedValue[];
  topPages: { path: string; title: string; views: number; avgTimeSec: number }[];
  devices: NamedValue[];
  gbp: { searches: number; mapViews: number; calls: number; directions: number; websiteClicks: number; rating: number; reviews: number };
}

export function getZeroPlatformAnalytics(
  platform: PlatformId | 'all',
  rangeDays = 30,
): PlatformAnalytics {
  const now = Date.now();
  const series: SeriesPoint[] = Array.from({ length: rangeDays }, (_, idx) => {
    const date = new Date(now - (rangeDays - 1 - idx) * DAY);
    return {
      date: date.toISOString(),
      label: shortDateFmt.format(date),
      followers: 0,
      reach: 0,
      impressions: 0,
      engagement: 0,
      views: 0,
    };
  });

  return {
    platform,
    followers: 0,
    followersDelta: 0,
    followersDeltaPct: 0,
    reach: 0,
    reachDeltaPct: 0,
    impressions: 0,
    views: 0,
    engagement: 0,
    engagementRate: 0,
    engagementDeltaPct: 0,
    postsCount: 0,
    clicks: 0,
    series,
    countries: COUNTRIES.map((c) => ({ ...c, value: 0 })),
    cities: CITIES.slice(0, 6).map((name) => ({ name, value: 0 })),
    languages: LANGUAGES.map((name) => ({ name, value: 0 })),
    gender: { male: 0, female: 0, other: 0 },
    ages: AGE_RANGES.map((name) => ({ name, value: 0 })),
    topContent: [],
    sentiment: { positive: 0, neutral: 0, negative: 0 },
    formatBreakdown: [],
    bestTimes: Array.from({ length: 7 }, () => Array.from({ length: 8 }, () => 0)),
  };
}

export function resolvePlatformAnalytics(
  demoEnabled: boolean,
  platform: PlatformId | 'all',
  rangeDays = 30,
  accountId = 'main',
): PlatformAnalytics {
  return demoEnabled
    ? getPlatformAnalytics(platform, rangeDays, accountId)
    : getZeroPlatformAnalytics(platform, rangeDays);
}

export function getZeroWebsiteAnalytics(rangeDays = 30): WebsiteAnalytics {
  const series = Array.from({ length: rangeDays }, (_, idx) => {
    const date = new Date(Date.now() - (rangeDays - 1 - idx) * DAY);
    return { label: shortDateFmt.format(date), sessions: 0, pageviews: 0 };
  });

  return {
    sessions: 0,
    users: 0,
    pageviews: 0,
    bounceRate: 0,
    avgDurationSec: 0,
    conversions: 0,
    series,
    sources: [],
    topPages: [],
    devices: [],
    gbp: {
      searches: 0,
      mapViews: 0,
      calls: 0,
      directions: 0,
      websiteClicks: 0,
      rating: 0,
      reviews: 0,
    },
  };
}

export function resolveWebsiteAnalytics(demoEnabled: boolean, rangeDays = 30): WebsiteAnalytics {
  return demoEnabled ? getWebsiteAnalytics(rangeDays) : getZeroWebsiteAnalytics(rangeDays);
}

export function getWebsiteAnalytics(rangeDays = 30): WebsiteAnalytics {
  const rand = seededRandom(`website-${rangeDays}`);
  const series = Array.from({ length: rangeDays }, (_, idx) => {
    const date = new Date(Date.now() - (rangeDays - 1 - idx) * DAY);
    const sessions = Math.round(900 + rand() * 1400);
    return { label: shortDateFmt.format(date), sessions, pageviews: Math.round(sessions * (1.8 + rand())) };
  });
  const sessions = series.reduce((s, p) => s + p.sessions, 0);
  const pageviews = series.reduce((s, p) => s + p.pageviews, 0);
  return {
    sessions,
    users: Math.round(sessions * 0.72),
    pageviews,
    bounceRate: 38 + rand() * 14,
    avgDurationSec: Math.round(95 + rand() * 120),
    conversions: Math.round(sessions * 0.021),
    series,
    sources: [
      { name: 'بحث Google العضوي', value: 41 },
      { name: 'الشبكات الاجتماعية', value: 27 },
      { name: 'زيارات مباشرة', value: 16 },
      { name: 'الروابط الذكية', value: 9 },
      { name: 'إحالات', value: 7 },
    ],
    topPages: [
      { path: '/blog/content-system', title: 'نظام المحتوى الموحد', views: Math.round(pageviews * 0.14), avgTimeSec: 212 },
      { path: '/blog/ai-tools-2026', title: 'أدوات الذكاء الاصطناعي 2026', views: Math.round(pageviews * 0.11), avgTimeSec: 187 },
      { path: '/pricing', title: 'الباقات والأسعار', views: Math.round(pageviews * 0.08), avgTimeSec: 96 },
      { path: '/blog/ramadan-plan', title: 'خطة محتوى رمضان', views: Math.round(pageviews * 0.07), avgTimeSec: 241 },
      { path: '/contact', title: 'تواصل معنا', views: Math.round(pageviews * 0.04), avgTimeSec: 64 },
    ],
    devices: [
      { name: 'جوال', value: 71 },
      { name: 'كمبيوتر', value: 24 },
      { name: 'تابلت', value: 5 },
    ],
    gbp: {
      searches: Math.round(5200 + rand() * 3000),
      mapViews: Math.round(3100 + rand() * 2000),
      calls: Math.round(140 + rand() * 90),
      directions: Math.round(260 + rand() * 120),
      websiteClicks: Math.round(410 + rand() * 200),
      rating: 4.7,
      reviews: 312,
    },
  };
}

// ───────────────────────── Inbox seed ─────────────────────────

const AVATAR_COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#0EA5E9', '#8B5CF6', '#EF4444', '#14B8A6'];

interface ThreadSeed {
  platform: PlatformId;
  kind: 'dm' | 'comment';
  name: string;
  handle: string;
  text: string;
  postTitle?: string;
  sentiment: Sentiment;
  minutesAgo: number;
  resolved?: boolean;
}

const THREAD_SEEDS: ThreadSeed[] = [
  { platform: 'youtube', kind: 'comment', name: 'متابع تجريبي 1', handle: '@demo_user_1', text: 'رسالة تجريبية للمعاينة — يمكنك مسحها أو تحميل بياناتك الفعلية.', postTitle: 'منشور تجريبي 1', sentiment: 'positive', minutesAgo: 12 },
  { platform: 'instagram', kind: 'dm', name: 'عميل تجريبي 2', handle: '@demo_user_2', text: 'مرحباً، هذا استفسار تجريبي لاختبار الردود السريعة.', sentiment: 'neutral', minutesAgo: 35 },
  { platform: 'telegram', kind: 'dm', name: 'مستخدم تجريبي 3', handle: '@demo_user_3', text: 'نموذج رسالة تجريبية داخل صندوق الوارد الموحد.', sentiment: 'positive', minutesAgo: 80 },
  { platform: 'x', kind: 'comment', name: 'زائر تجريبي 4', handle: '@demo_user_4', text: 'تعليق تجريبي للاختبار فقط.', postTitle: 'منشور تجريبي 2', sentiment: 'neutral', minutesAgo: 140, resolved: true },
];

export function createSeedInboxThreads(): InboxThread[] {
  const now = Date.now();
  return THREAD_SEEDS.map((seed, idx) => {
    const at = new Date(now - seed.minutesAgo * 60000).toISOString();
    return {
      id: `thread-${idx + 1}`,
      platform: seed.platform,
      kind: seed.kind,
      authorName: seed.name,
      authorHandle: seed.handle,
      avatarColor: AVATAR_COLORS[idx % AVATAR_COLORS.length],
      postTitle: seed.postTitle,
      messages: [{ id: `msg-${idx + 1}-1`, from: 'them', text: seed.text, at }],
      unread: !seed.resolved && idx % 3 !== 2,
      resolved: Boolean(seed.resolved),
      sentiment: seed.sentiment,
      updatedAt: at,
    };
  });
}

/** Local smart-reply engine (works offline; Gemini can refine when a key is configured). */
export function generateReplySuggestions(thread: InboxThread): string[] {
  const last = [...thread.messages].reverse().find((m) => m.from === 'them')?.text ?? '';
  const name = thread.authorName.split(' ')[0];
  const isEnglish = /^[\x20-\x7E\s\p{Emoji_Presentation}]+$/u.test(last);
  if (isEnglish) {
    return [
      `Hi ${name}, thanks so much for reaching out! 🙌`,
      `Great question — we just sent you the details in a private message.`,
      `We appreciate your feedback, ${name}. Our team is on it!`,
    ];
  }
  if (/سعر|السعر|كم|باقة|تكلفة/.test(last)) {
    return [
      `أهلاً ${name} 🌟 أرسلنا لك تفاصيل الباقات والأسعار في الخاص.`,
      'يسعدنا اهتمامك! تبدأ باقاتنا الشهرية بأسعار مرنة، هل تفضّل مكالمة سريعة للتوضيح؟',
      'شكراً لتواصلك، تجد جميع الباقات على الرابط في البايو ✨',
    ];
  }
  if (thread.sentiment === 'negative') {
    return [
      `نعتذر جداً ${name} عن هذه التجربة 🙏 نعمل على حل المشكلة فوراً.`,
      'شكراً لتنبيهنا! هل يمكنك مراسلتنا بالتفاصيل في الخاص لنساعدك بسرعة؟',
      'تم تحويل ملاحظتك للفريق المختص وسنعود إليك خلال ساعات قليلة.',
    ];
  }
  if (/تعاون|حملة|collab|إعلان/.test(last)) {
    return [
      `أهلاً ${name}! يسعدنا التعاون 🤝 أرسل لنا تفاصيل الحملة على البريد وسنرد اليوم.`,
      'فكرة رائعة! هل يناسبك اجتماع قصير هذا الأسبوع لمناقشة التفاصيل؟',
      'شكراً لثقتكم، فريق الشراكات سيتواصل معكم خلال 24 ساعة.',
    ];
  }
  return [
    `شكراً جزيلاً ${name} على كلماتك الجميلة ❤️`,
    'يسعدنا أن المحتوى أفادك! تابعنا للمزيد قريباً 🚀',
    'ملاحظة رائعة، سنأخذها بعين الاعتبار في الحلقات القادمة.',
  ];
}

export const QUICK_REPLY_TEMPLATES: { id: string; label: string; text: string }[] = [
  { id: 'qr-thanks', label: 'شكر', text: 'شكراً جزيلاً على تفاعلك ودعمك المستمر ❤️' },
  { id: 'qr-dm', label: 'تم الإرسال بالخاص', text: 'أرسلنا لك التفاصيل في الرسائل الخاصة، تفقدها من فضلك 📩' },
  { id: 'qr-link', label: 'الرابط في البايو', text: 'تجد الرابط والتفاصيل كاملة في البايو 🔗' },
  { id: 'qr-sorry', label: 'اعتذار', text: 'نعتذر عن الإزعاج، نعمل على حل المشكلة في أسرع وقت 🙏' },
  { id: 'qr-hours', label: 'أوقات العمل', text: 'أوقات عملنا من الأحد إلى الخميس، 9 صباحاً – 6 مساءً ⏰' },
];

// ───────────────────────── Ads, SmartLinks, YouTube seeds ─────────────────────────

export function createSeedCampaigns(): AdCampaign[] {
  const today = new Date();
  const iso = (offset: number) => new Date(today.getTime() - offset * DAY).toISOString().slice(0, 10);
  return [
    { id: 'cmp-1', network: 'meta', name: 'إطلاق الباقة السنوية — Reels', objective: 'sales', status: 'active', dailyBudget: 60, spend: 1240, impressions: 412000, clicks: 9240, conversions: 186, revenue: 5580, startDate: iso(21) },
    { id: 'cmp-2', network: 'meta', name: 'زيادة متابعي إنستغرام', objective: 'engagement', status: 'active', dailyBudget: 25, spend: 410, impressions: 188000, clicks: 3920, conversions: 0, revenue: 0, startDate: iso(16) },
    { id: 'cmp-3', network: 'google', name: 'بحث — إدارة حسابات التواصل', objective: 'leads', status: 'active', dailyBudget: 45, spend: 980, impressions: 64000, clicks: 4100, conversions: 132, revenue: 3960, startDate: iso(30) },
    { id: 'cmp-4', network: 'google', name: 'YouTube In-Stream — الدورة', objective: 'awareness', status: 'paused', dailyBudget: 30, spend: 520, impressions: 230000, clicks: 2100, conversions: 41, revenue: 1230, startDate: iso(40) },
    { id: 'cmp-5', network: 'tiktok', name: 'Spark Ads — تحدي 30 يوم', objective: 'traffic', status: 'active', dailyBudget: 40, spend: 760, impressions: 520000, clicks: 11800, conversions: 94, revenue: 2350, startDate: iso(12) },
    { id: 'cmp-6', network: 'snapchat', name: 'قصص سناب — عرض العيد', objective: 'app_installs', status: 'ended', dailyBudget: 20, spend: 600, impressions: 290000, clicks: 5400, conversions: 210, revenue: 1890, startDate: iso(60) },
  ];
}

export function createSeedSmartLinks(handle: string, withDemoLinks = false): SmartLinkPage {
  return {
    slug: handle.replace('@', '').replace(/[^a-z0-9.-]/gi, '') || 'mujamma',
    title: 'مجمع المنصات | Mujamma Al-Minasat',
    bio: withDemoLinks
      ? 'صفحة روابط تجريبية موحدة — يمكنك تخصيصها أو استيراد روابطك محلياً ✨'
      : 'صفحة روابط نظيفة — أضف روابطك أو قم بمزامنتها من دليل المنصات.',
    theme: 'midnight',
    views: 0,
    links: withDemoLinks
      ? DEMO_PLATFORM_LINKS.map((item) => ({
          id: `sl-${item.id}`,
          label: item.title,
          url: item.url,
          clicks: 0,
          enabled: true,
          platform: item.platform,
        }))
      : [],
  };
}

export function createSeedYouTubeVideos(): YouTubeVideo[] {
  const now = Date.now();
  const rows: Omit<YouTubeVideo, 'id'>[] = [
    { title: 'كيف تبني نظام نشر يومي لجميع منصاتك في 15 دقيقة', description: 'منهجية كاملة لتحويل فكرة واحدة إلى محتوى لكل المنصات.', tags: ['صناعة المحتوى', 'تنظيم', 'سوشيال ميديا'], kind: 'video', visibility: 'public', playlist: 'دورة صانع المحتوى', views: 48210, likes: 3120, comments: 284, watchHours: 5120, ctr: 7.8, publishedAt: new Date(now - 2 * DAY).toISOString() },
    { title: '3 أخطاء تقتل الوصول #Shorts', description: 'تجنب هذه الأخطاء فوراً.', tags: ['shorts', 'نصائح'], kind: 'short', visibility: 'public', playlist: 'Shorts سريعة', views: 126400, likes: 9800, comments: 412, watchHours: 1840, ctr: 11.2, publishedAt: new Date(now - 4 * DAY).toISOString() },
    { title: 'شرح الإعلانات الممولة بميزانية صغيرة', description: 'خطوة بخطوة من الإعداد حتى قراءة النتائج.', tags: ['إعلانات', 'ميتا', 'تسويق'], kind: 'video', visibility: 'public', playlist: 'التسويق الرقمي', views: 22870, likes: 1540, comments: 133, watchHours: 2980, ctr: 6.1, publishedAt: new Date(now - 9 * DAY).toISOString() },
    { title: 'خطة محتوى رمضان كاملة', description: 'قالب جاهز مع جدول نشر 30 يوماً.', tags: ['رمضان', 'خطة محتوى'], kind: 'video', visibility: 'scheduled', playlist: 'دورة صانع المحتوى', views: 0, likes: 0, comments: 0, watchHours: 0, ctr: 0, publishedAt: new Date(now + 3 * DAY).toISOString() },
    { title: 'خلف الكواليس في الاستوديو #Shorts', description: 'يوم كامل في 45 ثانية.', tags: ['shorts', 'كواليس'], kind: 'short', visibility: 'unlisted', playlist: 'Shorts سريعة', views: 8400, likes: 610, comments: 37, watchHours: 92, ctr: 9.4, publishedAt: new Date(now - 12 * DAY).toISOString() },
    { title: 'مراجعة أدوات الذكاء الاصطناعي 2026', description: 'أفضل الأدوات لصناع المحتوى العرب.', tags: ['AI', 'أدوات'], kind: 'video', visibility: 'private', playlist: 'التقنية', views: 0, likes: 0, comments: 0, watchHours: 0, ctr: 0, publishedAt: new Date(now - 1 * DAY).toISOString() },
  ];
  return rows.map((row, idx) => ({ ...row, id: `yt-${idx + 1}` }));
}

export const YOUTUBE_PLAYLISTS = ['دورة صانع المحتوى', 'Shorts سريعة', 'التسويق الرقمي', 'التقنية', 'بدون قائمة'];
