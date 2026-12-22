import React, { useState } from 'react';
import { Copy, ExternalLink, Link2, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { useApp } from '../../context/appContextStore';
import { formatCompact } from '../../services/mockData';
import { SmartLinkPage } from '../../types';
import { PlatformChip } from '../ui/BrandIcons';

const THEMES: { id: SmartLinkPage['theme']; label: string; cls: string }[] = [
  { id: 'midnight', label: 'ليلي', cls: 'from-slate-950 via-indigo-950 to-slate-900 text-white' },
  { id: 'aurora', label: 'أورورا', cls: 'from-indigo-600 via-violet-600 to-emerald-500 text-white' },
  { id: 'ocean', label: 'محيطي', cls: 'from-sky-700 via-cyan-700 to-teal-600 text-white' },
  { id: 'sand', label: 'فاتح', cls: 'from-amber-50 via-white to-slate-100 text-slate-900' },
];

export const SmartLinksView: React.FC = () => {
  const { smartLinkPage, updateSmartLinkPage, platformLinks, addToast } = useApp();
  const [newLabel, setNewLabel] = useState('');
  const [newUrl, setNewUrl] = useState('');

  const themeObj = THEMES.find((t) => t.id === smartLinkPage.theme) ?? THEMES[0];

  const handleAddLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim() || !newUrl.trim()) return;
    updateSmartLinkPage({
      ...smartLinkPage,
      links: [
        { id: `sl-${Date.now()}`, label: newLabel.trim(), url: newUrl.trim(), clicks: 0, enabled: true },
        ...smartLinkPage.links,
      ],
    });
    setNewLabel('');
    setNewUrl('');
  };

  const handleImportOurPlatforms = () => {
    if (platformLinks.length === 0) {
      addToast({
        type: 'warning',
        title: 'دليل المنصات فارغ حالياً',
        message: 'استورد ملف قنواتك بصيغة JSON محلياً من دليل المنصات أولاً.',
      });
      return;
    }
    updateSmartLinkPage({
      ...smartLinkPage,
      title: 'مجمع المنصات | Mujamma Al-Minasat',
      bio: `روابطنا المضافة (${platformLinks.length} رابط) في صفحة واحدة ✨`,
      links: platformLinks.map((item) => ({
        id: `sl-${item.id}`,
        label: item.title,
        url: item.url,
        clicks: 0,
        enabled: true,
        platform: item.platform,
      })),
    });
    addToast({
      type: 'success',
      title: `تمت مزامنة ${platformLinks.length} رابطاً من دليل المنصات`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel gradient-border-card rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500/15 text-teal-600 dark:text-teal-300">
              <Link2 className="h-6 w-6" />
            </span>
            <div>
              <h2 className="font-heading text-xl font-extrabold text-slate-900 dark:text-white">
                الروابط الذكية | SmartLinks
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                صفحة رابط البايو الموحدة مع تتبع النقرات ومعاينة فورية للجوال
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleImportOurPlatforms}
              className="studio-gradient-btn inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-extrabold"
            >
              <RefreshCw className="h-4 w-4" />
              <span>مزامنة من دليل المنصات ({platformLinks.length})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(`https://mujamma.link/${smartLinkPage.slug}`);
                addToast({ type: 'success', title: 'تم نسخ رابط SmartLink' });
              }}
              className="inline-flex items-center gap-2 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-xs font-extrabold text-indigo-700 dark:text-indigo-300"
            >
              <Copy className="h-4 w-4" />
              <span dir="ltr">mujamma.link/{smartLinkPage.slug}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Editor */}
        <div className="space-y-5 lg:col-span-7">
          <div className="glass-panel space-y-3 rounded-3xl p-5">
            <h3 className="font-heading text-sm font-extrabold">تخصيص الصفحة</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={smartLinkPage.title}
                onChange={(e) => updateSmartLinkPage({ ...smartLinkPage, title: e.target.value })}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                placeholder="عنوان الصفحة"
              />
              <input
                type="text"
                dir="ltr"
                value={smartLinkPage.slug}
                onChange={(e) => updateSmartLinkPage({ ...smartLinkPage, slug: e.target.value })}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                placeholder="slug"
              />
            </div>
            <textarea
              rows={2}
              value={smartLinkPage.bio}
              onChange={(e) => updateSmartLinkPage({ ...smartLinkPage, bio: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <div className="flex flex-wrap gap-2">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => updateSmartLinkPage({ ...smartLinkPage, theme: t.id })}
                  className={`rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                    smartLinkPage.theme === t.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  ثيم {t.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleAddLink} className="glass-panel space-y-3 rounded-3xl p-5">
            <h3 className="font-heading text-sm font-extrabold">إضافة رابط جديد</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="عنوان الزر"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                required
              />
              <input
                type="url"
                dir="ltr"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="https://..."
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                required
              />
            </div>
            <button type="submit" className="studio-gradient-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold">
              <Plus className="h-4 w-4" />
              <span>إضافة الرابط</span>
            </button>
          </form>

          <div className="glass-panel space-y-2.5 rounded-3xl p-5">
            {smartLinkPage.links.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/70 bg-white/70 p-3 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  {item.platform && <PlatformChip platform={item.platform} size="sm" />}
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold">{item.label}</p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400" dir="ltr">{item.url}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-extrabold dark:bg-slate-800" dir="ltr">
                    {formatCompact(item.clicks)} نقرة
                  </span>
                  <input
                    type="checkbox"
                    checked={item.enabled}
                    onChange={() =>
                      updateSmartLinkPage({
                        ...smartLinkPage,
                        links: smartLinkPage.links.map((l) =>
                          l.id === item.id ? { ...l, enabled: !l.enabled } : l,
                        ),
                      })
                    }
                    className="h-4 w-4 accent-indigo-600"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateSmartLinkPage({
                        ...smartLinkPage,
                        links: smartLinkPage.links.filter((l) => l.id !== item.id),
                      })
                    }
                    className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Phone Preview */}
        <div className="lg:col-span-5">
          <div className="glass-panel sticky top-24 rounded-3xl p-5">
            <p className="mb-3 text-center text-xs font-extrabold text-slate-500">معاينة صفحة SmartLink</p>
            <div className={`mx-auto max-w-[300px] rounded-[2rem] border-4 border-slate-800 bg-gradient-to-b p-5 shadow-2xl ${themeObj.cls}`}>
              <div className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-lg font-extrabold">
                  م
                </div>
                <h4 className="font-heading mt-3 text-sm font-extrabold">{smartLinkPage.title}</h4>
                <p className="mt-1 text-[11px] opacity-80">{smartLinkPage.bio}</p>
              </div>
              <div className="mt-5 space-y-2.5">
                {smartLinkPage.links
                  .filter((l) => l.enabled)
                  .map((l) => (
                    <a
                      key={l.id}
                      href={l.url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() =>
                        updateSmartLinkPage({
                          ...smartLinkPage,
                          links: smartLinkPage.links.map((item) =>
                            item.id === l.id ? { ...item, clicks: item.clicks + 1 } : item,
                          ),
                        })
                      }
                      className="flex items-center justify-between rounded-2xl bg-white/15 px-3.5 py-2.5 text-xs font-bold backdrop-blur-md transition hover:bg-white/25"
                    >
                      <span className="truncate">{l.label}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-75" />
                    </a>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
