import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eraser,
  Eye,
  Hash,
  ImagePlus,
  LayoutTemplate,
  Link2,
  Loader2,
  Megaphone,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  FAST_SOCIAL_PLATFORMS,
  PLATFORM_ORDER,
  PLATFORM_SPECS,
  SHORT_VIDEO_PLATFORMS,
  getFormatLabel,
} from '../../constants/platforms';
import {
  ASPECT_RATIO_OPTIONS,
  CONTENT_CATEGORY_OPTIONS,
  CONTENT_TYPE_OPTIONS,
  CTA_TEMPLATE_OPTIONS,
  getBestTimePresets,
  SANDBOX_SAMPLE_COVERS,
  SCRIPT_TONE_OPTIONS,
} from '../../constants/presets';
import { useApp } from '../../context/appContextStore';
import {
  getEffectivePlatformText,
  getPlatformConnectionStatus,
  validatePostForPlatform,
} from '../../services/platformEngine';
import {
  AspectRatio,
  ContentCategory,
  ContentType,
  MediaItem,
  PlatformId,
  PlatformOverride,
  ScriptTone,
} from '../../types';
import { PlatformChip, PlatformIcon } from '../ui/BrandIcons';
import { SmartDropdown, SmartDropdownOption } from '../ui/SmartDropdown';
import { DirectPublish23Panel } from './DirectPublish23Panel';
import { LiveDevicePreview } from './LiveDevicePreview';

