import { readScopedStorage, removeScopedStorage, writeScopedStorage } from '../services/storage';
import { ContentType, PlatformId } from '../types';
import defaultPlatformsRaw from './defaultPlatformsData.json';

export type CustomPlatformCategory = 'web' | 'youtube' | 'social' | 'messaging';

export interface CustomPlatformLink {
  id: string;
  title: string;
  tag: string;
  platform: PlatformId;
  url: string;
  category: CustomPlatformCategory;
}

const VALID_PLATFORM_IDS: PlatformId[] = [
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

const PLATFORM_DEFAULT_TAG: Record<PlatformId, string> = {
  youtube: 'يوتيوب',
  facebook: 'فيسبوك',
  instagram: 'إنستغرام',
  tiktok: 'تيك توك',
  x: 'X (تويتر)',
  snapchat: 'سناب شات',
  telegram: 'تليجرام',
  whatsapp: 'واتساب',
  linkedin: 'لينكدإن',
  threads: 'Threads',
  bluesky: 'بلوسكاي',
  pinterest: 'بينتيريست',
  website: 'موقع ويب',
  gbp: 'Google Business',
};

/**
 * Neutral placeholder demo links for public preview visitors.
 * Users can clear them or import their own local JSON file into browser localStorage.
 */
export const DEMO_PLATFORM_LINKS: CustomPlatformLink[] = [
  {
    id: 'demo-web',
    title: 'الموقع التجريبي الرئيسي',
    tag: 'موقع ويب',
    platform: 'website',
    url: 'https://example.com/',
    category: 'web',
  },
  {
    id: 'demo-yt',
    title: 'قناة يوتيوب تجريبية',
    tag: 'يوتيوب',
    platform: 'youtube',
    url: 'https://www.youtube.com/@example',
    category: 'youtube',
  },
  {
    id: 'demo-ig',
    title: 'حساب إنستغرام تجريبي',
    tag: 'إنستغرام',
    platform: 'instagram',
    url: 'https://www.instagram.com/example/',
    category: 'social',
  },
  {
    id: 'demo-tt',
    title: 'حساب تيك توك تجريبي',
    tag: 'تيك توك',
    platform: 'tiktok',
    url: 'https://www.tiktok.com/@example',
    category: 'social',
  },
  {
    id: 'demo-x',
    title: 'حساب X تجريبي',
    tag: 'X (تويتر)',
    platform: 'x',
    url: 'https://x.com/example',
    category: 'social',
  },
  {
    id: 'demo-tg',
    title: 'قناة تليجرام تجريبية',
    tag: 'تليجرام',
    platform: 'telegram',
    url: 'https://t.me/example',
    category: 'messaging',
  },
];

export function getPlatformCategories(
  links: CustomPlatformLink[],
): { id: 'all' | CustomPlatformCategory; label: string }[] {
  return [
    { id: 'all', label: `الكل (${links.length})` },
    {
      id: 'youtube',
      label: `يوتيوب (${links.filter((p) => p.category === 'youtube').length})`,
    },
    {
      id: 'social',
      label: `سوشيال (${links.filter((p) => p.category === 'social').length})`,
    },
    {
      id: 'messaging',
      label: `تليجرام وواتساب (${links.filter((p) => p.category === 'messaging').length})`,
    },
    {
      id: 'web',
      label: `المواقع (${links.filter((p) => p.category === 'web').length})`,
    },
  ];
}

export function getLinksByPlatformType(
  links: CustomPlatformLink[],
  platform: PlatformId,
): CustomPlatformLink[] {
  return links.filter((item) => item.platform === platform);
}

export function getLinksByPlatformTypes(
  links: CustomPlatformLink[],
  platforms: PlatformId[],
): CustomPlatformLink[] {
  const set = new Set<PlatformId>(platforms);
  return links.filter((item) => set.has(item.platform));
}

export function formatShortUrlPreview(url: string): string {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    const path = parsed.pathname === '/' ? '' : parsed.pathname;
    return `${host}${path}`;
  } catch {
    return url;
  }
}

function detectPlatformFromUrl(url: string): PlatformId {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.includes('youtube.') || host.includes('youtu.be')) return 'youtube';
    if (host.includes('facebook.') || host.includes('fb.')) return 'facebook';
    if (host.includes('instagram.')) return 'instagram';
    if (host.includes('tiktok.')) return 'tiktok';
    if (host === 'x.com' || host.endsWith('.x.com') || host.includes('twitter.')) return 'x';
    if (host.includes('snapchat.')) return 'snapchat';
    if (host.includes('t.me') || host.includes('telegram.')) return 'telegram';
    if (host.includes('whatsapp.')) return 'whatsapp';
    if (host.includes('linkedin.')) return 'linkedin';
    if (host.includes('threads.')) return 'threads';
    if (host.includes('bsky.')) return 'bluesky';
    if (host.includes('pinterest.')) return 'pinterest';
    if (host.includes('g.page') || host.includes('business.google')) return 'gbp';
    return 'website';
  } catch {
    return 'website';
  }
}

