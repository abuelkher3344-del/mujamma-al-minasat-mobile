import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  ImagePlus,
  Loader2,
  Palette,
  Send,
  Sparkles,
  Trash2,
  Type,
} from 'lucide-react';
import { useApp } from '../../context/appContextStore';
import { generateAIThumbnailImage } from '../../services/aiStudioService';
import { AspectRatio } from '../../types';

interface ThumbnailStudioProps {
  initialHeadline?: string;
  initialSubtitle?: string;
  initialRatio?: AspectRatio;
  initialPrompt?: string;
}

interface GradientPreset {
  id: string;
  name: string;
  start: string;
  mid: string;
  end: string;
  accent: string;
  textColor: string;
}

const GRADIENT_PRESETS: GradientPreset[] = [
  {
    id: 'studio-emerald-slate',
    name: 'سليت وزمردي هادئ',
    start: '#0f172a',
    mid: '#115e59',
    end: '#10b981',
    accent: '#34d399',
    textColor: '#F8FAFC',
  },
  {
    id: 'midnight-violet',
    name: 'ليلي بنفسجي فخم',
    start: '#090D16',
    mid: '#1E1B4B',
    end: '#4F46E5',
    accent: '#A5B4FC',
    textColor: '#FFFFFF',
  },
  {
    id: 'emerald-pulse',
    name: 'زمردي مشرق عصري',
    start: '#022C22',
    mid: '#065F46',
    end: '#0EA5E9',
    accent: '#6EE7B7',
    textColor: '#F8FAFC',
  },
  {
    id: 'crimson-creator',
    name: 'يوتيوب عالي الجذب',
    start: '#111827',
    mid: '#4C0519',
    end: '#E11D48',
    accent: '#FDA4AF',
    textColor: '#FFFFFF',
  },
  {
    id: 'royal-amber',
    name: 'كحلي بلمسة ذهبية',
    start: '#0B1120',
    mid: '#1E293B',
    end: '#334155',
    accent: '#FBBF24',
    textColor: '#FFFFFF',
  },
  {
    id: 'pearl-clean',
    name: 'لؤلؤي نهاري أنيق',
    start: '#EEF2FF',
    mid: '#F8FAFC',
    end: '#D1FAE5',
    accent: '#4F46E5',
    textColor: '#0F172A',
  },
];

const CANVAS_DIMENSIONS: Record<AspectRatio, { width: number; height: number; label: string }> = {
  '9:16': { width: 1080, height: 1920, label: '1080×1920 (ريلز / شورتس / تيك توك)' },
  '16:9': { width: 1920, height: 1080, label: '1920×1080 (يوتيوب / عرض أفقي)' },
  '1:1': { width: 1080, height: 1080, label: '1080×1080 (منشور مربع)' },
  '4:5': { width: 1080, height: 1350, label: '1080×1350 (إنستغرام رأسي)' },
  '4:3': { width: 1440, height: 1080, label: '1440×1080 (عرض كلاسيكي 4:3)' },
  '21:9': { width: 2560, height: 1080, label: '2560×1080 (سينمائي 21:9)' },
  youtube_cover: { width: 2560, height: 1440, label: '2560×1440 (غلاف قناة يوتيوب)' },
  social_cover: { width: 1584, height: 396, label: '1584×396 (غلاف فيسبوك / لينكدإن)' },
};

function wrapArabicLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let currentLine = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${currentLine} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        currentLine = candidate;
      } else {
        lines.push(currentLine);
        currentLine = words[i];
      }
    }
    lines.push(currentLine);
  }
  return lines;
}

