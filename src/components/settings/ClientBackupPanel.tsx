import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Lock,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/appContextStore';
import { isEncryptedBackupJson } from '../../services/clientBackup';

export const ClientBackupPanel: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const {
    workspaceId,
    schemaVersion,
    authUser,
    exportClientBackupJson,
    importClientBackupJson,
    addToast,
  } = useApp();

  const [exportPassphrase, setExportPassphrase] = useState('');
  const [importPassphrase, setImportPassphrase] = useState('');
  const [pendingEncryptedRaw, setPendingEncryptedRaw] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  const handleExport = async () => {
    setBusy(true);
    setStatus(null);
    try {
      const result = await exportClientBackupJson(exportPassphrase);
      const blob = new Blob([result.content], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = result.filename;
      a.click();
      URL.revokeObjectURL(url);
      const msg = result.encrypted
        ? `تم تصدير نسخة مشفّرة (AES-256-GCM): ${result.filename}`
        : `تم تصدير نسخة محلية (JSON): ${result.filename}`;
      setStatus({ ok: true, message: msg });
      addToast({ type: 'success', title: 'تم تصدير النسخة الاحتياطية الخاصة بالحساب', message: msg });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setStatus({ ok: false, message: msg });
      addToast({ type: 'error', title: 'تعذر تصدير النسخة الاحتياطية', message: msg });
    } finally {
      setBusy(false);
    }
  };

  const handleSelectImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setStatus(null);
    try {
      const raw = await file.text();
      if (isEncryptedBackupJson(raw) && !importPassphrase.trim()) {
        setPendingEncryptedRaw(raw);
        setStatus({
          ok: false,
          message: 'الملف مشفّر (AES-256-GCM) — أدخل كلمة مرور فك التشفير ثم اضغط «تأكيد الاستعادة».',
        });
        return;
      }
      setBusy(true);
      const res = await importClientBackupJson(raw, importPassphrase);
      if (res.needsPassphrase) {
        setPendingEncryptedRaw(raw);
      } else {
        setPendingEncryptedRaw(null);
      }
      setStatus({ ok: res.ok, message: res.message });
    } catch {
      setStatus({ ok: false, message: 'تعذر قراءة ملف النسخة الاحتياطية.' });
    } finally {
      setBusy(false);
    }
  };

  const handleDecryptPending = async () => {
    if (!pendingEncryptedRaw) return;
    setBusy(true);
    try {
      const res = await importClientBackupJson(pendingEncryptedRaw, importPassphrase);
      setStatus({ ok: res.ok, message: res.message });
      if (res.ok) {
        setPendingEncryptedRaw(null);
        setImportPassphrase('');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`space-y-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 ${
        compact ? 'p-3.5' : 'p-4'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <h4 className="font-heading text-xs font-extrabold text-slate-900 dark:text-white">
            النسخ الاحتياطي والنقل الخاص بهذا الحساب (JSON / مشفّر AES-256)
          </h4>
        </div>
        <span
          className="rounded-full bg-white/80 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:bg-slate-900 dark:text-emerald-300"
          dir="ltr"
        >
          {workspaceId} • v{schemaVersion}
        </span>
      </div>

      <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
        {authUser
          ? `تصدير أو استيراد مساحة البيانات المعزولة لحساب (${authUser.email}) فقط — القنوات والمنشورات والإعدادات والروابط الذكية والـ Webhook.`
          : 'تصدير أو استيراد مساحة الزائر المعزولة الحالية فقط. جميع التحديثات المستقبلية للواجهة لا تمس بياناتك المحفوظة.'}
      </p>

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-2">
          <input
            type="password"
            value={exportPassphrase}
            onChange={(e) => setExportPassphrase(e.target.value)}
            placeholder="كلمة مرور التشفير (اختيارية للتصدير)"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleExport()}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-extrabold text-white transition hover:bg-emerald-500 disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            <span>
              {exportPassphrase.trim() ? 'تصدير مشفّر (AES-256)' : 'تصدير JSON محلي'}
            </span>
          </button>
        </div>

        <div className="space-y-2">
          <input
            type="password"
            value={importPassphrase}
            onChange={(e) => setImportPassphrase(e.target.value)}
            placeholder="كلمة مرور فك التشفير (للملفات المشفّرة)"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <label className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/12 px-3 py-2 text-xs font-extrabold text-indigo-700 transition hover:bg-indigo-500/20 dark:text-indigo-200">
            <Upload className="h-3.5 w-3.5" />
            <span>استيراد نسخة احتياطية</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={(e) => void handleSelectImportFile(e)}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {pendingEncryptedRaw && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-2.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-800 dark:text-amber-200">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            <span>ملف مشفّر بانتظار كلمة المرور</span>
          </span>
          <button
            type="button"
            disabled={busy || !importPassphrase.trim()}
            onClick={() => void handleDecryptPending()}
            className="rounded-xl bg-amber-600 px-3 py-1.5 text-[11px] font-extrabold text-white hover:bg-amber-500 disabled:opacity-50"
          >
            تأكيد الاستعادة
          </button>
        </div>
      )}

      {status && (
        <p
          className={`flex items-center gap-1.5 text-[11px] font-bold ${
            status.ok
              ? 'text-emerald-700 dark:text-emerald-300'
              : 'text-rose-600 dark:text-rose-300'
          }`}
        >
          {status.ok ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>{status.message}</span>
        </p>
      )}
    </div>
  );
};
