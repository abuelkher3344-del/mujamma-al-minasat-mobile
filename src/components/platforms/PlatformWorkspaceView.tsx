import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  Plug,
  Send,
  Settings,
  Upload,
} from 'lucide-react';
import { getLinksByPlatformType } from '../../constants/platformLinks';
import { PLATFORM_SPECS, getFormatLabel } from '../../constants/platforms';
import { useApp } from '../../context/appContextStore';
import { formatCompact, formatPercent, resolvePlatformAnalytics } from '../../services/mockData';
import { getPlatformConnectionStatus } from '../../services/platformEngine';
import { ContentType, MediaItem, PlatformId } from '../../types';
import { UnifiedInboxView } from '../inbox/UnifiedInboxView';
import { PlatformChip } from '../ui/BrandIcons';
import { AreaLineChart, DonutChart } from '../ui/Charts';

type WorkspaceTab = 'publish' | 'inbox' | 'analytics' | 'connection';

export const PlatformWorkspaceView: React.FC<{ platform: PlatformId }> = ({ platform }) => {
  const {
    activeAccount,
    mode,
    credentials,
    togglePlatformConnection,
    publishOrSchedulePost,
    platformSettings,
    navigate,
    platformLinks,
    analyticsDemoEnabled,
  } = useApp();

  const spec = PLATFORM_SPECS[platform];
  const pSettings = platformSettings[platform];
  const [tab, setTab] = useState<WorkspaceTab>('publish');

  const [format, setFormat] = useState<ContentType>(() => spec.supportedContentTypes[0]);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [scheduledFor, setScheduledFor] = useState('');
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const status = getPlatformConnectionStatus(platform, activeAccount, mode, credentials);
  const isConnected = status !== 'disconnected';
  const officialLinks = useMemo(
    () => getLinksByPlatformType(platformLinks, platform),
    [platformLinks, platform],
  );
  const fallbackCustomUrl = credentials.platformUrls?.[platform]?.trim();
  const analytics = useMemo(
    () => resolvePlatformAnalytics(analyticsDemoEnabled, platform, 30, activeAccount.id),
    [analyticsDemoEnabled, platform, activeAccount.id],
  );

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !caption.trim() && media.length === 0) return;
    setSubmitting(true);
    try {
      const hashtags = pSettings.autoHashtags && pSettings.defaultHashtags
        ? pSettings.defaultHashtags.split(/\s+/).filter(Boolean)
        : [];
      const finalCaption = pSettings.signature
        ? `${caption.trim()}\n\n${pSettings.signature}`.trim()
        : caption.trim();
      await publishOrSchedulePost({
        accountId: activeAccount.id,
        title: title.trim() || finalCaption.slice(0, 60),
        caption: finalCaption,
        linkUrl: linkUrl.trim() || undefined,
        contentType: format,
        tone: 'professional',
        aspectRatio: spec.recommendedRatios[0] ?? '9:16',
        media,
        hashtags,
        platforms: [platform],
        platformOverrides: {},
        platformFormats: { [platform]: format },
        scheduledFor: scheduledFor || undefined,
      });
      setTitle('');
      setCaption('');
      setLinkUrl('');
      setMedia([]);
      setScheduledFor('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Platform Header */}
      <div className="glass-panel gradient-border-card rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <PlatformChip platform={platform} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-xl font-extrabold text-slate-900 dark:text-white">
                  {spec.nameAr} | {spec.nameEn}
                </h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                    isConnected
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {status === 'connected' ? 'متصل API حقيقي' : status === 'demo' ? 'متصل (تجريبي)' : 'غير مربوط'}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{spec.capabilitySummary}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => togglePlatformConnection(platform)}
              className={`rounded-2xl px-3.5 py-2 text-xs font-extrabold transition ${
                isConnected
                  ? 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  : 'studio-gradient-btn'
              }`}
            >
              {isConnected ? 'فصل الحساب' : '+ ربط الحساب الآن'}
            </button>
            <button
              type="button"
              onClick={() => navigate('settings', { platform, settingsSection: 'platforms' })}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Settings className="h-4 w-4" />
              <span>إعدادات {spec.nameAr}</span>
            </button>
          </div>
        </div>

        {/* Direct Open Linked Accounts */}
        {(officialLinks.length > 0 || fallbackCustomUrl) && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-800">
            <span className="text-[11px] font-extrabold text-slate-500 dark:text-slate-400">
              فتح مباشر للحسابات المضافة:
            </span>
            {officialLinks.length > 0 ? (
              officialLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-[11px] font-bold text-indigo-700 transition hover:bg-indigo-500/20 dark:text-indigo-200"
                >
                  <span>{link.title}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              ))
            ) : (
              <a
                href={fallbackCustomUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-[11px] font-bold text-indigo-700 transition hover:bg-indigo-500/20 dark:text-indigo-200"
              >
                <span>فتح حساب {spec.nameAr}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            )}
          </div>
        )}

        {/* 4 Core Command Tabs */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200/70 pt-4 dark:border-slate-800">
          {(
            [
              { id: 'publish', label: '1. نشر ورفع مباشر', icon: <Send className="h-4 w-4" /> },
              { id: 'inbox', label: '2. الرسائل والتعليقات والرد', icon: <MessageSquare className="h-4 w-4" /> },
              { id: 'analytics', label: '3. تحليلات المنصة', icon: <BarChart3 className="h-4 w-4" /> },
              { id: 'connection', label: '4. الربط والمفاتيح', icon: <Plug className="h-4 w-4" /> },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-extrabold transition ${
                tab === t.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Direct Publish */}
      {tab === 'publish' && (
        <form onSubmit={handlePublish} className="glass-panel space-y-4 rounded-3xl p-5 sm:p-6">
          <div>
            <p className="mb-2 text-xs font-extrabold text-slate-600 dark:text-slate-300">نوع المحتوى على {spec.nameAr}:</p>
            <div className="flex flex-wrap gap-2">
              {spec.supportedContentTypes.map((ct) => (
                <button
                  key={ct}
                  type="button"
                  onClick={() => setFormat(ct)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition ${
                    format === ct
                      ? 'emerald-surface-btn-active'
                      : 'emerald-surface-btn'
                  }`}
                >
                  {getFormatLabel(platform, ct)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                العنوان (حد {spec.titleLimit} حرف)
              </label>
              <input
                type="text"
                maxLength={spec.titleLimit}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={`عنوان لـ ${spec.nameAr}...`}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                جدولة النشر (اختياري)
              </label>
              <input
                type="datetime-local"
                value={scheduledFor}
                onChange={(e) => setScheduledFor(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
              <span>النص / الوصف</span>
              <span dir="ltr">{caption.length} / {spec.captionLimit}</span>
            </div>
            <textarea
              rows={4}
              maxLength={spec.captionLimit}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder={`اكتب محتوى ${spec.nameAr} هنا...`}
              className="w-full rounded-2xl border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          {format === 'link' && (
            <input
              type="url"
              dir="ltr"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900">
              <Upload className="h-4 w-4 text-indigo-500" />
              <span>رفع صور أو فيديو ({media.length})</span>
              <input
                type="file"
                multiple
                accept="image/*,video/*"
                className="hidden"
                onChange={(e) => {
                  const files = Array.from(e.target.files ?? []);
                  setMedia((prev) => [
                    ...prev,
                    ...files.map((f, i) => ({
                      id: `m-${Date.now()}-${i}`,
                      name: f.name,
                      kind: f.type.startsWith('video/') ? ('video' as const) : ('image' as const),
                      url: URL.createObjectURL(f),
                      sizeLabel: `${(f.size / (1024 * 1024)).toFixed(1)} MB`,
                    })),
                  ]);
                }}
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="studio-gradient-btn inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-extrabold disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>{scheduledFor ? `جدولة على ${spec.nameAr}` : `نشر على ${spec.nameAr} الآن`}</span>
            </button>
          </div>
        </form>
      )}

      {/* Tab 2: Inbox & Direct Reply */}
      {tab === 'inbox' && <UnifiedInboxView key={platform} lockedPlatform={platform} />}

      {/* Tab 3: Platform Analytics */}
      {tab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'المتابعون', value: formatCompact(analytics.followers) },
              { label: 'الوصول (30ي)', value: formatCompact(analytics.reach) },
              { label: 'المشاهدات', value: formatCompact(analytics.views) },
              { label: 'معدل التفاعل', value: formatPercent(analytics.engagementRate) },
            ].map((k) => (
              <div key={k.label} className="glass-panel rounded-3xl p-4">
                <p className="text-xs font-bold text-slate-500">{k.label}</p>
                <p className="font-heading mt-1 text-2xl font-extrabold" dir="ltr">{k.value}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="glass-panel rounded-3xl p-5 lg:col-span-7">
              <h3 className="font-heading mb-3 text-base font-extrabold">النمو والتفاعل على {spec.nameAr}</h3>
              <AreaLineChart
                labels={analytics.series.map((s) => s.label)}
                series={[
                  { key: 'reach', label: 'الوصول', color: spec.brandColor === '#000000' || spec.brandColor === '#111111' ? '#6366F1' : spec.brandColor, values: analytics.series.map((s) => s.reach) },
                  { key: 'eng', label: 'التفاعل', color: '#10B981', values: analytics.series.map((s) => s.engagement) },
                ]}
              />
            </div>
            <div className="glass-panel rounded-3xl p-5 lg:col-span-5">
              <h3 className="font-heading mb-3 text-base font-extrabold">توزيع الدول</h3>
              <DonutChart items={analytics.countries} centerValue={formatCompact(analytics.followers)} centerLabel="متابع" />
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Connection & Setup */}
      {tab === 'connection' && (
        <div className="glass-panel space-y-4 rounded-3xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-heading text-base font-extrabold">{spec.apiLabel}</h3>
              <p className="text-xs text-slate-500">معيار التوثيق: {spec.oauthStandard}</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('settings', { platform, settingsSection: 'platforms' })}
              className="studio-gradient-btn rounded-2xl px-4 py-2 text-xs font-extrabold"
            >
              تعديل المفاتيح والإعدادات الكاملة
            </button>
          </div>

          <ol className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
            {spec.setupSteps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2 rounded-xl bg-slate-100/80 p-3 dark:bg-slate-900">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
};