export const UnifiedPublisher: React.FC = () => {
  const {
    activeAccount,
    mode,
    credentials,
    hashtagSets,
    templates,
    addPostTemplate,
    composerPrefill,
    clearComposerPrefill,
    addHashtagSet,
    publishOrSchedulePost,
    setActiveTab,
    addToast,
  } = useApp();

  const [contentType, setContentType] = useState<ContentType>(
    () => composerPrefill?.contentType ?? 'short_reel',
  );
  const [contentCategory, setContentCategory] = useState<ContentCategory>(
    () => composerPrefill?.category ?? 'tech_ai',
  );
  const [tone, setTone] = useState<ScriptTone>(() => composerPrefill?.tone ?? 'energetic');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(
    () => composerPrefill?.aspectRatio ?? '9:16',
  );
  const [selectedHashtagSetId, setSelectedHashtagSetId] = useState<string>(hashtagSets[0]?.id ?? '');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [selectedCtaId, setSelectedCtaId] = useState<string>('');
  const [selectedBestTimeId, setSelectedBestTimeId] = useState<string>('');

  const [title, setTitle] = useState(() => composerPrefill?.title ?? '');
  const [caption, setCaption] = useState(() => composerPrefill?.caption ?? '');
  const [linkUrl, setLinkUrl] = useState(() => composerPrefill?.linkUrl ?? '');
  const [hashtags, setHashtags] = useState<string[]>(
    () => composerPrefill?.hashtags ?? ['#صناعة_المحتوى', '#مجمع_المنصات'],
  );
  const [tagDraft, setTagDraft] = useState('');

  const [selectedPlatforms, setSelectedPlatforms] = useState<PlatformId[]>(
    () => composerPrefill?.platforms ?? activeAccount.connectedPlatforms,
  );
  const [platformOverrides, setPlatformOverrides] = useState<
    Partial<Record<PlatformId, PlatformOverride>>
  >({});
  const [platformFormats, setPlatformFormats] = useState<Partial<Record<PlatformId, ContentType>>>({});

  const [media, setMedia] = useState<MediaItem[]>([]);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | undefined>(
    () => composerPrefill?.thumbnailUrl ?? SANDBOX_SAMPLE_COVERS[1].url,
  );

  const [publishTiming, setPublishTiming] = useState<'now' | 'schedule'>(() =>
    composerPrefill?.scheduledFor ? 'schedule' : 'now',
  );
  const [scheduledFor, setScheduledFor] = useState<string>(() => {
    if (composerPrefill?.scheduledFor) return composerPrefill.scheduledFor;
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(20, 0, 0, 0);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}T20:00`;
  });

  const [simulateFailurePlatform] = useState<PlatformId | null>(null);
  const [showOverrides, setShowOverrides] = useState(false);
  const [showSaveSetModal, setShowSaveSetModal] = useState(false);
  const [newSetName, setNewSetName] = useState('');

  const [showSaveTemplateModal, setShowSaveTemplateModal] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');

  const [showAllPlatformsPreview, setShowAllPlatformsPreview] = useState(false);

  const [isPublishing, setIsPublishing] = useState(false);
  const [stageByPlatform, setStageByPlatform] = useState<Partial<Record<PlatformId, string>>>({});

  const bestTimePresets = useMemo(() => getBestTimePresets(), []);

  useEffect(() => {
    if (composerPrefill) {
      clearComposerPrefill();
    }
  }, [composerPrefill, clearComposerPrefill]);

  const handleContentTypeChange = (nextType: ContentType) => {
    setContentType(nextType);
    if (nextType === 'long_video') setAspectRatio('16:9');
    else if (nextType === 'short_reel') setAspectRatio('9:16');
    else if (nextType === 'carousel') setAspectRatio('4:5');
  };

  const applyHashtagSet = (setId: string) => {
    setSelectedHashtagSetId(setId);
    const found = hashtagSets.find((s) => s.id === setId);
    if (!found) return;
    setHashtags((prev) => Array.from(new Set([...prev, ...found.tags])));
    addToast({ type: 'info', title: `تم إدراج وسوم "${found.name}"` });
  };

  const applyPostTemplate = (tplId: string) => {
    setSelectedTemplateId(tplId);
    const tpl = templates.find((t) => t.id === tplId);
    if (!tpl) return;
    setContentType(tpl.contentType);
    setTone(tpl.tone);
    setAspectRatio(tpl.aspectRatio);
    setTitle(tpl.title);
    setCaption(`${tpl.caption}\n\n${tpl.cta}`);
    setHashtags(tpl.tags);
    setSelectedPlatforms(tpl.suggestedPlatforms);
    addToast({ type: 'success', title: `تم تطبيق قالب "${tpl.name}"` });
  };

  const applyCtaTemplate = (ctaId: string) => {
    setSelectedCtaId(ctaId);
    const found = CTA_TEMPLATE_OPTIONS.find((c) => c.id === ctaId);
    if (!found) return;
    setCaption((prev) => (prev.trim() ? `${prev.trim()}\n\n${found.text}` : found.text));
    addToast({ type: 'info', title: `تمت إضافة قالب الدعوة: ${found.label}` });
  };

  const applyBestTimePreset = (presetId: string) => {
    setSelectedBestTimeId(presetId);
    const found = bestTimePresets.find((b) => b.id === presetId);
    if (!found) return;
    setPublishTiming('schedule');
    setScheduledFor(found.getIsoLocal());
    addToast({ type: 'info', title: `تم ضبط موعد الجدولة على: ${found.label}` });
  };

  const handleAddTag = () => {
    const clean = tagDraft.trim().replace(/\s+/g, '_');
    if (!clean) return;
    const normalized = clean.startsWith('#') ? clean : `#${clean}`;
    if (!hashtags.includes(normalized)) {
      setHashtags((prev) => [...prev, normalized]);
    }
    setTagDraft('');
  };

  const handleSaveNewHashtagSet = () => {
    if (!newSetName.trim() || hashtags.length === 0) return;
    const created = addHashtagSet(newSetName, 'مخصص', hashtags);
    setSelectedHashtagSetId(created.id);
    setNewSetName('');
    setShowSaveSetModal(false);
  };

  const handleSaveAsTemplate = () => {
    if (!newTemplateName.trim()) return;
    addPostTemplate({
      name: newTemplateName.trim(),
      category: CONTENT_CATEGORY_OPTIONS.find((c) => c.id === contentCategory)?.label ?? 'مخصص',
      contentType,
      tone,
      aspectRatio,
      title: title.trim() || 'عنوان القالب',
      caption: caption.trim(),
      cta: '',
      suggestedPlatforms: selectedPlatforms,
      tags: hashtags,
    });
    setNewTemplateName('');
    setShowSaveTemplateModal(false);
  };

  const handleClearFields = () => {
    setTitle('');
    setCaption('');
    setLinkUrl('');
    setHashtags([]);
    setMedia([]);
    setPlatformOverrides({});
    addToast({ type: 'info', title: 'تم مسح جميع الحقول بنجاح' });
  };

  const togglePlatform = (pid: PlatformId) => {
    setSelectedPlatforms((prev) =>
      prev.includes(pid) ? prev.filter((item) => item !== pid) : [...prev, pid],
    );
  };

  const handleMediaUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const added: MediaItem[] = Array.from(files).map((file, idx) => {
      const objectUrl = URL.createObjectURL(file);
      const isVideo = file.type.startsWith('video/');
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      return {
        id: `media-${Date.now()}-${idx}`,
        name: file.name,
        kind: isVideo ? 'video' : 'image',
        url: objectUrl,
        sizeLabel: `${sizeMb} MB`,
      };
    });

    setMedia((prev) => [...prev, ...added]);
    const firstImage = added.find((item) => item.kind === 'image');
    if (firstImage) {
      setThumbnailUrl(firstImage.url);
    }
    event.target.value = '';
  };

  const handleThumbnailUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setThumbnailUrl(URL.createObjectURL(file));
    event.target.value = '';
  };

  const validationByPlatform = useMemo(() => {
    return selectedPlatforms.map((pid) => {
      const draftSlice = {
        title,
        caption,
        linkUrl,
        contentType,
        aspectRatio,
        media,
        hashtags,
        platformOverrides,
        platformFormats,
      };
      const spec = PLATFORM_SPECS[pid];
      const formatted = getEffectivePlatformText(draftSlice, pid);
      const result = validatePostForPlatform(draftSlice, pid);
      return {
        pid,
        spec,
        formatted,
        result,
        usageRatio: formatted.fullText.length / spec.captionLimit,
      };
    });
  }, [
    selectedPlatforms,
    title,
    caption,
    linkUrl,
    contentType,
    aspectRatio,
    media,
    hashtags,
    platformOverrides,
    platformFormats,
  ]);

  const executeSubmit = async (forceTiming?: 'now' | 'schedule') => {
    const activeTiming = forceTiming ?? publishTiming;
    if (selectedPlatforms.length === 0) {
      addToast({ type: 'warning', title: 'اختر منصة واحدة على الأقل للنشر' });
      return;
    }

    if (!title.trim() && !caption.trim() && media.length === 0) {
      addToast({ type: 'warning', title: 'أدخل عنواناً أو نصاً أو وسائط قبل الإرسال' });
      return;
    }

    setIsPublishing(true);
    setStageByPlatform({});
    try {
      await publishOrSchedulePost(
        {
          accountId: activeAccount.id,
          title,
          caption,
          linkUrl,
          contentType,
          category: contentCategory,
          tone,
          aspectRatio,
          media,
          thumbnailUrl,
          hashtags,
          platforms: selectedPlatforms,
          platformOverrides,
          platformFormats,
          scheduledFor:
            activeTiming === 'schedule' ? new Date(scheduledFor).toISOString() : undefined,
        },
        {
          simulateFailurePlatform,
          onPlatformStage: (platform, stageLabel) => {
            setStageByPlatform((prev) => ({ ...prev, [platform]: stageLabel }));
          },
        },
      );
      setActiveTab('summary');
    } finally {
      setIsPublishing(false);
    }
  };

  const contentTypeOptions: SmartDropdownOption<ContentType>[] = CONTENT_TYPE_OPTIONS.map((o) => ({
    value: o.id,
    label: o.label,
    description: o.description,
    badge: o.badge,
  }));

  const categoryOptions: SmartDropdownOption<ContentCategory>[] = CONTENT_CATEGORY_OPTIONS.map((o) => ({
    value: o.id,
    label: o.label,
    description: o.description,
  }));

  const ctaOptions: SmartDropdownOption<string>[] = CTA_TEMPLATE_OPTIONS.map((c) => ({
    value: c.id,
    label: c.label,
    description: c.description,
    icon: <Megaphone className="h-4 w-4 text-emerald-500" />,
  }));

  const bestTimeOptions: SmartDropdownOption<string>[] = bestTimePresets.map((b) => ({
    value: b.id,
    label: b.label,
    description: b.description,
    badge: b.badge,
    icon: <Clock className="h-4 w-4 text-indigo-500" />,
  }));

  const hashtagSetOptions: SmartDropdownOption<string>[] = hashtagSets.map((set) => ({
    value: set.id,
    label: set.name,
    description: set.tags.slice(0, 4).join(' '),
    badge: `${set.tags.length} وسم`,
    icon: <Hash className="h-4 w-4 text-indigo-500 dark:text-emerald-400" />,
  }));

  const templateOptions: SmartDropdownOption<string>[] = templates.map((tpl) => ({
    value: tpl.id,
    label: tpl.name,
    description: tpl.caption.slice(0, 72) + '...',
    badge: tpl.category,
    icon: <LayoutTemplate className="h-4 w-4 text-indigo-500" />,
  }));

  return (
    <div className="space-y-6">
      {/* Top Smart Dropdowns Studio Bar */}
      <section className="glass-panel gradient-border-card rounded-3xl p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-2xl font-extrabold text-slate-900 dark:text-white">
              الإنشاء والنشر والتوزيع الموحد
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              صِغ منشورك مرة واحدة، خصص الفئة والـ CTA وأفضل وقت، وشاهده حياً على الجوال عبر 11 منصة.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('ai_studio')}
            className="studio-gradient-btn inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold"
          >
            <Sparkles className="h-4 w-4" />
            <span>كتابة السكربت والصور بـ Studio AI</span>
          </button>
        </div>

        {/* Rich Smart Dropdowns Grid */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <SmartDropdown
            label="نوع المنشور"
            value={contentType}
            options={contentTypeOptions}
            onChange={handleContentTypeChange}
          />

          <SmartDropdown
            label="فئة المحتوى"
            value={contentCategory}
            options={categoryOptions}
            onChange={setContentCategory}
          />

          <SmartDropdown
            label="قالب CTA جاهز"
            value={selectedCtaId}
            placeholder="أضف دعوة لاتخاذ إجراء"
            options={ctaOptions}
            onChange={applyCtaTemplate}
          />

          <SmartDropdown
            label="أفضل وقت مقترح للنشر"
            value={selectedBestTimeId}
            placeholder="اختر وقت ذروة"
            options={bestTimeOptions}
            onChange={applyBestTimePreset}
          />

          <SmartDropdown
            label="مجموعات الهاشتاجات"
            value={selectedHashtagSetId}
            options={hashtagSetOptions}
            onChange={applyHashtagSet}
            searchable
            footerAction={{
              label: '+ حفظ الوسوم الحالية كمجموعة',
              icon: <Plus className="h-3.5 w-3.5" />,
              onClick: () => setShowSaveSetModal(true),
            }}
          />

          <SmartDropdown
            label="قوالب النشر المحفوظة"
            value={selectedTemplateId}
            placeholder="اختر قالباً جاهزاً"
            options={templateOptions}
            onChange={applyPostTemplate}
            searchable
          />
        </div>
      </section>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-7">
          {/* 11-Platform Selector with Status Badges & Quick Filters */}
          <section className="glass-panel rounded-3xl p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
                  المنصات المستهدفة ({selectedPlatforms.length} / {PLATFORM_ORDER.length})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  تشمل يوتيوب وتيك توك وإنستغرام وفيسبوك وX وسناب وتيليجرام وواتساب ولينكدإن وثريدز وبينتيريست
                </p>
              </div>
            </div>

            {/* 4 Quick Filter Buttons */}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedPlatforms(PLATFORM_ORDER)}
                className="rounded-xl bg-indigo-500/15 px-3 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-500/25 dark:text-indigo-200"
              >
                تحديد الكل
              </button>
              <button
                type="button"
                onClick={() => setSelectedPlatforms(SHORT_VIDEO_PLATFORMS)}
                className="rounded-xl bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-500/25 dark:text-emerald-200"
              >
                منصات الفيديو القصير
              </button>
              <button
                type="button"
                onClick={() => setSelectedPlatforms(FAST_SOCIAL_PLATFORMS)}
                className="rounded-xl bg-sky-500/15 px-3 py-1.5 text-xs font-bold text-sky-700 transition hover:bg-sky-500/25 dark:text-sky-200"
              >
                منصات التواصل السريع
              </button>
              <button
                type="button"
                onClick={() => setSelectedPlatforms([])}
                className="rounded-xl bg-slate-200/80 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              >
                إلغاء التحديد
              </button>
            </div>

            <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {PLATFORM_ORDER.map((pid) => {
                const spec = PLATFORM_SPECS[pid];
                const selected = selectedPlatforms.includes(pid);
                const connStatus = getPlatformConnectionStatus(pid, activeAccount, mode, credentials);
                const activeFormat = platformFormats[pid] ?? (spec.supportedContentTypes.includes(contentType) ? contentType : spec.supportedContentTypes[0]);
                const supportsType = spec.supportedContentTypes.includes(activeFormat);

                return (
                  <div
                    key={pid}
                    className={`rounded-2xl border p-2.5 transition ${
                      selected
                        ? 'border-indigo-500 bg-indigo-500/12 text-slate-900 shadow-sm dark:border-indigo-400 dark:bg-indigo-500/18 dark:text-white'
                        : 'border-slate-200/80 bg-white/75 text-slate-600 hover:border-indigo-300 dark:border-slate-700/70 dark:bg-slate-900/55 dark:text-slate-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => togglePlatform(pid)}
                      className="flex w-full items-center justify-between gap-2 text-right"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <PlatformChip platform={pid} size="sm" muted={!selected} />
                        <div className="min-w-0">
                          <span className="block truncate text-xs font-extrabold">{spec.nameAr}</span>
                          <span
                            className={`block text-[9px] font-bold ${
                              connStatus === 'connected'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : connStatus === 'demo'
                                  ? 'text-indigo-600 dark:text-indigo-300'
                                  : 'text-slate-400'
                            }`}
                          >
                            {connStatus === 'connected'
                              ? 'متصل'
                              : connStatus === 'demo'
                                ? 'تجريبي'
                                : 'غير مربوط'}
                            {!supportsType ? ' • تنبيه صيغة' : ''}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          selected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {selected ? 'ON' : 'OFF'}
                      </span>
                    </button>

                    {selected && (
                      <div className="mt-2.5 flex flex-wrap gap-1 border-t border-indigo-500/15 pt-2">
                        {spec.supportedContentTypes.map((ct) => (
                          <button
                            key={ct}
                            type="button"
                            onClick={() =>
                              setPlatformFormats((prev) => ({ ...prev, [pid]: ct }))
                            }
                            className={`rounded-lg px-2 py-0.5 text-[10px] font-extrabold transition ${
                              activeFormat === ct
                                ? 'bg-indigo-600 text-white'
                                : 'bg-white/80 text-slate-600 hover:bg-indigo-500/15 dark:bg-slate-900/80 dark:text-slate-300'
                            }`}
                          >
                            {getFormatLabel(pid, ct)}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Content Editor & Smart Character Counters */}
          <section className="glass-panel space-y-4 rounded-3xl p-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  العنوان الرئيسي
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: 5 أسرار لمضاعفة انتشار محتواك العربي..."
                  className="w-full rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <SmartDropdown
                  label="نبرة النص"
                  value={tone}
                  options={SCRIPT_TONE_OPTIONS.map((o) => ({ value: o.id, label: o.label, description: o.description }))}
                  onChange={setTone}
                />
                <SmartDropdown
                  label="أبعاد التصميم"
                  value={aspectRatio}
                  options={ASPECT_RATIO_OPTIONS.map((o) => ({ value: o.id, label: o.label, badge: o.badge }))}
                  onChange={setAspectRatio}
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                نص المنشور / الوصف التفصيلي
              </label>
              <textarea
                rows={5}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="اكتب القصة أو الوصف أو السكربت هنا — وستراه ينعكس لحظياً في شاشة المعاينة..."
                className="w-full rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-white"
              />
            </div>

            {(contentType === 'link' || contentType === 'long_video' || contentType === 'text') && (
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
                  <Link2 className="h-3.5 w-3.5 text-indigo-500" />
                  <span>رابط مرفق (اختياري للمنشورات، مطلوب لنوع رابط)</span>
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://example.com/article"
                  className="w-full rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-2.5 text-left text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-white"
                />
              </div>
            )}

            {/* Hashtags */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                الوسوم (Hashtags)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tagDraft}
                  onChange={(e) => setTagDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  placeholder="أضف وسماً واضغط Enter..."
                  className="flex-1 rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-white"
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="studio-gradient-btn rounded-2xl px-4 py-2 text-xs font-bold"
                >
                  إضافة
                </button>
              </div>
              {hashtags.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {hashtags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-bold text-indigo-800 dark:text-indigo-200"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => setHashtags((prev) => prev.filter((t) => t !== tag))}
                        aria-label={`إزالة ${tag}`}
                        className="hover:text-rose-500"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Smart Character Counter Bar */}
            {validationByPlatform.length > 0 && (
              <div className="rounded-2xl border border-slate-200/70 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/55">
                <p className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                  عداد الأحرف والتوافق الذكي لكل منصة:
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {validationByPlatform.map(({ pid, spec, formatted, result, usageRatio }) => (
                    <div
                      key={pid}
                      className="rounded-xl border border-slate-200/70 bg-white/85 px-3 py-2 dark:border-slate-700/70 dark:bg-slate-950/60"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="inline-flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
                          <PlatformIcon platform={pid} className="h-3.5 w-3.5" />
                          {spec.nameAr}
                        </span>
                        <span
                          className={`font-extrabold ${
                            !result.valid
                              ? 'text-rose-500'
                              : usageRatio > 0.85
                                ? 'text-amber-500'
                                : 'text-emerald-500'
                          }`}
                        >
                          {formatted.fullText.length} / {spec.captionLimit}
                        </span>
                      </div>
                      {result.errors.length > 0 && (
                        <p className="mt-1 flex items-center gap-1 text-[10px] font-bold text-rose-500">
                          <AlertTriangle className="h-3 w-3 shrink-0" />
                          <span>{result.errors[0]}</span>
                        </p>
                      )}
                      {result.errors.length === 0 && result.warnings.length > 0 && (
                        <p className="mt-1 text-[10px] text-amber-500">{result.warnings[0]}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Media & Thumbnail Upload */}
          <section className="glass-panel space-y-4 rounded-3xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
                  الوسائط والغلاف المرفق
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  ارفع فيديو أو شرائح كاروسيل أو اختر غلافاً تجريبياً فورياً
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <label className="studio-gradient-btn inline-flex cursor-pointer items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-bold">
                  <Upload className="h-3.5 w-3.5" />
                  <span>رفع فيديو / صور</span>
                  <input type="file" accept="image/*,video/*" multiple onChange={handleMediaUpload} className="hidden" />
                </label>

                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>غلاف مخصص</span>
                  <input type="file" accept="image/*" onChange={handleThumbnailUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {SANDBOX_SAMPLE_COVERS.map((cover) => (
                <button
                  key={cover.id}
                  type="button"
                  onClick={() => {
                    setThumbnailUrl(cover.url);
                    setAspectRatio(cover.ratio);
                  }}
                  className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition ${
                    thumbnailUrl === cover.url
                      ? 'border-indigo-500 bg-indigo-500/15 text-indigo-800 dark:text-indigo-200'
                      : 'border-slate-200/80 bg-white/80 text-slate-600 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300'
                  }`}
                >
                  <img src={cover.url} alt="" className="h-6 w-8 rounded object-cover" />
                  <span>{cover.label}</span>
                </button>
              ))}
            </div>

            {media.length > 0 && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {media.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white/85 p-2.5 dark:border-slate-700 dark:bg-slate-900/60"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <img src={item.url} alt={item.name} className="h-10 w-10 shrink-0 rounded-xl object-cover" />
                      <div className="min-w-0">
                        <span className="block truncate text-xs font-bold text-slate-800 dark:text-slate-100">{item.name}</span>
                        <span className="block text-[10px] text-slate-400">
                          {item.kind === 'video' ? 'فيديو' : 'صورة'} • {item.sizeLabel}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMedia((prev) => prev.filter((m) => m.id !== item.id))}
                      className="rounded-lg p-1.5 text-slate-400 hover:text-rose-500"
                      aria-label="حذف الوسيط"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Per-Platform Overrides */}
          <section className="glass-panel rounded-3xl p-4">
            <button
              type="button"
              onClick={() => setShowOverrides((prev) => !prev)}
              className="flex w-full items-center justify-between text-right text-xs font-extrabold text-slate-700 dark:text-slate-200"
            >
              <span>تخصيص نص منفرد لكل منصة (اختياري)</span>
              {showOverrides ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>

            {showOverrides && (
              <div className="mt-4 space-y-3 border-t border-slate-200/70 pt-3 dark:border-slate-800">
                {selectedPlatforms.map((pid) => {
                  const spec = PLATFORM_SPECS[pid];
                  const override = platformOverrides[pid] ?? {};
                  return (
                    <div key={pid} className="space-y-1.5 rounded-2xl bg-white/60 p-3 dark:bg-slate-900/50">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                        <PlatformIcon platform={pid} className="h-3.5 w-3.5" />
                        تخصيص {spec.nameAr}
                      </span>
                      <textarea
                        rows={2}
                        value={override.caption ?? ''}
                        onChange={(e) =>
                          setPlatformOverrides((prev) => ({
                            ...prev,
                            [pid]: { ...prev[pid], caption: e.target.value },
                          }))
                        }
                        placeholder={`اتركه فارغاً لاستخدام النص الموحد على ${spec.nameAr}...`}
                        className="w-full rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Direct Copy & Open Across Our 23 Official Links + Local Webhook */}
          <DirectPublish23Panel
            title={title}
            caption={caption}
            linkUrl={linkUrl}
            hashtags={hashtags}
            contentType={contentType}
          />

          {/* Action Toolbar & Schedule */}
          <section className="glass-panel space-y-4 rounded-3xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-2xl bg-slate-200/75 p-1 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setPublishTiming('now')}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                    publishTiming === 'now'
                      ? 'emerald-surface-btn-active'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-emerald-100'
                  }`}
                >
                  نشر فوري
                </button>
                <button
                  type="button"
                  onClick={() => setPublishTiming('schedule')}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                    publishTiming === 'schedule'
                      ? 'emerald-surface-btn-active'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-emerald-100'
                  }`}
                >
                  جدولة ذكية
                </button>
              </div>

            </div>

            {publishTiming === 'schedule' && (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="datetime-local"
                  value={scheduledFor}
                  onChange={(e) => setScheduledFor(e.target.value)}
                  className="flex-1 rounded-2xl border border-slate-200/80 bg-white px-4 py-2.5 text-sm font-semibold dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  مضبوط لأفضل تفاعل مقترح
                </span>
              </div>
            )}

            {isPublishing && Object.keys(stageByPlatform).length > 0 && (
              <div className="space-y-1.5 rounded-2xl border border-indigo-400/30 bg-indigo-500/10 p-3">
                {selectedPlatforms.map((pid) => (
                  <div key={pid} className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 dark:text-slate-100">{PLATFORM_SPECS[pid].nameAr}</span>
                    <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {stageByPlatform[pid] ?? 'في الانتظار...'}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* 5 Rich Action Toolbar Buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={isPublishing}
                onClick={() => executeSubmit('now')}
                className="studio-gradient-btn inline-flex flex-1 items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-extrabold disabled:opacity-65"
              >
                {isPublishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                <span>نشر فوري ({selectedPlatforms.length})</span>
              </button>

              <button
                type="button"
                disabled={isPublishing}
                onClick={() => {
                  setPublishTiming('schedule');
                  void executeSubmit('schedule');
                }}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3.5 text-xs font-extrabold text-emerald-700 transition hover:bg-emerald-500/25 dark:text-emerald-200"
              >
                <CalendarClock className="h-4 w-4" />
                <span>جدولة ذكية</span>
              </button>

              <button
                type="button"
                onClick={() => setShowAllPlatformsPreview(true)}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <Eye className="h-4 w-4 text-indigo-500" />
                <span>معاينة على كل المنصات</span>
              </button>

              <button
                type="button"
                onClick={() => setShowSaveTemplateModal(true)}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <BookmarkPlus className="h-4 w-4 text-emerald-500" />
                <span>حفظ كقالب</span>
              </button>

              <button
                type="button"
                onClick={handleClearFields}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-3.5 text-xs font-bold text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-300"
              >
                <Eraser className="h-4 w-4" />
                <span>مسح الحقول</span>
              </button>
            </div>
          </section>
        </div>

        {/* Sticky Live Device Preview */}
        <div className="xl:col-span-5">
          <div className="xl:sticky xl:top-24">
            <LiveDevicePreview
              account={activeAccount}
              title={title}
              caption={caption}
              linkUrl={linkUrl}
              contentType={contentType}
              aspectRatio={aspectRatio}
              media={media}
              thumbnailUrl={thumbnailUrl}
              hashtags={hashtags}
              selectedPlatforms={selectedPlatforms}
              platformOverrides={platformOverrides}
            />
          </div>
        </div>
      </div>

      {/* All-Platforms Multi-Preview Modal */}
      {showAllPlatformsPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="glass-card-strong flex max-h-[88vh] w-full max-w-5xl flex-col rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200/70 pb-3 dark:border-slate-800">
              <div>
                <h3 className="font-heading text-lg font-extrabold text-slate-900 dark:text-white">
                  معاينة التنسيق التلقائي على كل المنصات المختارة ({validationByPlatform.length})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  تأكد من ملاءمة النص وحدود الأحرف قبل الضغط على نشر فوري
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllPlatformsPreview(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid flex-1 grid-cols-1 gap-3.5 overflow-y-auto md:grid-cols-2 lg:grid-cols-3">
              {validationByPlatform.map(({ pid, spec, formatted, result }) => (
                <div
                  key={pid}
                  className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 dark:border-slate-700/80 dark:bg-slate-900/75"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-900 dark:text-white">
                      <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${spec.badgeBgClass} ${spec.badgeTextClass}`}>
                        <PlatformIcon platform={pid} className="h-3.5 w-3.5" />
                      </span>
                      {spec.nameAr}
                    </span>
                    <span className={`text-[11px] font-bold ${result.valid ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {formatted.fullText.length}/{spec.captionLimit}
                    </span>
                  </div>
                  {formatted.title && (
                    <p className="mt-2.5 text-xs font-extrabold text-slate-900 dark:text-white">{formatted.title}</p>
                  )}
                  <p className="mt-1.5 whitespace-pre-line text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                    {formatted.caption || '—'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Save Hashtag Set Modal */}
      {showSaveSetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="glass-card-strong w-full max-w-md rounded-3xl p-5 shadow-2xl">
            <h3 className="font-heading text-lg font-extrabold text-slate-900 dark:text-white">
              حفظ مجموعة وسوم جديدة
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              ستُحفظ الوسوم الحالية ({hashtags.length} وسم) في القائمة الذكية لإدراجها بنقرة واحدة مستقبلاً.
            </p>
            <input
              type="text"
              value={newSetName}
              onChange={(e) => setNewSetName(e.target.value)}
              placeholder="اسم المجموعة (مثال: إطلاق منتجات رمضان)"
              className="mt-4 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSaveSetModal(false)}
                className="rounded-xl px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleSaveNewHashtagSet}
                className="studio-gradient-btn rounded-xl px-4 py-2 text-xs font-bold"
              >
                حفظ المجموعة
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Save Post Template Modal */}
      {showSaveTemplateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="glass-card-strong w-full max-w-md rounded-3xl p-5 shadow-2xl">
            <h3 className="font-heading text-lg font-extrabold text-slate-900 dark:text-white">
              حفظ المحتوى الحالي كقالب جاهز
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              يمكنك إعادة استخدام هذا القالب لاحقاً بنقرة واحدة من قائمة قوالب النشر.
            </p>
            <input
              type="text"
              value={newTemplateName}
              onChange={(e) => setNewTemplateName(e.target.value)}
              placeholder="اسم القالب (مثال: قالب فيديو مراجعة منتج)"
              className="mt-4 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSaveTemplateModal(false)}
                className="rounded-xl px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleSaveAsTemplate}
                className="studio-gradient-btn rounded-xl px-4 py-2 text-xs font-bold"
              >
                حفظ القالب
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