function deriveCategoryFromPlatform(platform: PlatformId): CustomPlatformCategory {
  if (platform === 'youtube') return 'youtube';
  if (platform === 'telegram' || platform === 'whatsapp') return 'messaging';
  if (platform === 'website' || platform === 'gbp') return 'web';
  return 'social';
}

function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function parseCustomPlatformLinksJson(rawJson: string): {
  ok: boolean;
  links: CustomPlatformLink[];
  message: string;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      ok: false,
      links: [],
      message: 'ملف JSON غير صالح. تأكد من تنسيق الملف وأعد المحاولة.',
    };
  }

  const rawItems: unknown[] | null = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { links?: unknown }).links)
      ? (parsed as { links: unknown[] }).links
      : null;

  if (!rawItems) {
    return {
      ok: false,
      links: [],
      message: 'يجب أن يحتوي ملف JSON على مصفوفة روابط أو كائن يضم المفتاح "links".',
    };
  }

  const seenIds = new Set<string>();
  const normalized: CustomPlatformLink[] = [];

  for (let idx = 0; idx < rawItems.length; idx++) {
    const entry = rawItems[idx];
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;

    const url = typeof obj.url === 'string' ? obj.url.trim() : '';
    const title = typeof obj.title === 'string' ? obj.title.trim() : '';
    if (!url || !isSafeHttpUrl(url) || !title) continue;

    const rawPlatform = typeof obj.platform === 'string' ? obj.platform.trim() : '';
    const platform: PlatformId = VALID_PLATFORM_IDS.includes(rawPlatform as PlatformId)
      ? (rawPlatform as PlatformId)
      : detectPlatformFromUrl(url);

    const rawCategory = typeof obj.category === 'string' ? obj.category.trim() : '';
    const category: CustomPlatformCategory =
      rawCategory === 'web' ||
      rawCategory === 'youtube' ||
      rawCategory === 'social' ||
      rawCategory === 'messaging'
        ? rawCategory
        : deriveCategoryFromPlatform(platform);

    const tag =
      typeof obj.tag === 'string' && obj.tag.trim()
        ? obj.tag.trim()
        : PLATFORM_DEFAULT_TAG[platform];

    const baseId =
      typeof obj.id === 'string' && obj.id.trim()
        ? obj.id.trim()
        : `custom-${platform}-${idx + 1}`;
    let id = baseId;
    let suffix = 2;
    while (seenIds.has(id)) {
      id = `${baseId}-${suffix++}`;
    }
    seenIds.add(id);

    normalized.push({ id, title, tag, platform, url, category });
  }

  if (normalized.length === 0) {
    return {
      ok: false,
      links: [],
      message: 'لم يتم العثور على روابط صالحة داخل ملف JSON (كل عنصر يحتاج title و url يبدأ بـ https://).',
    };
  }

  return {
    ok: true,
    links: normalized,
    message: `تم استيراد ${normalized.length} رابطاً محلياً إلى متصفحك فقط.`,
  };
}

export function serializePlatformLinksJson(links: CustomPlatformLink[]): string {
  return JSON.stringify({ version: 1, links }, null, 2);
}

export const PUBLIC_CATALOG_URL = './catalog.json';

export async function fetchPublicDemoCatalog(): Promise<CustomPlatformLink[]> {
  try {
    const response = await fetch(PUBLIC_CATALOG_URL, { cache: 'no-store' });
    if (!response.ok) return [];
    const raw = await response.text();
    const parsed = JSON.parse(raw) as { links?: unknown };
    if (Array.isArray(parsed?.links) && parsed.links.length === 0) return [];
    const validated = parseCustomPlatformLinksJson(raw);
    return validated.ok ? validated.links : [];
  } catch {
    return [];
  }
}

// ───────────────────────── Local-only Publish Webhook (per-client localStorage) ─────────────────────────

export const MOBILE_DEFAULT_PLATFORM_LINKS: CustomPlatformLink[] = (() => {
  const parsed = parseCustomPlatformLinksJson(JSON.stringify(defaultPlatformsRaw));
  return parsed.ok ? parsed.links : [];
})();

export const PUBLISH_WEBHOOK_STORAGE_KEY = 'mujamma_mobile_v1_publish_webhook_url';
export const PRIVATE_DATA_ENDPOINT = './platforms-data.json';

