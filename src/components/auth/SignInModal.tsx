import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  KeyRound,
  LogOut,
  Mail,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { useApp } from '../../context/appContextStore';
import { isValidGoogleClientId, resolveGoogleClientId } from '../../services/authService';
import { buildGmailComposeUrl, buildWelcomeEmail, isValidEmail } from '../../services/emailService';
import { AppBrandLogo, GmailGlyph, GoogleGlyph } from '../ui/BrandIcons';
import { ClientBackupPanel } from '../settings/ClientBackupPanel';

export const SignInModal: React.FC = () => {
  const {
    signInModalOpen,
    setSignInModalOpen,
    authUser,
    googleAccessToken,
    signInWithGoogleAccount,
    signInDemoGmail,
    signOut,
    sendEmailToGmail,
    credentials,
    updateCredentials,
    navigate,
    workspaceId,
    schemaVersion,
  } = useApp();

  const configuredClientId = resolveGoogleClientId(credentials.googleClientId);
  const hasGoogleOAuth = isValidGoogleClientId(configuredClientId);

  const [clientIdDraft, setClientIdDraft] = useState<string | null>(null);
  const effectiveClientId = clientIdDraft ?? configuredClientId;
  const [showOAuthSetup, setShowOAuthSetup] = useState(false);
  const [includeGmailSend, setIncludeGmailSend] = useState(true);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);

  const [demoName, setDemoName] = useState('');
  const [demoEmail, setDemoEmail] = useState('');
  const [demoError, setDemoError] = useState<string | null>(null);

  // Quick email composer state when signed in (null = use welcome defaults)
  const defaultWelcome = authUser ? buildWelcomeEmail(authUser.name, authUser.email) : null;
  const [mailToDraft, setMailToDraft] = useState<string | null>(null);
  const [mailSubjectDraft, setMailSubjectDraft] = useState<string | null>(null);
  const [mailBodyDraft, setMailBodyDraft] = useState<string | null>(null);
  const mailTo = mailToDraft ?? defaultWelcome?.to ?? '';
  const mailSubject = mailSubjectDraft ?? defaultWelcome?.subject ?? '';
  const mailBody = mailBodyDraft ?? defaultWelcome?.body ?? '';
  const [sendingMail, setSendingMail] = useState(false);
  const [lastMailUrl, setLastMailUrl] = useState<string | null>(null);

  if (!signInModalOpen) return null;

  const handleGoogleSignIn = async () => {
    setGoogleError(null);
    setGoogleLoading(true);
    try {
      const activeId = effectiveClientId.trim();
      if (activeId && activeId !== credentials.googleClientId) {
        updateCredentials({ googleClientId: activeId });
      }
      await signInWithGoogleAccount({ includeGmailSend, clientId: activeId });
    } catch (err) {
      setGoogleError(err instanceof Error ? err.message : String(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDemoError(null);
    if (!isValidEmail(demoEmail)) {
      setDemoError('أدخل بريد Gmail صالحاً مثل name@gmail.com');
      return;
    }
    try {
      signInDemoGmail(demoName, demoEmail);
      setDemoName('');
      setDemoEmail('');
    } catch (err) {
      setDemoError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingMail(true);
    try {
      const entry = await sendEmailToGmail({ to: mailTo, subject: mailSubject, body: mailBody });
      if (entry.transport === 'preview') {
        setLastMailUrl(buildGmailComposeUrl({ to: mailTo, subject: mailSubject, body: mailBody }));
      } else {
        setLastMailUrl(null);
      }
    } catch {
      // toast already surfaced
    } finally {
      setSendingMail(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="تسجيل الدخول عبر Gmail"
      onClick={() => setSignInModalOpen(false)}
    >
      <div
        className="glass-card-strong relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl p-5 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setSignInModalOpen(false)}
          aria-label="إغلاق"
          className="absolute left-4 top-4 rounded-xl p-2 text-slate-400 transition hover:bg-slate-200/60 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Bilingual Brand Header */}
        <div className="flex items-center gap-3.5">
          <AppBrandLogo className="h-12 w-12 shrink-0 rounded-2xl shadow-lg shadow-indigo-500/20" />
          <div>
            <h2 className="font-heading text-lg font-extrabold text-slate-900 dark:text-white">
              مجمع المنصات | Mujamma Al-Minasat
            </h2>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              تسجيل الدخول بحساب Gmail وإدارة التنبيهات والرسائل البريدية
            </p>
          </div>
        </div>

        {/* Clear Architectural Disclosure: Local Email Workspace vs Real Google OAuth */}
        <div className="mt-4 rounded-2xl border border-indigo-500/25 bg-indigo-500/5 p-3.5">
          <p className="text-[11px] font-extrabold text-indigo-800 dark:text-indigo-200">
            توضيح مهم: الفرق بين الدخول المحلي المرتبط بالإيميل وربط Google OAuth الحقيقي
          </p>
          <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
            <li>
              <strong>• الدخول المحلي المرتبط بالإيميل:</strong> ينشئ مساحة بيانات مستقلة ومفصولة تماماً تحت بريدك داخل هذا المتصفح فقط (<code dir="ltr">{workspaceId}</code>)، بحيث لا يرى أي عميل آخر قنواتك أو رسائلك. هذا العزل <strong>محلي وليس قفلاً سحابياً على سيرفر خارجي</strong>.
            </li>
            <li>
              <strong>• ربط Google OAuth / Gmail API الحقيقي:</strong> يوثّق حسابك رسمياً عبر Google ويفعّل الإرسال المباشر عبر <code dir="ltr">gmail.send</code> بتوكن مؤقت في الذاكرة فقط (يتطلب Client ID).
            </li>
          </ul>
        </div>

        {authUser ? (
          <div className="mt-5 space-y-5">
            {/* Signed-in Profile Card */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
              <div className="flex items-center gap-3">
                {authUser.avatarUrl ? (
                  <img
                    src={authUser.avatarUrl}
                    alt={authUser.name}
                    className="h-12 w-12 rounded-2xl object-cover ring-2 ring-emerald-400/50"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-emerald-500 text-base font-extrabold text-white">
                    {authUser.name.slice(0, 2)}
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-heading text-sm font-extrabold text-slate-900 dark:text-white">
                      {authUser.name}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      {authUser.provider === 'google' && googleAccessToken ? 'Google OAuth متصل' : 'مساحة محلية مرتبطة بالإيميل'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-slate-600 dark:text-slate-300" dir="ltr">
                    {authUser.email}
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300" dir="ltr">
                    Workspace: {workspaceId} • Schema v{schemaVersion}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSignInModalOpen(false);
                    navigate('settings', { settingsSection: 'account' });
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  إعدادات الحساب
                </button>
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-500/25 dark:text-rose-300"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>خروج / تبديل</span>
                </button>
              </div>
            </div>

            {/* Per-Client Encrypted / Plain JSON Backup */}
            <ClientBackupPanel compact />

            {/* Quick Send Email to Gmail */}
            <form onSubmit={handleSendEmail} className="space-y-3 rounded-2xl border border-slate-200/80 bg-white/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <GmailGlyph className="h-5 w-5" />
                  <h3 className="font-heading text-sm font-extrabold text-slate-900 dark:text-white">
                    إرسال رسالة إلى Gmail
                  </h3>
                </div>
                <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
                  {googleAccessToken && authUser.gmailScopeGranted
                    ? 'إرسال مباشر عبر Gmail API'
                    : credentials.emailjsServiceId && credentials.emailjsTemplateId
                      ? 'إرسال عبر EmailJS'
                      : credentials.emailWebhookUrl
                        ? 'إرسال عبر Webhook'
                        : 'وضع المعاينة + مسودة Gmail'}
                </span>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  إلى (بريد Gmail)
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={mailTo}
                  onChange={(e) => setMailToDraft(e.target.value)}
                  placeholder="name@gmail.com"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  الموضوع
                </label>
                <input
                  type="text"
                  value={mailSubject}
                  onChange={(e) => setMailSubjectDraft(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  نص الرسالة
                </label>
                <textarea
                  rows={4}
                  value={mailBody}
                  onChange={(e) => setMailBodyDraft(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  required
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="submit"
                  disabled={sendingMail}
                  className="studio-gradient-btn inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{sendingMail ? 'جاري الإرسال...' : 'إرسال الرسالة إلى Gmail'}</span>
                </button>

                {lastMailUrl && (
                  <a
                    href={lastMailUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-3 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-500/20 dark:text-indigo-300"
                  >
                    <span>فتح في Gmail الآن</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </form>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            {/* Google Sign-In Card */}
            <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-heading text-sm font-extrabold text-slate-900 dark:text-white">
                    الدخول الرسمي عبر Google / Gmail
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    تسجيل دخول فوري بحسابك في Google مع خيار تفعيل الإرسال المباشر عبر Gmail API.
                  </p>
                </div>
                <GmailGlyph className="h-7 w-7 shrink-0" />
              </div>

              <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={includeGmailSend}
                  onChange={(e) => setIncludeGmailSend(e.target.checked)}
                  className="h-4 w-4 rounded accent-indigo-600"
                />
                <span>طلب صلاحية الإرسال المباشر عبر Gmail (gmail.send)</span>
              </label>

              {(!hasGoogleOAuth || showOAuthSetup) && (
                <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300">
                    <KeyRound className="h-4 w-4" />
                    <span>Google OAuth Client ID (اختياري للتشغيل الحقيقي)</span>
                  </div>
                  <input
                    type="text"
                    dir="ltr"
                    value={effectiveClientId}
                    onChange={(e) => setClientIdDraft(e.target.value)}
                    placeholder="1234567890-xxxx.apps.googleusercontent.com"
                    className="mt-2 w-full rounded-xl border border-amber-500/30 bg-white px-3 py-2 text-xs text-slate-900 outline-none dark:bg-slate-950 dark:text-white"
                  />
                </div>
              )}

              {googleError && (
                <p className="mt-2 rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-600 dark:text-rose-300">
                  {googleError}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={googleLoading || !isValidGoogleClientId(effectiveClientId)}
                  onClick={handleGoogleSignIn}
                  className="inline-flex flex-1 items-center justify-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-extrabold text-slate-900 shadow-sm transition hover:border-indigo-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  <GoogleGlyph className="h-5 w-5" />
                  <span>{googleLoading ? 'جاري فتح نافذة Google...' : 'متابعة باستخدام Google / Gmail'}</span>
                </button>
                {hasGoogleOAuth && (
                  <button
                    type="button"
                    onClick={() => setShowOAuthSetup((v) => !v)}
                    className="rounded-xl px-3 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    تعديل Client ID
                  </button>
                )}
              </div>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              <span className="text-[11px] font-bold text-slate-400">أو الدخول المحلي ببريد Gmail (مساحة معزولة)</span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            </div>

            {/* Local / Demo Gmail Sign-In */}
            <form onSubmit={handleDemoSubmit} className="space-y-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/8 p-4">
              <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                <Sparkles className="h-4 w-4" />
                <span>جلسة محلية فورية (تعمل دون إنترنت أو مفاتيح OAuth)</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                    الاسم الكامل
                  </label>
                  <input
                    type="text"
                    value={demoName}
                    onChange={(e) => setDemoName(e.target.value)}
                    placeholder="مثال: أحمد العتيبي"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                    بريد Gmail
                  </label>
                  <input
                    type="email"
                    dir="ltr"
                    value={demoEmail}
                    onChange={(e) => setDemoEmail(e.target.value)}
                    placeholder="yourname@gmail.com"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    required
                  />
                </div>
              </div>
              {demoError && (
                <p className="text-xs font-bold text-rose-600 dark:text-rose-300">{demoError}</p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="submit"
                  className="studio-gradient-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold"
                >
                  <UserCheck className="h-4 w-4" />
                  <span>دخول بحساب Gmail الآن</span>
                </button>
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                  <span>يُحفظ محلياً فقط ولا يُرفع لـ Git</span>
                </span>
              </div>
            </form>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <Mail className="h-3.5 w-3.5" />
              <span>يمكنك لاحقاً ربط EmailJS أو Webhook أو Gmail API من الإعدادات</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
