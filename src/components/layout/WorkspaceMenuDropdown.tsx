import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  RefreshCw,
  Search,
  Send,
  Settings,
  Sparkles,
  Upload,
  FolderKanban,
} from 'lucide-react';
import {
  copyTextToClipboard,
  formatShortUrlPreview,
  serializePlatformLinksJson,
} from '../../constants/platformLinks';
import { useApp } from '../../context/appContextStore';
import { NavTab } from '../../types';
import { PlatformChip } from '../ui/BrandIcons';

interface WorkspaceMenuDropdownProps {
  refreshLabel?: string;
  onRefresh?: () => void;
}

const SECTION_SHORTCUTS: { id: NavTab; label: string; icon: React.ReactNode }[] = [
  { id: 'summary', label: 'الملخص الشامل', icon: <LayoutDashboard className="h-3.5 w-3.5 text-emerald-400" /> },
  { id: 'publisher', label: 'النشر الموحد', icon: <Send className="h-3.5 w-3.5 text-teal-400" /> },
  { id: 'ai_studio', label: 'الاستوديو الذكي', icon: <Sparkles className="h-3.5 w-3.5 text-emerald-300" /> },
  { id: 'analytics', label: 'التحليلات', icon: <BarChart3 className="h-3.5 w-3.5 text-teal-300" /> },
  { id: 'inbox', label: 'صندوق الرسائل', icon: <Inbox className="h-3.5 w-3.5 text-emerald-400" /> },
  { id: 'settings', label: 'الإعدادات', icon: <Settings className="h-3.5 w-3.5 text-emerald-300" /> },
];

