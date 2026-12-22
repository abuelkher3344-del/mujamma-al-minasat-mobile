import React from 'react';
import { CheckCircle2, ExternalLink, Plug, Settings } from 'lucide-react';
import { getLinksByPlatformType } from '../../constants/platformLinks';
import { PLATFORM_ORDER, PLATFORM_SPECS } from '../../constants/platforms';
import { useApp } from '../../context/appContextStore';
import { getPlatformConnectionStatus } from '../../services/platformEngine';
import { OurPlatformsDirectory } from '../platforms/OurPlatformsDirectory';
import { PlatformChip } from '../ui/BrandIcons';

export const ConnectionsView: React.FC = () => {
  const { activeAccount, mode, credentials, togglePlatformConnection, navigate, platformLinks } = useApp();

  return (
    <div className="space-y-6">
      <div className="glass-panel gradient-border-card rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-600 dark:text-sky-300">
              <Plug className="h-6 w-6" />
            </span>
            <div>
              <h2 className="font-heading text-xl font-extrabold text-slate-900 dark:text-white">
                ربط الحسابات والشبكات | Connections
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                اربط أو افصل أياً من المنصات الـ 14 أو انتقل مباشرة إلى إعدادات مفاتيح الربط
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('settings', { settingsSection: 'platforms' })}
            className="studio-gradient-btn inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold"
          >
            <Settings className="h-4 w-4" />
            <span>إعدادات المفاتيح الكاملة</span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {PLATFORM_ORDER.map((pid) => {
          const spec = PLATFORM_SPECS[pid];
          const status = getPlatformConnectionStatus(pid, activeAccount, mode, credentials);
          const connected = status !== 'disconnected';

          return (
            <div key={pid} className="glass-panel flex flex-col justify-between gap-4 rounded-3xl p-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <PlatformChip platform={pid} size="lg" muted={!connected} />
                    <div>
                      <h3 className="font-heading text-sm font-extrabold text-slate-900 dark:text-white">
                        {spec.nameAr}
                      </h3>
                      <p className="text-[11px] font-bold text-slate-400">{spec.nameEn}</p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                      connected
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {connected && <CheckCircle2 className="h-3 w-3" />}
                    <span>{status === 'connected' ? 'متصل API' : status === 'demo' ? 'متصل' : 'غير مربوط'}</span>
                  </span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {spec.capabilitySummary}
                </p>

                {getLinksByPlatformType(platformLinks, pid).length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {getLinksByPlatformType(platformLinks, pid).map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-indigo-500/25 bg-indigo-500/8 px-2.5 py-1 text-[10px] font-extrabold text-indigo-700 transition hover:bg-indigo-500/18 dark:text-indigo-200"
                      >
                        <span className="max-w-[160px] truncate">{link.title}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => togglePlatformConnection(pid)}
                  className={`flex-1 rounded-xl py-2 text-xs font-extrabold transition ${
                    connected
                      ? 'border border-slate-200 bg-white text-slate-700 hover:border-rose-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                      : 'studio-gradient-btn'
                  }`}
                >
                  {connected ? 'فصل' : '+ ربط الآن'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('settings', { platform: pid, settingsSection: 'platforms' })}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>المفاتيح</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <OurPlatformsDirectory title="دليل الروابط والمنصات (فتح مباشر)" />
    </div>
  );
};
