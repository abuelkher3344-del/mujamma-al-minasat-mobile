import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  Mail,
  Palette,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  PLATFORM_CREDENTIAL_FIELDS,
  PLATFORM_ORDER,
  PLATFORM_SPECS,
  PLATFORM_URL_PLACEHOLDERS,
  getFormatLabel,
} from '../../constants/platforms';
import { useApp } from '../../context/appContextStore';
import { verifyGeminiConnection } from '../../services/aiStudioService';
import { buildGmailComposeUrl, buildWelcomeEmail } from '../../services/emailService';
import { getPlatformConnectionStatus } from '../../services/platformEngine';
import { ContentType, PlatformCredentials, SettingsSection } from '../../types';
import { GmailGlyph, PlatformChip } from '../ui/BrandIcons';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { ClientBackupPanel } from './ClientBackupPanel';

export const SettingsView: React.FC = () => {
  const {
    activeAccount,
    togglePlatformConnection,
    mode,
    theme,
    toggleTheme,
    settingsSection,
    setSettingsSection,
    settingsPlatform,
    setSettingsPlatform,
    platformSettings,
    updatePlatformSettings,
    credentials,
    updateCredentials,
    clearAllCredentials,
    clearInboxThreads,
    clearScheduledPosts,
    clearPublishHistory,
    clearAnalyticsStats,
    authUser,
    setSignInModalOpen,
    signOut,
    sendEmailToGmail,
    emailLogs,
    notificationPrefs,
    updateNotificationPrefs,
    appearance,
    updateAppearance,
    addToast,
    workspaceId,
    schemaVersion,
  } = useApp();

  const [draftCreds, setDraftCreds] = useState<PlatformCredentials>(() => ({ ...credentials }));
  const [confirmAction, setConfirmAction] = useState<
    null | 'credentials' | 'inbox' | 'scheduled' | 'history' | 'analytics'
  >(null);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [testingGemini, setTestingGemini] = useState(false);
  const [geminiResult, setGeminiResult] = useState<{ ok: boolean; message: string } | null>(null);

  // Email composer state in Account & Gmail Settings
  const welcomeDefaults = authUser ? buildWelcomeEmail(authUser.name, authUser.email) : null;
  const [mailToDraft, setMailToDraft] = useState<string | null>(null);
  const [mailSubjectDraft, setMailSubjectDraft] = useState<string | null>(null);
  const [mailBodyDraft, setMailBodyDraft] = useState<string | null>(null);
  const mailTo = mailToDraft ?? welcomeDefaults?.to ?? '';
  const mailSubject = mailSubjectDraft ?? welcomeDefaults?.subject ?? 'اختبار إشعارات مجمع المنصات';
  const mailBody =
    mailBodyDraft ??
    welcomeDefaults?.body ??
    'مرحباً! هذه رسالة اختبار من مركز الإعدادات في مجمع المنصات | Mujamma Al-Minasat.';
  const [sendingMail, setSendingMail] = useState(false);

  const activeSpec = PLATFORM_SPECS[settingsPlatform];
  const activePSettings = platformSettings[settingsPlatform];
  const credFields = PLATFORM_CREDENTIAL_FIELDS[settingsPlatform];

  const handleSaveCreds = () => {
    updateCredentials(draftCreds);
  };

  const handleTestGemini = async () => {
    setTestingGemini(true);
    try {
      const res = await verifyGeminiConnection(draftCreds.geminiApiKey ?? '');
      setGeminiResult(res);
      addToast({ type: res.ok ? 'success' : 'warning', title: res.message });
    } finally {
      setTestingGemini(false);
    }
  };

  const handleSendTestEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingMail(true);
    try {
      await sendEmailToGmail({ to: mailTo, subject: mailSubject, body: mailBody });
    } catch {
      // handled in context
    } finally {
      setSendingMail(false);
    }
  };

  const sectionTabs: { id: SettingsSection; label: string; icon: React.ReactNode }[] = [
    { id: 'platforms', label: '1. إعدادات كل منصة (14 منصة)', icon: <Settings className="h-4 w-4" /> },
    { id: 'account', label: '2. الحساب وGmail والإشعارات', icon: <Mail className="h-4 w-4" /> },
    { id: 'appearance', label: '3. الواجهة واللغة والتشغيل', icon: <Palette className="h-4 w-4" /> },
    { id: 'security', label: '4. المفاتيح والأمان وGit', icon: <ShieldCheck className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Section Tabs */}
      <div className="glass-panel gradient-border-card rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-xl font-extrabold text-slate-900 dark:text-white">
              مركز الإعدادات الشامل | Complete Settings Hub
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              إعدادات مخصصة لكل منصة على حدة، حساب Gmail وإرسال البريد، المظهر واللغة، وأمان المفاتيح
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveCreds}
            className="studio-gradient-btn rounded-2xl px-4 py-2.5 text-xs font-extrabold"
          >
            حفظ جميع المفاتيح
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200/70 pt-4 dark:border-white/10">
          {sectionTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSettingsSection(t.id)}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-extrabold transition ${
                settingsSection === t.id
                  ? 'emerald-surface-btn-active'
                  : 'emerald-surface-btn'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 1: Per-Platform Settings */}
      {settingsSection === 'platforms' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Platform Selector List */}
          <div className="glass-panel space-y-1.5 rounded-3xl p-3 lg:col-span-4">
            <p className="px-2 pb-1 text-[11px] font-extrabold text-slate-400">اختر منصة لتعديل إعداداتها:</p>
            {PLATFORM_ORDER.map((pid) => {
              const spec = PLATFORM_SPECS[pid];
              const st = getPlatformConnectionStatus(pid, activeAccount, mode, credentials);
              const selected = settingsPlatform === pid;
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => setSettingsPlatform(pid)}
                  className={`flex w-full items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-xs font-bold transition ${
                    selected
                      ? 'emerald-surface-btn-active'
                      : 'emerald-surface-btn border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <PlatformChip platform={pid} size="sm" />
                    <span>{spec.nameAr}</span>
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      selected
                        ? 'bg-emerald-500/25 text-emerald-800 dark:text-emerald-100'
                        : st !== 'disconnected'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {st !== 'disconnected' ? 'متصل' : 'غير مربوط'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Platform Panel */}
          <div className="space-y-5 lg:col-span-8">
            <div className="glass-panel space-y-4 rounded-3xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <PlatformChip platform={settingsPlatform} size="lg" />
                  <div>
                    <h3 className="font-heading text-base font-extrabold">
                      إعدادات {activeSpec.nameAr} ({activeSpec.nameEn})
                    </h3>
                    <p className="text-xs text-slate-500">{activeSpec.apiLabel} • {activeSpec.oauthStandard}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => togglePlatformConnection(settingsPlatform)}
                  className="emerald-surface-btn rounded-xl px-3.5 py-2 text-xs font-extrabold"
                >
                  {activeAccount.connectedPlatforms.includes(settingsPlatform) ? 'فصل الحساب' : '+ تفعيل المنصة'}
                </button>
              </div>

              {/* Publishing Defaults */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">نوع المحتوى الافتراضي</label>
                  <select
                    value={activePSettings.defaultFormat}
                    onChange={(e) =>
                      updatePlatformSettings(settingsPlatform, {
                        defaultFormat: e.target.value as ContentType,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                  >
                    {activeSpec.supportedContentTypes.map((ct) => (
                      <option key={ct} value={ct}>{getFormatLabel(settingsPlatform, ct)}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold">بداية نافذة الجدولة</label>
                    <input
                      type="time"
                      value={activePSettings.scheduleWindowStart}
                      onChange={(e) =>
                        updatePlatformSettings(settingsPlatform, { scheduleWindowStart: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold">نهاية الجدولة</label>
                    <input
                      type="time"
                      value={activePSettings.scheduleWindowEnd}
                      onChange={(e) =>
                        updatePlatformSettings(settingsPlatform, { scheduleWindowEnd: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold">وسوم تلقائية (Auto-Hashtags)</label>
                  <input
                    type="text"
                    value={activePSettings.defaultHashtags}
                    onChange={(e) =>
                      updatePlatformSettings(settingsPlatform, { defaultHashtags: e.target.value })
                    }
                    placeholder="#وسم1 #وسم2"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold">توقيع أسفل المنشور (Signature)</label>
                  <input
                    type="text"
                    value={activePSettings.signature}
                    onChange={(e) =>
                      updatePlatformSettings(settingsPlatform, { signature: e.target.value })
                    }
                    placeholder="مثال: تابعنا للمزيد ✨"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1 text-xs font-bold">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={activePSettings.autoHashtags}
                    onChange={(e) => updatePlatformSettings(settingsPlatform, { autoHashtags: e.target.checked })}
                    className="h-4 w-4 accent-emerald-500"
                  />
                  <span>تفعيل الوسوم التلقائية</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={activePSettings.watermark}
                    onChange={(e) => updatePlatformSettings(settingsPlatform, { watermark: e.target.checked })}
                    className="h-4 w-4 accent-emerald-500"
                  />
                  <span>إضافة علامة مائية للفيديو</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={activePSettings.autoReplyEnabled}
                    onChange={(e) => updatePlatformSettings(settingsPlatform, { autoReplyEnabled: e.target.checked })}
                    className="h-4 w-4 accent-emerald-500"
                  />
                  <span>تفعيل الرد التلقائي على التعليقات</span>
                </label>
              </div>
            </div>

            {/* Platform Credentials */}
            <div className="glass-panel space-y-3 rounded-3xl p-5">
              <h4 className="font-heading text-sm font-extrabold">مفاتيح الربط ورابط الحساب ({activeSpec.nameAr})</h4>
              <div>
                <label className="mb-1 block text-xs font-bold">رابط الحساب / القناة</label>
                <input
                  type="url"
                  dir="ltr"
                  value={draftCreds.platformUrls?.[settingsPlatform] ?? ''}
                  onChange={(e) =>
                    setDraftCreds((prev) => ({
                      ...prev,
                      platformUrls: { ...prev.platformUrls, [settingsPlatform]: e.target.value },
                    }))
                  }
                  placeholder={PLATFORM_URL_PLACEHOLDERS[settingsPlatform]}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </div>

              {credFields.map((field) => {
                const keyStr = String(field.key);
                const show = Boolean(revealed[keyStr]);
                return (
                  <div key={keyStr}>
                    <label className="mb-1 block text-xs font-bold">{field.label}</label>
                    <div className="flex items-center gap-2">
                      <input
                        type={field.secret && !show ? 'password' : 'text'}
                        dir="ltr"
                        value={(draftCreds[field.key] as string | undefined) ?? ''}
                        onChange={(e) =>
                          setDraftCreds((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                        placeholder={field.placeholder}
                        className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                      />
                      {field.secret && (
                        <button
                          type="button"
                          onClick={() => setRevealed((p) => ({ ...p, [keyStr]: !show }))}
                          className="rounded-xl border border-slate-200 p-2 text-slate-500 dark:border-slate-700"
                        >
                          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={handleSaveCreds}
                className="studio-gradient-btn rounded-xl px-4 py-2 text-xs font-extrabold"
              >
                حفظ مفاتيح {activeSpec.nameAr}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: Account & Gmail Settings */}
      {settingsSection === 'account' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="glass-panel space-y-4 rounded-3xl p-5">
              <div className="flex items-center gap-3">
                <GmailGlyph className="h-7 w-7" />
                <div>
                  <h3 className="font-heading text-base font-extrabold">حساب Gmail المتصل</h3>
                  <p className="text-xs text-slate-500">إدارة تسجيل الدخول والتنبيهات البريدية</p>
                </div>
              </div>

              {authUser ? (
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                  <p className="text-sm font-extrabold">{authUser.name}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300" dir="ltr">{authUser.email}</p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSignInModalOpen(true)}
                      className="emerald-surface-btn rounded-xl px-3 py-1.5 text-xs font-bold"
                    >
                      تبديل الحساب
                    </button>
                    <button
                      type="button"
                      onClick={signOut}
                      className="rounded-xl bg-rose-500/15 px-3 py-1.5 text-xs font-bold text-rose-600 dark:text-rose-300"
                    >
                      تسجيل الخروج
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setSignInModalOpen(true)}
                  className="studio-gradient-btn inline-flex w-full items-center justify-center gap-2 rounded-2xl py-2.5 text-xs font-extrabold"
                >
                  <LogIn className="h-4 w-4" />
                  <span>تسجيل الدخول بحساب Gmail</span>
                </button>
              )}

              <div className="space-y-2 border-t border-slate-200/70 pt-3 text-xs font-bold dark:border-slate-800">
                <p className="text-slate-500">تفضيلات التنبيهات إلى Gmail:</p>
                {(
                  [
                    ['newComments', 'إشعار عند التعليقات الجديدة'],
                    ['newMessages', 'إشعار عند رسائل الخاص الجديدة'],
                    ['publishResults', 'تقرير فوري بعد النشر الموحد'],
                    ['weeklyReport', 'ملخص تحليلات أسبوعي'],
                    ['adsAlerts', 'تنبيهات ميزانية الإعلانات'],
                  ] as const
                ).map(([k, lbl]) => (
                  <label key={k} className="flex cursor-pointer items-center justify-between">
                    <span>{lbl}</span>
                    <input
                      type="checkbox"
                      checked={notificationPrefs[k]}
                      onChange={(e) => updateNotificationPrefs({ [k]: e.target.checked })}
                      className="h-4 w-4 accent-emerald-500"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Per-Client Isolation & Backup */}
            <div className="glass-panel space-y-3 rounded-3xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-heading text-sm font-extrabold">استقلال مساحة العميل وحماية التحديثات</h4>
                <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-200" dir="ltr">
                  {workspaceId} • Schema v{schemaVersion}
                </span>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                تُخزّن بيانات كل عميل داخل نطاق مستقل مرتبط ببريده الإلكتروني في المتصفح (عزل محلي وليس قفلاً سحابياً). عند تحديث الواجهة أو الكود تُرحَّل البنية دون حذف أي قناة أو منشور أو إعداد.
              </p>
              <ClientBackupPanel compact />
            </div>

            {/* Optional EmailJS / Webhook Relay */}
            <div className="glass-panel space-y-3 rounded-3xl p-5">
              <h4 className="font-heading text-sm font-extrabold">بوابة إرسال البريد (Google OAuth / EmailJS / Webhook)</h4>
              <input
                type="text"
                dir="ltr"
                value={draftCreds.googleClientId ?? ''}
                onChange={(e) => setDraftCreds((p) => ({ ...p, googleClientId: e.target.value }))}
                placeholder="Google OAuth Client ID (.apps.googleusercontent.com)"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={draftCreds.emailjsServiceId ?? ''}
                  onChange={(e) => setDraftCreds((p) => ({ ...p, emailjsServiceId: e.target.value }))}
                  placeholder="EmailJS Service"
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="text"
                  dir="ltr"
                  value={draftCreds.emailjsTemplateId ?? ''}
                  onChange={(e) => setDraftCreds((p) => ({ ...p, emailjsTemplateId: e.target.value }))}
                  placeholder="Template ID"
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="text"
                  dir="ltr"
                  value={draftCreds.emailjsPublicKey ?? ''}
                  onChange={(e) => setDraftCreds((p) => ({ ...p, emailjsPublicKey: e.target.value }))}
                  placeholder="Public Key"
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <input
                type="url"
                dir="ltr"
                value={draftCreds.emailWebhookUrl ?? ''}
                onChange={(e) => setDraftCreds((p) => ({ ...p, emailWebhookUrl: e.target.value }))}
                placeholder="https://your-smtp-relay.example.com/send"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <button type="button" onClick={handleSaveCreds} className="studio-gradient-btn rounded-xl px-4 py-2 text-xs font-extrabold">
                حفظ إعدادات البريد
              </button>
            </div>
          </div>

          {/* Send Email to Gmail & Logs */}
          <div className="space-y-5 lg:col-span-7">
            <form onSubmit={handleSendTestEmail} className="glass-panel space-y-3 rounded-3xl p-5">
              <h3 className="font-heading text-base font-extrabold">إرسال رسالة إلى Gmail</h3>
              <input
                type="email"
                dir="ltr"
                value={mailTo}
                onChange={(e) => setMailToDraft(e.target.value)}
                placeholder="recipient@gmail.com"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                required
              />
              <input
                type="text"
                value={mailSubject}
                onChange={(e) => setMailSubjectDraft(e.target.value)}
                placeholder="الموضوع"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                required
              />
              <textarea
                rows={4}
                value={mailBody}
                onChange={(e) => setMailBodyDraft(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                required
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  disabled={sendingMail}
                  className="studio-gradient-btn inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{sendingMail ? 'جاري الإرسال...' : 'إرسال إلى Gmail الآن'}</span>
                </button>
                {mailTo && (
                  <a
                    href={buildGmailComposeUrl({ to: mailTo, subject: mailSubject, body: mailBody })}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-900"
                  >
                    فتح مسودة في Gmail ↗
                  </a>
                )}
              </div>
            </form>

            {emailLogs.length > 0 && (
              <div className="glass-panel space-y-2 rounded-3xl p-5">
                <h4 className="font-heading text-sm font-extrabold">سجل الرسائل المرسلة</h4>
                {emailLogs.slice(0, 6).map((log) => (
                  <div key={log.id} className="rounded-2xl border border-slate-200/70 bg-white/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-900/60">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold">{log.subject}</span>
                      <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-extrabold text-indigo-700 dark:text-indigo-300">
                        {log.transport} • {log.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500" dir="ltr">{log.to}</p>
                    {log.detail && <p className="mt-1 text-[11px] text-slate-500">{log.detail}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 3: Appearance & Localization */}
      {settingsSection === 'appearance' && (
        <div className="glass-panel grid gap-6 rounded-3xl p-5 sm:grid-cols-2">
          <div className="space-y-4">
            <h3 className="font-heading text-base font-extrabold">المظهر واللغة والتجاوب</h3>
            <div className="flex items-center justify-between rounded-2xl border border-slate-200/70 p-3.5 dark:border-slate-800">
              <div>
                <p className="text-xs font-extrabold">السمة (Theme)</p>
                <p className="text-[11px] text-slate-500">الوضع الحالي: {theme === 'dark' ? 'الداكن (Studio Pro)' : 'الفاتح'}</p>
              </div>
              <button type="button" onClick={toggleTheme} className="studio-gradient-btn rounded-xl px-4 py-2 text-xs font-extrabold">
                تبديل السمة
              </button>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-slate-200/70 p-3.5 dark:border-slate-800">
              <div>
                <p className="text-xs font-extrabold">اتجاه الواجهة</p>
                <p className="text-[11px] text-slate-500">عربي RTL أو English LTR</p>
              </div>
              <div className="flex gap-1.5">
                {(['rtl', 'ltr'] as const).map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => updateAppearance({ direction: dir })}
                    className={`rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                      appearance.direction === dir ? 'emerald-surface-btn-active' : 'emerald-surface-btn'
                    }`}
                  >
                    {dir.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/70 p-3.5 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span>حجم الخط ({Math.round(appearance.fontScale * 100)}%)</span>
              </div>
              <input
                type="range"
                min={0.9}
                max={1.15}
                step={0.05}
                value={appearance.fontScale}
                onChange={(e) => updateAppearance({ fontScale: Number(e.target.value) })}
                className="mt-2 w-full accent-emerald-500"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-heading text-base font-extrabold">وضع التشغيل والبيانات</h3>
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-3.5">
              <div>
                <p className="text-xs font-extrabold text-emerald-800 dark:text-emerald-200">وضع التشغيل الفعلي</p>
                <p className="text-[11px] text-emerald-700/80 dark:text-emerald-200/80">المنصة مثبّتة دائماً على الوضع الحقيقي الآمن</p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-3 py-1 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-200">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                متصل • وضع حقيقي
              </span>
            </div>

            <div className="space-y-2 rounded-2xl border border-rose-500/25 bg-rose-500/5 p-3.5">
              <p className="text-xs font-extrabold text-rose-700 dark:text-rose-300">
                أزرار مسح منفصلة لكل قسم (مع تأكيد)
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmAction('inbox')}
                  className="rounded-xl border border-rose-500/30 bg-white px-2.5 py-2 text-[11px] font-bold text-rose-600 hover:bg-rose-500/10 dark:bg-slate-900 dark:text-rose-300"
                >
                  مسح الرسائل والتعليقات
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAction('scheduled')}
                  className="rounded-xl border border-rose-500/30 bg-white px-2.5 py-2 text-[11px] font-bold text-rose-600 hover:bg-rose-500/10 dark:bg-slate-900 dark:text-rose-300"
                >
                  مسح المنشورات المجدولة
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAction('history')}
                  className="rounded-xl border border-rose-500/30 bg-white px-2.5 py-2 text-[11px] font-bold text-rose-600 hover:bg-rose-500/10 dark:bg-slate-900 dark:text-rose-300"
                >
                  مسح سجل النشر الموحد
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAction('analytics')}
                  className="rounded-xl border border-rose-500/30 bg-white px-2.5 py-2 text-[11px] font-bold text-rose-600 hover:bg-rose-500/10 dark:bg-slate-900 dark:text-rose-300"
                >
                  مسح الإحصائيات
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: API Keys, Webhooks & Security */}
      {settingsSection === 'security' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="glass-panel space-y-4 rounded-3xl p-5 lg:col-span-6">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-violet-500" />
              <h3 className="font-heading text-base font-extrabold">مفتاح Gemini AI Studio</h3>
            </div>
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-slate-400" />
              <input
                type="password"
                dir="ltr"
                value={draftCreds.geminiApiKey ?? ''}
                onChange={(e) => setDraftCreds((p) => ({ ...p, geminiApiKey: e.target.value }))}
                placeholder="AIzaSy..."
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handleSaveCreds} className="studio-gradient-btn rounded-xl px-4 py-2 text-xs font-extrabold">
                حفظ المفتاح
              </button>
              <button
                type="button"
                disabled={testingGemini}
                onClick={handleTestGemini}
                className="emerald-surface-btn rounded-xl px-4 py-2 text-xs font-bold"
              >
                {testingGemini ? 'جاري الفحص...' : 'اختبار اتصال Gemini'}
              </button>
            </div>
            {geminiResult && (
              <p className={`text-xs font-bold ${geminiResult.ok ? 'text-emerald-600' : 'text-amber-600'}`}>
                {geminiResult.message}
              </p>
            )}
          </div>

          <div className="glass-panel space-y-3 rounded-3xl p-5 lg:col-span-6">
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-emerald-500" />
              <h3 className="font-heading text-base font-extrabold">حماية الأسرار وGit Safety</h3>
            </div>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /><span>جميع بيانات كل عميل ومفاتيحه معزولة تحت بادئة بريده الإلكتروني (<code dir="ltr">{workspaceId}</code>) ومحميّة بمخطط Schema v{schemaVersion}.</span></li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /><span>تحديثات الواجهة والأدوات لا تمس أو تستبدل قنوات أو منشورات أو إعدادات العميل المحفوظة محلياً.</span></li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /><span>مجلدات security_keys/ وملفات .env و*.jks و*.keystore محمية داخل .gitignore ولن تُرفع أبداً.</span></li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /><span>توكن Google OAuth يُحفظ في الذاكرة المؤقتة للجلسة فقط، والدخول المحلي بالإيميل عزل محلي وليس قفلاً سحابياً.</span></li>
            </ul>
            <ClientBackupPanel compact />
            <button
              type="button"
              onClick={() => setConfirmAction('credentials')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 px-3.5 py-2 text-xs font-extrabold text-rose-600 dark:text-rose-300"
            >
              <Trash2 className="h-4 w-4" />
              <span>مسح جميع المفاتيح المحفوظة محلياً</span>
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmAction !== null}
        title={
          confirmAction === 'credentials'
            ? 'تأكيد مسح مفاتيح API المحلية'
            : confirmAction === 'inbox'
              ? 'تأكيد مسح الرسائل والتعليقات'
              : confirmAction === 'scheduled'
                ? 'تأكيد مسح المنشورات المجدولة'
                : confirmAction === 'history'
                  ? 'تأكيد مسح سجل النشر الموحد'
                  : 'تأكيد تصفير ومسح الإحصائيات'
        }
        message="سيُحذف القسم المحدد فقط داخل هذه المساحة دون التأثير على بقية أقسام التطبيق."
        onConfirm={() => {
          if (confirmAction === 'credentials') clearAllCredentials();
          else if (confirmAction === 'inbox') clearInboxThreads();
          else if (confirmAction === 'scheduled') clearScheduledPosts();
          else if (confirmAction === 'history') clearPublishHistory();
          else if (confirmAction === 'analytics') clearAnalyticsStats();
          setConfirmAction(null);
        }}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
