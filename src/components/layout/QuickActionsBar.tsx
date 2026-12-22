import React, { useRef } from 'react';
import { Copy, Download, RefreshCw, Upload, Zap } from 'lucide-react';
import {
  copyTextToClipboard,
  formatShortUrlPreview,
  serializePlatformLinksJson,
} from '../../constants/platformLinks';
import { useApp } from '../../context/appContextStore';

interface QuickActionsBarProps {
  refreshLabel?: string;
  onRefresh?: () => void;
}

export const QuickActionsBar: React.FC<QuickActionsBarProps> = ({
  refreshLabel = 'تحديث القائمة المحلية',
  onRefresh,
}) => {
  const { platformLinks, importPlatformLinksJson, addToast } = useApp();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExport = () => {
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
    addToast({ type: 'success', title: 'تم تصدير JSON بنجاح' });
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      importPlatformLinksJson(text);
    } catch {
      addToast({ type: 'error', title: 'تعذر قراءة ملف JSON' });
    }
  };

  const handleRefresh = () => {
    if (onRefresh) {
      onRefresh();
    } else {
      addToast({
        type: 'success',
        title: 'تم تحديث البيانات المحلية',
        message: `${platformLinks.length} قناة ورابط متاح حالياً`,
      });
    }
  };

  const handleQuickCopy = async () => {
    const summary =
      platformLinks.length > 0
        ? platformLinks.map((item) => `${item.title}: ${item.url}`).join('\n')
        : typeof window !== 'undefined'
          ? window.location.href
          : '';
    const ok = await copyTextToClipboard(summary);
    addToast({
      type: ok ? 'success' : 'error',
      title: ok
        ? platformLinks.length > 0
          ? `تم نسخ ${platformLinks.length} رابطاً بسرعة`
          : 'تم نسخ رابط التطبيق'
        : 'تعذر النسخ',
      message:
        ok && platformLinks[0] ? formatShortUrlPreview(platformLinks[0].url) : undefined,
    });
  };

  return (
    <div className="glass-panel mb-5 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={(e) => void handleImport(e)}
        className="hidden"
      />

      <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg border border-emerald-400/40 bg-emerald-500/15">
          <Zap className="h-3.5 w-3.5" />
        </span>
        <span>إجراءات سريعة</span>
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-200">
          {platformLinks.length} قناة / رابط
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleExport}
          className="emerald-surface-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-extrabold"
        >
          <Download className="h-3.5 w-3.5 text-emerald-400" />
          <span>تصدير JSON</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="emerald-surface-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-extrabold"
        >
          <Upload className="h-3.5 w-3.5 text-teal-400" />
          <span>استيراد JSON</span>
        </button>

        <button
          type="button"
          onClick={handleRefresh}
          className="emerald-surface-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-extrabold"
        >
          <RefreshCw className="h-3.5 w-3.5 text-emerald-400" />
          <span>{refreshLabel}</span>
        </button>

        <button
          type="button"
          onClick={() => void handleQuickCopy()}
          className="studio-gradient-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-extrabold"
        >
          <Copy className="h-3.5 w-3.5" />
          <span>نسخ سريع</span>
        </button>
      </div>
    </div>
  );
};
