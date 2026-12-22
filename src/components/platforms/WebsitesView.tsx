import React, { useMemo, useState } from 'react';
import { ExternalLink, Globe, MapPin, Send, Settings } from 'lucide-react';
import { getLinksByPlatformType } from '../../constants/platformLinks';
import { useApp } from '../../context/appContextStore';
import { formatCompact, formatPercent, resolveWebsiteAnalytics } from '../../services/mockData';
import { UnifiedInboxView } from '../inbox/UnifiedInboxView';
import { PlatformChip } from '../ui/BrandIcons';
import { AreaLineChart, DonutChart } from '../ui/Charts';

export const WebsitesView: React.FC = () => {
  const { activeAccount, publishOrSchedulePost, navigate, platformLinks, analyticsDemoEnabled } = useApp();
  const [sub, setSub] = useState<'website' | 'gbp'>('website');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);

  const web = useMemo(() => resolveWebsiteAnalytics(analyticsDemoEnabled, 30), [analyticsDemoEnabled]);
  const websiteLinks = useMemo(
    () => getLinksByPlatformType(platformLinks, 'website'),
    [platformLinks],
  );

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setSending(true);
    try {
      await publishOrSchedulePost({
        accountId: activeAccount.id,
        title: title.trim(),
        caption: body.trim(),
        contentType: sub === 'website' ? 'article' : 'text',
        tone: 'professional',
        aspectRatio: '16:9',
        media: [],
        hashtags: ['#مقال', '#تحديث'],
        platforms: [sub === 'website' ? 'website' : 'gbp'],
        platformOverrides: {},
      });
      setTitle('');
      setBody('');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel gradient-border-card rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <PlatformChip platform={sub} size="lg" />
            <div>
              <h2 className="font-heading text-xl font-extrabold text-slate-900 dark:text-white">
                المواقع والمدونات وGoogle Business
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                نشر المقالات عبر WordPress / Webhook، متابعة الزيارات، وإدارة تحديثات ومراجعات خرائط Google
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSub('website')}
              className={`inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-extrabold ${
                sub === 'website' ? 'bg-cyan-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              <Globe className="h-4 w-4" />
              <span>الموقع والمدونة</span>
            </button>
            <button
              type="button"
              onClick={() => setSub('gbp')}
              className={`inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-extrabold ${
                sub === 'gbp' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              <MapPin className="h-4 w-4" />
              <span>Google Business Profile</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('settings', { platform: sub, settingsSection: 'platforms' })}
              className="rounded-2xl border border-slate-200 bg-white p-2 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              title="الإعدادات"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>

        {websiteLinks.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-800">
            <span className="text-[11px] font-extrabold text-slate-500 dark:text-slate-400">
              فتح مباشر للمواقع المضافة ({websiteLinks.length}):
            </span>
            {websiteLinks.map((site) => (
              <a
                key={site.id}
                href={site.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-bold text-cyan-800 transition hover:bg-cyan-500/20 dark:text-cyan-200"
              >
                <span>{site.title}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            ))}
          </div>
        )}
      </div>

      {sub === 'website' ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'الجلسات (30ي)', value: formatCompact(web.sessions) },
              { label: 'مشاهدات الصفحات', value: formatCompact(web.pageviews) },
              { label: 'معدل الارتداد', value: formatPercent(web.bounceRate) },
              { label: 'التحويلات', value: formatCompact(web.conversions) },
            ].map((k) => (
              <div key={k.label} className="glass-panel rounded-3xl p-4">
                <p className="text-xs font-bold text-slate-500">{k.label}</p>
                <p className="font-heading mt-1 text-2xl font-extrabold" dir="ltr">{k.value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="glass-panel rounded-3xl p-5 lg:col-span-7">
              <h3 className="font-heading mb-3 text-base font-extrabold">حركة الزوار</h3>
              <AreaLineChart
                labels={web.series.map((s) => s.label)}
                series={[
                  { key: 'sessions', label: 'الجلسات', color: '#0EA5E9', values: web.series.map((s) => s.sessions) },
                  { key: 'pv', label: 'المشاهدات', color: '#10B981', values: web.series.map((s) => s.pageviews) },
                ]}
              />
            </div>
            <div className="glass-panel rounded-3xl p-5 lg:col-span-5">
              <h3 className="font-heading mb-3 text-base font-extrabold">مصادر الزيارات</h3>
              <DonutChart items={web.sources} centerValue={formatCompact(web.sessions)} centerLabel="جلسة" />
            </div>
          </div>

          <form onSubmit={handlePublish} className="glass-panel space-y-3 rounded-3xl p-5">
            <h3 className="font-heading text-base font-extrabold">نشر مقال جديد إلى المدونة (WordPress / Webhook)</h3>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="عنوان المقال..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
              required
            />
            <textarea
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="محتوى المقال..."
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-950"
              required
            />
            <button type="submit" disabled={sending} className="studio-gradient-btn inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold">
              <Send className="h-4 w-4" />
              <span>نشر المقال الآن</span>
            </button>
          </form>
        </>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'عمليات البحث', value: formatCompact(web.gbp.searches) },
              { label: 'مشاهدات الخريطة', value: formatCompact(web.gbp.mapViews) },
              { label: 'المكالمات وطلبات الاتجاه', value: formatCompact(web.gbp.calls + web.gbp.directions) },
              { label: 'التقييم العام', value: `${web.gbp.rating} ★ (${web.gbp.reviews})` },
            ].map((k) => (
              <div key={k.label} className="glass-panel rounded-3xl p-4">
                <p className="text-xs font-bold text-slate-500">{k.label}</p>
                <p className="font-heading mt-1 text-2xl font-extrabold" dir="ltr">{k.value}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handlePublish} className="glass-panel space-y-3 rounded-3xl p-5">
            <h3 className="font-heading text-base font-extrabold">نشر تحديث أو عرض على Google Business</h3>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="عنوان العرض أو التحديث..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
              required
            />
            <textarea
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="تفاصيل العرض أو ساعات العمل..."
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-950"
              required
            />
            <button type="submit" disabled={sending} className="studio-gradient-btn inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold">
              <Send className="h-4 w-4" />
              <span>نشر التحديث على Google</span>
            </button>
          </form>

          <UnifiedInboxView lockedPlatform="gbp" />
        </>
      )}
    </div>
  );
};