export const WorkspaceMenuDropdown: React.FC<WorkspaceMenuDropdownProps> = ({
  refreshLabel = 'تحديث المساحة المحلية',
  onRefresh,
}) => {
  const {
    accounts,
    activeAccount,
    setActiveAccountId,
    platformLinks,
    importPlatformLinksJson,
    navigate,
    addToast,
  } = useApp();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => searchInputRef.current?.focus(), 40);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [open]);

  const matchingLinks = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? platformLinks.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.tag.toLowerCase().includes(q) ||
            item.url.toLowerCase().includes(q),
        )
      : platformLinks;
    return list.slice(0, 6);
  }, [platformLinks, query]);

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
    addToast({ type: 'success', title: 'تم تصدير نسخة احتياطية JSON بنجاح' });
    setOpen(false);
  };

  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      importPlatformLinksJson(text);
      setOpen(false);
    } catch {
      addToast({ type: 'error', title: 'تعذر قراءة ملف JSON المختار' });
    }
  };

  const handleRefresh = () => {
    if (onRefresh) {
      onRefresh();
    } else {
      addToast({
        type: 'success',
        title: 'تم تحديث المساحة المحلية',
        message: `${platformLinks.length} منصة ورابط جاهز للعمل`,
      });
    }
    setOpen(false);
  };

  const handleQuickCopy = async () => {
    const targetUrl =
      platformLinks[0]?.url || (typeof window !== 'undefined' ? window.location.href : '');
    const ok = await copyTextToClipboard(targetUrl);
    addToast({
      type: ok ? 'success' : 'error',
      title: ok ? 'تم نسخ الرابط السريع' : 'تعذر النسخ إلى الحافظة',
      message: ok ? formatShortUrlPreview(targetUrl) : undefined,
    });
    setOpen(false);
  };

  const handleCopySingleLink = async (label: string, url: string) => {
    const ok = await copyTextToClipboard(url);
    addToast({
      type: ok ? 'success' : 'error',
      title: ok ? `تم نسخ رابط ${label}` : 'تعذر نسخ الرابط',
    });
  };

  return (
    <div ref={containerRef} className="relative">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={(e) => void handleImportFile(e)}
        className="hidden"
      />

      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex h-9 items-center gap-2 rounded-2xl border px-3.5 text-xs font-extrabold transition ${
          open ? 'emerald-surface-btn-active' : 'emerald-surface-btn'
        }`}
      >
        <FolderKanban className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
        <span className="truncate">{activeAccount.name === 'مساحة العمل الرئيسية' ? 'مساحة العمل' : activeAccount.name}</span>
        <span className="hidden rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700 sm:inline dark:text-emerald-200">
          {platformLinks.length}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-emerald-500 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="animate-dropdown absolute right-0 z-50 mt-2.5 w-[min(92vw,360px)] overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 p-3 shadow-2xl backdrop-blur-2xl sm:w-[370px] dark:border-white/10 dark:bg-[#16202a]/95"
        >
          {/* Quick Platform Search */}
          <div className="mb-3">
            <label className="mb-1.5 block text-[11px] font-extrabold text-slate-600 dark:text-emerald-200">
              البحث السريع عن منصة
            </label>
            <div className="flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/90 px-3 py-2 focus-within:border-emerald-400/70 dark:border-white/10 dark:bg-[#0f172a]/90">
              <Search className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="اكتب اسم المنصة أو الرابط..."
                className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
              />
            </div>

            {matchingLinks.length > 0 ? (
              <div className="mt-2 max-h-40 space-y-1 overflow-y-auto pl-0.5">
                {matchingLinks.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-transparent px-2 py-1.5 transition hover:border-emerald-400/35 hover:bg-emerald-500/12"
                  >
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-w-0 flex-1 items-center gap-2"
                    >
                      <PlatformChip platform={item.platform} size="xs" />
                      <span className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                        {item.title}
                      </span>
                      <ExternalLink className="h-3 w-3 shrink-0 text-emerald-500" />
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleCopySingleLink(item.title, item.url)}
                      aria-label={`نسخ رابط ${item.title}`}
                      className="emerald-surface-btn inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
                    >
                      <Copy className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 rounded-xl bg-slate-100/70 px-3 py-2 text-center text-[11px] font-semibold text-slate-500 dark:bg-[#0f172a]/70 dark:text-slate-300">
                {platformLinks.length === 0 ? 'لا توجد روابط محفوظة بعد.' : 'لا توجد نتائج مطابقة للبحث.'}
              </p>
            )}
          </div>

          {/* Direct Section Navigation */}
          <div className="border-t border-slate-200/70 pt-3 dark:border-white/10">
            <p className="mb-2 text-[11px] font-extrabold text-slate-600 dark:text-emerald-200">
              الانتقال المباشر للأقسام
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {SECTION_SHORTCUTS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    navigate(sec.id);
                    setOpen(false);
                  }}
                  className="emerald-surface-btn flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-bold"
                >
                  {sec.icon}
                  <span className="truncate">{sec.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Workspace Actions */}
          <div className="mt-3 space-y-1.5 border-t border-slate-200/70 pt-3 dark:border-white/10">
            <p className="mb-1.5 text-[11px] font-extrabold text-slate-600 dark:text-emerald-200">
              إجراءات سريعة
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={handleExportJson}
                className="emerald-surface-btn flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-extrabold"
              >
                <Download className="h-3.5 w-3.5 text-emerald-400" />
                <span>تصدير JSON</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="emerald-surface-btn flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-extrabold"
              >
                <Upload className="h-3.5 w-3.5 text-teal-400" />
                <span>استيراد JSON</span>
              </button>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              className="emerald-surface-btn flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-[11px] font-extrabold"
            >
              <RefreshCw className="h-3.5 w-3.5 text-emerald-400" />
              <span className="truncate">{refreshLabel}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleQuickCopy()}
              className="studio-gradient-btn flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-[11px] font-extrabold"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>نسخ رابط سريع</span>
            </button>
          </div>

          {accounts.length > 1 && (
            <div className="mt-3 border-t border-slate-200/70 pt-2.5 dark:border-white/10">
              <p className="mb-1.5 text-[10px] font-extrabold text-slate-400">تبديل الحساب:</p>
              <div className="flex flex-wrap gap-1.5">
                {accounts.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => {
                      setActiveAccountId(acc.id);
                      setOpen(false);
                    }}
                    className={`rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${
                      acc.id === activeAccount.id
                        ? 'emerald-surface-btn-active'
                        : 'emerald-surface-btn'
                    }`}
                  >
                    {acc.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
