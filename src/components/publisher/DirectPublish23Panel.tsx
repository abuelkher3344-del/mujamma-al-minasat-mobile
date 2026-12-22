import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCopy,
  ExternalLink,
  Globe2,
  Loader2,
  Lock,
  Save,
  Search,
  Send,
  Trash2,
  Upload,
  Webhook,
} from 'lucide-react';
import {
  copyTextToClipboard,
  CustomPlatformLink,
  dispatchPublishWebhook,
  formatDirectPostText,
  getPlatformCategories,
  isValidWebhookUrl,
  openSelectedPlatforms,
  readPublishWebhookUrl,
  writePublishWebhookUrl,
} from '../../constants/platformLinks';
import { useApp } from '../../context/appContextStore';
import { ContentType } from '../../types';
import { PlatformChip } from '../ui/BrandIcons';

interface DirectPublish23PanelProps {
  title: string;
  caption: string;
  linkUrl: string;
  hashtags: string[];
  contentType: ContentType;
}

export const DirectPublish23Panel: React.FC<DirectPublish23PanelProps> = ({
  title,
  caption,
  linkUrl,
  hashtags,
  contentType,
}) => {
  const { workspaceId, platformLinks, platformLinksSource, importPlatformLinksJson, addToast } = useApp();
  // null means "all currently loaded platformLinks"
  const [selectedIds, setSelectedIds] = useState<string[] | null>(null);
  const [search, setSearch] = useState('');
  const [blockedTargets, setBlockedTargets] = useState<CustomPlatformLink[]>([]);

  // Local-only Webhook state scoped to this client workspace (never committed to Git)
  const [webhookUrl, setWebhookUrl] = useState<string>(() => readPublishWebhookUrl(workspaceId));
  const [autoSendWebhook, setAutoSendWebhook] = useState<boolean>(false);
  const [webhookBusy, setWebhookBusy] = useState(false);
  const [webhookStatus, setWebhookStatus] = useState<{ ok: boolean; message: string } | null>(null);

  const activeSelectedIds = useMemo(() => {
    const validSet = new Set(platformLinks.map((item) => item.id));
    if (selectedIds === null) return Array.from(validSet);
    return selectedIds.filter((id) => validSet.has(id));
  }, [platformLinks, selectedIds]);

  const selectedPlatforms = useMemo(
    () => platformLinks.filter((item) => activeSelectedIds.includes(item.id)),
    [platformLinks, activeSelectedIds],
  );

  const filteredPlatforms = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return platformLinks;
    return platformLinks.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q),
    );
  }, [platformLinks, search]);

  const categories = useMemo(() => getPlatformCategories(platformLinks), [platformLinks]);

  const fullText = useMemo(
    () => formatDirectPostText({ title, caption, linkUrl, hashtags }),
    [title, caption, linkUrl, hashtags],
  );

  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const res = importPlatformLinksJson(text);
      if (res.ok) setSelectedIds(null);
    } catch {
      addToast({ type: 'error', title: 'تعذر قراءة الملف المختار' });
    }
  };

  const toggleId = (id: string) => {
    setSelectedIds((prev) => {
      const current = prev === null ? platformLinks.map((item) => item.id) : prev;
      return current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id];
    });
  };

  const selectCategory = (catId: string) => {
    if (catId === 'all') {
      setSelectedIds(null);
      return;
    }
    setSelectedIds(platformLinks.filter((item) => item.category === catId).map((item) => item.id));
  };

  const handleSaveWebhook = () => {
    const clean = webhookUrl.trim();
    if (clean && !isValidWebhookUrl(clean)) {
      addToast({
        type: 'warning',
        title: 'رابط Webhook غير صالح',
        message: 'يجب أن يبدأ بـ https:// (أو http://localhost للتجربة المحلية).',
      });
      return;
    }
    writePublishWebhookUrl(clean, workspaceId);
    setWebhookStatus(null);
    addToast({
      type: 'success',
      title: clean ? 'تم حفظ رابط Webhook محلياً' : 'تم مسح رابط Webhook المحلي',
      message: 'يُحفظ داخل localStorage على متصفحك فقط ولا يُرفع إلى GitHub.',
    });
  };

  const handleClearWebhook = () => {
    setWebhookUrl('');
    writePublishWebhookUrl('', workspaceId);
    setAutoSendWebhook(false);
    setWebhookStatus(null);
    addToast({ type: 'info', title: 'تم مسح رابط Webhook من المتصفح' });
  };

  const handleSendWebhook = async () => {
    if (selectedPlatforms.length === 0) {
      addToast({ type: 'warning', title: 'اختر منصة واحدة على الأقل قبل إرسال Webhook' });
      return;
    }
    if (!fullText) {
      addToast({ type: 'warning', title: 'اكتب عنواناً أو نصاً للمنشور أولاً' });
      return;
    }
    setWebhookBusy(true);
    setWebhookStatus(null);
    try {
      const result = await dispatchPublishWebhook(webhookUrl, {
        source: 'mujamma-al-minasat',
        title: title.trim(),
        caption: caption.trim(),
        linkUrl: linkUrl.trim() || undefined,
        hashtags,
        fullText,
        contentType,
        targets: selectedPlatforms.map((item) => ({
          id: item.id,
          title: item.title,
          platform: item.platform,
          url: item.url,
        })),
        sentAt: new Date().toISOString(),
      });
      setWebhookStatus({ ok: result.ok, message: result.message });
      addToast({
        type: result.ok ? 'success' : 'error',
        title: result.ok ? 'تم إرسال المنشور إلى Webhook' : 'تعذر إرسال Webhook',
        message: result.message,
      });
    } finally {
      setWebhookBusy(false);
    }
  };

  const handleCopyOnly = async () => {
    if (!fullText) {
      addToast({ type: 'warning', title: 'لا يوجد نص لنسخه حالياً' });
      return;
    }
    const ok = await copyTextToClipboard(fullText);
    addToast({
      type: ok ? 'success' : 'error',
      title: ok ? 'تم نسخ نص المنشور الجاهز للحافظة' : 'تعذر نسخ النص تلقائياً',
    });
  };

  const handleCopyAndOpen = async () => {
    if (selectedPlatforms.length === 0) {
      addToast({ type: 'warning', title: 'اختر منصة واحدة على الأقل للفتح المباشر' });
      return;
    }
    const copied = fullText ? await copyTextToClipboard(fullText) : false;
    const { opened, blocked } = openSelectedPlatforms(selectedPlatforms);
    setBlockedTargets(blocked);

    addToast({
      type: blocked.length > 0 ? 'warning' : 'success',
      title: copied
        ? `تم نسخ النص وفتح ${opened.length} من ${selectedPlatforms.length} منصة`
        : `تم فتح ${opened.length} من ${selectedPlatforms.length} منصة`,
      message:
        blocked.length > 0
          ? `حظر المتصفح ${blocked.length} تبويب — افتحها من الروابط الاحتياطية بالأسفل.`
          : 'يمكنك اللصق والنشر مباشرة في كل تبويب مفتوح.',
    });

    if (autoSendWebhook && webhookUrl.trim() && fullText) {
      await handleSendWebhook();
    }
  };

  return (
    <section className="glass-panel gradient-border-card space-y-4 rounded-3xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-0.5 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
              <Globe2 className="h-3.5 w-3.5" />
              <span>
                {platformLinksSource === 'custom' ? 'قائمتك المحلية' : 'قائمة تجريبية (Demo)'}
              </span>
            </span>
            <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-indigo-700 dark:text-indigo-300">
              محدد: {activeSelectedIds.length} / {platformLinks.length}
            </span>
          </div>
          <h3 className="font-heading mt-2 text-base font-extrabold text-slate-900 dark:text-white">
            نسخ وفتح المنصات المحددة + Webhook محلي
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            اختر القنوات المطلوبة أو استورد ملف قنواتك المحلي (JSON) داخل متصفحك لنسخ النص وفتح المنصات مباشرة.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-emerald-500/40 bg-emerald-500/12 px-3 py-1.5 text-[11px] font-extrabold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300">
            <Upload className="h-3.5 w-3.5" />
            <span>استيراد قنواتي (JSON محلي)</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={(e) => void handleImportFile(e)}
              className="hidden"
            />
          </label>
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/85 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900/70">
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="تصفية القنوات..."
              className="w-32 bg-transparent text-xs focus:outline-none sm:w-40"
            />
          </div>
        </div>
      </div>

      {/* Quick Filters */}
      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => selectCategory(cat.id)}
            className="rounded-xl bg-indigo-500/12 px-2.5 py-1.5 text-[11px] font-bold text-indigo-700 transition hover:bg-indigo-500/20 dark:text-indigo-200"
          >
            {cat.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setSelectedIds([])}
          className="rounded-xl bg-slate-200/80 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
        >
          إلغاء التحديد
        </button>
      </div>

      {/* Platforms Checklist */}
      {filteredPlatforms.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-4 text-center text-xs font-bold text-slate-400 dark:border-slate-700">
          {platformLinks.length === 0
            ? 'القائمة فارغة — استورد ملف قنواتك بصيغة JSON محلياً للبدء.'
            : 'لا توجد قنوات مطابقة للبحث.'}
        </div>
      ) : (
        <div className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto pl-1 sm:grid-cols-2">
          {filteredPlatforms.map((item) => {
            const checked = activeSelectedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-2 rounded-2xl border p-2 transition ${
                  checked
                    ? 'border-emerald-500/60 bg-emerald-500/10 dark:border-emerald-400/50 dark:bg-emerald-500/15'
                    : 'border-slate-200/80 bg-white/75 dark:border-slate-700/70 dark:bg-slate-900/55'
                }`}
              >
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleId(item.id)}
                    className="h-4 w-4 shrink-0 accent-emerald-600"
                  />
                  <PlatformChip platform={item.platform} size="xs" muted={!checked} />
                  <span className="truncate text-[11px] font-extrabold text-slate-800 dark:text-slate-100">
                    {item.title}
                  </span>
                </label>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`فتح ${item.title}`}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold text-indigo-600 hover:bg-indigo-500/15 dark:bg-slate-800 dark:text-indigo-300"
                >
                  <span>فتح</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            );
          })}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopyAndOpen()}
          className="studio-gradient-btn inline-flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-extrabold"
        >
          <ExternalLink className="h-4 w-4" />
          <span>نسخ النص وفتح المنصات المحددة ({activeSelectedIds.length})</span>
        </button>

        <button
          type="button"
          onClick={() => void handleCopyOnly()}
          className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <ClipboardCopy className="h-4 w-4 text-indigo-500" />
          <span>نسخ النص فقط</span>
        </button>
      </div>

      {/* Popup Blocker Fallback */}
      {blockedTargets.length > 0 && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3">
          <p className="flex items-center gap-1.5 text-xs font-extrabold text-amber-800 dark:text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              حظر المتصفح فتح {blockedTargets.length} تبويب تلقائياً — اضغط لفتحها مباشرة:
            </span>
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {blockedTargets.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-xl bg-white px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-sm hover:bg-amber-50 dark:bg-slate-900 dark:text-slate-100"
              >
                <span>{item.title}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Local Webhook Panel (localStorage ONLY) */}
      <div className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/55">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Webhook className="h-4 w-4 text-indigo-500" />
            <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
              خيار Webhook محلي (اختياري)
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
            <Lock className="h-3 w-3" />
            <span>يُحفظ في localStorage فقط ولا يُرفع إلى GitHub</span>
          </span>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="url"
            dir="ltr"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            placeholder="https://hook.example.com/your-webhook"
            className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={handleSaveWebhook}
              className="inline-flex items-center gap-1 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3 py-2 text-xs font-extrabold text-indigo-700 hover:bg-indigo-500/25 dark:text-indigo-200"
            >
              <Save className="h-3.5 w-3.5" />
              <span>حفظ محلياً</span>
            </button>
            <button
              type="button"
              disabled={webhookBusy || !webhookUrl.trim()}
              onClick={() => void handleSendWebhook()}
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              {webhookBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              <span>إرسال الآن</span>
            </button>
            {webhookUrl && (
              <button
                type="button"
                onClick={handleClearWebhook}
                title="مسح رابط Webhook"
                aria-label="مسح رابط Webhook"
                className="inline-flex items-center justify-center rounded-xl bg-rose-500/12 px-2.5 py-2 text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <input
            type="checkbox"
            checked={autoSendWebhook}
            onChange={(e) => setAutoSendWebhook(e.target.checked)}
            className="h-3.5 w-3.5 accent-indigo-600"
          />
          <span>إرسال تلقائي إلى Webhook المحلي عند الضغط على «نسخ وفتح المنصات المحددة»</span>
        </label>

        {webhookStatus && (
          <p
            className={`flex items-center gap-1.5 text-[11px] font-bold ${
              webhookStatus.ok
                ? 'text-emerald-700 dark:text-emerald-300'
                : 'text-rose-600 dark:text-rose-300'
            }`}
          >
            {webhookStatus.ok ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{webhookStatus.message}</span>
          </p>
        )}
      </div>
    </section>
  );
};
