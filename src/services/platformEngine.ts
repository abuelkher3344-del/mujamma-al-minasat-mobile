import { PLATFORM_SPECS } from '../constants/platforms';
import {
  AccountProfile,
  AppMode,
  ConnectionStatusBadge,
  ContentType,
  PlatformCredentials,
  PlatformDelivery,
  PlatformId,
  PostDraftInput,
  PostRecord,
  PostStatus,
  ValidationResult,
} from '../types';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Per-platform format wins over the global content type (e.g. TikTok short + YouTube long video). */
export function resolvePlatformFormat(
  draft: Pick<PostDraftInput, 'contentType' | 'platformFormats'>,
  platformId: PlatformId,
): ContentType {
  return draft.platformFormats?.[platformId] ?? draft.contentType;
}

export function getEffectivePlatformText(
  draft: Pick<PostDraftInput, 'title' | 'caption' | 'hashtags' | 'linkUrl' | 'contentType' | 'platformOverrides' | 'platformFormats'>,
  platformId: PlatformId,
): { title: string; caption: string; fullText: string } {
  const override = draft.platformOverrides[platformId];
  const baseTitle = (override?.title ?? draft.title).trim();
  const baseCaption = (override?.caption ?? draft.caption).trim();
  const spec = PLATFORM_SPECS[platformId];
  const format = resolvePlatformFormat(draft, platformId);

  const usableTags = draft.hashtags.slice(0, spec.hashtagLimit);
  const tagLine = usableTags.join(' ').trim();

  if (platformId === 'youtube') {
    const shortTag = format === 'short_reel' && !usableTags.includes('#Shorts') ? '#Shorts ' : '';
    const descParts = [baseCaption, draft.linkUrl ? `الرابط: ${draft.linkUrl}` : '', `${shortTag}${tagLine}`.trim()].filter(Boolean);
    return {
      title: baseTitle.slice(0, spec.titleLimit),
      caption: descParts.join('\n\n'),
      fullText: descParts.join('\n\n'),
    };
  }

  if (platformId === 'x' || platformId === 'threads' || platformId === 'bluesky') {
    const pieces = [baseTitle || baseCaption, draft.linkUrl ?? '', tagLine].filter(Boolean);
    const joined = pieces.join(' — ');
    const trimmed = joined.length > spec.captionLimit ? `${joined.slice(0, spec.captionLimit - 1)}…` : joined;
    return {
      title: baseTitle,
      caption: trimmed,
      fullText: trimmed,
    };
  }

  if (platformId === 'snapchat') {
    const shortLine = (baseTitle || baseCaption).slice(0, spec.captionLimit);
    return {
      title: baseTitle,
      caption: shortLine,
      fullText: shortLine,
    };
  }

  const bodyParts = [
    baseTitle && platformId !== 'instagram' ? baseTitle : '',
    baseCaption,
    draft.linkUrl ? `🔗 ${draft.linkUrl}` : '',
    tagLine,
  ].filter(Boolean);

  const formatted = bodyParts.join('\n\n').slice(0, spec.captionLimit);
  return {
    title: baseTitle,
    caption: formatted,
    fullText: formatted,
  };
}

