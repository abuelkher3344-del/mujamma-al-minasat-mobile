import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Inbox,
  LogIn,
  Megaphone,
  PlusCircle,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { PLATFORM_ORDER, PLATFORM_SPECS, getFormatLabel } from '../../constants/platforms';
import { useApp } from '../../context/appContextStore';
import {
  formatCompact,
  formatCurrency,
  formatPercent,
  relativeTimeAr,
  resolvePlatformAnalytics,
} from '../../services/mockData';
import { getPlatformConnectionStatus } from '../../services/platformEngine';
import { AreaLineChart, MiniSparkline } from '../ui/Charts';
import { PlatformChip } from '../ui/BrandIcons';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { OurPlatformsDirectory } from '../platforms/OurPlatformsDirectory';

type ClearSectionTarget = null | 'inbox' | 'scheduled' | 'history' | 'analytics';

export const SummaryView: React.FC = () => {
  const {
    activeAccount,
    activeAccountPosts,
    mode,
    credentials,
    navigate,
    openPublisherWithPrefill,
    openNewPostModal,
    retryPost,
    deletePost,
    inboxThreads,
    unreadInboxCount,
    adCampaigns,
    authUser,
    setSignInModalOpen,
    analyticsDemoEnabled,
    clearInboxThreads,
    clearScheduledPosts,
    clearPublishHistory,
    clearAnalyticsStats,
  } = useApp();

  const [clearTarget, setClearTarget] = useState<ClearSectionTarget>(null);

  const analytics = useMemo(
    () => resolvePlatformAnalytics(analyticsDemoEnabled, 'all', 14, activeAccount.id),
    [analyticsDemoEnabled, activeAccount.id],
  );

  const scheduledPosts = useMemo(
    () => activeAccountPosts.filter((p) => p.status === 'scheduled').slice(0, 4),
    [activeAccountPosts],
  );

  const recentPosts = useMemo(
    () => activeAccountPosts.filter((p) => p.status !== 'scheduled').slice(0, 5),
    [activeAccountPosts],
  );

  const confirmClearConfig = useMemo(() => {
    switch (clearTarget) {
      case 'inbox':
        return {
          title: 'تأكيد مسح الرسائل والتعليقات',
          message: 'سيتم حذف جميع الرسائل والتعليقات من هذه المساحة فقط دون التأثير على المنشورات أو الروابط أو الإعدادات.',
          onConfirm: () => {
            clearInboxThreads();
            setClearTarget(null);
          },
        };
      case 'scheduled':
        return {
          title: 'تأكيد مسح المنشورات المجدولة',
          message: 'سيتم حذف المنشورات المجدولة فقط دون التأثير على سجل النشر المنشور أو الرسائل أو الإحصائيات.',
          onConfirm: () => {
            clearScheduledPosts();
            setClearTarget(null);
          },
        };
      case 'history':
        return {
          title: 'تأكيد مسح سجل النشر الموحد',
          message: 'سيتم حذف المنشورات في سجل النشر الموحد فقط دون التأثير على المنشورات المجدولة أو الرسائل أو الروابط.',
          onConfirm: () => {
            clearPublishHistory();
            setClearTarget(null);
          },
        };
      case 'analytics':
        return {
          title: 'تأكيد تصفير ومسح الإحصائيات',
          message: 'سيتم تصفير أرقام المتابعين والوصول والمشاهدات وحملات الإعلانات فقط دون حذف روابطك أو رسائلك.',
          onConfirm: () => {
            clearAnalyticsStats();
            setClearTarget(null);
          },
        };
      default:
        return null;
    }
  }, [clearTarget, clearInboxThreads, clearScheduledPosts, clearPublishHistory, clearAnalyticsStats]);
  const failedCount = useMemo(
    () => activeAccountPosts.filter((p) => p.status === 'failed').length,
    [activeAccountPosts],
  );

  const totalAdSpend = useMemo(
    () => adCampaigns.reduce((s, c) => s + c.spend, 0),
    [adCampaigns],
  );
  const totalAdRevenue = useMemo(
    () => adCampaigns.reduce((s, c) => s + c.revenue, 0),
    [adCampaigns],
  );

  const topThreads = useMemo(() => inboxThreads.slice(0, 4), [inboxThreads]);

  return (
    <div className="space-y-6">
      {/* Hero Bilingual Welcome + Quick Actions */}
      <section className="glass-panel gradient-border-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-0.5 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-200">
                مجمع المنصات • Mujamma Al-Minasat
              </span>
              <span className="rounded-full border border-teal-500/30 bg-teal-500/12 px-3 py-0.5 text-[11px] font-extrabold text-teal-700 dark:text-teal-200">
                {activeAccount.connectedPlatforms.length} / {PLATFORM_ORDER.length} منصات متصلة
              </span>
            </div>
            <h2 className="font-heading mt-2 text-xl font-extrabold text-slate-900 sm:text-2xl dark:text-white">
              مرحباً{authUser ? ` ${authUser.name}` : ''}، لوحة القيادة الموحدة
            </h2>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
              راقب النمو، أجب على الرسائل والتعليقات، وانشر عبر 14 منصة من مكان واحد.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!authUser && (
              <button
                type="button"
                onClick={() => setSignInModalOpen(true)}
                className="emerald-surface-btn inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold"
              >
                <LogIn className="h-4 w-4 text-emerald-500" />
                <span>تسجيل الدخول بـ Gmail</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('ai_studio')}
              className="emerald-surface-btn inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold"
            >
              <Sparkles className="h-4 w-4 text-emerald-500" />
              <span>الاستوديو الذكي</span>
            </button>
            <button
              type="button"
              onClick={() => openNewPostModal()}
              className="studio-gradient-btn inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold"
            >
              <PlusCircle className="h-4 w-4" />
              <span>إنشاء منشور جديد</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('publisher')}
              className="inline-flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-extrabold text-emerald-700 transition hover:bg-emerald-500/22 dark:text-emerald-200"
            >
              <Send className="h-4 w-4" />
              <span>الناشر الموحد</span>
            </button>
          </div>
        </div>

        {/* Connected Networks Strip */}
        <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1">
          {PLATFORM_ORDER.map((pid) => {
            const spec = PLATFORM_SPECS[pid];
            const status = getPlatformConnectionStatus(pid, activeAccount, mode, credentials);
            const connected = status !== 'disconnected';
            return (
              <button
                key={pid}
                type="button"
                onClick={() =>
                  pid === 'youtube'
                    ? navigate('youtube')
                    : pid === 'facebook' || pid === 'instagram'
                      ? navigate('meta', { platform: pid })
                      : pid === 'website' || pid === 'gbp'
                        ? navigate('websites')
                        : navigate('platform', { platform: pid })
                }
                className={`flex shrink-0 items-center gap-2 rounded-2xl border px-3 py-1.5 text-xs font-bold transition ${
                  connected
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-slate-900 hover:border-emerald-400/70 dark:bg-[#16202a] dark:text-white'
                    : 'border-slate-200/80 bg-white/85 text-slate-800 hover:border-emerald-400/50 dark:border-white/10 dark:bg-[#16202a]/90 dark:text-slate-100'
                }`}
              >
                <PlatformChip platform={pid} size="xs" />
                <span>{spec.nameAr}</span>
                <span className={`h-2 w-2 rounded-full ${connected ? 'bg-emerald-400 shadow-[0_0_6px_#34d399]' : 'bg-slate-400 dark:bg-slate-500'}`} />
              </button>
            );
          })}
        </div>
      </section>

      {/* Official 23 Platforms Direct-Open Directory */}
      <OurPlatformsDirectory />

      {/* KPI Row */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass-panel rounded-3xl p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">إجمالي المتابعين</p>
              <p className="font-heading mt-1 text-2xl font-extrabold text-slate-900 dark:text-white" dir="ltr">
                {formatCompact(analytics.followers)}
              </p>
              <p className="mt-1 text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400" dir="ltr">
                +{formatCompact(analytics.followersDelta)} ({formatPercent(analytics.followersDeltaPct)})
              </p>
            </div>
            <MiniSparkline values={analytics.series.map((s) => s.followers)} color="#10B981" />
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">الوصول (14 يوماً)</p>
              <p className="font-heading mt-1 text-2xl font-extrabold text-slate-900 dark:text-white" dir="ltr">
                {formatCompact(analytics.reach)}
              </p>
              <p className="mt-1 text-[11px] font-extrabold text-teal-600 dark:text-teal-300" dir="ltr">
                معدل التفاعل {formatPercent(analytics.engagementRate)}
              </p>
            </div>
            <MiniSparkline values={analytics.series.map((s) => s.reach)} color="#14B8A6" />
          </div>
        </div>

        <div
          onClick={() => navigate('inbox')}
          className="glass-panel cursor-pointer rounded-3xl p-4 transition hover:border-sky-400"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">الرسائل والتعليقات</p>
              <p className="font-heading mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                {unreadInboxCount} غير مقروءة
              </p>
              <p className="mt-1 text-[11px] font-bold text-sky-600 dark:text-sky-400">
                من أصل {inboxThreads.length} محادثة موحدة
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-600 dark:text-sky-300">
              <Inbox className="h-5 w-5" />
            </span>
          </div>
        </div>

        <div
          onClick={() => navigate('ads')}
          className="glass-panel cursor-pointer rounded-3xl p-4 transition hover:border-orange-400"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">عائد الإعلانات (ROAS)</p>
              <p className="font-heading mt-1 text-2xl font-extrabold text-slate-900 dark:text-white" dir="ltr">
                {(totalAdRevenue / Math.max(1, totalAdSpend)).toFixed(2)}x
              </p>
              <p className="mt-1 text-[11px] font-bold text-orange-600 dark:text-orange-400" dir="ltr">
                إنفاق {formatCurrency(totalAdSpend)} • عائد {formatCurrency(totalAdRevenue)}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-600 dark:text-orange-300">
              <Megaphone className="h-5 w-5" />
            </span>
          </div>
        </div>
      </section>

      {/* Main Grid: Growth Chart + Inbox Preview */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-3xl p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
                نمو الوصول والتفاعل
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">ملخص الأداء عبر جميع المنصات</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setClearTarget('analytics')}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-extrabold text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>مسح الإحصائيات</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('analytics')}
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/12 px-3 py-1.5 text-xs font-extrabold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-200"
              >
                <BarChart3 className="h-3.5 w-3.5" />
                <span>التحليلات العميقة</span>
              </button>
            </div>
          </div>
          <AreaLineChart
            labels={analytics.series.map((s) => s.label)}
            series={[
              { key: 'reach', label: 'الوصول', color: '#14B8A6', values: analytics.series.map((s) => s.reach) },
              { key: 'engagement', label: 'التفاعل', color: '#10B981', values: analytics.series.map((s) => s.engagement) },
            ]}
          />
        </div>

        <div className="glass-panel rounded-3xl p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
                أحدث الرسائل والتعليقات
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">رد مباشر من صندوق الوارد الموحد</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setClearTarget('inbox')}
                disabled={inboxThreads.length === 0}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-extrabold text-rose-600 hover:bg-rose-500/20 disabled:opacity-40 dark:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>مسح</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('inbox')}
                className="inline-flex items-center gap-1 rounded-xl bg-sky-500/10 px-3 py-1.5 text-xs font-extrabold text-sky-700 hover:bg-sky-500/20 dark:text-sky-300"
              >
                <span>فتح الصندوق</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          {topThreads.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-xs font-bold text-slate-400 dark:border-slate-700">
              لا توجد رسائل أو تعليقات حالياً (0).
            </div>
          ) : (
            <div className="space-y-2.5">
            {topThreads.map((t) => {
              const last = t.messages[t.messages.length - 1];
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => navigate('inbox')}
                  className="flex w-full items-start gap-3 rounded-2xl border border-slate-200/70 bg-white/70 p-3 text-right transition hover:border-emerald-400/60 dark:border-white/10 dark:bg-[#111827]/75"
                >
                  <PlatformChip platform={t.platform} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-extrabold text-slate-900 dark:text-white">
                        {t.authorName}
                      </span>
                      <span className="shrink-0 text-[10px] font-bold text-slate-400">
                        {relativeTimeAr(t.updatedAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-600 dark:text-slate-300">{last?.text}</p>
                  </div>
                  {t.unread && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sky-500" />}
                </button>
              );
            })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Grid: Recent Posts + Scheduled Queue */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-3xl p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
                سجل النشر الموحد
              </h3>
              {failedCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-rose-600 dark:text-rose-300">
                  <AlertTriangle className="h-3 w-3" />
                  {failedCount} يحتاج إعادة محاولة
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setClearTarget('history')}
                disabled={recentPosts.length === 0}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-extrabold text-rose-600 hover:bg-rose-500/20 disabled:opacity-40 dark:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>مسح السجل</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('publisher')}
                className="text-xs font-extrabold text-emerald-600 hover:underline dark:text-emerald-400"
              >
                + إنشاء منشور
              </button>
            </div>
          </div>

          {recentPosts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-xs font-bold text-slate-400 dark:border-slate-700">
              سجل النشر الموحد فارغ حالياً (0).
            </div>
          ) : (
            <div className="space-y-3">
            {recentPosts.map((post) => (
              <div
                key={post.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-white/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        post.status === 'published'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : post.status === 'scheduled'
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : post.status === 'failed'
                              ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                              : 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {post.status === 'published' && <CheckCircle2 className="h-3 w-3" />}
                      {post.status === 'published'
                        ? 'منشور'
                        : post.status === 'scheduled'
                          ? 'مجدول'
                          : post.status === 'failed'
                            ? 'تعثر جزئي'
                            : 'مسودة'}
                    </span>
                    <span className="text-[11px] font-bold text-slate-400">
                      {getFormatLabel(post.platforms[0] ?? 'youtube', post.contentType)}
                    </span>
                    <div className="flex items-center gap-1">
                      {post.platforms.slice(0, 6).map((pid) => (
                        <PlatformChip key={pid} platform={pid} size="xs" />
                      ))}
                      {post.platforms.length > 6 && (
                        <span className="text-[10px] font-bold text-slate-400">
                          +{post.platforms.length - 6}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="mt-1 truncate text-xs font-extrabold text-slate-900 dark:text-white">
                    {post.title || post.caption || 'منشور بدون عنوان'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {post.status === 'failed' && (
                    <button
                      type="button"
                      onClick={() => void retryPost(post.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-extrabold text-amber-700 hover:bg-amber-500/25 dark:text-amber-300"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>إعادة</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      openPublisherWithPrefill({
                        title: post.title,
                        caption: post.caption,
                        contentType: post.contentType,
                        platforms: post.platforms,
                        hashtags: post.hashtags,
                      })
                    }
                    className="rounded-xl bg-slate-200/70 p-1.5 text-slate-600 hover:text-indigo-600 dark:bg-slate-800 dark:text-slate-300"
                    title="إعادة استخدام في الناشر"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deletePost(post.id)}
                    className="rounded-xl bg-rose-500/10 p-1.5 text-rose-500 hover:bg-rose-500/20"
                    title="حذف"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
            </div>
          )}
        </div>

        <div className="glass-panel rounded-3xl p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
                المنشورات المجدولة القادمة
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">معاينة جدول النشر التلقائي</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setClearTarget('scheduled')}
                disabled={scheduledPosts.length === 0}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-extrabold text-rose-600 hover:bg-rose-500/20 disabled:opacity-40 dark:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>مسح</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('planning')}
                className="inline-flex items-center gap-1 rounded-xl bg-amber-500/15 px-3 py-1.5 text-xs font-extrabold text-amber-700 dark:text-amber-300"
              >
                <CalendarClock className="h-3.5 w-3.5" />
                <span>التقويم</span>
              </button>
            </div>
          </div>

          {scheduledPosts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-xs font-bold text-slate-400 dark:border-slate-700">
              لا توجد منشورات مجدولة حالياً.
            </div>
          ) : (
            <div className="space-y-2.5">
              {scheduledPosts.map((post) => (
                <div
                  key={post.id}
                  className="rounded-2xl border border-slate-200/70 bg-white/70 p-3 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-extrabold text-slate-900 dark:text-white">
                      {post.title}
                    </span>
                    <span className="shrink-0 text-[10px] font-bold text-amber-600 dark:text-amber-300" dir="ltr">
                      {post.scheduledFor ? new Date(post.scheduledFor).toLocaleDateString('ar-u-nu-latn') : ''}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-1">
                    {post.platforms.map((pid) => (
                      <PlatformChip key={pid} platform={pid} size="xs" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmClearConfig !== null}
        title={confirmClearConfig?.title ?? ''}
        message={confirmClearConfig?.message ?? ''}
        onConfirm={() => confirmClearConfig?.onConfirm()}
        onCancel={() => setClearTarget(null)}
      />
    </div>
  );
};