export const ThumbnailStudio: React.FC<ThumbnailStudioProps> = ({
  initialHeadline,
  initialSubtitle,
  initialRatio,
  initialPrompt,
}) => {
  const { credentials, hasGeminiKey, openPublisherWithPrefill, addToast, setActiveTab } = useApp();

  const [ratio, setRatio] = useState<AspectRatio>(() => initialRatio ?? '9:16');
  const [presetId, setPresetId] = useState<string>('studio-emerald-slate');
  const [badgeText, setBadgeText] = useState('إصدار Studio Pro');
  const [headline, setHeadline] = useState(
    () => initialHeadline || 'كيف تصنع محتوى عربي ينتشر بسرعة على كل المنصات',
  );
  const [subtitle, setSubtitle] = useState(
    () => initialSubtitle || 'خطوات عملية • هوك قوي • نتائج مضاعفة',
  );
  const [fontSizeScale, setFontSizeScale] = useState<number>(100);
  const [overlayOpacity, setOverlayOpacity] = useState<number>(42);
  const [showLuxuryFrame, setShowLuxuryFrame] = useState(true);
  const [customBgUrl, setCustomBgUrl] = useState<string | null>(null);
  const [loadedBgImage, setLoadedBgImage] = useState<HTMLImageElement | null>(null);

  const [aiImagePrompt, setAiImagePrompt] = useState(
    () =>
      initialPrompt ||
      'Modern calm dark slate creator studio background with luminous emerald and soft teal rim light, minimalist editorial composition',
  );
  const [isGeneratingBg, setIsGeneratingBg] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activePreset = useMemo(
    () => GRADIENT_PRESETS.find((g) => g.id === presetId) ?? GRADIENT_PRESETS[0],
    [presetId],
  );

  const dims = CANVAS_DIMENSIONS[ratio];

  useEffect(() => {
    if (!customBgUrl) {
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!cancelled) {
        setLoadedBgImage(img);
      }
    };
    img.src = customBgUrl;
    return () => {
      cancelled = true;
    };
  }, [customBgUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = dims;
    ctx.clearRect(0, 0, width, height);

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, activePreset.start);
    grad.addColorStop(0.55, activePreset.mid);
    grad.addColorStop(1, activePreset.end);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    if (customBgUrl && loadedBgImage) {
      const imgRatio = loadedBgImage.width / loadedBgImage.height;
      const canvasRatio = width / height;
      let drawW = width;
      let drawH = height;
      let offsetX = 0;
      let offsetY = 0;
      if (imgRatio > canvasRatio) {
        drawW = height * imgRatio;
        offsetX = (width - drawW) / 2;
      } else {
        drawH = width / imgRatio;
        offsetY = (height - drawH) / 2;
      }
      ctx.drawImage(loadedBgImage, offsetX, offsetY, drawW, drawH);

      ctx.fillStyle = `rgba(7, 11, 20, ${overlayOpacity / 100})`;
      ctx.fillRect(0, 0, width, height);
    } else {
      ctx.save();
      ctx.globalAlpha = 0.24;
      ctx.fillStyle = activePreset.accent;
      ctx.beginPath();
      ctx.arc(width * 0.85, height * 0.18, Math.min(width, height) * 0.28, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 0.14;
      ctx.beginPath();
      ctx.arc(width * 0.16, height * 0.84, Math.min(width, height) * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (showLuxuryFrame) {
      const pad = Math.round(Math.min(width, height) * 0.055);
      ctx.save();
      ctx.strokeStyle = activePreset.accent;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(pad, pad, width - pad * 2, height - pad * 2, 36);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const baseFontSize =
      ratio === 'social_cover'
        ? 44
        : ratio === 'youtube_cover'
          ? 92
          : ratio === '21:9'
            ? 76
            : ratio === '16:9'
              ? 86
              : ratio === '4:3'
                ? 76
                : ratio === '9:16'
                  ? 78
                  : ratio === '4:5'
                    ? 70
                    : 66;
    const headlineSize = Math.round((baseFontSize * fontSizeScale) / 100);
    const maxTextWidth = width * 0.82;

    ctx.font = `800 ${headlineSize}px Cairo, Tajawal, sans-serif`;
    const lines = wrapArabicLines(ctx, headline.trim() || 'أدخل عنوان الغلاف هنا', maxTextWidth);
    const lineHeight = Math.round(headlineSize * 1.32);
    const totalBlockHeight = lines.length * lineHeight;
    const centerY = height * 0.5;
    const firstLineY = centerY - totalBlockHeight / 2 + lineHeight / 2;

    if (badgeText.trim()) {
      const badgeFontSize = Math.round(headlineSize * 0.42);
      ctx.font = `700 ${badgeFontSize}px Cairo, Tajawal, sans-serif`;
      const badgeMetrics = ctx.measureText(badgeText.trim());
      const pillW = Math.min(width * 0.72, badgeMetrics.width + 64);
      const pillH = Math.round(badgeFontSize * 1.9);
      const pillX = (width - pillW) / 2;
      const pillY = firstLineY - lineHeight * 0.7 - pillH - 22;

      ctx.fillStyle = activePreset.accent;
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 999);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.strokeStyle = activePreset.accent;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = activePreset.textColor;
      ctx.fillText(badgeText.trim(), width / 2, pillY + pillH / 2 + 2);
    }

    ctx.font = `800 ${headlineSize}px Cairo, Tajawal, sans-serif`;
    ctx.fillStyle = activePreset.textColor;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;

    lines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, firstLineY + idx * lineHeight);
    });

    if (subtitle.trim()) {
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 2;
      const subFontSize = Math.round(headlineSize * 0.48);
      ctx.font = `500 ${subFontSize}px Tajawal, Cairo, sans-serif`;
      ctx.fillStyle = activePreset.id === 'pearl-clean' ? '#334155' : '#A7F3D0';
      const subY = firstLineY + lines.length * lineHeight + 28;
      ctx.fillText(subtitle.trim(), width / 2, subY, maxTextWidth);
    }

    ctx.restore();
  }, [
    dims,
    ratio,
    activePreset,
    customBgUrl,
    loadedBgImage,
    overlayOpacity,
    showLuxuryFrame,
    badgeText,
    headline,
    subtitle,
    fontSizeScale,
  ]);

  const handleUploadBg = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomBgUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleGenerateAIBackground = async () => {
    if (!hasGeminiKey) {
      addToast({
        type: 'warning',
        title: 'مفتاح Gemini API غير مضاف بعد',
        message: 'انتقل للإعدادات لإضافة مفتاح Gemini لتوليد خلفيات بالذكاء الاصطناعي فوراً.',
      });
      setActiveTab('settings');
      return;
    }

    setIsGeneratingBg(true);
    try {
      const dataUrl = await generateAIThumbnailImage({
        prompt: aiImagePrompt,
        aspectRatio: ratio,
        geminiApiKey: credentials.geminiApiKey ?? '',
      });
      setCustomBgUrl(dataUrl);
      addToast({
        type: 'success',
        title: 'تم توليد خلفية بصرية جديدة بـ Gemini AI',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'تعذر توليد الصورة بالذكاء الاصطناعي',
        message: err instanceof Error ? err.message : 'تحقق من صحة مفتاح Gemini API.',
      });
    } finally {
      setIsGeneratingBg(false);
    }
  };

  const handleDownload = (format: 'png' | 'jpeg') => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const mime = format === 'png' ? 'image/png' : 'image/jpeg';
    const dataUrl = canvas.toDataURL(mime, 0.94);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `mujamma-cover-${ratio.replace(':', 'x')}.${format === 'png' ? 'png' : 'jpg'}`;
    link.click();
    addToast({
      type: 'success',
      title: `تم تصدير الغلاف بصيغة ${format.toUpperCase()} (${dims.width}×${dims.height})`,
    });
  };

  const handleUseInPublisher = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    openPublisherWithPrefill({
      thumbnailUrl: dataUrl,
      aspectRatio: ratio,
      title: headline.trim(),
    });
    addToast({
      type: 'success',
      title: 'تم اعتماد الغلاف مباشرة داخل شاشة النشر',
    });
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Controls Column */}
      <div className="space-y-4 xl:col-span-5">
        <section className="glass-panel space-y-4 rounded-3xl p-5">
          <div>
            <h3 className="font-heading flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
              <Palette className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
              <span>أبعاد التصميم والقالب اللوني</span>
            </h3>
            <p className="mt-2.5 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
              مقاسات المحتوى
            </p>
            <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {(
                [
                  { id: '9:16', label: '9:16', sub: 'ريلز / شورتس / تيك توك' },
                  { id: '16:9', label: '16:9', sub: 'يوتيوب / عرض أفقي' },
                  { id: '1:1', label: '1:1', sub: 'منشور مربع' },
                  { id: '4:5', label: '4:5', sub: 'إنستغرام رأسي' },
                  { id: '4:3', label: '4:3', sub: 'عرض كلاسيكي' },
                  { id: '21:9', label: '21:9', sub: 'سينمائي' },
                ] as { id: AspectRatio; label: string; sub: string }[]
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRatio(r.id)}
                  className={`rounded-2xl border px-2.5 py-2 text-center transition ${
                    ratio === r.id ? 'emerald-surface-btn-active' : 'emerald-surface-btn'
                  }`}
                >
                  <span className="block text-sm font-extrabold">{r.label}</span>
                  <span className="block text-[10px] opacity-80">{r.sub}</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-[11px] font-extrabold text-teal-700 dark:text-teal-300">
              قوالب أغلفة المنصات
            </p>
            <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(
                [
                  { id: 'youtube_cover', label: 'غلاف يوتيوب', sub: '2560×1440' },
                  { id: 'social_cover', label: 'غلاف فيسبوك / لينكدإن', sub: '1584×396' },
                ] as { id: AspectRatio; label: string; sub: string }[]
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRatio(r.id)}
                  className={`rounded-2xl border px-3 py-2 text-center transition ${
                    ratio === r.id ? 'emerald-surface-btn-active' : 'emerald-surface-btn'
                  }`}
                >
                  <span className="block text-xs font-extrabold">{r.label}</span>
                  <span className="block text-[10px] opacity-80" dir="ltr">{r.sub}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-2 block text-xs font-bold text-slate-600 dark:text-slate-300">
              تدرجات Studio Pro الجاهزة
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {GRADIENT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setPresetId(preset.id)}
                  className={`flex items-center gap-2 rounded-xl border p-2 text-right transition ${
                    presetId === preset.id
                      ? 'emerald-surface-btn-active'
                      : 'emerald-surface-btn'
                  }`}
                >
                  <span
                    className="h-6 w-6 shrink-0 rounded-lg border border-white/20"
                    style={{
                      background: `linear-gradient(135deg, ${preset.start}, ${preset.end})`,
                    }}
                  />
                  <span className="truncate text-[11px] font-bold text-slate-800 dark:text-slate-200">
                    {preset.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="glass-panel space-y-3 rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-heading flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
              <Sparkles className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
              <span>توليد خلفية بالذكاء الاصطناعي أو رفع صورة</span>
            </h3>
            {customBgUrl && (
              <button
                type="button"
                onClick={() => {
                  setCustomBgUrl(null);
                  setLoadedBgImage(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-bold text-rose-500 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" />
                إزالة
              </button>
            )}
          </div>

          <textarea
            rows={2}
            value={aiImagePrompt}
            onChange={(e) => setAiImagePrompt(e.target.value)}
            placeholder="صف المشهد البصري للخلفية..."
            className="w-full rounded-2xl border border-slate-200/80 bg-white/90 px-3.5 py-2.5 text-xs text-slate-800 dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-slate-100"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isGeneratingBg}
              onClick={handleGenerateAIBackground}
              className="studio-gradient-btn inline-flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold disabled:opacity-60"
            >
              {isGeneratingBg ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>
                {isGeneratingBg ? 'جاري التوليد...' : 'توليد خلفية بـ Gemini AI'}
              </span>
            </button>

            <label className="emerald-surface-btn inline-flex cursor-pointer items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-bold">
              <ImagePlus className="h-4 w-4" />
              <span>رفع صورة</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadBg}
                className="hidden"
              />
            </label>
          </div>

          {customBgUrl && (
            <div className="pt-1">
              <div className="flex justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
                <span>تعتيم الخلفية لوضوح النص</span>
                <span>{overlayOpacity}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={80}
                value={overlayOpacity}
                onChange={(e) => setOverlayOpacity(Number(e.target.value))}
                className="mt-1 w-full accent-emerald-500"
              />
            </div>
          )}
        </section>

        <section className="glass-panel space-y-3.5 rounded-3xl p-5">
          <h3 className="font-heading flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
            <Type className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
            <span>النصوص العربية وتنسيق الغلاف</span>
          </h3>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
              شارة علوية مختصرة (Badge)
            </label>
            <input
              type="text"
              value={badgeText}
              onChange={(e) => setBadgeText(e.target.value)}
              className="w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-900/75 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
              العنوان الرئيسي البارز
            </label>
            <textarea
              rows={2}
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm font-bold dark:border-slate-700 dark:bg-slate-900/75 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
              السطر الفرعي الداعم
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900/75 dark:text-white"
            />
          </div>

          <div className="flex items-center justify-between gap-4 pt-1">
            <div className="flex-1">
              <div className="flex justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
                <span>حجم الخط</span>
                <span>{fontSizeScale}%</span>
              </div>
              <input
                type="range"
                min={70}
                max={135}
                value={fontSizeScale}
                onChange={(e) => setFontSizeScale(Number(e.target.value))}
                className="mt-1 w-full accent-emerald-500"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={showLuxuryFrame}
                onChange={(e) => setShowLuxuryFrame(e.target.checked)}
                className="h-4 w-4 rounded accent-emerald-500"
              />
              <span>إطار زجاجي</span>
            </label>
          </div>
        </section>
      </div>

      {/* Live Canvas Preview & Export Column */}
      <div className="xl:col-span-7">
        <section className="glass-panel gradient-border-card flex flex-col justify-between rounded-3xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
                معاينة الغلاف بدقة التصدير الكاملة
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{dims.label}</p>
            </div>
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              PNG / JPG جاهز للنشر
            </span>
          </div>

          <div className="mt-4 flex min-h-[360px] items-center justify-center rounded-2xl bg-slate-900/5 p-4 dark:bg-slate-950/70">
            <canvas
              ref={canvasRef}
              width={dims.width}
              height={dims.height}
              className="max-h-[490px] max-w-full rounded-2xl shadow-2xl"
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleUseInPublisher}
              className="studio-gradient-btn inline-flex flex-1 items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-extrabold"
            >
              <Send className="h-4 w-4" />
              <span>اعتماد فوري كغلاف في شاشة النشر</span>
            </button>

            <button
              type="button"
              onClick={() => handleDownload('png')}
              className="emerald-surface-btn inline-flex items-center gap-2 rounded-2xl px-4 py-3.5 text-xs font-extrabold shadow-sm"
            >
              <Download className="h-4 w-4" />
              <span>تصدير PNG</span>
            </button>

            <button
              type="button"
              onClick={() => handleDownload('jpeg')}
              className="emerald-surface-btn inline-flex items-center gap-2 rounded-2xl px-4 py-3.5 text-xs font-extrabold shadow-sm"
            >
              <Download className="h-4 w-4" />
              <span>تصدير JPG</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
