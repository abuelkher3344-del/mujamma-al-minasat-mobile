import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Copy,
  Eye,
  FileEdit,
  Heart,
  Layers,
  Loader2,
  MessageSquare,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Send,
  Share2,
  TestTube2,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { PLATFORM_ORDER, PLATFORM_SPECS } from '../../constants/platforms';
import { useApp } from '../../context/appContextStore';
import { getPlatformConnectionStatus } from '../../services/platformEngine';
import { PlatformId, PostRecord, PostStatus } from '../../types';
import { PlatformIcon } from '../ui/BrandIcons';

type StatusFilter = 'all' | PostStatus;

function formatNumber(val: number): string {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) return `${(val / 1_000).toFixed(1)}K`;
  return val.toLocaleString('ar-EG');
}

function formatDateTime(iso?: string): string {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const UnifiedDashboard: React.FC = () => {
  const {
    activeAccount,
    activeAccountPosts,
    posts,
    mode,
    credentials,
    setActiveTab,
    openPublisherWithPrefill,
    retryPost,
    publishScheduledNow,
    deletePost,
  } = useApp();

  const [scopeAllAccounts, setScopeAllAccounts] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [busyPostId, setBusyPostId] = useState<string | null>(null);

  const scopedPosts = useMemo(
    () => (scopeAllAccounts ? posts : activeAccountPosts),
    [scopeAllAccounts, posts, activeAccountPosts],
  );

  const stats = useMemo(() => {
    const views = scopedPosts.reduce((sum, p) => sum + p.metrics.views, 0);
    const likes = scopedPosts.reduce((sum, p) => sum + p.metrics.likes, 0);
    const comments = scopedPosts.reduce((sum, p) => sum + p.metrics.comments, 0);
    const shares = scopedPosts.reduce((sum, p) => sum + p.metrics.shares, 0);
    const scheduled = scopedPosts.filter((p) => p.status === 'scheduled').length;
    const failed = scopedPosts.filter((p) => p.status === 'failed').length;
    const published = scopedPosts.filter((p) => p.status === 'published').length;
    const drafts = scopedPosts.filter((p) => p.status === 'draft').length;
    const engagementRate = views > 0 ? (((likes + comments + shares) / views) * 100).toFixed(1) : '0.0';
    return { views, likes, comments, shares, scheduled, failed, published, drafts, engagementRate };
  }, [scopedPosts]);

  const platformPerformance = useMemo(() => {
    const totals = new Map<PlatformId, { posts: number; published: number; failed: number; views: number }>();
    for (const id of PLATFORM_ORDER) {
      totals.set(id, { posts: 0, published: 0, failed: 0, views: 0 });
    }

    for (const post of scopedPosts) {
      const sharePerPlatform = post.platforms.length > 0 ? Math.round(post.metrics.views / post.platforms.length) : 0;
      for (const delivery of post.deliveries) {
        const current = totals.get(delivery.platform);
        if (!current) continue;
        current.posts += 1;
        if (delivery.status === 'published') {
          current.published += 1;
          current.views += sharePerPlatform;
        }
        if (delivery.status === 'failed') {
          current.failed += 1;
        }
      }
    }

    const maxViews = Math.max(1, ...Array.from(totals.values()).map((v) => v.views));
    return PLATFORM_ORDER.map((id) => {
      const data = totals.get(id)!;
      return {
        spec: PLATFORM_SPECS[id],
        connStatus: getPlatformConnectionStatus(id, activeAccount, mode, credentials),
        ...data,
        percent: Math.round((data.views / maxViews) * 100),
      };
    });
  }, [scopedPosts, activeAccount, mode, credentials]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedPosts.filter((post) => {
      if (statusFilter !== 'all' && post.status !== statusFilter) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.caption.toLowerCase().includes(q) ||
        post.hashtags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [scopedPosts, statusFilter, searchQuery]);

  const handleRetry = async (postId: string) => {
    setBusyPostId(postId);
    try {
      await retryPost(postId);
    } finally {
      setBusyPostId(null);
    }
  };

  const handlePublishNow = async (postId: string) => {
    setBusyPostId(postId);
    try {
      await publishScheduledNow(postId);
    } finally {
      setBusyPostId(null);
    }
  };

  const duplicateToPublisher = (post: PostRecord) => {
    openPublisherWithPrefill({
      title: post.title,
      caption: post.caption,
      linkUrl: post.linkUrl,
      contentType: post.contentType,
      category: post.category,
      tone: post.tone,
      aspectRatio: post.aspectRatio,
      hashtags: post.hashtags,
      platforms: post.platforms,
      thumbnailUrl: post.thumbnailUrl,
    });
  };

  return (
    <div className="space-y-6">
      {/* Demo Mode vs Live Mode Clarity Banner */}
      <section className="glass-panel gradient-border-card flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${
                mode === 'sandbox'
                  ? 'bg-indigo-500/18 text-indigo-700 dark:text-indigo-300'
                  : 'bg-emerald-500/18 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              {mode === 'sandbox' ? <TestTube2 className="h-3.5 w-3.5" /> : <Radio className="h-3.5 w-3.5" />}
              {mode === 'sandbox'
                ? 'وضع المعاينة التجريبي (Demo Mode) — أرقام المحاكاة'
                : 'البيانات الفعلية (Live Mode) — مربوط بمفاتيحك'}
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {activeAccount.connectedPlatforms.length} من {PLATFORM_ORDER.length} منصات مفعّلة
            </span>
          </div>
          <h2 className="font-heading mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            لوحة المتابعة والأداء الموحدة
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            تعرض اللوحة نتائج المنشورات الفعلية المرسلة عبر مفاتيح OAuth 2.0 المربوطة في الإعدادات.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setScopeAllAccounts((prev) => !prev)}
            className={`flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-bold transition ${
              scopeAllAccounts
                ? 'emerald-surface-btn-active'
                : 'emerald-surface-btn'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>{scopeAllAccounts ? 'عرض: كل القنوات' : `عرض: ${activeAccount.name}`}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('publisher')}
            className="studio-gradient-btn flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold"
          >
            <Plus className="h-4 w-4" />
            <span>منشور موحد جديد</span>
          </button>
        </div>
      </section>

      {/* KPI Grid */}
      <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="glass-panel rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">إجمالي المشاهدات</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
              <Eye className="h-4 w-4" />
            </span>
          </div>
          <p className="font-heading mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            {formatNumber(stats.views)}
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>معدل التفاعل {stats.engagementRate}%</span>
          </p>
        </div>

        <div className="glass-panel rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">الإعجابات والمشاركات</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500">
              <Heart className="h-4 w-4" />
            </span>
          </div>
          <p className="font-heading mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            {formatNumber(stats.likes + stats.shares)}
          </p>
          <p className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Share2 className="h-3 w-3" /> {formatNumber(stats.shares)} مشاركة
            </span>
          </p>
        </div>

        <div className="glass-panel rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">التعليقات والمسودات</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
              <MessageSquare className="h-4 w-4" />
            </span>
          </div>
          <p className="font-heading mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            {formatNumber(stats.comments)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {stats.published} منشور • {stats.drafts} مسودة محفوظة
          </p>
        </div>

        <div className="glass-panel rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">الجدولة والتنبيهات</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
              <CalendarClock className="h-4 w-4" />
            </span>
          </div>
          <p className="font-heading mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            {stats.scheduled}
          </p>
          <p className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
            {stats.failed > 0 ? (
              <span className="text-rose-500">{stats.failed} بحاجة لإعادة محاولة</span>
            ) : (
              <span className="text-emerald-500">جميع المنصات مستقرة</span>
            )}
          </p>
        </div>
      </section>

      {/* 11-Platform Performance & Activity Queue */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="glass-panel rounded-3xl p-5 xl:col-span-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
              أداء وحالة الـ 11 منصة
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="text-xs font-bold text-indigo-600 hover:underline dark:text-emerald-400"
            >
              إدارة الربط
            </button>
          </div>

          <div className="mt-4 max-h-[600px] space-y-2.5 overflow-y-auto pl-1">
            {platformPerformance.map((item) => (
              <div
                key={item.spec.id}
                className="rounded-2xl border border-slate-200/70 bg-white/70 p-3 dark:border-slate-700/60 dark:bg-slate-900/55"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${item.spec.badgeBgClass} ${item.spec.badgeTextClass}`}
                    >
                      <PlatformIcon platform={item.spec.id} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-extrabold text-slate-900 dark:text-white">
                          {item.spec.nameAr}
                        </span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                            item.connStatus === 'connected'
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                              : item.connStatus === 'demo'
                                ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                                : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {item.connStatus === 'connected'
                            ? 'متصل'
                            : item.connStatus === 'demo'
                              ? 'وضع المعاينة'
                              : 'غير مربوط'}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.posts} عملية • {formatNumber(item.views)} مشاهدة
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                    {item.published}/{item.posts || 0}
                  </span>
                </div>

                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(item.views > 0 ? 12 : 0, item.percent)}%`,
                      backgroundColor: item.spec.brandColor,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Activity Queue */}
        <section className="glass-panel rounded-3xl p-5 xl:col-span-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
              سجل النشر والجدولة والمسودات
            </h3>

            <div className="flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/80 px-3 py-2 dark:border-slate-700/70 dark:bg-slate-900/60">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث بالعنوان أو الوسم..."
                className="w-44 bg-transparent text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none sm:w-56 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: `الكل (${scopedPosts.length})` },
                { id: 'published', label: `تم النشر (${stats.published})` },
                { id: 'scheduled', label: `مجدول (${stats.scheduled})` },
                { id: 'draft', label: `مسودات (${stats.drafts})` },
                { id: 'failed', label: `يحتاج معالجة (${stats.failed})` },
              ] as { id: StatusFilter; label: string }[]
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusFilter(pill.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  statusFilter === pill.id
                    ? 'studio-gradient-btn'
                    : 'bg-slate-200/70 text-slate-700 hover:bg-slate-200 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <div className="mt-4 space-y-3.5">
            {filteredPosts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300/80 p-8 text-center dark:border-slate-700">
                <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
                  لا توجد منشورات مطابقة للبحث الحالي
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('publisher')}
                  className="studio-gradient-btn mt-3 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold"
                >
                  <Plus className="h-4 w-4" />
                  <span>أنشئ منشورك الآن</span>
                </button>
              </div>
            ) : (
              filteredPosts.map((post) => {
                const failedDeliveries = post.deliveries.filter((d) => d.status === 'failed');
                const isBusy = busyPostId === post.id;

                return (
                  <article
                    key={post.id}
                    className="rounded-2xl border border-slate-200/80 bg-white/85 p-4 transition hover:border-indigo-400/60 dark:border-slate-700/70 dark:bg-slate-900/65"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="flex min-w-0 gap-3.5">
                        {post.thumbnailUrl ? (
                          <img
                            src={post.thumbnailUrl}
                            alt={post.title}
                            className="h-16 w-24 shrink-0 rounded-xl border border-slate-200/80 object-cover dark:border-slate-700"
                          />
                        ) : (
                          <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xs font-bold text-slate-400 dark:bg-slate-800">
                            {post.status === 'draft' ? 'مسودة' : 'نصي'}
                          </div>
                        )}

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                post.status === 'published'
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  : post.status === 'scheduled'
                                    ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                                    : post.status === 'draft'
                                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                      : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                              }`}
                            >
                              {post.status === 'published' && <CheckCircle2 className="h-3 w-3" />}
                              {post.status === 'scheduled' && <CalendarClock className="h-3 w-3" />}
                              {post.status === 'draft' && <FileEdit className="h-3 w-3" />}
                              {post.status === 'failed' && <AlertCircle className="h-3 w-3" />}
                              <span>
                                {post.status === 'published'
                                  ? 'تم النشر'
                                  : post.status === 'scheduled'
                                    ? 'قيد الجدولة'
                                    : post.status === 'draft'
                                      ? 'مسودة'
                                      : 'فشل جزئي'}
                              </span>
                            </span>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                              {post.status === 'scheduled'
                                ? `الموعد: ${formatDateTime(post.scheduledFor)}`
                                : formatDateTime(post.publishedAt ?? post.createdAt)}
                            </span>
                          </div>

                          <h4 className="font-heading mt-1.5 truncate text-sm font-extrabold text-slate-900 dark:text-white">
                            {post.title || 'منشور بدون عنوان'}
                          </h4>
                          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                            {post.caption}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                        {post.status === 'failed' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleRetry(post.id)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-rose-500 disabled:opacity-60"
                          >
                            {isBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                            <span>إعادة المحاولة</span>
                          </button>
                        )}

                        {post.status === 'scheduled' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handlePublishNow(post.id)}
                            className="studio-gradient-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold disabled:opacity-60"
                          >
                            {isBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                            <span>نشر الآن</span>
                          </button>
                        )}

                        {post.status === 'draft' && (
                          <button
                            type="button"
                            onClick={() => duplicateToPublisher(post)}
                            className="studio-gradient-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold"
                          >
                            <FileEdit className="h-3.5 w-3.5" />
                            <span>إكمال النشر</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => duplicateToPublisher(post)}
                          title="فتح نسخة في شاشة النشر"
                          className="rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => deletePost(post.id)}
                          title="حذف المنشور"
                          className="rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:text-rose-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {post.deliveries.length > 0 && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/60 pt-2.5 dark:border-slate-800">
                        <div className="flex flex-wrap gap-1.5">
                          {post.deliveries.map((delivery) => {
                            const spec = PLATFORM_SPECS[delivery.platform];
                            return (
                              <span
                                key={delivery.platform}
                                className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-bold ${
                                  delivery.status === 'published'
                                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                    : delivery.status === 'scheduled'
                                      ? 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300'
                                      : 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                                }`}
                              >
                                <PlatformIcon platform={delivery.platform} className="h-3.5 w-3.5" />
                                <span>{spec.nameAr}</span>
                                <span>
                                  {delivery.status === 'published' ? '✓' : delivery.status === 'scheduled' ? '⏱' : '!'}
                                </span>
                              </span>
                            );
                          })}
                        </div>

                        {post.status === 'published' && (
                          <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            <span>{formatNumber(post.metrics.views)} مشاهدة</span>
                            <span>{formatNumber(post.metrics.likes)} إعجاب</span>
                            <span>{formatNumber(post.metrics.comments)} تعليق</span>
                          </div>
                        )}
                      </div>
                    )}

                    {failedDeliveries.length > 0 && (
                      <div className="mt-2.5 rounded-xl border border-rose-300/60 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-200">
                        {failedDeliveries.map((d) => (
                          <div key={d.platform} className="flex items-start gap-1.5">
                            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span>
                              <strong>{PLATFORM_SPECS[d.platform].nameAr}:</strong>{' '}
                              {d.errorMessage ?? 'حدث تعثر مؤقت في الإرسال.'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