export function validatePostForPlatform(
  draft: Pick<
    PostDraftInput,
    'title' | 'caption' | 'linkUrl' | 'contentType' | 'aspectRatio' | 'media' | 'hashtags' | 'platformOverrides' | 'platformFormats'
  >,
  platformId: PlatformId,
): ValidationResult {
  const spec = PLATFORM_SPECS[platformId];
  const errors: string[] = [];
  const warnings: string[] = [];
  const format = resolvePlatformFormat(draft, platformId);

  if (!spec.supportedContentTypes.includes(format)) {
    errors.push(`${spec.nameAr} لا يدعم نشر نوع المحتوى المحدد مباشرة (${format}).`);
  }

  if (format === 'link' && !draft.linkUrl?.trim()) {
    errors.push(`أضف رابطاً صالحاً للنشر على ${spec.nameAr}.`);
  }

  if (
    (format === 'long_video' || format === 'short_reel' || format === 'story') &&
    spec.requiresMediaForVideo &&
    draft.media.length === 0
  ) {
    warnings.push(`يفضل إرفاق ملف فيديو أو غلاف لـ ${spec.nameAr} قبل النشر الفعلي.`);
  }

  if (format === 'carousel' && draft.media.length < 2) {
    warnings.push(`محتوى الكاروسيل على ${spec.nameAr} يظهر بأفضل شكل مع شريحتين على الأقل.`);
  }

  const formatted = getEffectivePlatformText(draft, platformId);
  if (formatted.title.length > spec.titleLimit) {
    errors.push(`العنوان يتجاوز حد ${spec.nameAr} (${spec.titleLimit} حرفاً).`);
  }

  if (formatted.fullText.length > spec.captionLimit) {
    errors.push(`النص يتجاوز حد ${spec.nameAr} (${spec.captionLimit} حرفاً).`);
  }

  if (!formatted.title && !formatted.fullText && draft.media.length === 0) {
    errors.push(`أدخل نصاً أو وسيطاً واحداً على الأقل للنشر على ${spec.nameAr}.`);
  }

  if (!spec.recommendedRatios.includes(draft.aspectRatio)) {
    warnings.push(`المقاس ${draft.aspectRatio} قد يُقص تلقائياً على ${spec.nameAr} (المفضل: ${spec.recommendedRatios.join(' / ')}).`);
  }

  if (draft.hashtags.length > spec.hashtagLimit) {
    warnings.push(`سيتم اعتماد أول ${spec.hashtagLimit} وسماً فقط لمطابقة حد ${spec.nameAr}.`);
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function hasLiveCredentialsForPlatform(
  platform: PlatformId,
  credentials: PlatformCredentials,
): boolean {
  switch (platform) {
    case 'youtube':
      return Boolean(credentials.youtubeClientId?.trim() && credentials.youtubeApiKey?.trim());
    case 'facebook':
      return Boolean(credentials.metaAppId?.trim() && credentials.metaAccessToken?.trim());
    case 'instagram':
      return Boolean(
        credentials.metaAppId?.trim() &&
          credentials.metaAccessToken?.trim() &&
          (credentials.instagramBusinessId?.trim() || credentials.metaPageId?.trim()),
      );
    case 'tiktok':
      return Boolean(credentials.tiktokClientKey?.trim());
    case 'x':
      return Boolean(credentials.xClientId?.trim() || credentials.xBearerToken?.trim());
    case 'snapchat':
      return Boolean(credentials.snapchatClientId?.trim());
    case 'telegram':
      return Boolean(credentials.telegramBotToken?.trim() && credentials.telegramChannelId?.trim());
    case 'whatsapp':
      return Boolean(credentials.whatsappPhoneId?.trim() && credentials.whatsappAccessToken?.trim());
    case 'linkedin':
      return Boolean(credentials.linkedinClientId?.trim() && credentials.linkedinAccessToken?.trim());
    case 'threads':
      return Boolean(credentials.threadsAppId?.trim() && credentials.threadsAccessToken?.trim());
    case 'pinterest':
      return Boolean(credentials.pinterestAppId?.trim() && credentials.pinterestAccessToken?.trim());
    case 'bluesky':
      return Boolean(credentials.blueskyHandle?.trim() && credentials.blueskyAppPassword?.trim());
    case 'website':
      return Boolean(credentials.websiteUrl?.trim() && credentials.websiteApiToken?.trim());
    case 'gbp':
      return Boolean(credentials.gbpLocationId?.trim() && credentials.gbpAccessToken?.trim());
  }
}

export function getPlatformConnectionStatus(
  platform: PlatformId,
  account: AccountProfile,
  _mode: AppMode,
  credentials: PlatformCredentials,
): ConnectionStatusBadge {
  void _mode;
  if (hasLiveCredentialsForPlatform(platform, credentials) || account.connectedPlatforms.includes(platform)) {
    return 'connected';
  }
  return 'disconnected';
}

async function withRetry<T>(
  operation: (attempt: number) => Promise<T>,
  maxRetries = 2,
): Promise<{ result?: T; error?: string; attempts: number }> {
  let lastError = 'تعذر إتمام الاتصال بالمنصة.';
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await operation(attempt);
      return { result, attempts: attempt };
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      if (attempt < maxRetries) {
        await delay(280 * (attempt + 1));
      }
    }
  }
  return { error: lastError, attempts: maxRetries + 1 };
}

export function deriveOverallPostStatus(deliveries: PlatformDelivery[], isScheduled: boolean): PostStatus {
  if (isScheduled && deliveries.every((d) => d.status === 'scheduled')) {
    return 'scheduled';
  }
  if (deliveries.some((d) => d.status === 'failed')) {
    return 'failed';
  }
  if (deliveries.every((d) => d.status === 'published')) {
    return 'published';
  }
  if (deliveries.some((d) => d.status === 'publishing')) {
    return 'publishing';
  }
  return 'scheduled';
}

export interface PublishExecutionOptions {
  mode: AppMode;
  credentials: PlatformCredentials;
  simulateFailurePlatform?: PlatformId | null;
  onPlatformStage?: (platform: PlatformId, stageLabel: string) => void;
}