export async function fetchPrivatePlatformLinks(): Promise<{
  ok: boolean;
  links: CustomPlatformLink[];
  message: string;
}> {
  try {
    const response = await fetch(PRIVATE_DATA_ENDPOINT, { cache: 'no-store' });
    if (response.ok) {
      const raw = await response.text();
      const parsed = parseCustomPlatformLinksJson(raw);
      if (parsed.ok && parsed.links.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fall back to embedded default platform links below (e.g., offline mode)
  }
  return {
    ok: MOBILE_DEFAULT_PLATFORM_LINKS.length > 0,
    links: MOBILE_DEFAULT_PLATFORM_LINKS,
    message: `تم تحميل ${MOBILE_DEFAULT_PLATFORM_LINKS.length} منصة من النسخة المدمجة.`,
  };
}

export function readPublishWebhookUrl(workspaceId = 'guest'): string {
  try {
    const scoped = readScopedStorage<string>(workspaceId, 'publish_webhook_url', '');
    if (scoped.trim()) return scoped.trim();
    if (workspaceId === 'guest' && typeof window !== 'undefined') {
      return window.localStorage.getItem(PUBLISH_WEBHOOK_STORAGE_KEY)?.trim() ?? '';
    }
    return '';
  } catch {
    return '';
  }
}

export function writePublishWebhookUrl(url: string, workspaceId = 'guest'): void {
  try {
    const clean = url.trim();
    if (!clean) {
      removeScopedStorage(workspaceId, 'publish_webhook_url');
    } else {
      writeScopedStorage(workspaceId, 'publish_webhook_url', clean);
    }
  } catch {
    // Ignore storage quota / private-mode errors gracefully
  }
}

export function isValidWebhookUrl(url: string): boolean {
  const clean = url.trim();
  if (!clean) return false;
  try {
    const parsed = new URL(clean);
    if (parsed.protocol === 'https:') return true;
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export interface PublishWebhookPayload {
  source: 'mujamma-al-minasat';
  title: string;
  caption: string;
  linkUrl?: string;
  hashtags: string[];
  fullText: string;
  contentType?: ContentType;
  targets: {
    id: string;
    title: string;
    platform: PlatformId;
    url: string;
  }[];
  sentAt: string;
}

export async function dispatchPublishWebhook(
  webhookUrl: string,
  payload: PublishWebhookPayload,
): Promise<{ ok: boolean; status?: number; message: string }> {
  const clean = webhookUrl.trim();
  if (!isValidWebhookUrl(clean)) {
    return {
      ok: false,
      message: 'أدخل رابط Webhook صالحاً يبدأ بـ https:// (أو http://localhost للتجربة المحلية).',
    };
  }

  try {
    const response = await fetch(clean, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        message: `رفض خادم Webhook الطلب (HTTP ${response.status}). تحقق من الرابط والصلاحيات.`,
      };
    }

    return {
      ok: true,
      status: response.status,
      message: `تم إرسال المنشور و${payload.targets.length} منصة إلى Webhook بنجاح (HTTP ${response.status}).`,
    };
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      message: `تعذر الاتصال بـ Webhook (قد يكون بسبب CORS أو انقطاع الشبكة): ${detail}`,
    };
  }
}

// ───────────────────────── Clipboard & Multi-Platform Direct Open ─────────────────────────

export function formatDirectPostText(input: {
  title?: string;
  caption?: string;
  linkUrl?: string;
  hashtags?: string[];
}): string {
  const title = input.title?.trim() ?? '';
  const caption = input.caption?.trim() ?? '';
  const linkUrl = input.linkUrl?.trim() ?? '';
  const tags = (input.hashtags ?? [])
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => (t.startsWith('#') ? t : `#${t.replace(/\s+/g, '_')}`));

  return [title, caption, linkUrl ? `🔗 ${linkUrl}` : '', tags.join(' ')].filter(Boolean).join('\n\n');
}

export function parseHashtagsInput(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(/[\s,،]+/)
        .map((token) => token.trim())
        .filter(Boolean)
        .map((token) => (token.startsWith('#') ? token : `#${token}`)),
    ),
  );
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function openSelectedPlatforms(targets: CustomPlatformLink[]): {
  opened: CustomPlatformLink[];
  blocked: CustomPlatformLink[];
} {
  const opened: CustomPlatformLink[] = [];
  const blocked: CustomPlatformLink[] = [];

  for (const target of targets) {
    try {
      const win = window.open(target.url, '_blank', 'noopener,noreferrer');
      if (win === null) {
        blocked.push(target);
      } else {
        opened.push(target);
      }
    } catch {
      blocked.push(target);
    }
  }

  return { opened, blocked };
}
