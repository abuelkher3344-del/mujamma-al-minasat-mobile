import React, { useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Clock,
  Code2,
  Copy,
  FileCheck2,
  FileText,
  Hash,
  Image,
  Loader2,
  Repeat,
  Send,
  Sparkles,
  Tag,
  Wand2,
  Zap,
} from 'lucide-react';
import {
  ASPECT_RATIO_OPTIONS,
  CONTENT_DIALECT_OPTIONS,
  CONTENT_LENGTH_OPTIONS,
  SCRIPT_TONE_OPTIONS,
  TARGET_AUDIENCE_OPTIONS,
} from '../../constants/presets';
import { useApp } from '../../context/appContextStore';
import {
  enhanceAndPolishScript,
  generateAIContentPackage,
  generateProImagePrompt,
  generateThreeHooks,
  generateTrendingHashtags,
  repurposeLongContent,
} from '../../services/aiStudioService';
import {
  AIGeneratedPackage,
  AIHookIdea,
  AIRepurposedPack,
  AIVisualPrompt,
  AspectRatio,
  ContentDialect,
  ContentLength,
  ContentType,
  ScriptTone,
  TargetAudience,
} from '../../types';
import { SmartDropdown } from '../ui/SmartDropdown';
import { ThumbnailStudio } from './ThumbnailStudio';
import { CodeArchitectureHelper } from './CodeArchitectureHelper';

type StudioTabId = 'script' | 'thumbnail' | 'repurpose' | 'architecture';

