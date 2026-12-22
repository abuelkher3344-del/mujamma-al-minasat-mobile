import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  List,
  Plus,
  RefreshCw,
  Send,
  Trash2,
} from 'lucide-react';
import { PLATFORM_SPECS } from '../../constants/platforms';
import { useApp } from '../../context/appContextStore';
import { PostRecord } from '../../types';
import { PlatformIcon } from '../ui/BrandIcons';
import { ConfirmDialog } from '../ui/ConfirmDialog';

const WEEKDAYS_AR = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getPostDate(post: PostRecord): Date {
  return new Date(post.scheduledFor ?? post.publishedAt ?? post.createdAt);
}

export const ContentCalendar: React.FC = () => {
  const {
    activeAccountPosts,
    openPublisherWithPrefill,
    publishScheduledNow,
    reschedulePost,
    retryPost,
    clearScheduledPosts,
  } = useApp();

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const scheduledCount = useMemo(
    () => activeAccountPosts.filter((p) => p.status === 'scheduled').length,
    [activeAccountPosts],
  );

  const today = useMemo(() => new Date(), []);
  const [viewMonth, setViewMonth] = useState<Date>(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedDayKey, setSelectedDayKey] = useState<string>(() => toDateKey(today));
  const [agendaMode, setAgendaMode] = useState(false);
  const [rescheduleTargetId, setRescheduleTargetId] = useState<string | null>(null);
  const [rescheduleInput, setRescheduleInput] = useState('');

  const postsByDay = useMemo(() => {
    const map = new Map<string, PostRecord[]>();
    for (const post of activeAccountPosts) {
      const key = toDateKey(getPostDate(post));
      const existing = map.get(key) ?? [];
      existing.push(post);
      map.set(key, existing);
    }
    return map;
  }, [activeAccountPosts]);

  const calendarCells = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Saturday = 0 in Arabic calendar grid (JS getDay(): Sun=0..Sat=6)
    const startOffset = (firstDay.getDay() + 1) % 7;
    const cells: { date: Date; inMonth: boolean; key: string }[] = [];

    for (let i = startOffset - 1; i >= 0; i--) {
      const d = new Date(year, month, -i);
      cells.push({ date: d, inMonth: false, key: toDateKey(d) });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(year, month, day);
      cells.push({ date: d, inMonth: true, key: toDateKey(d) });
    }

    while (cells.length % 7 !== 0) {
      const nextIndex = cells.length - (startOffset + daysInMonth) + 1;
      const d = new Date(year, month + 1, nextIndex);
      cells.push({ date: d, inMonth: false, key: toDateKey(d) });
    }

    return cells;
  }, [viewMonth]);

  const selectedDayPosts = useMemo(
    () => postsByDay.get(selectedDayKey) ?? [],
    [postsByDay, selectedDayKey],
  );

  const monthLabel = useMemo(
    () =>
      new Intl.DateTimeFormat('ar-EG', {
        month: 'long',
        year: 'numeric',
      }).format(viewMonth),
    [viewMonth],
  );

  const handleScheduleForDay = (dayKey: string) => {
    openPublisherWithPrefill({
      scheduledFor: `${dayKey}T19:00`,
    });
  };

  const openReschedule = (post: PostRecord) => {
    const current = getPostDate(post);
    const localIso = `${toDateKey(current)}T${String(current.getHours()).padStart(2, '0')}:${String(
      current.getMinutes(),
    ).padStart(2, '0')}`;
    setRescheduleTargetId(post.id);
    setRescheduleInput(localIso);
  };

  const saveReschedule = (postId: string) => {
    if (!rescheduleInput) return;
    reschedulePost(postId, new Date(rescheduleInput).toISOString());
    setRescheduleTargetId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="glass-panel flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-2xl font-extrabold text-slate-900 dark:text-white">
            تقويم الجدولة البصري التفاعلي
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            خطّط حملاتك الأسبوعية والشهرية، استعرض حالة كل يوم، وجدول منشورات جديدة بنقرة واحدة.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={scheduledCount === 0}
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-extrabold text-rose-600 transition hover:bg-rose-500/20 disabled:opacity-40 dark:text-rose-300"
          >
            <Trash2 className="h-4 w-4" />
            <span>مسح المنشورات المجدولة</span>
          </button>

          <button
            type="button"
            onClick={() => setAgendaMode((prev) => !prev)}
            className="emerald-surface-btn inline-flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-bold"
          >
            {agendaMode ? <CalendarIcon className="h-4 w-4" /> : <List className="h-4 w-4" />}
            <span>{agendaMode ? 'عرض الشبكة الشهرية' : 'عرض القائمة الزمنية'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleScheduleForDay(selectedDayKey)}
            className="studio-gradient-btn inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold"
          >
            <Plus className="h-4 w-4" />
            <span>جدولة لهذا اليوم</span>
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Calendar Grid or Agenda List */}
        <section className="glass-panel rounded-3xl p-5 xl:col-span-8">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="font-heading text-lg font-extrabold text-slate-900 dark:text-white">
              {monthLabel}
            </h3>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="الشهر السابق"
                onClick={() =>
                  setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
                }
                className="emerald-surface-btn rounded-xl p-2"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMonth(new Date(today.getFullYear(), today.getMonth(), 1));
                  setSelectedDayKey(toDateKey(today));
                }}
                className="emerald-surface-btn rounded-xl px-3 py-2 text-xs font-bold"
              >
                اليوم
              </button>
              <button
                type="button"
                aria-label="الشهر التالي"
                onClick={() =>
                  setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
                }
                className="emerald-surface-btn rounded-xl p-2"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>
          </div>

          {agendaMode ? (
            <div className="space-y-3">
              {activeAccountPosts.map((post) => {
                const postDate = getPostDate(post);
                return (
                  <div
                    key={post.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/70 bg-white/80 p-3.5 sm:flex-row sm:items-center dark:border-slate-700/70 dark:bg-slate-900/60"
                  >
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold text-sky-600 dark:text-sky-400">
                        {new Intl.DateTimeFormat('ar-EG', {
                          dateStyle: 'full',
                          timeStyle: 'short',
                        }).format(postDate)}
                      </span>
                      <h4 className="font-heading mt-0.5 truncate text-sm font-bold text-slate-900 dark:text-white">
                        {post.title}
                      </h4>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {post.platforms.map((pid) => (
                        <span
                          key={pid}
                          className={`flex h-7 w-7 items-center justify-center rounded-lg ${PLATFORM_SPECS[pid].badgeBgClass} ${PLATFORM_SPECS[pid].badgeTextClass}`}
                        >
                          <PlatformIcon platform={pid} className="h-3.5 w-3.5" />
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div>
              <div className="mb-2 grid grid-cols-7 gap-1.5 text-center">
                {WEEKDAYS_AR.map((day) => (
                  <div
                    key={day}
                    className="py-1.5 text-[11px] font-extrabold text-slate-500 dark:text-slate-400"
                  >
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {calendarCells.map((cell) => {
                  const dayPosts = postsByDay.get(cell.key) ?? [];
                  const isToday = cell.key === toDateKey(today);
                  const isSelected = cell.key === selectedDayKey;

                  return (
                    <button
                      key={cell.key}
                      type="button"
                      onClick={() => setSelectedDayKey(cell.key)}
                      className={`flex min-h-[78px] flex-col items-stretch justify-between rounded-2xl border p-2 text-right transition sm:min-h-[96px] ${
                        isSelected
                          ? 'border-sky-500 bg-sky-500/12 ring-2 ring-sky-500/25 dark:bg-sky-400/15'
                          : cell.inMonth
                            ? 'border-slate-200/70 bg-white/80 hover:border-sky-300 dark:border-slate-800 dark:bg-slate-900/55 dark:hover:border-slate-700'
                            : 'border-transparent bg-slate-100/40 opacity-50 dark:bg-slate-900/25'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                            isToday
                              ? 'bg-[#0F2942] text-white dark:bg-sky-500 dark:text-slate-950'
                              : 'text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {cell.date.getDate()}
                        </span>
                        {dayPosts.length > 0 && (
                          <span className="rounded-full bg-slate-900/10 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                            {dayPosts.length}
                          </span>
                        )}
                      </div>

                      <div className="mt-1.5 space-y-1">
                        {dayPosts.slice(0, 2).map((post) => (
                          <div
                            key={post.id}
                            className={`truncate rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                              post.status === 'published'
                                ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                                : post.status === 'scheduled'
                                  ? 'bg-sky-500/15 text-sky-800 dark:text-sky-300'
                                  : 'bg-rose-500/15 text-rose-800 dark:text-rose-300'
                            }`}
                          >
                            {post.title}
                          </div>
                        ))}
                        {dayPosts.length > 2 && (
                          <span className="block text-[10px] font-bold text-slate-400">
                            +{dayPosts.length - 2} أخرى
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Day Details Panel */}
        <section className="glass-panel flex flex-col justify-between rounded-3xl p-5 xl:col-span-4">
          <div>
            <div className="flex items-center justify-between border-b border-slate-200/70 pb-3 dark:border-slate-700/70">
              <div>
                <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                  تفاصيل اليوم المحدد
                </span>
                <h3 className="font-heading mt-0.5 text-base font-extrabold text-slate-900 dark:text-white">
                  {new Intl.DateTimeFormat('ar-EG', { dateStyle: 'full' }).format(
                    new Date(`${selectedDayKey}T12:00:00`),
                  )}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => handleScheduleForDay(selectedDayKey)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-700 transition hover:bg-sky-500 hover:text-white dark:text-sky-300"
                title="إضافة منشور مجدول لهذا اليوم"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {selectedDayPosts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300/80 p-6 text-center dark:border-slate-700">
                  <Clock className="mx-auto h-8 w-8 text-slate-400" />
                  <p className="mt-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                    لا توجد منشورات في هذا اليوم
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    اضغط أدناه لفتح محرك النشر وتحديد هذا التاريخ تلقائياً.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleScheduleForDay(selectedDayKey)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#0F2942] px-4 py-2 text-xs font-bold text-white dark:bg-sky-500 dark:text-slate-950"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>جدولة محتوى الآن</span>
                  </button>
                </div>
              ) : (
                selectedDayPosts.map((post) => {
                  const dateObj = getPostDate(post);
                  return (
                    <div
                      key={post.id}
                      className="rounded-2xl border border-slate-200/80 bg-white/85 p-3.5 dark:border-slate-700/70 dark:bg-slate-900/65"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span
                          className={`rounded-full px-2 py-0.5 font-bold ${
                            post.status === 'published'
                              ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                              : post.status === 'scheduled'
                                ? 'bg-sky-500/12 text-sky-700 dark:text-sky-300'
                                : 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {post.status === 'published'
                            ? 'تم النشر'
                            : post.status === 'scheduled'
                              ? 'مجدول'
                              : 'فشل جزئي'}
                        </span>
                        <span className="font-semibold text-slate-500 dark:text-slate-400">
                          {new Intl.DateTimeFormat('ar-EG', { timeStyle: 'short' }).format(dateObj)}
                        </span>
                      </div>

                      <h4 className="font-heading mt-2 text-sm font-bold text-slate-900 dark:text-white">
                        {post.title}
                      </h4>

                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {post.platforms.map((pid) => (
                          <span
                            key={pid}
                            className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-bold ${PLATFORM_SPECS[pid].badgeBgClass} ${PLATFORM_SPECS[pid].badgeTextClass}`}
                          >
                            <PlatformIcon platform={pid} className="h-3 w-3" />
                            <span>{PLATFORM_SPECS[pid].nameAr}</span>
                          </span>
                        ))}
                      </div>

                      {rescheduleTargetId === post.id ? (
                        <div className="mt-3 space-y-2 border-t border-slate-200/70 pt-2.5 dark:border-slate-700">
                          <input
                            type="datetime-local"
                            value={rescheduleInput}
                            onChange={(e) => setRescheduleInput(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => saveReschedule(post.id)}
                              className="flex-1 rounded-xl bg-sky-600 py-1.5 text-xs font-bold text-white"
                            >
                              حفظ الموعد
                            </button>
                            <button
                              type="button"
                              onClick={() => setRescheduleTargetId(null)}
                              className="rounded-xl bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                            >
                              إلغاء
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-200/70 pt-2.5 dark:border-slate-700/60">
                          {post.status === 'scheduled' && (
                            <button
                              type="button"
                              onClick={() => publishScheduledNow(post.id)}
                              className="inline-flex items-center gap-1 rounded-xl bg-sky-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-sky-500"
                            >
                              <Send className="h-3 w-3" />
                              <span>نشر الآن</span>
                            </button>
                          )}
                          {post.status === 'failed' && (
                            <button
                              type="button"
                              onClick={() => retryPost(post.id)}
                              className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-rose-500"
                            >
                              <RefreshCw className="h-3 w-3" />
                              <span>إعادة المحاولة</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openReschedule(post)}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            <Clock className="h-3 w-3" />
                            <span>تعديل الموعد</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-5 rounded-2xl bg-slate-900/5 p-3 text-[11px] leading-relaxed text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
            <strong>ألوان الحالة:</strong> الأخضر يعني منشوراً مكتملاً، السماوي يعني مجدولاً تلقائياً، والأحمر يشير إلى منصة متعثرة جاهزة لإعادة المحاولة.
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmClearOpen}
        title="تأكيد مسح المنشورات المجدولة"
        message="سيتم حذف جميع المنشورات المجدولة فقط دون التأثير على سجل النشر المنشور أو الرسائل أو الإحصائيات."
        onConfirm={() => {
          clearScheduledPosts();
          setConfirmClearOpen(false);
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};
