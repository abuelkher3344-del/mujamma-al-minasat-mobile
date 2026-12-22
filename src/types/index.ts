export type PlatformId =
  | 'youtube'
  | 'tiktok'
  | 'instagram'
  | 'facebook'
  | 'x'
  | 'snapchat'
  | 'telegram'
  | 'whatsapp'
  | 'linkedin'
  | 'threads'
  | 'bluesky'
  | 'pinterest'
  | 'website'
  | 'gbp';

export type ContentType =
  | 'long_video'
  | 'short_reel'
  | 'image'
  | 'carousel'
  | 'text'
  | 'link'
  | 'story'
  | 'thread'
  | 'article';

export type ScriptTone =
  | 'professional'
  | 'energetic'
  | 'educational'
  | 'storytelling'
  | 'marketing'
  | 'modern_youth';

export type ContentLength =
  | '15s'
  | '30s'
  | '60s'
  | '3m'
  | '5m'
  | '10m'
  | '15m';

export type TargetAudience =
  | 'entrepreneurs'
  | 'shoppers'
  | 'students'
  | 'creators'
  | 'general_gulf_arab';

export type ContentDialect =
  | 'narrative_story'
  | 'documentary_vo'
  | 'calm_voice'
  | 'reverent_voice'
  | 'energetic_delivery'
  | 'modern_arabic';

export type ContentCategory =
  | 'tech_ai'
  | 'marketing_sales'
  | 'education'
  | 'lifestyle'
  | 'news_trends'
  | 'ecommerce';

export type AspectRatio =
  | '9:16'
  | '16:9'
  | '1:1'
  | '4:5'
  | '4:3'
  | '21:9'
  | 'youtube_cover'
  | 'social_cover';

export type AppMode = 'sandbox' | 'live';

export type ThemeMode = 'light' | 'dark';

export type NavTab =
  | 'summary'
  | 'analytics'
  | 'inbox'
  | 'planning'
  | 'publisher'
  | 'youtube'
  | 'meta'
  | 'platform'
  | 'websites'
  | 'ai_studio'
  | 'smartlinks'
  | 'ads'
  | 'connections'
  | 'settings';

export type SettingsSection = 'platforms' | 'account' | 'appearance' | 'security';

export type TextDirection = 'rtl' | 'ltr';

export type PostStatus = 'published' | 'scheduled' | 'failed' | 'draft' | 'publishing';

export type DeliveryStatus = 'published' | 'scheduled' | 'failed' | 'publishing';

export type ConnectionStatusBadge = 'connected' | 'demo' | 'disconnected';

export interface PlatformSpec {
  id: PlatformId;
  nameAr: string;
  nameEn: string;
  category: 'primary' | 'extensible';
  apiLabel: string;
  oauthStandard: string;
  brandColor: string;
  /** Optional CSS gradient used for icon chips (e.g. Instagram). */
  brandGradient?: string;
  group: 'video' | 'social' | 'messaging' | 'web';
  badgeBgClass: string;
  badgeTextClass: string;
  titleLimit: number;
  captionLimit: number;
  hashtagLimit: number;
  supportedContentTypes: ContentType[];
  recommendedRatios: AspectRatio[];
  requiresMediaForVideo: boolean;
  capabilitySummary: string;
  setupSteps: string[];
}

export interface AccountProfile {
  id: string;
  name: string;
  handle: string;
  role: string;
  avatarInitials: string;
  accentColor: string;
  connectedPlatforms: PlatformId[];
  followersCount: number;
  monthlyViews: number;
}

export interface HashtagSet {
  id: string;
  name: string;
  category: string;
  tags: string[];
}

export interface PostTemplate {
  id: string;
  name: string;
  category: string;
  contentType: ContentType;
  tone: ScriptTone;
  aspectRatio: AspectRatio;
  title: string;
  caption: string;
  cta: string;
  suggestedPlatforms: PlatformId[];
  tags: string[];
}

export interface MediaItem {
  id: string;
  name: string;
  kind: 'image' | 'video';
  url: string;
  sizeLabel: string;
}

export interface PlatformOverride {
  title?: string;
  caption?: string;
}

