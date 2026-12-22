import React, { useMemo, useState } from 'react';
import { BarChart3, ExternalLink, Megaphone, MessageCircle, Send, Settings } from 'lucide-react';
import { getLinksByPlatformTypes } from '../../constants/platformLinks';
import { getFormatLabel } from '../../constants/platforms';
import { useApp } from '../../context/appContextStore';
import { formatCompact, formatCurrency, resolvePlatformAnalytics } from '../../services/mockData';
import { ContentType, PlatformId } from '../../types';
import { UnifiedInboxView } from '../inbox/UnifiedInboxView';
import { PlatformChip } from '../ui/BrandIcons';
import { AreaLineChart } from '../ui/Charts';

type MetaTab = 'publish' | 'inbox' | 'analytics' | 'ads';

export const MetaSuiteView: React.FC = () => {
  const { activeAccount, publishOrSchedulePost, adCampaigns, navigate, platformLinks, analyticsDemoEnabled } = useApp();
  const [tab, setTab] = useState<MetaTab>('publish');
  const [publishToFb, setPublishToFb] = useState(true);
  const [publishToIg, setPublishToIg] = useState(true);
  const [format, setFormat] = useState<ContentType>('short_reel');
  const [caption, setCaption] = useState('');
  const [sending, setSending] = useState(false);

  const [inboxNetwork, setInboxNetwork] = useState<'facebook' | 'instagram'>('instagram');

  const fbStats = useMemo(
    () => resolvePlatformAnalytics(analyticsDemoEnabled, 'facebook', 30, activeAccount.id),
    [analyticsDemoEnabled, activeAccount.id],
  );
  const igStats = useMemo(
    () => resolvePlatformAnalytics(analyticsDemoEnabled, 'instagram', 30, activeAccount.id),
    [analyticsDemoEnabled, activeAccount.id],
  );
  const metaAds = useMemo(() => adCampaigns.filter((c) => c.network === 'meta'), [adCampaigns]);
  const metaLinks = useMemo(
    () => getLinksByPlatformTypes(platformLinks, ['facebook', 'instagram']),
    [platformLinks],
  );

  const handleCrossPost = async (e: React.FormEvent) => {
    e.preventDefault();
    const targets: PlatformId[] = [
      ...(publishToFb ? (['facebook'] as PlatformId[]) : []),
      ...(publishToIg ? (['instagram'] as PlatformId[]) : []),
    ];
    if (targets.length === 0 || !caption.trim()) return;
    setSending(true);
    try {
      await publishOrSchedulePost({
        accountId: activeAccount.id,
        title: caption.slice(0, 60),
        caption,
        contentType: format,
        tone: 'energetic',
        aspectRatio: format === 'short_reel' || format === 'story' ? '9:16' : '4:5',
        media: [],
        hashtags: ['#MetaSuite', '#مجمع_المنصات'],
        platforms: targets,
        platformOverrides: {},
      });
      setCaption('');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel gradient-border-card rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2 space-x-reverse">
              <PlatformChip platform="facebook" size="lg" />
              <PlatformChip platform="instagram" size="lg" />
            </div>
            <div>
              <h2 className="font-heading text-xl font-extrabold text-slate-900 dark:text-white">
                مجموعة ميتا للأعمال | Meta Business Suite
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                إدارة موحدة لصفحات فيسبوك وحسابات إنستغرام الاحترافية، Messenger وDirect، والإعلانات
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('settings', { platform: 'instagram', settingsSection: 'platforms' })}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Settings className="h-4 w-4" />
            <span>إعدادات Meta</span>
          </button>
        </div>

        {/* Direct Open Linked Meta Accounts */}
        {metaLinks.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-800">
            <span className="text-[11px] font-extrabold text-slate-500 dark:text-slate-400">
              فتح مباشر للحسابات المضافة ({metaLinks.length}):
            </span>
            {metaLinks.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-xl border border-blue-500/25 bg-blue-500/8 px-2.5 py-1 text-[11px] font-bold text-blue-700 transition hover:bg-blue-500/18 dark:text-blue-200"
              >
                <span>{link.title}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            ))}
          </div>
        )}

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
            <p className="text-[11px] font-bold text-slate-500">متابعو فيسبوك</p>
            <p className="font-heading mt-1 text-lg font-extrabold" dir="ltr">{formatCompact(fbStats.followers)}</p>
          </div>
          <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
            <p className="text-[11px] font-bold text-slate-500">متابعو إنستغرام</p>
            <p className="font-heading mt-1 text-lg font-extrabold" dir="ltr">{formatCompact(igStats.followers)}</p>
          </div>
          <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
            <p className="text-[11px] font-bold text-slate-500">الوصول المشترك (30ي)</p>
            <p className="font-heading mt-1 text-lg font-extrabold" dir="ltr">{formatCompact(fbStats.reach + igStats.reach)}</p>
          </div>
          <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
            <p className="text-[11px] font-bold text-slate-500">حملات Meta النشطة</p>
            <p className="font-heading mt-1 text-lg font-extrabold">{metaAds.filter((c) => c.status === 'active').length} حملات</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200/70 pt-4 dark:border-slate-800">
          {(
            [
              { id: 'publish', label: 'النشر المتزامن (Posts / Reels / Stories)', icon: <Send className="h-4 w-4" /> },
              { id: 'inbox', label: 'رسائل Messenger وDirect والتعليقات', icon: <MessageCircle className="h-4 w-4" /> },
              { id: 'analytics', label: 'تحليلات ميتا', icon: <BarChart3 className="h-4 w-4" /> },
              { id: 'ads', label: 'إعلانات ميتا', icon: <Megaphone className="h-4 w-4" /> },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-extrabold transition ${
                tab === t.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {tab === 'publish' && (
        <form onSubmit={handleCrossPost} className="glass-panel space-y-4 rounded-3xl p-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">قنوات النشر:</span>
            <button
              type="button"
              onClick={() => setPublishToFb((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-extrabold transition ${
                publishToFb ? 'border-blue-500 bg-blue-500/15 text-blue-700 dark:text-blue-300' : 'border-slate-200 opacity-60 dark:border-slate-800'
              }`}
            >
              <PlatformChip platform="facebook" size="xs" muted={!publishToFb} />
              <span>فيسبوك {publishToFb ? 'ON' : 'OFF'}</span>
            </button>
            <button
              type="button"
              onClick={() => setPublishToIg((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-extrabold transition ${
                publishToIg ? 'border-pink-500 bg-pink-500/15 text-pink-700 dark:text-pink-300' : 'border-slate-200 opacity-60 dark:border-slate-800'
              }`}
            >
              <PlatformChip platform="instagram" size="xs" muted={!publishToIg} />
              <span>إنستغرام {publishToIg ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['short_reel', 'image', 'carousel', 'story', 'text'] as ContentType[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFormat(f)}
                className={`rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                  format === f ? 'emerald-surface-btn-active' : 'emerald-surface-btn'
                }`}
              >
                {getFormatLabel('instagram', f)}
              </button>
            ))}
          </div>

          <textarea
            rows={4}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="اكتب نص المنشور أو الريلز للنشر المتزامن على فيسبوك وإنستغرام..."
            className="w-full rounded-2xl border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-700 dark:bg-slate-950"
            required
          />

          <button
            type="submit"
            disabled={sending || (!publishToFb && !publishToIg)}
            className="studio-gradient-btn inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-extrabold disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span>نشر عبر Meta Suite الآن</span>
          </button>
        </form>
      )}

      {tab === 'inbox' && (
        <div className="space-y-3">
          <div className="flex gap-2">
            {(['instagram', 'facebook'] as const).map((net) => (
              <button
                key={net}
                type="button"
                onClick={() => setInboxNetwork(net)}
                className={`inline-flex items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-extrabold ${
                  inboxNetwork === net
                    ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                }`}
              >
                <PlatformChip platform={net} size="xs" />
                <span>{net === 'instagram' ? 'رسائل وتعليقات إنستغرام' : 'Messenger وتعليقات فيسبوك'}</span>
              </button>
            ))}
          </div>
          <UnifiedInboxView key={inboxNetwork} lockedPlatform={inboxNetwork} />
        </div>
      )}

      {tab === 'analytics' && (
        <div className="glass-panel rounded-3xl p-5">
          <h3 className="font-heading mb-4 text-base font-extrabold">مقارنة الوصول: فيسبوك مقابل إنستغرام</h3>
          <AreaLineChart
            labels={igStats.series.map((s) => s.label)}
            series={[
              { key: 'ig', label: 'إنستغرام', color: '#E1306C', values: igStats.series.map((s) => s.reach) },
              { key: 'fb', label: 'فيسبوك', color: '#1877F2', values: fbStats.series.map((s) => s.reach) },
            ]}
          />
        </div>
      )}

      {tab === 'ads' && (
        <div className="glass-panel space-y-3 rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-base font-extrabold">حملات Meta Ads</h3>
            <button type="button" onClick={() => navigate('ads')} className="text-xs font-extrabold text-indigo-600 hover:underline">
              فتح مدير الإعلانات الكامل
            </button>
          </div>
          {metaAds.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-white/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
              <div>
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">{c.name}</p>
                <p className="text-[11px] text-slate-500" dir="ltr">
                  Spend {formatCurrency(c.spend)} • {formatCompact(c.impressions)} impr • {c.conversions} conv
                </p>
              </div>
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                {c.status === 'active' ? 'نشطة' : 'متوقفة'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
