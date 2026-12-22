import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Edit3,
  ExternalLink,
  Film,
  MessageSquare,
  PlusCircle,
  Settings,
  Upload,
} from 'lucide-react';
import { getLinksByPlatformType } from '../../constants/platformLinks';
import { SANDBOX_SAMPLE_COVERS } from '../../constants/presets';
import { useApp } from '../../context/appContextStore';
import { YOUTUBE_PLAYLISTS, formatCompact, resolvePlatformAnalytics } from '../../services/mockData';
import { YouTubeVideo } from '../../types';
import { UnifiedInboxView } from '../inbox/UnifiedInboxView';
import { PlatformChip } from '../ui/BrandIcons';
import { AreaLineChart } from '../ui/Charts';

type StudioTab = 'videos' | 'upload' | 'comments' | 'analytics';

export const YouTubeStudioView: React.FC = () => {
  const {
    activeAccount,
    youtubeVideos,
    addYouTubeVideo,
    updateYouTubeVideo,
    publishOrSchedulePost,
    navigate,
    platformLinks,
    analyticsDemoEnabled,
  } = useApp();

  const [tab, setTab] = useState<StudioTab>('videos');
  const [editingVideo, setEditingVideo] = useState<YouTubeVideo | null>(null);

  // Upload / Schedule state
  const [kind, setKind] = useState<'video' | 'short'>('video');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tagsRaw, setTagsRaw] = useState('يوتيوب, صناعة المحتوى, شروحات');
  const [playlist, setPlaylist] = useState(YOUTUBE_PLAYLISTS[0]);
  const [visibility, setVisibility] = useState<YouTubeVideo['visibility']>('public');
  const [thumbnailUrl, setThumbnailUrl] = useState(SANDBOX_SAMPLE_COVERS[0].url);
  const [scheduledFor, setScheduledFor] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const ytAnalytics = useMemo(
    () => resolvePlatformAnalytics(analyticsDemoEnabled, 'youtube', 30, activeAccount.id),
    [analyticsDemoEnabled, activeAccount.id],
  );

  const youtubeLinks = useMemo(
    () => getLinksByPlatformType(platformLinks, 'youtube'),
    [platformLinks],
  );

  const totalWatchHours = useMemo(
    () => youtubeVideos.reduce((s, v) => s + v.watchHours, 0),
    [youtubeVideos],
  );
  const totalViews = useMemo(
    () => youtubeVideos.reduce((s, v) => s + v.views, 0),
    [youtubeVideos],
  );

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      const tags = tagsRaw
        .split(/[,،]/)
        .map((t) => t.trim())
        .filter(Boolean);
      addYouTubeVideo({
        title: title.trim(),
        description: description.trim(),
        tags,
        kind,
        visibility: scheduledFor ? 'scheduled' : visibility,
        playlist,
        thumbnailUrl,
        publishedAt: scheduledFor ? new Date(scheduledFor).toISOString() : new Date().toISOString(),
      });
      await publishOrSchedulePost({
        accountId: activeAccount.id,
        title: title.trim(),
        caption: description.trim(),
        contentType: kind === 'short' ? 'short_reel' : 'long_video',
        tone: 'educational',
        aspectRatio: kind === 'short' ? '9:16' : '16:9',
        media: [],
        thumbnailUrl,
        hashtags: tags.map((t) => (t.startsWith('#') ? t : `#${t.replace(/\s+/g, '_')}`)),
        platforms: ['youtube'],
        platformOverrides: {},
        scheduledFor: scheduledFor || undefined,
      });
      setTitle('');
      setDescription('');
      setScheduledFor('');
      setTab('videos');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Studio Header */}
      <div className="glass-panel gradient-border-card rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <PlatformChip platform="youtube" size="lg" />
            <div>
              <h2 className="font-heading text-xl font-extrabold text-slate-900 dark:text-white">
                استوديو يوتيوب | YouTube Studio
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                رفع وجدولة الفيديوهات الطويلة وShorts، تعديل البيانات الوصفية، والرد على التعليقات
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('settings', { platform: 'youtube', settingsSection: 'platforms' })}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Settings className="h-4 w-4" />
              <span>إعدادات يوتيوب</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('upload')}
              className="studio-gradient-btn inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-extrabold"
            >
              <PlusCircle className="h-4 w-4" />
              <span>رفع فيديو / Short</span>
            </button>
          </div>
        </div>

        {/* Direct Open Linked YouTube Channels */}
        {youtubeLinks.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-800">
            <span className="text-[11px] font-extrabold text-slate-500 dark:text-slate-400">
              فتح مباشر للقنوات المضافة ({youtubeLinks.length}):
            </span>
            {youtubeLinks.map((ch) => (
              <a
                key={ch.id}
                href={ch.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-xl border border-rose-500/25 bg-rose-500/8 px-2.5 py-1 text-[11px] font-bold text-rose-700 transition hover:bg-rose-500/18 dark:text-rose-200"
              >
                <span>{ch.title.replace('يوتيوب — ', '')}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            ))}
          </div>
        )}

        {/* Channel Metrics */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'المشتركون', value: formatCompact(ytAnalytics.followers) },
            { label: 'مشاهدات الفيديوهات', value: formatCompact(totalViews) },
            { label: 'ساعات المشاهدة', value: formatCompact(totalWatchHours) },
            { label: 'عدد المقاطع', value: `${youtubeVideos.length} فيديو وShort` },
          ].map((m) => (
            <div key={m.label} className="rounded-2xl border border-slate-200/70 bg-white/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">{m.label}</p>
              <p className="font-heading mt-1 text-lg font-extrabold text-slate-900 dark:text-white" dir="ltr">
                {m.value}
              </p>
            </div>
          ))}
        </div>

        {/* Studio Tabs */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200/70 pt-4 dark:border-slate-800">
          {(
            [
              { id: 'videos', label: 'المحتوى والفيديوهات', icon: <Film className="h-4 w-4" /> },
              { id: 'upload', label: 'رفع وجدولة فيديو / Shorts', icon: <Upload className="h-4 w-4" /> },
              { id: 'comments', label: 'تعليقات يوتيوب والرد المباشر', icon: <MessageSquare className="h-4 w-4" /> },
              { id: 'analytics', label: 'تحليلات القناة', icon: <BarChart3 className="h-4 w-4" /> },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-extrabold transition ${
                tab === t.id
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {tab === 'videos' && (
        <div className="glass-panel overflow-hidden rounded-3xl p-5">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-right text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="pb-3 font-extrabold">الفيديو</th>
                  <th className="pb-3 font-extrabold">النوع</th>
                  <th className="pb-3 font-extrabold">الظهور</th>
                  <th className="pb-3 font-extrabold">قائمة التشغيل</th>
                  <th className="pb-3 font-extrabold">المشاهدات</th>
                  <th className="pb-3 font-extrabold">CTR</th>
                  <th className="pb-3 font-extrabold">تعديل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/70">
                {youtubeVideos.map((v) => (
                  <tr key={v.id}>
                    <td className="py-3 font-bold text-slate-900 dark:text-white">{v.title}</td>
                    <td className="py-3">
                      <span className="rounded-lg bg-rose-500/15 px-2 py-0.5 text-[10px] font-extrabold text-rose-600 dark:text-rose-300">
                        {v.kind === 'short' ? 'Shorts' : 'فيديو طويل'}
                      </span>
                    </td>
                    <td className="py-3">
                      <select
                        value={v.visibility}
                        onChange={(e) =>
                          updateYouTubeVideo(v.id, {
                            visibility: e.target.value as YouTubeVideo['visibility'],
                          })
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold dark:border-slate-700 dark:bg-slate-900"
                      >
                        <option value="public">علني</option>
                        <option value="unlisted">غير مدرج</option>
                        <option value="private">خاص</option>
                        <option value="scheduled">مجدول</option>
                      </select>
                    </td>
                    <td className="py-3 text-slate-500 dark:text-slate-400">{v.playlist}</td>
                    <td className="py-3 font-extrabold" dir="ltr">{formatCompact(v.views)}</td>
                    <td className="py-3 font-bold text-emerald-600 dark:text-emerald-400" dir="ltr">{v.ctr}%</td>
                    <td className="py-3">
                      <button
                        type="button"
                        onClick={() => setEditingVideo(v)}
                        className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-indigo-500/15 hover:text-indigo-600 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <Edit3 className="h-3 w-3" />
                        <span>تفاصيل</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {editingVideo && (
            <div className="mt-5 rounded-2xl border border-indigo-500/30 bg-indigo-500/5 p-4">
              <div className="flex items-center justify-between">
                <h4 className="font-heading text-sm font-extrabold text-slate-900 dark:text-white">
                  تعديل بيانات الفيديو
                </h4>
                <button
                  type="button"
                  onClick={() => setEditingVideo(null)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800"
                >
                  إغلاق
                </button>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={editingVideo.title}
                  onChange={(e) => setEditingVideo({ ...editingVideo, title: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <select
                  value={editingVideo.playlist}
                  onChange={(e) => setEditingVideo({ ...editingVideo, playlist: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  {YOUTUBE_PLAYLISTS.map((pl) => (
                    <option key={pl} value={pl}>{pl}</option>
                  ))}
                </select>
                <textarea
                  rows={2}
                  value={editingVideo.description}
                  onChange={(e) => setEditingVideo({ ...editingVideo, description: e.target.value })}
                  className="sm:col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  updateYouTubeVideo(editingVideo.id, editingVideo);
                  setEditingVideo(null);
                }}
                className="studio-gradient-btn mt-3 rounded-xl px-4 py-2 text-xs font-extrabold"
              >
                حفظ التعديلات
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'upload' && (
        <form onSubmit={handleUploadSubmit} className="glass-panel space-y-4 rounded-3xl p-5 sm:p-6">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setKind('video');
                setThumbnailUrl(SANDBOX_SAMPLE_COVERS[0].url);
              }}
              className={`rounded-2xl px-4 py-2 text-xs font-extrabold ${
                kind === 'video' ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              فيديو طويل (16:9)
            </button>
            <button
              type="button"
              onClick={() => {
                setKind('short');
                setThumbnailUrl(SANDBOX_SAMPLE_COVERS[1].url);
              }}
              className={`rounded-2xl px-4 py-2 text-xs font-extrabold ${
                kind === 'short' ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              YouTube Shorts (9:16)
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                عنوان الفيديو (حد 100 حرف)
              </label>
              <input
                type="text"
                maxLength={100}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="أدخل عنواناً جذاباً..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                قائمة التشغيل (Playlist)
              </label>
              <select
                value={playlist}
                onChange={(e) => setPlaylist(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                {YOUTUBE_PLAYLISTS.map((pl) => (
                  <option key={pl} value={pl}>{pl}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                الوصف
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="اكتب وصف الحلقة والروابط والفصول الزمنية..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                الوسوم (Tags مفصولة بفاصلة)
              </label>
              <input
                type="text"
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  الظهور
                </label>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value as YouTubeVideo['visibility'])}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="public">علني</option>
                  <option value="unlisted">غير مدرج</option>
                  <option value="private">خاص</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  جدولة (اختياري)
                </label>
                <input
                  type="datetime-local"
                  value={scheduledFor}
                  onChange={(e) => setScheduledFor(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <img src={thumbnailUrl} alt="Thumbnail" className="h-12 w-20 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-slate-700" />
              <label className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900">
                تغيير الصورة المصغرة
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setThumbnailUrl(URL.createObjectURL(f));
                  }}
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="studio-gradient-btn inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-extrabold disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              <span>{scheduledFor ? 'جدولة على يوتيوب' : 'نشر في يوتيوب الآن'}</span>
            </button>
          </div>
        </form>
      )}

      {tab === 'comments' && <UnifiedInboxView lockedPlatform="youtube" />}

      {tab === 'analytics' && (
        <div className="glass-panel rounded-3xl p-5">
          <h3 className="font-heading mb-4 text-base font-extrabold text-slate-900 dark:text-white">
            نمو المشاهدات والوصول في يوتيوب (30 يوماً)
          </h3>
          <AreaLineChart
            labels={ytAnalytics.series.map((s) => s.label)}
            series={[
              { key: 'views', label: 'المشاهدات', color: '#FF0033', values: ytAnalytics.series.map((s) => s.views) },
              { key: 'engagement', label: 'التفاعل', color: '#10B981', values: ytAnalytics.series.map((s) => s.engagement) },
            ]}
          />
        </div>
      )}
    </div>
  );
};
