import React, { useMemo, useState } from 'react';
import {
  CheckCheck,
  Inbox,
  Loader2,
  MailOpen,
  MessageCircle,
  Search,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { PLATFORM_ORDER, PLATFORM_SPECS } from '../../constants/platforms';
import { useApp } from '../../context/appContextStore';
import { generateSmartInboxReplies } from '../../services/aiStudioService';
import {
  QUICK_REPLY_TEMPLATES,
  generateReplySuggestions,
  relativeTimeAr,
} from '../../services/mockData';
import { PlatformId } from '../../types';
import { PlatformChip } from '../ui/BrandIcons';
import { ConfirmDialog } from '../ui/ConfirmDialog';

export const UnifiedInboxView: React.FC<{ lockedPlatform?: PlatformId }> = ({ lockedPlatform }) => {
  const {
    inboxThreads,
    replyToThread,
    toggleThreadResolved,
    markThreadRead,
    unreadInboxCount,
    credentials,
    addToast,
    clearInboxThreads,
  } = useApp();

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const [platformFilter, setPlatformFilter] = useState<PlatformId | 'all'>(lockedPlatform ?? 'all');
  const [kindFilter, setKindFilter] = useState<'all' | 'dm' | 'comment'>('all');
  const [statusFilter, setStatusFilter] = useState<'unresolved' | 'unread' | 'all'>('unresolved');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(() => inboxThreads[0]?.id ?? '');
  const [replyText, setReplyText] = useState('');
  const [aiCustomReplies, setAiCustomReplies] = useState<Record<string, string[]>>({});
  const [generatingAiReply, setGeneratingAiReply] = useState(false);

  const effectivePlatform = lockedPlatform ?? platformFilter;

  const filteredThreads = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inboxThreads.filter((t) => {
      if (effectivePlatform !== 'all' && t.platform !== effectivePlatform) return false;
      if (kindFilter !== 'all' && t.kind !== kindFilter) return false;
      if (statusFilter === 'unresolved' && t.resolved) return false;
      if (statusFilter === 'unread' && !t.unread) return false;
      if (q) {
        const hay = `${t.authorName} ${t.authorHandle} ${t.postTitle ?? ''} ${t.messages.map((m) => m.text).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [inboxThreads, effectivePlatform, kindFilter, statusFilter, query]);

  const activeThread = useMemo(
    () => filteredThreads.find((t) => t.id === selectedId) ?? filteredThreads[0] ?? null,
    [filteredThreads, selectedId],
  );

  const aiSuggestions = useMemo(() => {
    if (!activeThread) return [];
    return aiCustomReplies[activeThread.id] ?? generateReplySuggestions(activeThread);
  }, [activeThread, aiCustomReplies]);

  const handleGenerateAiReplies = async () => {
    if (!activeThread) return;
    setGeneratingAiReply(true);
    try {
      const lastMsg = activeThread.messages[activeThread.messages.length - 1]?.text ?? '';
      const replies = await generateSmartInboxReplies({
        authorName: activeThread.authorName,
        platformName: PLATFORM_SPECS[activeThread.platform].nameAr,
        kind: activeThread.kind,
        lastMessage: lastMsg,
        postTitle: activeThread.postTitle,
        geminiApiKey: credentials.geminiApiKey,
      });
      setAiCustomReplies((prev) => ({ ...prev, [activeThread.id]: replies }));
      addToast({ type: 'success', title: 'تم توليد ردود ذكية مخصصة للمحادثة' });
    } finally {
      setGeneratingAiReply(false);
    }
  };

  const handleSelectThread = (id: string) => {
    setSelectedId(id);
    markThreadRead(id);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    replyToThread(activeThread.id, replyText);
    setReplyText('');
  };

  return (
    <div className="space-y-4">
      {!lockedPlatform && (
        <div className="glass-panel rounded-3xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-xl font-extrabold text-slate-900 dark:text-white">
                صندوق الرسائل والتعليقات الموحد | Unified Inbox
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                إدارة رسائل الخاص والتعليقات لجميع المنصات مع ردود ذكية فورية ({unreadInboxCount} غير مقروءة)
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={inboxThreads.length === 0}
                onClick={() => setConfirmClearOpen(true)}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-extrabold text-rose-600 hover:bg-rose-500/20 disabled:opacity-40 dark:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>مسح الرسائل والتعليقات</span>
              </button>
              {(['unresolved', 'unread', 'all'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                    statusFilter === st
                      ? 'emerald-surface-btn-active'
                      : 'emerald-surface-btn'
                  }`}
                >
                  {st === 'unresolved' ? 'قيد المتابعة' : st === 'unread' ? 'غير مقروء' : 'الكل'}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPlatformFilter('all')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                platformFilter === 'all'
                  ? 'emerald-surface-btn-active'
                  : 'emerald-surface-btn'
              }`}
            >
              كل المنصات
            </button>
            {PLATFORM_ORDER.map((pid) => (
              <button
                key={pid}
                type="button"
                onClick={() => setPlatformFilter(pid)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-bold transition ${
                  platformFilter === pid
                    ? 'emerald-surface-btn-active'
                    : 'emerald-surface-btn'
                }`}
              >
                <PlatformChip platform={pid} size="xs" />
                <span>{PLATFORM_SPECS[pid].nameAr}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Split View */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Thread List */}
        <div className="glass-panel flex flex-col rounded-3xl p-3 lg:col-span-5">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث بالاسم أو نص الرسالة..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-9 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <select
              value={kindFilter}
              onChange={(e) => setKindFilter(e.target.value as 'all' | 'dm' | 'comment')}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="all">الكل</option>
              <option value="dm">رسائل خاصة</option>
              <option value="comment">تعليقات</option>
            </select>
          </div>

          <div className="mt-3 max-h-[520px] space-y-2 overflow-y-auto pl-1">
            {filteredThreads.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-xs font-bold text-slate-400">
                <Inbox className="mb-2 h-8 w-8 opacity-50" />
                <span>لا توجد رسائل مطابقة للتصفية الحالية</span>
              </div>
            ) : (
              filteredThreads.map((t) => {
                const selected = activeThread?.id === t.id;
                const last = t.messages[t.messages.length - 1];
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelectThread(t.id)}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-right transition ${
                      selected
                        ? 'border-indigo-500 bg-indigo-500/12'
                        : 'border-slate-200/70 bg-white/70 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900/60'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-2xl text-xs font-extrabold text-white"
                        style={{ backgroundColor: t.avatarColor }}
                      >
                        {t.authorName.slice(0, 2)}
                      </span>
                      <span className="absolute -bottom-1 -left-1">
                        <PlatformChip platform={t.platform} size="xs" />
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-extrabold text-slate-900 dark:text-white">
                          {t.authorName}
                        </span>
                        <span className="shrink-0 text-[10px] font-bold text-slate-400">
                          {relativeTimeAr(t.updatedAt)}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[10px] font-bold text-slate-400">
                        <span>{t.kind === 'dm' ? 'رسالة خاصة' : 'تعليق'}</span>
                        <span>•</span>
                        <span>{PLATFORM_SPECS[t.platform].nameAr}</span>
                        {t.resolved && (
                          <span className="rounded bg-emerald-500/15 px-1.5 text-emerald-600 dark:text-emerald-300">
                            مكتمل
                          </span>
                        )}
                      </div>
                      <p className="mt-1 truncate text-xs text-slate-600 dark:text-slate-300">{last?.text}</p>
                    </div>
                    {t.unread && <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-sky-500" />}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Active Conversation */}
        <div className="glass-panel flex flex-col justify-between rounded-3xl p-4 sm:p-5 lg:col-span-7">
          {activeThread ? (
            <>
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 pb-3 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <PlatformChip platform={activeThread.platform} size="md" />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-heading text-sm font-extrabold text-slate-900 dark:text-white">
                          {activeThread.authorName}
                        </h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                            activeThread.sentiment === 'positive'
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                              : activeThread.sentiment === 'negative'
                                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                                : 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {activeThread.sentiment === 'positive'
                            ? 'إيجابي'
                            : activeThread.sentiment === 'negative'
                              ? 'سلبي'
                              : 'محايد'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400" dir="ltr">
                        {activeThread.authorHandle}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleThreadResolved(activeThread.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                      activeThread.resolved
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                    }`}
                  >
                    {activeThread.resolved ? <CheckCheck className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}
                    <span>{activeThread.resolved ? 'تم الحل' : 'تحديد كمكتمل'}</span>
                  </button>
                </div>

                {activeThread.postTitle && (
                  <div className="mt-3 flex items-center gap-2 rounded-2xl bg-slate-100/80 px-3 py-2 text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                    <MessageCircle className="h-4 w-4 shrink-0 text-indigo-500" />
                    <span className="truncate">على: {activeThread.postTitle}</span>
                  </div>
                )}

                {/* Messages */}
                <div className="my-4 max-h-[260px] space-y-3 overflow-y-auto pl-1">
                  {activeThread.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          m.from === 'me'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                        }`}
                      >
                        <p>{m.text}</p>
                        <span className={`mt-1 block text-[10px] ${m.from === 'me' ? 'text-indigo-200' : 'text-slate-400'}`}>
                          {relativeTimeAr(m.at)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Suggestions + Quick Replies + Input */}
              <div className="space-y-3 border-t border-slate-200/70 pt-3 dark:border-slate-800">
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-indigo-700 dark:text-indigo-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>اقتراحات رد ذكية</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => void handleGenerateAiReplies()}
                      disabled={generatingAiReply}
                      className="inline-flex items-center gap-1 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-extrabold text-indigo-700 transition hover:bg-indigo-500/20 disabled:opacity-60 dark:text-indigo-300"
                    >
                      {generatingAiReply ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Sparkles className="h-3 w-3" />
                      )}
                      <span>توليد بالـ AI</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {aiSuggestions.map((sug, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setReplyText(sug)}
                        className="rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-1 text-right text-[11px] font-bold text-indigo-700 transition hover:bg-indigo-500/20 dark:text-indigo-200"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_REPLY_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setReplyText(tpl.text)}
                      className="rounded-xl bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                    >
                      + {tpl.label}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSend} className="flex items-end gap-2">
                  <textarea
                    rows={2}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={`اكتب ردك المباشر على ${PLATFORM_SPECS[activeThread.platform].nameAr}...`}
                    className="flex-1 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                  <button
                    type="submit"
                    disabled={!replyText.trim()}
                    className="studio-gradient-btn inline-flex h-11 items-center gap-1.5 rounded-2xl px-4 text-xs font-extrabold disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    <span>إرسال</span>
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center py-16 text-center text-xs font-bold text-slate-400">
              <Inbox className="mb-2 h-10 w-10 opacity-40" />
              <span>اختر محادثة من القائمة لعرضها والرد عليها</span>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmClearOpen}
        title="تأكيد مسح الرسائل والتعليقات"
        message="سيتم حذف جميع الرسائل والتعليقات من هذه المساحة فقط دون التأثير على المنشورات أو الروابط أو الإعدادات."
        onConfirm={() => {
          clearInboxThreads();
          setConfirmClearOpen(false);
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};
