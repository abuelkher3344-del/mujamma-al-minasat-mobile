import React from 'react';
import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/appContextStore';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-20 left-4 right-4 z-[90] flex flex-col items-end gap-2 sm:bottom-5 sm:left-5 sm:right-auto sm:w-[22rem]"
    >
      {toasts.map((toast) => {
        const isWarning = toast.type === 'warning';
        const isError = toast.type === 'error';
        const borderClass = isError
          ? 'border-rose-400/45 shadow-rose-950/30'
          : isWarning
            ? 'border-amber-400/45 shadow-amber-950/25'
            : 'border-emerald-400/45 shadow-emerald-950/35';

        const icon =
          toast.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
          ) : toast.type === 'warning' ? (
            <AlertTriangle className="h-4 w-4 text-amber-500 dark:text-amber-400" />
          ) : toast.type === 'error' ? (
            <AlertCircle className="h-4 w-4 text-rose-500 dark:text-rose-400" />
          ) : (
            <Info className="h-4 w-4 text-teal-500 dark:text-emerald-300" />
          );

        return (
          <div
            key={toast.id}
            className={`animate-toast pointer-events-auto flex w-full items-start gap-2.5 rounded-2xl border bg-white/95 px-3.5 py-2.5 shadow-lg backdrop-blur-xl dark:bg-[#16202a]/95 ${borderClass}`}
          >
            <div className="mt-0.5 shrink-0">{icon}</div>
            <div className="min-w-0 flex-1">
              <p className="font-heading text-xs font-extrabold text-slate-900 dark:text-emerald-50">
                {toast.title}
              </p>
              {toast.message && (
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="إغلاق التنبيه"
              className="rounded-lg p-1 text-slate-400 transition hover:bg-emerald-500/15 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/40 dark:hover:text-emerald-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
