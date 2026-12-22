import React, { useMemo, useState } from 'react';
import { Download, BarChart3, Globe2, Heart, MessageSquare, Trash2, TrendingUp, Users } from 'lucide-react';
import { PLATFORM_ORDER, PLATFORM_SPECS, getFormatLabel } from '../../constants/platforms';
import { useApp } from '../../context/appContextStore';
import {
  formatCompact,
  formatPercent,
  resolvePlatformAnalytics,
  resolveWebsiteAnalytics,
} from '../../services/mockData';
import { PlatformId } from '../../types';
import {
  AreaLineChart,
  BestTimeHeatmap,
  DonutChart,
  HorizontalBars,
} from '../ui/Charts';
import { PlatformChip } from '../ui/BrandIcons';
import { ConfirmDialog } from '../ui/ConfirmDialog';

type AnalyticsTab = 'overview' | 'demographics' | 'content' | 'website';

export const AnalyticsView: React.FC = () => {
  const { activeAccount, addToast, analyticsDemoEnabled, clearAnalyticsStats } = useApp();
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformId | 'all'>('all');
  const [rangeDays, setRangeDays] = useState<7 | 30 | 90>(30);
  const [subTab, setSubTab] = useState<AnalyticsTab>('overview');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const data = useMemo(
    () => resolvePlatformAnalytics(analyticsDemoEnabled, selectedPlatform, rangeDays, activeAccount.id),
    [analyticsDemoEnabled, selectedPlatform, rangeDays, activeAccount.id],
  );
  const web = useMemo(() => resolveWebsiteAnalytics(analyticsDemoEnabled, rangeDays), [analyticsDemoEnabled, rangeDays]);

  const handleExportCsv = () => {
    const rows = [
      ['المحتوى', 'المنصة', 'المشاهدات', 'الإعجابات', 'التعليقات', 'معدل التفاعل (%)'],
      ...data.topContent.map((item) => [
        `"${item.title.replace(/"/g, '""')}"`,
        PLATFORM_SPECS[item.platform].nameAr,
        String(item.views),
        String(item.likes),
        String(item.comments),
        item.engagementRate.toFixed(2),
      ]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mujamma-analytics-${selectedPlatform}-${rangeDays}d.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast({ type: 'success', title: 'تم تصدير تقرير التحليلات (CSV)' });
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="glass-panel rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-xl font-extrabold text-slate-900 dark:text-white">
              التحليلات العميقة | Deep Analytics
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              النمو، الديموغرافيا، أداء المحتوى، تحليل المشاعر، والمواقع الإلكترونية
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Date Range */}
            <div className="inline-flex rounded-2xl border border-slate-200/80 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900">
              {([7, 30, 90] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setRangeDays(d)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                    rangeDays === d
                      ? 'emerald-surface-btn-active'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-emerald-100'
                  }`}
                >
                  {d} يوماً
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-extrabold text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>مسح الإحصائيات</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="emerald-surface-btn inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-extrabold shadow-sm"
            >
              <Download className="h-3.5 w-3.5" />
              <span>تصدير CSV</span>
            </button>
          </div>
        </div>

        {/* Network Filter Strip */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedPlatform('all')}
            className={`shrink-0 rounded-2xl px-3.5 py-2 text-xs font-extrabold transition ${
              selectedPlatform === 'all'
                ? 'studio-gradient-btn'
                : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            كل المنصات
          </button>
          {PLATFORM_ORDER.map((pid) => (
            <button
              key={pid}
              type="button"
              onClick={() => setSelectedPlatform(pid)}
              className={`flex shrink-0 items-center gap-2 rounded-2xl border px-3 py-1.5 text-xs font-bold transition ${
                selectedPlatform === pid
                  ? 'emerald-surface-btn-active'
                  : 'emerald-surface-btn'
              }`}
            >
              <PlatformChip platform={pid} size="xs" />
              <span>{PLATFORM_SPECS[pid].nameAr}</span>
            </button>
          ))}
        </div>

        {/* Sub-Tabs (Metricool style) */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200/70 pt-4 dark:border-slate-800">
          {(
            [
              { id: 'overview', label: 'النمو والوصول', icon: <TrendingUp className="h-4 w-4" /> },
              { id: 'demographics', label: 'الجمهور والديموغرافيا', icon: <Users className="h-4 w-4" /> },
              { id: 'content', label: 'أداء المنشورات والمشاعر', icon: <BarChart3 className="h-4 w-4" /> },
              { id: 'website', label: 'الموقع وGoogle Business', icon: <Globe2 className="h-4 w-4" /> },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-extrabold transition ${
                subTab === tab.id
                  ? 'emerald-surface-btn-active'
                  : 'emerald-surface-btn'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {subTab === 'overview' && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: 'المتابعون', value: formatCompact(data.followers), sub: `+${formatCompact(data.followersDelta)} (${formatPercent(data.followersDeltaPct)})`, positive: true },
              { label: 'الوصول', value: formatCompact(data.reach), sub: `${data.reachDeltaPct >= 0 ? '+' : ''}${formatPercent(data.reachDeltaPct)} مقارنة بالسابق`, positive: data.reachDeltaPct >= 0 },
              { label: 'مرات الظهور', value: formatCompact(data.impressions), sub: `${formatCompact(data.views)} مشاهدة`, positive: true },
              { label: 'التفاعل الكلي', value: formatCompact(data.engagement), sub: `معدل ${formatPercent(data.engagementRate)}`, positive: data.engagementDeltaPct >= 0 },
            ].map((kpi) => (
              <div key={kpi.label} className="glass-panel rounded-3xl p-4">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{kpi.label}</p>
                <p className="font-heading mt-1 text-2xl font-extrabold text-slate-900 dark:text-white" dir="ltr">
                  {kpi.value}
                </p>
                <p
                  className={`mt-1 text-[11px] font-bold ${
                    kpi.positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {kpi.sub}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="glass-panel rounded-3xl p-5 lg:col-span-7">
              <h3 className="font-heading mb-4 text-base font-extrabold text-slate-900 dark:text-white">
                منحنى النمو والوصول
              </h3>
              <AreaLineChart
                labels={data.series.map((s) => s.label)}
                series={[
                  { key: 'reach', label: 'الوصول', color: '#6366F1', values: data.series.map((s) => s.reach) },
                  { key: 'impressions', label: 'الظهور', color: '#0EA5E9', values: data.series.map((s) => s.impressions) },
                ]}
              />
            </div>

            <div className="glass-panel rounded-3xl p-5 lg:col-span-5">
              <h3 className="font-heading mb-4 text-base font-extrabold text-slate-900 dark:text-white">
                توزيع الدول (Top Countries)
              </h3>
              <DonutChart
                items={data.countries}
                centerValue={formatCompact(data.followers)}
                centerLabel="متابع"
              />
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-5">
            <h3 className="font-heading mb-3 text-base font-extrabold text-slate-900 dark:text-white">
              أفضل أوقات النشر حسب تفاعل الجمهور
            </h3>
            <BestTimeHeatmap matrix={data.bestTimes} />
          </div>
        </>
      )}

      {subTab === 'demographics' && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="glass-panel rounded-3xl p-5">
            <h3 className="font-heading mb-4 text-base font-extrabold text-slate-900 dark:text-white">
              توزيع الدول
            </h3>
            <DonutChart items={data.countries} centerValue="100%" centerLabel="الجمهور" />
          </div>

          <div className="glass-panel rounded-3xl p-5">
            <h3 className="font-heading mb-4 text-base font-extrabold text-slate-900 dark:text-white">
              أكثر المدن تفاعلاً
            </h3>
            <HorizontalBars items={data.cities} color="#10B981" />
          </div>

          <div className="glass-panel rounded-3xl p-5">
            <h3 className="font-heading mb-4 text-base font-extrabold text-slate-900 dark:text-white">
              اللغات والفئة العمرية
            </h3>
            <HorizontalBars items={data.ages} color="#6366F1" />
            <div className="mt-5 border-t border-slate-200/70 pt-4 dark:border-slate-800">
              <HorizontalBars items={data.languages} color="#0EA5E9" />
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-5">
            <h3 className="font-heading mb-4 text-base font-extrabold text-slate-900 dark:text-white">
              توزيع الجنس
            </h3>
            <DonutChart
              items={[
                { name: 'ذكور', value: data.gender.male },
                { name: 'إناث', value: data.gender.female },
                { name: 'غير محدد', value: data.gender.other },
              ]}
              colors={['#4F46E5', '#EC4899', '#94A3B8']}
            />
          </div>
        </div>
      )}

      {subTab === 'content' && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="glass-panel rounded-3xl p-5 lg:col-span-5">
              <h3 className="font-heading mb-4 flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                <MessageSquare className="h-4 w-4 text-emerald-500" />
                <span>تحليل مشاعر التعليقات (Sentiment)</span>
              </h3>
              <DonutChart
                items={[
                  { name: 'إيجابي', value: data.sentiment.positive },
                  { name: 'محايد', value: data.sentiment.neutral },
                  { name: 'سلبي', value: data.sentiment.negative },
                ]}
                colors={['#10B981', '#94A3B8', '#EF4444']}
                centerValue={`${data.sentiment.positive}%`}
                centerLabel="إيجابي"
              />
            </div>

            <div className="glass-panel rounded-3xl p-5 lg:col-span-7">
              <h3 className="font-heading mb-4 flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                <Heart className="h-4 w-4 text-rose-500" />
                <span>توزيع الأداء حسب نوع المحتوى</span>
              </h3>
              <HorizontalBars
                items={data.formatBreakdown.map((f) => ({
                  name: getFormatLabel(selectedPlatform === 'all' ? 'instagram' : selectedPlatform, f.name as never),
                  value: f.value,
                }))}
                color="#EC4899"
              />
            </div>
          </div>

          <div className="glass-panel overflow-hidden rounded-3xl p-5">
            <h3 className="font-heading mb-4 text-base font-extrabold text-slate-900 dark:text-white">
              أفضل المنشورات والفيديوهات أداءً
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-200/80 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="pb-2.5 font-extrabold">المحتوى</th>
                    <th className="pb-2.5 font-extrabold">المنصة</th>
                    <th className="pb-2.5 font-extrabold">المشاهدات</th>
                    <th className="pb-2.5 font-extrabold">الإعجابات</th>
                    <th className="pb-2.5 font-extrabold">التعليقات</th>
                    <th className="pb-2.5 font-extrabold">معدل التفاعل</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/70">
                  {data.topContent.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 font-bold text-slate-900 dark:text-white">{item.title}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <PlatformChip platform={item.platform} size="xs" />
                          <span>{PLATFORM_SPECS[item.platform].nameAr}</span>
                        </div>
                      </td>
                      <td className="py-3 font-extrabold" dir="ltr">{formatCompact(item.views)}</td>
                      <td className="py-3" dir="ltr">{formatCompact(item.likes)}</td>
                      <td className="py-3" dir="ltr">{formatCompact(item.comments)}</td>
                      <td className="py-3 font-extrabold text-emerald-600 dark:text-emerald-400" dir="ltr">
                        {formatPercent(item.engagementRate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === 'website' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: 'جلسات الموقع', value: formatCompact(web.sessions) },
              { label: 'الزوار الفريدون', value: formatCompact(web.users) },
              { label: 'معدل الارتداد', value: formatPercent(web.bounceRate) },
              { label: 'تقييم Google Business', value: `${web.gbp.rating} ★ (${web.gbp.reviews})` },
            ].map((k) => (
              <div key={k.label} className="glass-panel rounded-3xl p-4">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{k.label}</p>
                <p className="font-heading mt-1 text-2xl font-extrabold text-slate-900 dark:text-white" dir="ltr">
                  {k.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="glass-panel rounded-3xl p-5 lg:col-span-7">
              <h3 className="font-heading mb-4 text-base font-extrabold text-slate-900 dark:text-white">
                زيارات الموقع والمدونة
              </h3>
              <AreaLineChart
                labels={web.series.map((s) => s.label)}
                series={[
                  { key: 'sessions', label: 'الجلسات', color: '#0EA5E9', values: web.series.map((s) => s.sessions) },
                  { key: 'pageviews', label: 'مشاهدات الصفحات', color: '#10B981', values: web.series.map((s) => s.pageviews) },
                ]}
              />
            </div>

            <div className="glass-panel rounded-3xl p-5 lg:col-span-5">
              <h3 className="font-heading mb-4 text-base font-extrabold text-slate-900 dark:text-white">
                مصادر الزيارات
              </h3>
              <DonutChart items={web.sources} centerValue={formatCompact(web.sessions)} centerLabel="جلسة" />
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmClearOpen}
        title="تأكيد تصفير ومسح الإحصائيات"
        message="سيتم تصفير أرقام المتابعين والوصول والمشاهدات وحملات الإعلانات فقط دون حذف روابطك أو رسائلك أو منشوراتك."
        onConfirm={() => {
          clearAnalyticsStats();
          setConfirmClearOpen(false);
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};