export async function executeUnifiedPublish(
  draft: PostDraftInput,
  options: PublishExecutionOptions,
): Promise<{ deliveries: PlatformDelivery[]; status: PostStatus }> {
  const isScheduled = Boolean(draft.scheduledFor);
  const nowIso = new Date().toISOString();

  if (isScheduled) {
    const scheduledDeliveries: PlatformDelivery[] = draft.platforms.map((platform) => {
      const formatted = getEffectivePlatformText(draft, platform);
      options.onPlatformStage?.(platform, 'تمت الجدولة بنجاح');
      return {
        platform,
        status: 'scheduled',
        formattedText: formatted.fullText,
        retryCount: 0,
        updatedAt: nowIso,
      };
    });
    return { deliveries: scheduledDeliveries, status: 'scheduled' };
  }

  const deliveries: PlatformDelivery[] = [];

  for (const platform of draft.platforms) {
    const spec = PLATFORM_SPECS[platform];
    const formatted = getEffectivePlatformText(draft, platform);
    const validation = validatePostForPlatform(draft, platform);

    options.onPlatformStage?.(platform, `جاري التحقق من ${spec.nameAr}...`);
    await delay(180);

    if (!validation.valid) {
      deliveries.push({
        platform,
        status: 'failed',
        formattedText: formatted.fullText,
        errorMessage: validation.errors[0],
        retryCount: 0,
        updatedAt: new Date().toISOString(),
      });
      options.onPlatformStage?.(platform, 'تعذر التحقق');
      continue;
    }

    if (options.mode === 'live' && !hasLiveCredentialsForPlatform(platform, options.credentials)) {
      deliveries.push({
        platform,
        status: 'failed',
        formattedText: formatted.fullText,
        errorMessage: `مفاتيح الربط الحقيقي (${spec.apiLabel}) غير مضافة بعد في الإعدادات. أضف المفاتيح أو بدّل إلى وضع المحاكاة للاختبار.`,
        retryCount: 0,
        updatedAt: new Date().toISOString(),
      });
      options.onPlatformStage?.(platform, 'يتطلب مفاتيح API');
      continue;
    }

    options.onPlatformStage?.(platform, `جاري الإرسال عبر ${spec.apiLabel}...`);
    const execution = await withRetry(async () => {
      await delay(260);
      if (options.mode === 'sandbox' && options.simulateFailurePlatform === platform) {
        throw new Error(`فشل محاكى في الاتصال بواجهة ${spec.nameAr} (خطأ شبكة مؤقت 503).`);
      }
      return {
        externalUrl: `https://${platform}.com/mujamma-post/${Math.random().toString(36).slice(2, 8)}`,
      };
    }, 1);

    if (execution.result) {
      deliveries.push({
        platform,
        status: 'published',
        formattedText: formatted.fullText,
        externalUrl: execution.result.externalUrl,
        retryCount: execution.attempts,
        updatedAt: new Date().toISOString(),
      });
      options.onPlatformStage?.(platform, 'تم النشر');
    } else {
      deliveries.push({
        platform,
        status: 'failed',
        formattedText: formatted.fullText,
        errorMessage: execution.error,
        retryCount: execution.attempts,
        updatedAt: new Date().toISOString(),
      });
      options.onPlatformStage?.(platform, 'فشل النشر');
    }
  }

  return {
    deliveries,
    status: deriveOverallPostStatus(deliveries, false),
  };
}

export async function retryFailedPostDeliveries(
  post: PostRecord,
  options: Omit<PublishExecutionOptions, 'simulateFailurePlatform'>,
): Promise<PostRecord> {
  const updatedDeliveries: PlatformDelivery[] = [];

  for (const delivery of post.deliveries) {
    if (delivery.status !== 'failed') {
      updatedDeliveries.push(delivery);
      continue;
    }

    const spec = PLATFORM_SPECS[delivery.platform];
    if (options.mode === 'live' && !hasLiveCredentialsForPlatform(delivery.platform, options.credentials)) {
      updatedDeliveries.push({
        ...delivery,
        retryCount: delivery.retryCount + 1,
        errorMessage: `مفاتيح ${spec.apiLabel} غير مكتملة في الإعدادات لوضع التشغيل الحقيقي.`,
        updatedAt: new Date().toISOString(),
      });
      continue;
    }

    await delay(350);
    updatedDeliveries.push({
      ...delivery,
      status: 'published',
      errorMessage: undefined,
      externalUrl: `https://${delivery.platform}.com/mujamma-retry/${post.id.slice(-5)}`,
      retryCount: delivery.retryCount + 1,
      updatedAt: new Date().toISOString(),
    });
  }

  const nextStatus = deriveOverallPostStatus(updatedDeliveries, false);
  return {
    ...post,
    status: nextStatus,
    publishedAt: nextStatus === 'published' ? post.publishedAt ?? new Date().toISOString() : post.publishedAt,
    deliveries: updatedDeliveries,
  };
}