export interface PlatformDelivery {
  platform: PlatformId;
  status: DeliveryStatus;
  formattedText: string;
  externalUrl?: string;
  errorMessage?: string;
  retryCount: number;
  updatedAt: string;
}

export interface PostMetrics {
  views: number;
  likes: number;
  comments: number;
  shares: number;
}

export interface PostRecord {
  id: string;
  accountId: string;
  title: string;
  caption: string;
  linkUrl?: string;
  contentType: ContentType;
  category?: ContentCategory;
  tone: ScriptTone;
  aspectRatio: AspectRatio;
  media: MediaItem[];
  thumbnailUrl?: string;
  hashtags: string[];
  platforms: PlatformId[];
  platformOverrides: Partial<Record<PlatformId, PlatformOverride>>;
  platformFormats?: Partial<Record<PlatformId, ContentType>>;
  mode: AppMode;
  status: PostStatus;
  scheduledFor?: string;
  publishedAt?: string;
  createdAt: string;
  deliveries: PlatformDelivery[];
  metrics: PostMetrics;
}

export interface PostDraftInput {
  accountId: string;
  title: string;
  caption: string;
  linkUrl?: string;
  contentType: ContentType;
  category?: ContentCategory;
  tone: ScriptTone;
  aspectRatio: AspectRatio;
  media: MediaItem[];
  thumbnailUrl?: string;
  hashtags: string[];
  platforms: PlatformId[];
  platformOverrides: Partial<Record<PlatformId, PlatformOverride>>;
  /** Per-platform content format (e.g. TikTok = short_reel, YouTube = long_video). */
  platformFormats?: Partial<Record<PlatformId, ContentType>>;
  scheduledFor?: string;
}

export interface PlatformCredentials {
  geminiApiKey?: string;
  youtubeClientId?: string;
  youtubeClientSecret?: string;
  youtubeApiKey?: string;
  metaAppId?: string;
  metaAppSecret?: string;
  metaAccessToken?: string;
  metaPageId?: string;
  instagramBusinessId?: string;
  tiktokClientKey?: string;
  tiktokClientSecret?: string;
  xClientId?: string;
  xBearerToken?: string;
  snapchatClientId?: string;
  snapchatAccessToken?: string;
  telegramBotToken?: string;
  telegramChannelId?: string;
  whatsappPhoneId?: string;
  whatsappAccessToken?: string;
  linkedinClientId?: string;
  linkedinAccessToken?: string;
  threadsAppId?: string;
  threadsAccessToken?: string;
  pinterestAppId?: string;
  pinterestAccessToken?: string;
  blueskyHandle?: string;
  blueskyAppPassword?: string;
  websiteUrl?: string;
  websiteApiToken?: string;
  gbpLocationId?: string;
  gbpAccessToken?: string;
  googleClientId?: string;
  emailjsServiceId?: string;
  emailjsTemplateId?: string;
  emailjsPublicKey?: string;
  emailWebhookUrl?: string;
  platformUrls?: Partial<Record<PlatformId, string>>;
}

export interface AIScriptResult {
  hook: string;
  body: string;
  cta: string;
  fullScript: string;
  wordCount: number;
  estimatedSeconds: number;
  estimatedDurationLabel: string;
}

export interface AIPlatformTitles {
  youtube: string;
  tiktok: string;
  instagram: string;
  facebook: string;
  x: string;
}

export interface AIVisualPrompt {
  id: string;
  title: string;
  promptAr: string;
  promptEn: string;
  recommendedRatio: AspectRatio;
}

export interface AIHookIdea {
  id: string;
  style: string;
  text: string;
}

export interface AIGeneratedPackage {
  topic: string;
  tone: ScriptTone;
  contentType: ContentType;
  aspectRatio: AspectRatio;
  length: ContentLength;
  audience: TargetAudience;
  dialect: ContentDialect;
  source: 'gemini' | 'local_engine';
  script: AIScriptResult;
  hookIdeas: AIHookIdea[];
  platformTitles: AIPlatformTitles;
  seoDescription: {
    youtube: string;
    social: string;
  };
  keywords: string[];
  hashtags: string[];
  visualPrompts: AIVisualPrompt[];
}

export interface AIRepurposedShort {
  id: string;
  title: string;
  hook: string;
  script: string;
  duration: string;
}

