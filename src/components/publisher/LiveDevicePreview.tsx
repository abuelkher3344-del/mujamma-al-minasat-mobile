import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Disc3,
  ExternalLink,
  Eye,
  Heart,
  MessageCircle,
  Play,
  Repeat2,
  Send,
  Share2,
  Shield,
  Smartphone,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { PLATFORM_SPECS } from '../../constants/platforms';
import { getEffectivePlatformText } from '../../services/platformEngine';
import {
  AccountProfile,
  AspectRatio,
  ContentType,
  MediaItem,
  PlatformId,
  PlatformOverride,
} from '../../types';
import { PlatformIcon } from '../ui/BrandIcons';

interface LiveDevicePreviewProps {
  account: AccountProfile;
  title: string;
  caption: string;
  linkUrl?: string;
  contentType: ContentType;
  aspectRatio: AspectRatio;
  media: MediaItem[];
  thumbnailUrl?: string;
  hashtags: string[];
  selectedPlatforms: PlatformId[];
  platformOverrides: Partial<Record<PlatformId, PlatformOverride>>;
}

const PREVIEW_SKINS: { id: PlatformId; label: string }[] = [
  { id: 'youtube', label: 'YouTube' },
  { id: 'tiktok', label: 'TikTok' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'x', label: 'X' },
  { id: 'telegram', label: 'Telegram' },
  { id: 'snapchat', label: 'Snapchat' },
];

