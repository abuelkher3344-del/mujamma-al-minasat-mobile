import React, { useMemo, useState } from 'react';
import {
  Copy,
  Download,
  ExternalLink,
  Globe2,
  PlusCircle,
  RefreshCw,
  Search,
  Upload,
} from 'lucide-react';
import {
  copyTextToClipboard,
  CustomPlatformCategory,
  formatShortUrlPreview,
  getPlatformCategories,
  serializePlatformLinksJson,
} from '../../constants/platformLinks';
import { useApp } from '../../context/appContextStore';
import { PlatformChip } from '../ui/BrandIcons';

interface OurPlatformsDirectoryProps {
  compact?: boolean;
  title?: string;
  onQuickPost?: (targetIds?: string[]) => void;
}

export const OurPlatformsDirectory: React.FC<OurPlatformsDirectoryProps> = ({
  compact = false,
  title = 'دليل المنصات والروابط المباشرة',
  onQuickPost,
}) => {
  const {
    platformLinks,
    platformLinksSource,
    privateDataLoaded,
    privateDataError,
    reloadPrivateDataFromDisk,
    importPlatformLinksJson,
    openNewPostModal,
    addToast,
  } = useApp();
  const [category, setCategory] = useState<'all' | CustomPlatformCategory>('all');
  const [query, setQuery] = useState('');

  const categories = useMemo(() => getPlatformCategories(platformLinks), [platformLinks]);

  const handleOpenComposer = (targetIds?: string[]) => {
    if (onQuickPost) {
      onQuickPost(targetIds);
    } else {
      openNewPostModal(targetIds);
    }
  };

  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      importPlatformLinksJson(text);
    } catch {
      addToast({ type: 'error', title: 'تعذر قراءة الملف المختار' });
    }
  };

  const handleExportJson = () => {
    if (platformLinks.length === 0) {
      addToast({ type: 'warning', title: 'لا توجد روابط لتصديرها حالياً' });
      return;
    }
    const blob = new Blob([serializePlatformLinksJson(platformLinks)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'platform-links-backup.json';
    link.click();
    URL.revokeObjectURL(url);
    addToast({ type: 'success', title: 'تم تنزيل نسخة احتياطية محلية بصيغة JSON' });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return platformLinks.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q)
      );
    });
  }, [platformLinks, category, query]);

  const handleCopyUrl = async (label: string, url: string) => {
    const ok = await copyTextToClipboard(url);
    addToast({
      type: ok ? 'success' : 'error',
      title: ok ? `تم نسخ رابط ${label}` : 'تعذر نسخ الرابط',
      message: ok ? formatShortUrlPreview(url) : undefined,
    });
  };

  return (
    <section className="glass-panel gradient-border-card rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-0.5 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-200">
              <Globe2 className="h-3.5 w-3.5" />
              <span>{platformLinks.length} منصة ورابط</span>
            </span>
            <span className="rounded-full border border-teal-500/30 bg-teal-500/12 px-2.5 py-0.5 text-[11px] font-extrabold text-teal-700 dark:text-teal-200">
              {privateDataLoaded
                ? 'محمّلة تلقائياً (23 منصة خاصة)'
                : platformLinksSource === 'custom'
                  ? 'قائمتك المحلية المحفوظة'
                  : 'مساحة حقيقية • جاهز للاستيراد المحلي'}
            </span>
          </div>
          {privateDataError && (
            <p className="mt-1 text-[11px] font-bold text-amber-600 dark:text-amber-300">
              {privateDataError}
            </p>
          )}
          <h3 className="font-heading mt-2 text-lg font-extrabold text-slate-900 sm:text-xl dark:text-white">
            {title}
          </h3>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            استورد ملف قنواتك المحلي بصيغة JSON داخل متصفحك فقط، مع أزرار الفتح المباشر والنسخ السريع.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void reloadPrivateDataFromDisk()}
            className="emerald-surface-btn inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-extrabold"
          >
            <RefreshCw className="h-3.5 w-3.5 text-emerald-400" />
            <span>تحديث الـ 23 منصة</span>
          </button>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-extrabold text-emerald-700 transition hover:border-emerald-400/70 hover:bg-emerald-500/22 dark:text-emerald-200">
            <Upload className="h-3.5 w-3.5" />
            <span>استيراد JSON محلي</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={(e) => void handleImportFile(e)}
              className="hidden"
            />
          </label>

          {platformLinks.length > 0 && (
            <button
              type="button"
              onClick={handleExportJson}
              className="emerald-surface-btn inline-flex items-center gap-1.5 rounded-2xl px-3 py-2 text-xs font-bold"
            >
              <Download className="h-3.5 w-3.5" />
              <span>تصدير JSON</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleOpenComposer(filtered.map((item) => item.id))}
            className="studio-gradient-btn inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-extrabold"
          >
            <PlusCircle className="h-4 w-4" />
            <span>
              إنشاء منشور جديد ({filtered.length === platformLinks.length ? 'الكل' : filtered.length})
            </span>
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                category === cat.id
                  ? 'emerald-surface-btn-active'
                  : 'emerald-surface-btn'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/85 px-3 py-2 focus-within:border-emerald-400/60 dark:border-white/10 dark:bg-[#111827]/85">
          <Search className="h-4 w-4 shrink-0 text-emerald-500/80" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث باسم القناة أو الرابط..."
            className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none sm:w-56 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Directory Grid */}
      {filtered.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-emerald-500/30 p-6 text-center text-xs font-bold text-slate-500 dark:text-slate-300">
          {platformLinks.length === 0
            ? 'القائمة فارغة حالياً — اضغط «استيراد JSON محلي» لإضافة قنواتك على جهازك فقط.'
            : 'لا توجد منصات مطابقة لعبارة البحث الحالية.'}
        </div>
      ) : (
        <div
          className={`mt-4 grid gap-3 ${
            compact
              ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
          }`}
        >
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/90 p-3.5 transition hover:border-emerald-400/60 hover:shadow-lg hover:shadow-emerald-950/20 dark:border-white/10 dark:bg-[#16202a]"
            >
              <div className="flex min-w-0 items-start gap-2.5">
                <PlatformChip platform={item.platform} size="sm" />
                <div className="min-w-0 flex-1">
                  <span className="inline-block rounded-full border border-emerald-500/25 bg-emerald-500/12 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-200">
                    {item.tag}
                  </span>
                  <h4 className="mt-1 line-clamp-2 text-xs font-extrabold leading-snug text-slate-900 dark:text-white">
                    {item.title}
                  </h4>
                  <p
                    className="mt-0.5 truncate text-[10px] font-semibold text-slate-600 dark:text-emerald-300/85"
                    dir="ltr"
                    title={item.url}
                  >
                    {formatShortUrlPreview(item.url)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 border-t border-slate-200/60 pt-2.5 dark:border-white/10">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="studio-gradient-btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-extrabold"
                >
                  <span>فتح مباشر</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyUrl(item.title, item.url)}
                  title="نسخ الرابط"
                  aria-label={`نسخ رابط ${item.title}`}
                  className="emerald-surface-btn inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenComposer([item.id])}
                  title="إنشاء منشور لهذه المنصة"
                  aria-label={`إنشاء منشور لـ ${item.title}`}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 transition hover:bg-emerald-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/40 dark:text-emerald-200"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