export const AIStudioView: React.FC = () => {
  const {
    activeAccount,
    credentials,
    hasGeminiKey,
    openPublisherWithPrefill,
    addHashtagSet,
    saveDraftPost,
    addToast,
    setActiveTab,
  } = useApp();

  const [studioTab, setStudioTab] = useState<StudioTabId>('script');
  const [topic, setTopic] = useState('أفضل 3 خطوات لمضاعفة انتشار محتواك العربي عبر الفيديو القصير');
  const [contentType, setContentType] = useState<ContentType>('short_reel');
  const [tone, setTone] = useState<ScriptTone>('energetic');
  const [length, setLength] = useState<ContentLength>('60s');
  const [audience, setAudience] = useState<TargetAudience>('creators');
  const [dialect, setDialect] = useState<ContentDialect>('modern_arabic');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');

  const [isGenerating, setIsGenerating] = useState(false);
  const [actionBusy, setActionBusy] = useState<string | null>(null);
  const [generated, setGenerated] = useState<AIGeneratedPackage | null>(null);
  const [hookIdeas, setHookIdeas] = useState<AIHookIdea[]>([]);
  const [proPromptPreview, setProPromptPreview] = useState<{ promptAr: string; promptEn: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Repurposer State
  const [repurposeInput, setRepurposeInput] = useState(
    'في حلقة اليوم نشرح كيف تحوّل فكرة فيديو واحدة مدتها 10 دقائق إلى نظام محتوى متكامل يغطي يوتيوب شورتس وتيك توك وإنستغرام ولينكدإن وتيليجرام، عبر استخراج 3 لقطات خاطفة ومنشور تحليلي وثريد متسلسل بدون إرهاق أو إعادة تصوير.',
  );
  const [repurposeResult, setRepurposeResult] = useState<AIRepurposedPack | null>(null);

  // Thumbnail Studio Seed
  const [thumbSeed, setThumbSeed] = useState<{
    key: number;
    headline?: string;
    subtitle?: string;
    ratio?: AspectRatio;
    prompt?: string;
  }>({ key: 0 });

  const copyText = (key: string, text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedKey(key);
      addToast({ type: 'info', title: `تم نسخ ${label}` });
      window.setTimeout(() => setCopiedKey(null), 1800);
    });
  };

  const ensurePackageOrTopic = async (): Promise<AIGeneratedPackage> => {
    if (generated) return generated;
    const pkg = await generateAIContentPackage({
      topic: topic.trim() || 'صناعة المحتوى الرقمي',
      contentType,
      tone,
      aspectRatio,
      length,
      audience,
      dialect,
      geminiApiKey: credentials.geminiApiKey,
    });
    setGenerated(pkg);
    setHookIdeas(pkg.hookIdeas);
    return pkg;
  };

  const handleGenerateFull = async () => {
    if (!topic.trim()) {
      addToast({ type: 'warning', title: 'اكتب موضوعاً أو فكرة للبدء' });
      return;
    }
    setIsGenerating(true);
    try {
      const pkg = await generateAIContentPackage({
        topic,
        contentType,
        tone,
        aspectRatio,
        length,
        audience,
        dialect,
        geminiApiKey: credentials.geminiApiKey,
      });
      setGenerated(pkg);
      setHookIdeas(pkg.hookIdeas);
      addToast({
        type: 'success',
        title:
          pkg.source === 'gemini'
            ? 'تم التوليد الذكي عبر Gemini API بنجاح'
            : 'تم توليد السكربت والهوكات وحزمة الـ SEO',
      });
    } catch (error) {
      addToast({
        type: 'warning',
        title: 'تم استخدام المحرك الذكي المدمج كبديل آمن',
        message: error instanceof Error ? error.message : undefined,
      });
      const fallback = await generateAIContentPackage({
        topic,
        contentType,
        tone,
        aspectRatio,
        length,
        audience,
        dialect,
      });
      setGenerated(fallback);
      setHookIdeas(fallback.hookIdeas);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateHooksOnly = async () => {
    setActionBusy('hooks');
    try {
      const hooks = await generateThreeHooks({
        topic: topic.trim() || 'موضوع المحتوى',
        tone,
        dialect,
        audience,
        geminiApiKey: credentials.geminiApiKey,
      });
      setHookIdeas(hooks);
      if (!generated) {
        await ensurePackageOrTopic();
      }
      addToast({ type: 'success', title: 'تم توليد 3 أفكار هوك جاهزة للاختيار' });
    } finally {
      setActionBusy(null);
    }
  };

  const handleEnhanceText = async () => {
    setActionBusy('enhance');
    try {
      const currentPkg = await ensurePackageOrTopic();
      const polishedBody = await enhanceAndPolishScript({
        text: currentPkg.script.body,
        tone,
        dialect,
        geminiApiKey: credentials.geminiApiKey,
      });
      const updatedFull = `🎬 الجملة الخطافية (Hook — أول 3 ثوانٍ):\n${currentPkg.script.hook}\n\n📝 صلب الموضوع (محسّن):\n${polishedBody}\n\n📣 دعوة لاتخاذ إجراء (CTA):\n${currentPkg.script.cta}`;
      setGenerated({
        ...currentPkg,
        script: {
          ...currentPkg.script,
          body: polishedBody,
          fullScript: updatedFull,
        },
      });
      addToast({ type: 'success', title: 'تم تحسين وتقوية النص بنجاح' });
    } finally {
      setActionBusy(null);
    }
  };

  const handleTrendingHashtags = async () => {
    setActionBusy('hashtags');
    try {
      const currentPkg = await ensurePackageOrTopic();
      const tags = await generateTrendingHashtags({
        topic: topic.trim() || currentPkg.topic,
        dialect,
        audience,
        geminiApiKey: credentials.geminiApiKey,
      });
      setGenerated({ ...currentPkg, hashtags: tags });
      addToast({ type: 'success', title: 'تم توليد هاشتاجات ترند مخصصة' });
    } finally {
      setActionBusy(null);
    }
  };

  const handleProImagePrompt = async () => {
    setActionBusy('imgPrompt');
    try {
      const promptObj = await generateProImagePrompt({
        topic: topic.trim() || 'صناعة المحتوى الاحترافي',
        aspectRatio,
        tone,
        geminiApiKey: credentials.geminiApiKey,
      });
      setProPromptPreview(promptObj);
      addToast({ type: 'success', title: 'تم توليد برومبت الصورة الاحترافي' });
    } finally {
      setActionBusy(null);
    }
  };

  const applyHookToScript = (hookText: string) => {
    if (!generated) return;
    const updatedFull = `🎬 الجملة الخطافية (Hook — أول 3 ثوانٍ):\n${hookText}\n\n📝 صلب الموضوع:\n${generated.script.body}\n\n📣 دعوة لاتخاذ إجراء (CTA):\n${generated.script.cta}`;
    setGenerated({
      ...generated,
      script: {
        ...generated.script,
        hook: hookText,
        fullScript: updatedFull,
      },
    });
    addToast({ type: 'info', title: 'تم اعتماد الهوك داخل السكربت' });
  };

  const handleSaveDraft = () => {
    if (!generated) {
      addToast({ type: 'warning', title: 'ولّد محتوى أولاً لحفظه في المسودات' });
      return;
    }
    saveDraftPost({
      accountId: activeAccount.id,
      title: generated.platformTitles.youtube,
      caption: `${generated.script.hook}\n\n${generated.script.body}\n\n${generated.script.cta}`,
      contentType: generated.contentType,
      tone: generated.tone,
      aspectRatio: generated.aspectRatio,
      media: [],
      hashtags: generated.hashtags,
      platforms: activeAccount.connectedPlatforms,
      platformOverrides: {},
    });
  };

  const sendPackageToPublisher = () => {
    if (!generated) return;
    openPublisherWithPrefill({
      title: generated.platformTitles.youtube,
      caption: `${generated.script.hook}\n\n${generated.script.body}\n\n${generated.script.cta}`,
      contentType: generated.contentType,
      tone: generated.tone,
      aspectRatio: generated.aspectRatio,
      hashtags: generated.hashtags,
    });
    addToast({ type: 'success', title: 'تم إرسال السكربت والعنوان والوسوم إلى شاشة النشر' });
  };

  const openPromptInThumbnailStudio = (vp: AIVisualPrompt | { promptEn: string }) => {
    setThumbSeed((prev) => ({
      key: prev.key + 1,
      headline: generated?.platformTitles.tiktok || topic,
      subtitle: generated?.script.hook.slice(0, 64),
      ratio: aspectRatio,
      prompt: vp.promptEn,
    }));
    setStudioTab('thumbnail');
  };

  const handleRepurposeRun = async () => {
    if (!repurposeInput.trim()) {
      addToast({ type: 'warning', title: 'أدخل نص الفيديو الطويل أو المقال لإعادة تدويره' });
      return;
    }
    setActionBusy('repurpose');
    try {
      const pack = await repurposeLongContent({
        sourceText: repurposeInput,
        tone,
        dialect,
        audience,
        geminiApiKey: credentials.geminiApiKey,
      });
      setRepurposeResult(pack);
      addToast({ type: 'success', title: 'تم إعادة تدوير المحتوى إلى شورتس ومنشورات وثريد!' });
    } finally {
      setActionBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Studio Pro Workstation Header */}
      <section className="glass-panel gradient-border-card flex flex-col justify-between gap-4 rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                  hasGeminiKey
                    ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-200'
                    : 'bg-teal-500/15 text-teal-700 dark:text-teal-200'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {hasGeminiKey ? 'Gemini AI متصل' : 'محرك Studio AI المدمج نشط'}
              </span>
              {!hasGeminiKey && (
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className="text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                >
                  ربط مفتاح Gemini
                </button>
              )}
            </div>
            <h2 className="font-heading mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
              استوديو الذكاء الاصطناعي والصور وإعادة التدوير
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              محطة عمل متكاملة لصناع المحتوى: سكربتات وهوكات احترافية، تصميم أغلفة بمقاسات المنصات، وتحويل الفيديو الطويل إلى منشورات متعددة.
            </p>
          </div>

          {/* 4 Interactive Mode Tabs */}
          <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200/70 bg-slate-100/80 p-1.5 dark:border-white/10 dark:bg-[#0f172a]/90">
            <button
              type="button"
              onClick={() => setStudioTab('script')}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-extrabold transition ${
                studioTab === 'script'
                  ? 'studio-gradient-btn'
                  : 'emerald-surface-btn border-transparent'
              }`}
            >
              <FileText className="h-4 w-4" />
              <span>مولّد السكربت والهوكات</span>
            </button>

            <button
              type="button"
              onClick={() => setStudioTab('thumbnail')}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-extrabold transition ${
                studioTab === 'thumbnail'
                  ? 'studio-gradient-btn'
                  : 'emerald-surface-btn border-transparent'
              }`}
            >
              <Image className="h-4 w-4" />
              <span>استوديو الصور والبنرات</span>
            </button>

            <button
              type="button"
              onClick={() => setStudioTab('repurpose')}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-extrabold transition ${
                studioTab === 'repurpose'
                  ? 'studio-gradient-btn'
                  : 'emerald-surface-btn border-transparent'
              }`}
            >
              <Repeat className="h-4 w-4" />
              <span>إعادة التدوير الذكي</span>
            </button>

            <button
              type="button"
              onClick={() => setStudioTab('architecture')}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-extrabold transition ${
                studioTab === 'architecture'
                  ? 'studio-gradient-btn'
                  : 'emerald-surface-btn border-transparent'
              }`}
            >
              <Code2 className="h-4 w-4" />
              <span>أدوات الكود والـ API</span>
            </button>
          </div>
        </div>
      </section>

      {studioTab === 'architecture' && <CodeArchitectureHelper />}

      {studioTab === 'thumbnail' && (
        <ThumbnailStudio
          key={thumbSeed.key}
          initialHeadline={thumbSeed.headline}
          initialSubtitle={thumbSeed.subtitle}
          initialRatio={thumbSeed.ratio}
          initialPrompt={thumbSeed.prompt}
        />
      )}

      {studioTab === 'repurpose' && (
        <div className="space-y-6">
          <section className="glass-panel space-y-4 rounded-3xl p-5">
            <div>
              <h3 className="font-heading text-lg font-extrabold text-slate-900 dark:text-white">
                محوّل المحتوى الطويل إلى حزمة منصات شاملة
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                ألصق نص حلقة يوتيوب أو مقالاً أو ملخص بودكاست ليتم استخراج 3 مقاطع Shorts/Reels ومنشور تحليلي وثريد ورسالة بث.
              </p>
            </div>

            <textarea
              rows={5}
              value={repurposeInput}
              onChange={(e) => setRepurposeInput(e.target.value)}
              placeholder="ألصق نص الفيديو الطويل أو المقال هنا..."
              className="w-full rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 text-sm leading-relaxed text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-white"
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <SmartDropdown
                label="نبرة الصوت"
                value={tone}
                options={SCRIPT_TONE_OPTIONS.map((o) => ({ value: o.id, label: o.label, description: o.description }))}
                onChange={setTone}
              />
              <SmartDropdown
                label="الجمهور المستهدف"
                value={audience}
                options={TARGET_AUDIENCE_OPTIONS.map((o) => ({ value: o.id, label: o.label, description: o.description }))}
                onChange={setAudience}
              />
              <SmartDropdown
                label="الأصوات والأساليب"
                value={dialect}
                options={CONTENT_DIALECT_OPTIONS.map((o) => ({ value: o.id, label: o.label, description: o.description, badge: o.badge }))}
                onChange={setDialect}
              />
            </div>

            <button
              type="button"
              disabled={actionBusy === 'repurpose'}
              onClick={handleRepurposeRun}
              className="studio-gradient-btn inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-extrabold disabled:opacity-60"
            >
              {actionBusy === 'repurpose' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Repeat className="h-4 w-4" />
              )}
              <span>إعادة تدوير ذكية لكل المنصات</span>
            </button>
          </section>

          {repurposeResult && (
            <div className="space-y-5">
              <div className="glass-panel rounded-2xl px-4 py-3 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                {repurposeResult.sourceSummary}
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {repurposeResult.shorts.map((short) => (
                  <article key={short.id} className="glass-panel flex flex-col justify-between rounded-3xl p-5">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-bold text-indigo-600 dark:text-indigo-300">
                          فيديو قصير • {short.duration}
                        </span>
                      </div>
                      <h4 className="font-heading mt-2.5 text-sm font-extrabold text-slate-900 dark:text-white">
                        {short.title}
                      </h4>
                      <p className="mt-2 rounded-xl bg-amber-500/10 p-2.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                        هوك: {short.hook}
                      </p>
                      <p className="mt-2.5 whitespace-pre-line text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {short.script}
                      </p>
                    </div>
                    <div className="mt-4 flex gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => copyText(short.id, `${short.hook}\n\n${short.script}`, short.title)}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <Copy className="h-3.5 w-3.5" /> نسخ
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openPublisherWithPrefill({
                            title: short.title,
                            caption: `${short.hook}\n\n${short.script}`,
                            contentType: 'short_reel',
                            aspectRatio: '9:16',
                            hashtags: repurposeResult.hashtags,
                            platforms: ['youtube', 'tiktok', 'instagram', 'facebook'],
                          })
                        }
                        className="studio-gradient-btn inline-flex flex-1 items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-bold"
                      >
                        <Send className="h-3.5 w-3.5" /> إرسال للنشر
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className="glass-panel flex flex-col justify-between rounded-3xl p-5">
                  <div>
                    <h4 className="font-heading text-sm font-extrabold text-slate-900 dark:text-white">
                      منشور احترافي (LinkedIn / Facebook)
                    </h4>
                    <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {repurposeResult.authorityPost}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      openPublisherWithPrefill({
                        title: 'رؤية عملية متكاملة',
                        caption: repurposeResult.authorityPost,
                        contentType: 'text',
                        hashtags: repurposeResult.hashtags,
                        platforms: ['linkedin', 'facebook'],
                      })
                    }
                    className="studio-gradient-btn mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold"
                  >
                    <Send className="h-3.5 w-3.5" /> إرسال للينكدإن وفيسبوك
                  </button>
                </div>

                <div className="glass-panel flex flex-col justify-between rounded-3xl p-5">
                  <div>
                    <h4 className="font-heading text-sm font-extrabold text-slate-900 dark:text-white">
                      ثريد متسلسل (X / Threads)
                    </h4>
                    <div className="mt-2 space-y-2">
                      {repurposeResult.threadPosts.map((tp, idx) => (
                        <p key={idx} className="rounded-xl bg-slate-100/80 p-2.5 text-xs leading-relaxed text-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
                          {tp}
                        </p>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      openPublisherWithPrefill({
                        title: 'ثريد خلاصة',
                        caption: repurposeResult.threadPosts.join('\n\n'),
                        contentType: 'text',
                        hashtags: repurposeResult.hashtags,
                        platforms: ['x', 'threads'],
                      })
                    }
                    className="studio-gradient-btn mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold"
                  >
                    <Send className="h-3.5 w-3.5" /> إرسال لـ X وثريدز
                  </button>
                </div>

                <div className="glass-panel flex flex-col justify-between rounded-3xl p-5">
                  <div>
                    <h4 className="font-heading text-sm font-extrabold text-slate-900 dark:text-white">
                      رسالة بث سريعة (Telegram / WhatsApp)
                    </h4>
                    <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {repurposeResult.broadcastMessage}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      openPublisherWithPrefill({
                        title: 'ملخص القناة',
                        caption: repurposeResult.broadcastMessage,
                        contentType: 'text',
                        hashtags: repurposeResult.hashtags,
                        platforms: ['telegram', 'whatsapp'],
                      })
                    }
                    className="studio-gradient-btn mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold"
                  >
                    <Send className="h-3.5 w-3.5" /> إرسال لتيليجرام وواتساب
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {studioTab === 'script' && (
        <div className="space-y-6">
          {/* Rich Workstation Controls */}
          <section className="glass-panel space-y-4 rounded-3xl p-5">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                فكرة المحتوى أو المنتج أو الموضوع
              </label>
              <textarea
                rows={3}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="مثال: إطلاق خدمة ذكية لجدولة الفيديوهات القصيرة وتوفير 10 ساعات أسبوعياً..."
                className="w-full rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-white"
              />
            </div>

            {/* 5 Rich Professional Dropdowns */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <SmartDropdown
                label="نبرة الصوت / الأسلوب"
                value={tone}
                options={SCRIPT_TONE_OPTIONS.map((o) => ({
                  value: o.id,
                  label: o.label,
                  description: o.description,
                }))}
                onChange={setTone}
              />

              <SmartDropdown
                label="طول المحتوى"
                value={length}
                options={CONTENT_LENGTH_OPTIONS.map((o) => ({
                  value: o.id,
                  label: o.label,
                  description: o.description,
                  badge: o.badge,
                }))}
                onChange={(nextLen) => {
                  setLength(nextLen);
                  if (nextLen === '3m' || nextLen === '5m' || nextLen === '10m' || nextLen === '15m') {
                    setContentType('long_video');
                  } else {
                    setContentType('short_reel');
                  }
                }}
              />

              <SmartDropdown
                label="الجمهور المستهدف"
                value={audience}
                options={TARGET_AUDIENCE_OPTIONS.map((o) => ({
                  value: o.id,
                  label: o.label,
                  description: o.description,
                }))}
                onChange={setAudience}
              />

              <SmartDropdown
                label="الأصوات والأساليب"
                value={dialect}
                options={CONTENT_DIALECT_OPTIONS.map((o) => ({
                  value: o.id,
                  label: o.label,
                  description: o.description,
                  badge: o.badge,
                }))}
                onChange={setDialect}
              />

              <SmartDropdown
                label="أبعاد التصميم"
                value={aspectRatio}
                options={ASPECT_RATIO_OPTIONS.map((o) => ({
                  value: o.id,
                  label: o.label,
                  description: o.description,
                  badge: o.badge,
                }))}
                onChange={setAspectRatio}
              />
            </div>

            {/* Rich Practical Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerateFull}
                className="studio-gradient-btn inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-xs font-extrabold disabled:opacity-65 sm:text-sm"
              >
                {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                <span>توليد السكربت الكامل</span>
              </button>

              <button
                type="button"
                disabled={actionBusy === 'hooks'}
                onClick={handleGenerateHooksOnly}
                className="emerald-surface-btn inline-flex items-center gap-1.5 rounded-2xl px-4 py-3 text-xs font-bold"
              >
                {actionBusy === 'hooks' ? <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-400" /> : <Zap className="h-3.5 w-3.5 text-emerald-400" />}
                <span>توليد 3 أفكار هوك</span>
              </button>

              <button
                type="button"
                disabled={actionBusy === 'enhance'}
                onClick={handleEnhanceText}
                className="emerald-surface-btn inline-flex items-center gap-1.5 rounded-2xl px-4 py-3 text-xs font-bold"
              >
                {actionBusy === 'enhance' ? <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-400" /> : <Sparkles className="h-3.5 w-3.5 text-teal-400" />}
                <span>تحسين وتقوية النص</span>
              </button>

              <button
                type="button"
                disabled={actionBusy === 'hashtags'}
                onClick={handleTrendingHashtags}
                className="emerald-surface-btn inline-flex items-center gap-1.5 rounded-2xl px-4 py-3 text-xs font-bold"
              >
                {actionBusy === 'hashtags' ? <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-400" /> : <Hash className="h-3.5 w-3.5 text-emerald-400" />}
                <span>توليد هاشتاجات ترند</span>
              </button>

              <button
                type="button"
                disabled={actionBusy === 'imgPrompt'}
                onClick={handleProImagePrompt}
                className="emerald-surface-btn inline-flex items-center gap-1.5 rounded-2xl px-4 py-3 text-xs font-bold"
              >
                {actionBusy === 'imgPrompt' ? <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-400" /> : <Image className="h-3.5 w-3.5 text-teal-400" />}
                <span>توليد برومبت صورة احترافي</span>
              </button>
            </div>
          </section>

          {/* 3 Hooks Picker Strip */}
          {hookIdeas.length > 0 && (
            <section className="glass-panel rounded-3xl p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-heading flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                  <Zap className="h-4 w-4 text-amber-500" />
                  <span>3 أفكار هوك خاطفة — اختر الأفضل لاعتماده في السكربت</span>
                </h3>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                {hookIdeas.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => applyHookToScript(h.text)}
                    className={`rounded-2xl border p-3.5 text-right transition ${
                      generated?.script.hook === h.text
                        ? 'border-emerald-400 bg-emerald-500/18'
                        : 'emerald-surface-btn'
                    }`}
                  >
                    <span className="inline-block rounded-full bg-emerald-500/18 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-200">
                      {h.style}
                    </span>
                    <p className="mt-2 text-xs font-bold leading-relaxed text-slate-800 dark:text-slate-100">
                      {h.text}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Pro Image Prompt Box */}
          {proPromptPreview && (
            <section className="glass-panel gradient-border-card flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                  برومبت صورة احترافي جاهز ({aspectRatio})
                </span>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{proPromptPreview.promptAr}</p>
                <p dir="ltr" className="text-left font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {proPromptPreview.promptEn}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => copyText('proPrompt', proPromptPreview.promptEn, 'البرومبت')}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Copy className="h-3.5 w-3.5" /> نسخ
                </button>
                <button
                  type="button"
                  onClick={() => openPromptInThumbnailStudio(proPromptPreview)}
                  className="studio-gradient-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
                >
                  <Image className="h-3.5 w-3.5" /> فتح في استوديو الصور
                </button>
              </div>
            </section>
          )}

          {/* Full Generated Package */}
          {generated && (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <section className="glass-panel space-y-4 rounded-3xl p-5 xl:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-3 dark:border-slate-800">
                  <div>
                    <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
                      السكربت الاحترافي الكامل
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                        <Clock className="h-3.5 w-3.5" />
                        المدة التقديرية: {generated.script.estimatedDurationLabel}
                      </span>
                      <span>({generated.script.wordCount} كلمة)</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => copyText('fullScript', generated.script.fullScript, 'السكربت الكامل')}
                      className="emerald-surface-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold"
                    >
                      {copiedKey === 'fullScript' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>نسخ النتيجة</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveDraft}
                      className="emerald-surface-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold"
                    >
                      <FileCheck2 className="h-3.5 w-3.5 text-emerald-400" />
                      <span>حفظ في المسودات</span>
                    </button>

                    <button
                      type="button"
                      onClick={sendPackageToPublisher}
                      className="studio-gradient-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>إرسال مباشرة إلى شاشة النشر</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4">
                    <span className="text-xs font-extrabold text-amber-700 dark:text-amber-300">
                      1. الجملة الخطافية (Hook — أول 3 ثوانٍ)
                    </span>
                    <p className="mt-1.5 text-sm font-bold leading-relaxed text-slate-900 dark:text-slate-100">
                      {generated.script.hook}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 dark:border-slate-700/70 dark:bg-slate-900/60">
                    <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-300">
                      2. صلب الموضوع والمحتوى القيمي
                    </span>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                      {generated.script.body}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-4">
                    <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                      3. الدعوة لاتخاذ إجراء (CTA)
                    </span>
                    <p className="mt-1.5 text-sm font-bold leading-relaxed text-slate-900 dark:text-slate-100">
                      {generated.script.cta}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 dark:border-slate-700/70 dark:bg-slate-900/60">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                      وصف يوتيوب المتوافق مع محركات البحث (SEO)
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText('ytDesc', generated.seoDescription.youtube, 'وصف اليوتيوب')}
                      className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-emerald-400"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>نسخ الوصف</span>
                    </button>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {generated.seoDescription.youtube}
                  </p>
                </div>
              </section>

              <section className="space-y-5 xl:col-span-5">
                <div className="glass-panel rounded-3xl p-5">
                  <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
                    عناوين مخصصة لكل منصة
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {(
                      [
                        { key: 'youtube', label: 'YouTube SEO', val: generated.platformTitles.youtube },
                        { key: 'tiktok', label: 'TikTok الخاطف', val: generated.platformTitles.tiktok },
                        { key: 'instagram', label: 'Instagram Reels', val: generated.platformTitles.instagram },
                        { key: 'facebook', label: 'Facebook Pages', val: generated.platformTitles.facebook },
                        { key: 'x', label: 'منصة X', val: generated.platformTitles.x },
                      ] as const
                    ).map((item) => (
                      <div
                        key={item.key}
                        className="flex items-start justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white/80 p-3 dark:border-slate-700/70 dark:bg-slate-900/60"
                      >
                        <div className="min-w-0">
                          <span className="block text-[10px] font-extrabold text-indigo-600 dark:text-emerald-400">
                            {item.label}
                          </span>
                          <p className="mt-0.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                            {item.val}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyText(item.key, item.val, `عنوان ${item.label}`)}
                          className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-panel rounded-3xl p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading flex items-center gap-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
                      <Tag className="h-4 w-4 text-emerald-500" />
                      <span>الوسوم والكلمات المفتاحية</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        addHashtagSet(generated.topic.slice(0, 26), 'استوديو AI', generated.hashtags)
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-indigo-500/15 px-2.5 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-500/25 dark:text-indigo-200"
                    >
                      <BookmarkPlus className="h-3.5 w-3.5" />
                      <span>حفظ كمجموعة</span>
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {generated.hashtags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-2.5 py-1 text-xs font-bold text-indigo-800 dark:text-indigo-200"
                      >
                        <Hash className="h-3 w-3" />
                        {tag.replace(/^#/, '')}
                      </span>
                    ))}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-200/70 pt-3 dark:border-slate-800">
                    {generated.keywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-lg bg-slate-200/70 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="glass-panel rounded-3xl p-5">
                  <h3 className="font-heading text-sm font-extrabold text-slate-900 dark:text-white">
                    مقترحات بصرية للصورة المصغرة والغلاف
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {generated.visualPrompts.map((vp) => (
                      <div
                        key={vp.id}
                        className="rounded-2xl border border-slate-200/80 bg-white/80 p-3 dark:border-slate-700/70 dark:bg-slate-900/60"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                            {vp.title}
                          </span>
                          <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {vp.recommendedRatio}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {vp.promptAr}
                        </p>
                        <button
                          type="button"
                          onClick={() => openPromptInThumbnailStudio(vp)}
                          className="studio-gradient-btn mt-2.5 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold"
                        >
                          <Image className="h-3.5 w-3.5" />
                          <span>فتح وتصميم هذا الغلاف</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