export const LiveDevicePreview: React.FC<LiveDevicePreviewProps> = ({
  account,
  title,
  caption,
  linkUrl,
  contentType,
  aspectRatio,
  media,
  thumbnailUrl,
  hashtags,
  selectedPlatforms,
  platformOverrides,
}) => {
  const [deviceFrame, setDeviceFrame] = useState<'iphone' | 'android'>('iphone');
  const [previewPlatform, setPreviewPlatform] = useState<PlatformId>('tiktok');
  const [showSafeZones, setShowSafeZones] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);

  const activeSkin: PlatformId = useMemo(() => {
    if (PREVIEW_SKINS.some((s) => s.id === previewPlatform)) return previewPlatform;
    const firstMatch = PREVIEW_SKINS.find((s) => selectedPlatforms.includes(s.id));
    return firstMatch?.id ?? 'tiktok';
  }, [previewPlatform, selectedPlatforms]);

  const formatted = useMemo(
    () =>
      getEffectivePlatformText(
        {
          title,
          caption,
          hashtags,
          linkUrl,
          contentType,
          platformOverrides,
        },
        activeSkin,
      ),
    [title, caption, hashtags, linkUrl, contentType, platformOverrides, activeSkin],
  );

  const safeSlideIndex = media.length > 0 ? carouselIndex % media.length : 0;
  const activeMedia = media[safeSlideIndex];
  const visualUrl = activeMedia?.url ?? thumbnailUrl;

  const isVerticalSkin =
    activeSkin === 'tiktok' ||
    activeSkin === 'snapchat' ||
    (activeSkin === 'youtube' && contentType === 'short_reel') ||
    (activeSkin === 'instagram' && aspectRatio === '9:16');

  return (
    <div className="glass-panel gradient-border-card rounded-3xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
            معاينة الجوال الحية التفاعلية
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            تحديث فوري لكل حرف ومقاس ومنصة
          </p>
        </div>

        {/* Device Frame Switcher (iPhone / Android) */}
        <div className="inline-flex rounded-xl bg-slate-200/80 p-1 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setDeviceFrame('iphone')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
              deviceFrame === 'iphone'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-indigo-600 dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Smartphone className="h-3 w-3" />
            <span>iPhone</span>
          </button>
          <button
            type="button"
            onClick={() => setDeviceFrame('android')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
              deviceFrame === 'android'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-emerald-600 dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Smartphone className="h-3 w-3" />
            <span>Android</span>
          </button>
        </div>
      </div>

      {/* Platform UI Skin Switcher */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {PREVIEW_SKINS.map((skin) => {
            const isCurrent = activeSkin === skin.id;
            const isSelected = selectedPlatforms.includes(skin.id);
            return (
              <button
                key={skin.id}
                type="button"
                onClick={() => setPreviewPlatform(skin.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                  isCurrent
                    ? 'studio-gradient-btn'
                    : isSelected
                      ? 'emerald-surface-btn-active'
                      : 'emerald-surface-btn'
                }`}
              >
                <PlatformIcon platform={skin.id} className="h-3.5 w-3.5" />
                <span>{skin.label}</span>
              </button>
            );
          })}
        </div>

        {isVerticalSkin && (
          <button
            type="button"
            onClick={() => setShowSafeZones((prev) => !prev)}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[10px] font-bold transition ${
              showSafeZones
                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-200/70 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <Shield className="h-3 w-3" />
            <span>مناطق الأمان</span>
          </button>
        )}
      </div>

      {/* Authentic Phone Mockup */}
      <div
        className={`mx-auto mt-4 w-full max-w-[336px] bg-slate-950 p-2.5 shadow-2xl transition-all ${
          deviceFrame === 'iphone'
            ? 'rounded-[2.6rem] border-[6px] border-slate-800'
            : 'rounded-[1.9rem] border-[5px] border-slate-700'
        }`}
      >
        {/* Status Bar + Notch / Punch-Hole */}
        <div className="flex items-center justify-between px-4 pb-2 pt-1 text-[10px] font-bold text-slate-300">
          <span>9:41</span>
          {deviceFrame === 'iphone' ? (
            <div className="flex h-4 w-24 items-center justify-end rounded-full bg-black px-2">
              <span className="h-2 w-2 rounded-full bg-indigo-950 ring-1 ring-indigo-500/40" />
            </div>
          ) : (
            <div className="h-3 w-3 rounded-full bg-slate-800 ring-1 ring-slate-600" />
          )}
          <span>5G • 98%</span>
        </div>

        {/* Screen Content by Skin */}
        <div
          className={`overflow-hidden ${
            deviceFrame === 'iphone' ? 'rounded-[2rem]' : 'rounded-[1.35rem]'
          }`}
        >
          {/* 1. VERTICAL SKINS: TikTok / YouTube Shorts / Instagram Reels / Snapchat */}
          {isVerticalSkin ? (
            <div className="relative flex h-[445px] flex-col justify-between bg-slate-900 text-white">
              {visualUrl ? (
                <img
                  src={visualUrl}
                  alt="معاينة الغلاف"
                  className="absolute inset-0 h-full w-full object-cover opacity-90"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1120] via-[#312E81] to-[#059669] p-6 text-center">
                  <Play className="h-12 w-12 text-white/90" />
                  <p className="mt-2 text-xs font-bold text-indigo-100">
                    معاينة الفيديو العمودي ({aspectRatio})
                  </p>
                </div>
              )}

              {/* Safe Zones Guides */}
              {showSafeZones && (
                <div className="pointer-events-none absolute inset-x-3 bottom-24 top-12 z-20 rounded-xl border-2 border-dashed border-emerald-400/75 bg-emerald-500/5">
                  <span className="m-1.5 inline-block rounded bg-emerald-500/80 px-1.5 py-0.5 text-[9px] font-bold text-slate-950">
                    Safe Zone
                  </span>
                </div>
              )}

              {/* Top Overlay Bar */}
              <div className="relative z-10 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent px-4 py-3 text-xs font-bold">
                <span>
                  {activeSkin === 'tiktok'
                    ? 'أتابعه | لك'
                    : activeSkin === 'youtube'
                      ? 'YouTube Shorts'
                      : activeSkin === 'snapchat'
                        ? 'أضواء سناب'
                        : 'Reels'}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] backdrop-blur">
                  <PlatformIcon platform={activeSkin} className="h-3 w-3" />
                  {PLATFORM_SPECS[activeSkin].nameAr}
                </span>
              </div>

              {/* Bottom Caption + Side Action Stack */}
              <div className="relative z-10 flex items-end justify-between gap-3 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-extrabold text-white"
                      style={{ backgroundColor: account.accentColor }}
                    >
                      {account.avatarInitials}
                    </span>
                    <span className="truncate text-xs font-bold">{account.handle}</span>
                    <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[9px] font-extrabold text-white">
                      {activeSkin === 'youtube' ? 'اشتراك' : 'متابعة'}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-1 text-xs font-extrabold text-white">
                    {formatted.title || 'عنوان الفيديو يظهر هنا مباشرة'}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-200">
                    {formatted.caption || 'ابدأ الكتابة في المحرر لترى النص والوسوم تتحدث لحظياً هنا...'}
                  </p>
                </div>

                <div className="flex flex-col items-center gap-3 text-white">
                  <div className="flex flex-col items-center">
                    {activeSkin === 'youtube' ? <ThumbsUp className="h-5 w-5" /> : <Heart className="h-5 w-5" />}
                    <span className="text-[10px]">2.4K</span>
                  </div>
                  {activeSkin === 'youtube' && (
                    <div className="flex flex-col items-center">
                      <ThumbsDown className="h-5 w-5" />
                      <span className="text-[10px]">لم يعجبني</span>
                    </div>
                  )}
                  <div className="flex flex-col items-center">
                    <MessageCircle className="h-5 w-5" />
                    <span className="text-[10px]">184</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <Share2 className="h-5 w-5" />
                    <span className="text-[10px]">مشاركة</span>
                  </div>
                  {activeSkin === 'tiktok' && (
                    <Disc3 className="h-6 w-6 animate-spin text-indigo-300" />
                  )}
                </div>
              </div>
            </div>
          ) : activeSkin === 'telegram' ? (
            /* 2. TELEGRAM CHANNEL BUBBLE SKIN */
            <div className="flex min-h-[430px] flex-col justify-between bg-[#0E1621] p-3.5 text-slate-100">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold text-white"
                    style={{ backgroundColor: account.accentColor }}
                  >
                    {account.avatarInitials}
                  </span>
                  <div>
                    <span className="block text-xs font-bold">{account.name}</span>
                    <span className="block text-[10px] text-sky-400">قناة تيليجرام رسمية</span>
                  </div>
                </div>
                <PlatformIcon platform="telegram" className="h-4 w-4 text-sky-400" />
              </div>

              <div className="my-3 rounded-2xl bg-[#182533] p-3 shadow-md">
                {visualUrl && contentType !== 'text' && (
                  <img
                    src={visualUrl}
                    alt="غلاف تيليجرام"
                    className="mb-2.5 max-h-44 w-full rounded-xl object-cover"
                  />
                )}
                {formatted.title && (
                  <h4 className="font-heading text-xs font-extrabold text-white">
                    {formatted.title}
                  </h4>
                )}
                <p className="mt-1.5 whitespace-pre-line text-[11px] leading-relaxed text-slate-200">
                  {formatted.caption || 'رسالة القناة المباشرة تظهر هنا بالتنسيق الكامل...'}
                </p>
                {linkUrl && (
                  <div className="mt-2.5 flex items-center justify-center gap-1.5 rounded-xl bg-sky-500/20 py-2 text-[11px] font-bold text-sky-300">
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>فتح الرابط المرفق</span>
                  </div>
                )}
                <div className="mt-2 flex items-center justify-end gap-2 text-[10px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3 w-3" /> 1.8K
                  </span>
                  <span>9:41 م</span>
                </div>
              </div>

              <div className="rounded-xl bg-[#17212B] px-3 py-2 text-center text-[11px] font-bold text-sky-400">
                كتم الإشعارات
              </div>
            </div>
          ) : activeSkin === 'x' ? (
            /* 3. X (TWITTER) POST SKIN */
            <div className="min-h-[430px] bg-slate-950 p-4 text-slate-100">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-extrabold">منشور منصة X</span>
                <PlatformIcon platform="x" className="h-4 w-4 text-white" />
              </div>

              <div className="mt-3 flex gap-2.5">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white"
                  style={{ backgroundColor: account.accentColor }}
                >
                  {account.avatarInitials}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="truncate font-extrabold text-white">{account.name}</span>
                    <span className="truncate text-[11px] text-slate-400">{account.handle}</span>
                  </div>

                  <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-100">
                    {formatted.caption || 'تغريدتك المباشرة تظهر هنا مع حساب حد 280 حرفاً تلقائياً...'}
                  </p>

                  {visualUrl && contentType !== 'text' && (
                    <img
                      src={visualUrl}
                      alt="معاينة X"
                      className="mt-2.5 max-h-48 w-full rounded-2xl border border-slate-800 object-cover"
                    />
                  )}

                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5" /> 24</span>
                    <span className="inline-flex items-center gap-1"><Repeat2 className="h-3.5 w-3.5" /> 19</span>
                    <span className="inline-flex items-center gap-1"><Heart className="h-3.5 w-3.5" /> 142</span>
                    <span className="inline-flex items-center gap-1"><Bookmark className="h-3.5 w-3.5" /></span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* 4. YOUTUBE 16:9 / INSTAGRAM FEED / CAROUSEL SKIN */
            <div className="min-h-[430px] bg-white pb-4 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
              <div className="flex items-center justify-between border-b border-slate-200/70 px-4 py-2.5 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-extrabold text-white"
                    style={{ backgroundColor: account.accentColor }}
                  >
                    {account.avatarInitials}
                  </span>
                  <div className="min-w-0">
                    <span className="block truncate text-xs font-bold">{account.name}</span>
                    <span className="block text-[10px] text-slate-400">{account.handle}</span>
                  </div>
                </div>
                <PlatformIcon platform={activeSkin} className="h-4 w-4 text-slate-500" />
              </div>

              {contentType !== 'text' && (
                <div
                  className={`relative w-full overflow-hidden bg-slate-100 dark:bg-slate-800 ${
                    aspectRatio === '1:1'
                      ? 'aspect-square'
                      : aspectRatio === '4:5'
                        ? 'aspect-[4/5]'
                        : aspectRatio === '4:3'
                          ? 'aspect-[4/3]'
                          : aspectRatio === '21:9'
                            ? 'aspect-[21/9]'
                            : aspectRatio === 'social_cover'
                              ? 'aspect-[4/1]'
                              : 'aspect-video'
                  }`}
                >
                  {visualUrl ? (
                    <img src={visualUrl} alt="معاينة المنشور" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#070B14] via-[#312E81] to-[#059669] p-4 text-center text-white">
                      <Play className="h-9 w-9 opacity-90" />
                      <span className="mt-1.5 text-[11px] font-bold">مقاس المعاينة ({aspectRatio})</span>
                    </div>
                  )}

                  {media.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label="الشريحة السابقة"
                        onClick={() => setCarouselIndex((prev) => (prev - 1 + media.length) % media.length)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/55 p-1 text-white"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="الشريحة التالية"
                        onClick={() => setCarouselIndex((prev) => (prev + 1) % media.length)}
                        className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/55 p-1 text-white"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <span className="absolute bottom-2 left-2 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-bold text-white">
                        {safeSlideIndex + 1} / {media.length}
                      </span>
                    </>
                  )}
                </div>
              )}

              <div className="px-3.5 pt-3">
                {formatted.title && (
                  <h4 className="font-heading text-xs font-extrabold leading-snug text-slate-900 dark:text-white">
                    {formatted.title}
                  </h4>
                )}
                <p className="mt-1.5 whitespace-pre-line text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
                  {formatted.caption || 'ابدأ الكتابة في الحقول لتظهر المعاينة الحية هنا فوراً...'}
                </p>
                {contentType === 'link' && linkUrl && (
                  <div className="mt-2.5 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] dark:border-slate-700 dark:bg-slate-800/80">
                    <span className="truncate font-semibold text-indigo-600 dark:text-emerald-400">{linkUrl}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  </div>
                )}

                <div className="mt-3.5 flex items-center justify-between border-t border-slate-200/70 pt-2.5 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <div className="flex items-center gap-3 text-[11px]">
                    <span className="inline-flex items-center gap-1"><Heart className="h-3.5 w-3.5" /> إعجاب</span>
                    <span className="inline-flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5" /> تعليق</span>
                    <span className="inline-flex items-center gap-1"><Send className="h-3.5 w-3.5" /> إرسال</span>
                  </div>
                  <Bookmark className="h-3.5 w-3.5" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