export interface AIRepurposedPack {
  sourceSummary: string;
  shorts: AIRepurposedShort[];
  authorityPost: string;
  threadPosts: string[];
  broadcastMessage: string;
  hashtags: string[];
  source: 'gemini' | 'local_engine';
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface ComposerPrefill {
  title?: string;
  caption?: string;
  linkUrl?: string;
  contentType?: ContentType;
  category?: ContentCategory;
  tone?: ScriptTone;
  aspectRatio?: AspectRatio;
  hashtags?: string[];
  platforms?: PlatformId[];
  scheduledFor?: string;
  thumbnailUrl?: string;
}

// ───────────────────────── Auth & Gmail ─────────────────────────

export type AuthProvider = 'google' | 'demo';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  provider: AuthProvider;
  signedInAt: string;
  /** True when the session holds a live Gmail API (gmail.send) access token in memory. */
  gmailScopeGranted?: boolean;
}

export type EmailTransport = 'gmail_api' | 'emailjs' | 'webhook' | 'preview';

export interface EmailMessageInput {
  to: string;
  subject: string;
  body: string;
}

export interface EmailLogEntry extends EmailMessageInput {
  id: string;
  transport: EmailTransport;
  status: 'sent' | 'preview' | 'failed';
  detail?: string;
  createdAt: string;
}

export interface NotificationPrefs {
  newComments: boolean;
  newMessages: boolean;
  publishResults: boolean;
  weeklyReport: boolean;
  adsAlerts: boolean;
}

// ───────────────────────── Per-platform settings ─────────────────────────

export interface AutoReplyRule {
  id: string;
  keyword: string;
  reply: string;
}

export interface PlatformSettings {
  defaultFormat: ContentType;
  autoHashtags: boolean;
  defaultHashtags: string;
  signature: string;
  watermark: boolean;
  scheduleWindowStart: string; // HH:mm
  scheduleWindowEnd: string; // HH:mm
  autoReplyEnabled: boolean;
  autoReplyRules: AutoReplyRule[];
  notifyOnComment: boolean;
}

export interface AppearancePrefs {
  fontScale: number; // 0.9 – 1.2
  direction: TextDirection;
  compactSidebar: boolean;
  reduceMotion: boolean;
}

// ───────────────────────── Inbox ─────────────────────────

export type InboxKind = 'dm' | 'comment';
export type Sentiment = 'positive' | 'neutral' | 'negative';

export interface InboxMessage {
  id: string;
  from: 'them' | 'me';
  text: string;
  at: string;
}

export interface InboxThread {
  id: string;
  platform: PlatformId;
  kind: InboxKind;
  authorName: string;
  authorHandle: string;
  avatarColor: string;
  /** For comments: the post/video the comment was left on. */
  postTitle?: string;
  messages: InboxMessage[];
  unread: boolean;
  resolved: boolean;
  sentiment: Sentiment;
  updatedAt: string;
}

// ───────────────────────── Ads & SmartLinks ─────────────────────────

export type AdNetwork = 'meta' | 'google' | 'tiktok' | 'snapchat';
export type AdObjective = 'awareness' | 'traffic' | 'engagement' | 'leads' | 'sales' | 'app_installs';

export interface AdCampaign {
  id: string;
  network: AdNetwork;
  name: string;
  objective: AdObjective;
  status: 'active' | 'paused' | 'ended';
  dailyBudget: number;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
  startDate: string;
}

export interface SmartLinkItem {
  id: string;
  label: string;
  url: string;
  clicks: number;
  enabled: boolean;
  platform?: PlatformId;
}

export interface SmartLinkPage {
  slug: string;
  title: string;
  bio: string;
  theme: 'midnight' | 'aurora' | 'sand' | 'ocean';
  links: SmartLinkItem[];
  views: number;
}

export interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  tags: string[];
  kind: 'video' | 'short';
  visibility: 'public' | 'unlisted' | 'private' | 'scheduled';
  playlist: string;
  thumbnailUrl?: string;
  views: number;
  likes: number;
  comments: number;
  watchHours: number;
  ctr: number;
  publishedAt: string;
}

export interface ToastItem {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message?: string;
}
