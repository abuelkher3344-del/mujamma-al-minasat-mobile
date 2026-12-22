import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardCopy,
  ExternalLink,
  Loader2,
  Lock,
  Save,
  Search,
  Send,
  Trash2,
  Upload,
  Webhook,
  X,
} from 'lucide-react';
import {
  copyTextToClipboard,
  CustomPlatformCategory,
  CustomPlatformLink,
  dispatchPublishWebhook,
  formatDirectPostText,
  getPlatformCategories,
  isValidWebhookUrl,
  openSelectedPlatforms,
  parseHashtagsInput,
  readPublishWebhookUrl,
  writePublishWebhookUrl,
} from '../../constants/platformLinks';
import { useApp } from '../../context/appContextStore';
import { PlatformId } from '../../types';
import { PlatformChip } from '../ui/BrandIcons';

interface ModalBodyProps {
  initialTargets: string[];
  onClose: () => void;
}

const NewPostQuickModalBody: React.FC<ModalBodyProps> = ({ initialTargets, onClose }) => {
  const {
    workspaceId,
    platformLinks,
    platformLinksSource,
    importPlatformLinksJson,
    openPublisherWithPrefill,
    addToast,
  } = useApp();

  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [hashtagsRaw, setHashtagsRaw] = useState('');

  const [selectedIds, setSelectedIds] = useState<string[] | null>(() =>
    initialTargets.length > 0 ? initialTargets : null,
  );
  const [category, setCategory] = useState<'all' | CustomPlatformCategory>('all');
  const [search, setSearch] = useState('');
  const [blockedTargets, setBlockedTargets] = useState<CustomPlatformLink[]>([]);

  // Local-only Webhook scoped strictly to this client workspace
  const [webhookUrl, setWebhookUrl] = useState<string>(() => readPublishWebhookUrl(workspaceId));
  const [sendWebhookOnAction, setSendWebhookOnAction] = useState<boolean>(false);
  const [webhookBusy, setWebhookBusy] = useState(false);
  const [webhookStatus, setWebhookStatus] = useState<{ ok: boolean; message: string } | null>(null);

  const hashtags = useMemo(() => parseHashtagsInput(hashtagsRaw), [hashtagsRaw]);

  const fullText = useMemo(
    () => formatDirectPostText({ title, caption, linkUrl, hashtags }),
    [title, caption, linkUrl, hashtags],
  );

  const activeSelectedIds = useMemo(() => {
    const validSet = new Set(platformLinks.map((item) => item.id));
    if (selectedIds === null) return Array.from(validSet);
    return selectedIds.filter((id) => validSet.has(id));
  }, [platformLinks, selectedIds]);

  const selectedTargets = useMemo(
    () => platformLinks.filter((item) => activeSelectedIds.includes(item.id)),
    [platformLinks, activeSelectedIds],
  );

  const categories = useMemo(() => getPlatformCategories(platformLinks), [platformLinks]);

  const visibleTargets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return platformLinks.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q)
      );
    });
  }, [platformLinks, category, search]);

  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const res = importPlatformLinksJson(text);
      if (res.ok) {
        setCategory('all');
        setSelectedIds(null);
      }
    } catch {
      addToast({ type: 'error', title: 'تعذر قراءة الملف المختار' });
    }
  };

  const toggleTarget = (id: string) => {
    setSelectedIds((prev) => {
      const current = prev === null ? platformLinks.map((item) => item.id) : prev;
      return current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id];
    });
  };

  const selectCategory = (cat: 'all' | CustomPlatformCategory) => {
    setCategory(cat);
    if (cat === 'all') {
      setSelectedIds(null);
      return;
    }
    setSelectedIds(platformLinks.filter((p) => p.category === cat).map((p) => p.id));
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
      title: clean ? 'تم حفظ رابط Webhook في localStorage' : 'تم مسح رابط Webhook المحلي',
      message: 'لا يُرسل الرابط إلى أي خادم خارجي ولا يُرفع إلى GitHub.',
    });
  };

  const handleClearWebhook = () => {
    setWebhookUrl('');
    writePublishWebhookUrl('', workspaceId);
    setSendWebhookOnAction(false);
    setWebhookStatus(null);
    addToast({ type: 'info', title: 'تم مسح رابط Webhook المحلي' });
  };

  const handleSendWebhook = async () => {
    if (selectedTargets.length === 0) {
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
        targets: selectedTargets.map((item) => ({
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

  const handleCopyAndOpen = async () => {
    if (selectedTargets.length === 0) {
      addToast({ type: 'warning', title: 'اختر منصة واحدة على الأقل' });
      return;
    }
    const copied = fullText ? await copyTextToClipboard(fullText) : false;
    const { opened, blocked } = openSelectedPlatforms(selectedTargets);
    setBlockedTargets(blocked);

    addToast({
      type: blocked.length > 0 ? 'warning' : 'success',
      title: copied
        ? `تم نسخ المنشور وفتح ${opened.length} / ${selectedTargets.length} منصة`
        : `تم فتح ${opened.length} / ${selectedTargets.length} منصة`,
      message:
        blocked.length > 0
          ? `حظر المتصفح ${blocked.length} تبويب — يمكنك فتحها يدوياً من الروابط بالأسفل.`
          : 'الصق النص المنسوخ في المنصات المفتوحة مباشرة.',
    });

    if (sendWebhookOnAction && webhookUrl.trim() && fullText) {
      await handleSendWebhook();
    }
  };

  const handleCopyOnly = async () => {
    if (!fullText) {
      addToast({ type: 'warning', title: 'اكتب نص المنشور أولاً' });
      return;
    }
    const ok = await copyTextToClipboard(fullText);
    addToast({
      type: ok ? 'success' : 'error',
      title: ok ? 'تم نسخ النص والوسوم للحافظة' : 'تعذر النسخ التلقائي',
    });
  };

  const handleContinueInPublisher = () => {
    const uniquePlatforms = Array.from(
      new Set<PlatformId>(selectedTargets.map((item) => item.platform)),
    );
    openPublisherWithPrefill({
      title,
      caption,
      linkUrl: linkUrl.trim() || undefined,
      hashtags: hashtags.length > 0 ? hashtags : undefined,
      platforms: uniquePlatforms.length > 0 ? uniquePlatforms : undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="إنشاء منشور جديد"
    >
      <div
        className="glass-card-strong flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-slate-800">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
              {platformLinks.length} منصة متاحة •{' '}
              {platformLinksSource === 'custom' ? 'قائمتك المحلية' : 'قائمة تجريبية عامة'}
            </span>
            <h2 className="font-heading mt-1.5 text-lg font-extrabold text-slate-900 sm:text-xl dark:text-white">
              إنشاء منشور جديد
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              اكتب منشورك مرة واحدة، حدد القنوات المطلوبة (أو استورد ملف JSON محلياً)، ثم انسخ النص وافتح المنصات أو أرسل إلى Webhook محلي.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة إنشاء منشور جديد"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Post Fields */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-extrabold text-slate-700 dark:text-slate-200">
                عنوان المنشور
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثال: عنوان منشورك الجديد..."
                className="w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-extrabold text-slate-700 dark:text-slate-200">
                رابط مرفق (اختياري)
              </label>
              <input
                type="url"
                dir="ltr"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://example.com"
                className="w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-left text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <div className="mb-1 flex items-center justify-between text-xs font-extrabold text-slate-700 dark:text-slate-200">
                <span>نص المنشور</span>
                <span className="text-[11px] font-bold text-slate-400" dir="ltr">
                  {fullText.length} حرف
                </span>
              </div>
              <textarea
                rows={4}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="اكتب محتوى المنشور هنا — سيُنسخ تلقائياً مع العنوان والرابط والوسوم عند فتح المنصات..."
                className="w-full rounded-2xl border border-slate-200 bg-white p-3.5 text-xs leading-relaxed text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-extrabold text-slate-700 dark:text-slate-200">
                الوسوم / Hashtags (افصل بينها بمسافة أو فاصلة)
              </label>
              <input
                type="text"
                value={hashtagsRaw}
                onChange={(e) => setHashtagsRaw(e.target.value)}
                placeholder="#صناعة_المحتوى #تسويق #مجمع_المنصات"
                className="w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          {/* Platforms Selector */}
          <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold text-slate-900 dark:text-white">
                تحديد المنصات المستهدفة ({activeSelectedIds.length} / {platformLinks.length})
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-2.5 py-1.5 text-[11px] font-extrabold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300">
                  <Upload className="h-3.5 w-3.5" />
                  <span>استيراد JSON محلي</span>
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={(e) => void handleImportFile(e)}
                    className="hidden"
                  />
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950">
                  <Search className="h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="بحث..."
                    className="w-28 bg-transparent text-xs focus:outline-none sm:w-40"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => selectCategory(cat.id)}
                  className={`rounded-xl px-2.5 py-1 text-[11px] font-extrabold transition ${
                    category === cat.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white text-slate-700 hover:bg-indigo-500/10 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="rounded-xl bg-rose-500/12 px-2.5 py-1 text-[11px] font-extrabold text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
              >
                إلغاء التحديد
              </button>
            </div>

            {visibleTargets.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs font-bold text-slate-400 dark:border-slate-700">
                {platformLinks.length === 0
                  ? 'القائمة فارغة — اضغط «استيراد JSON محلي» لإضافة قنواتك في متصفحك فقط.'
                  : 'لا توجد قنوات مطابقة للبحث.'}
              </div>
            ) : (
              <div className="grid max-h-56 grid-cols-1 gap-2 overflow-y-auto pl-1 sm:grid-cols-2">
                {visibleTargets.map((item) => {
                  const checked = activeSelectedIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border p-2 transition ${
                        checked
                          ? 'border-emerald-500/60 bg-emerald-500/10 dark:border-emerald-400/50 dark:bg-emerald-500/15'
                          : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950/70'
                      }`}
                    >
                      <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleTarget(item.id)}
                          className="h-4 w-4 shrink-0 accent-emerald-600"
                        />
                        <PlatformChip platform={item.platform} size="xs" muted={!checked} />
                        <span className="truncate text-[11px] font-bold text-slate-800 dark:text-slate-100">
                          {item.title}
                        </span>
                      </label>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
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
          </div>

          {/* Popup Blocker Fallback */}
          {blockedTargets.length > 0 && (
            <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3">
              <p className="flex items-center gap-1.5 text-xs font-extrabold text-amber-800 dark:text-amber-200">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  حظر المتصفح فتح {blockedTargets.length} تبويب تلقائياً — اضغط للفتح المباشر:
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

          {/* Local Webhook (localStorage only) */}
          <div className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-800 dark:text-slate-100">
                <Webhook className="h-4 w-4 text-indigo-500" />
                <span>خيار Webhook محلي (اختياري)</span>
              </span>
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
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={handleSaveWebhook}
                  className="inline-flex items-center gap-1 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3 py-2 text-xs font-extrabold text-indigo-700 dark:text-indigo-200"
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
                  <span>إرسال للـ Webhook</span>
                </button>
                {webhookUrl && (
                  <button
                    type="button"
                    onClick={handleClearWebhook}
                    title="مسح رابط Webhook"
                    aria-label="مسح رابط Webhook"
                    className="inline-flex items-center justify-center rounded-xl bg-rose-500/12 px-2.5 py-2 text-rose-600 dark:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-[11px] font-bold text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={sendWebhookOnAction}
                onChange={(e) => setSendWebhookOnAction(e.target.checked)}
                className="h-3.5 w-3.5 accent-indigo-600"
              />
              <span>إرسال إلى Webhook محلي أيضاً عند الضغط على «نسخ وفتح المنصات المحددة»</span>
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
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-200/80 bg-white/70 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleContinueInPublisher}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <span>استكمال في الناشر المتقدم</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => void handleCopyOnly()}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <ClipboardCopy className="h-3.5 w-3.5 text-indigo-500" />
              <span>نسخ النص فقط</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => void handleCopyAndOpen()}
            className="studio-gradient-btn inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-extrabold"
          >
            <ExternalLink className="h-4 w-4" />
            <span>نسخ وفتح المنصات المحددة ({activeSelectedIds.length})</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const NewPostQuickModal: React.FC = () => {
  const { newPostModalOpen, newPostModalTargets, closeNewPostModal } = useApp();

  if (!newPostModalOpen) return null;

  return (
    <NewPostQuickModalBody
      key={newPostModalTargets.join(',')}
      initialTargets={newPostModalTargets}
      onClose={closeNewPostModal}
    />
  );
};
