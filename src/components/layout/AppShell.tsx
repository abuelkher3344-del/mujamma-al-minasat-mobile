import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  CalendarDays,
  Globe,
  Inbox,
  LayoutDashboard,
  Link2,
  LogIn,
  Megaphone,
  Menu,
  Moon,
  Plug,
  PlusCircle,
  Radio,
  Send,
  Settings,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { PLATFORM_SPECS } from '../../constants/platforms';
import { useApp } from '../../context/appContextStore';
import { getPlatformConnectionStatus } from '../../services/platformEngine';
import { NavTab, PlatformId } from '../../types';
import { AppBrandLogo, GmailGlyph, PlatformChip } from '../ui/BrandIcons';
import { QuickActionsBar } from './QuickActionsBar';
import { WorkspaceMenuDropdown } from './WorkspaceMenuDropdown';

interface SidebarPlatformRow {
  label: string;
  subLabel?: string;
  platform: PlatformId;
  tab: NavTab;
  /** Used to show connection badge based on one or more underlying platforms. */
  checkPlatforms: PlatformId[];
}

const SIDEBAR_PLATFORMS: SidebarPlatformRow[] = [
  { label: 'استوديو يوتيوب', subLabel: 'YouTube Studio', platform: 'youtube', tab: 'youtube', checkPlatforms: ['youtube'] },
  { label: 'ميتا: فيسبوك وإنستغرام', subLabel: 'Meta Business Suite', platform: 'facebook', tab: 'meta', checkPlatforms: ['facebook', 'instagram'] },
  { label: 'تيك توك شخصي وتجاري', subLabel: 'TikTok', platform: 'tiktok', tab: 'platform', checkPlatforms: ['tiktok'] },
  { label: 'منصة إكس', subLabel: 'X / Twitter', platform: 'x', tab: 'platform', checkPlatforms: ['x'] },
  { label: 'سناب شات', subLabel: 'Snapchat', platform: 'snapchat', tab: 'platform', checkPlatforms: ['snapchat'] },
  { label: 'تيليجرام', subLabel: 'Telegram', platform: 'telegram', tab: 'platform', checkPlatforms: ['telegram'] },
  { label: 'واتساب القنوات والأعمال', subLabel: 'WhatsApp', platform: 'whatsapp', tab: 'platform', checkPlatforms: ['whatsapp'] },
  { label: 'لينكدإن', subLabel: 'LinkedIn', platform: 'linkedin', tab: 'platform', checkPlatforms: ['linkedin'] },
  { label: 'ثريدز', subLabel: 'Threads', platform: 'threads', tab: 'platform', checkPlatforms: ['threads'] },
  { label: 'بلوسكاي', subLabel: 'Bluesky', platform: 'bluesky', tab: 'platform', checkPlatforms: ['bluesky'] },
  { label: 'بينتيريست', subLabel: 'Pinterest', platform: 'pinterest', tab: 'platform', checkPlatforms: ['pinterest'] },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activeAccount,
    mode,
    theme,
    toggleTheme,
    activeTab,
    activePlatform,
    navigate,
    activeAccountPosts,
    unreadInboxCount,
    credentials,
    authUser,
    setSignInModalOpen,
    openNewPostModal,
    platformLinks,
    schemaVersion,
    reloadPrivateDataFromDisk,
  } = useApp();

  const [drawerOpen, setDrawerOpen] = useState(false);

  const failedCount = useMemo(
    () => activeAccountPosts.filter((p) => p.status === 'failed').length,
    [activeAccountPosts],
  );
  const scheduledCount = useMemo(
    () => activeAccountPosts.filter((p) => p.status === 'scheduled').length,
    [activeAccountPosts],
  );

  const isRowConnected = (pids: PlatformId[]) =>
    pids.some((pid) => getPlatformConnectionStatus(pid, activeAccount, mode, credentials) !== 'disconnected');

  const go = (tab: NavTab, platform?: PlatformId) => {
    navigate(tab, platform ? { platform } : undefined);
    setDrawerOpen(false);
  };

  const navBtnCls = (active: boolean) =>
    `flex w-full items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-xs font-bold transition ${
      active
        ? 'bg-gradient-to-l from-emerald-500/22 to-teal-500/14 text-emerald-950 ring-1 ring-emerald-400/50 dark:text-white'
        : 'text-slate-700 hover:bg-emerald-500/10 hover:text-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/40 dark:text-slate-100 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-100'
    }`;

  const renderSidebarBody = () => (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="min-h-0 flex-1 overflow-y-auto pl-1">
        {/* Bilingual Brand Header */}
        <div className="flex items-center justify-between gap-2 px-1.5 py-1.5">
          <div className="flex min-w-0 items-center gap-3">
            <AppBrandLogo className="h-10 w-10 shrink-0 rounded-2xl shadow-lg shadow-emerald-950/35 ring-1 ring-emerald-400/50" />
            <div className="min-w-0">
              <h1 className="font-heading truncate text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                مجمع المنصات
              </h1>
              <p className="truncate text-[11px] font-extrabold tracking-wide text-emerald-600 dark:text-emerald-400">
                Mujamma Al-Minasat
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="إغلاق القائمة"
            className="emerald-surface-btn rounded-xl p-1.5 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={() => {
            openNewPostModal();
            setDrawerOpen(false);
          }}
          className="studio-gradient-btn mt-4 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold"
        >
          <PlusCircle className="h-4 w-4" />
          <span>إنشاء منشور جديد</span>
        </button>
        <button
          type="button"
          onClick={() => go('publisher')}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/12 px-4 py-2 text-xs font-extrabold text-emerald-700 transition hover:bg-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/40 dark:text-emerald-200"
        >
          <Send className="h-3.5 w-3.5" />
          <span>إنشاء ونشر موحد</span>
        </button>

        {/* Core Navigation */}
        <div className="mt-5 space-y-1">
          <p className="px-2 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-600/80 dark:text-emerald-300/80">
            الإدارة المركزية
          </p>
          <button type="button" onClick={() => go('summary')} className={navBtnCls(activeTab === 'summary')}>
            <span className="flex items-center gap-2.5">
              <LayoutDashboard className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
              <span>ملخص شامل</span>
            </span>
            {failedCount > 0 && (
              <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-extrabold text-rose-600 dark:text-rose-300">
                {failedCount} تنبيه
              </span>
            )}
          </button>
          <button type="button" onClick={() => go('analytics')} className={navBtnCls(activeTab === 'analytics')}>
            <span className="flex items-center gap-2.5">
              <BarChart3 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
              <span>التحليلات</span>
            </span>
          </button>
          <button type="button" onClick={() => go('inbox')} className={navBtnCls(activeTab === 'inbox')}>
            <span className="flex items-center gap-2.5">
              <Inbox className="h-4 w-4 text-teal-500 dark:text-teal-400" />
              <span>صندوق الرسائل والتعليقات</span>
            </span>
            {unreadInboxCount > 0 && (
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-200">
                {unreadInboxCount}
              </span>
            )}
          </button>
          <button type="button" onClick={() => go('planning')} className={navBtnCls(activeTab === 'planning')}>
            <span className="flex items-center gap-2.5">
              <CalendarDays className="h-4 w-4 text-amber-500 dark:text-amber-400" />
              <span>التخطيط والجدولة</span>
            </span>
            {scheduledCount > 0 && (
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-200">
                {scheduledCount}
              </span>
            )}
          </button>
          <button type="button" onClick={() => go('publisher')} className={navBtnCls(activeTab === 'publisher')}>
            <span className="flex items-center gap-2.5">
              <Send className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
              <span>النشر الموحد</span>
            </span>
          </button>
        </div>

        {/* All Platforms */}
        <div className="mt-5 space-y-1">
          <p className="px-2 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-600/80 dark:text-emerald-300/80">
            المنصات والشبكات
          </p>
          {SIDEBAR_PLATFORMS.map((row) => {
            const active =
              (row.tab === 'youtube' && activeTab === 'youtube') ||
              (row.tab === 'meta' && activeTab === 'meta') ||
              (row.tab === 'platform' && activeTab === 'platform' && activePlatform === row.platform);
            const connected = isRowConnected(row.checkPlatforms);
            return (
              <button
                key={row.label}
                type="button"
                onClick={() => go(row.tab, row.platform)}
                className={navBtnCls(active)}
                title={`${row.label} (${PLATFORM_SPECS[row.platform].nameEn})`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <PlatformChip platform={row.platform} size="sm" />
                  <span className="truncate">{row.label}</span>
                </span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    connected
                      ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-200'
                      : 'border border-white/10 bg-slate-200/70 text-slate-600 dark:bg-[#16202a] dark:text-slate-300'
                  }`}
                >
                  {connected ? 'متصل' : '+ ربط'}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => go('websites')}
            className={navBtnCls(activeTab === 'websites')}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-600 text-white ring-1 ring-white/20">
                <Globe className="h-3.5 w-3.5" />
              </span>
              <span className="truncate">المواقع والمدونات وGoogle</span>
            </span>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                isRowConnected(['website', 'gbp'])
                  ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-200'
                  : 'border border-white/10 bg-slate-200/70 text-slate-600 dark:bg-[#16202a] dark:text-slate-300'
              }`}
            >
              {isRowConnected(['website', 'gbp']) ? 'متصل' : '+ ربط'}
            </span>
          </button>
        </div>

        {/* Growth, AI, Ads & Settings */}
        <div className="mt-5 space-y-1">
          <p className="px-2 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-600/80 dark:text-emerald-300/80">
            الاستوديو والنمو والإعدادات
          </p>
          <button type="button" onClick={() => go('ai_studio')} className={navBtnCls(activeTab === 'ai_studio')}>
            <span className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
              <span>الاستوديو الذكي والصور</span>
            </span>
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-200">
              AI
            </span>
          </button>
          <button type="button" onClick={() => go('smartlinks')} className={navBtnCls(activeTab === 'smartlinks')}>
            <span className="flex items-center gap-2.5">
              <Link2 className="h-4 w-4 text-teal-500 dark:text-teal-400" />
              <span>الروابط الذكية</span>
            </span>
          </button>
          <button type="button" onClick={() => go('ads')} className={navBtnCls(activeTab === 'ads')}>
            <span className="flex items-center gap-2.5">
              <Megaphone className="h-4 w-4 text-orange-500 dark:text-orange-400" />
              <span>مدير الإعلانات</span>
            </span>
          </button>
          <button type="button" onClick={() => go('connections')} className={navBtnCls(activeTab === 'connections')}>
            <span className="flex items-center gap-2.5">
              <Plug className="h-4 w-4 text-teal-500 dark:text-teal-400" />
              <span>ربط الحسابات</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => go('settings')}
            className={`${navBtnCls(activeTab === 'settings')} border border-emerald-500/25`}
          >
            <span className="flex items-center gap-2.5">
              <Settings className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
              <span>الإعدادات الكاملة</span>
            </span>
            <span className="rounded-full bg-emerald-500/18 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-200">
              الكل
            </span>
          </button>
        </div>
      </div>

      {/* Bottom Connection Summary */}
      <div className="glass-panel space-y-1.5 rounded-2xl p-3">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-slate-700 dark:text-slate-100">القنوات النشطة</span>
          <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-200">
            {activeAccount.connectedPlatforms.length} / 14
          </span>
        </div>
        <div className="flex items-center justify-between text-[11px] font-bold">
          <span className="text-slate-500 dark:text-slate-300">الروابط المضافة</span>
          <span className="rounded-full bg-teal-500/18 px-2 py-0.5 text-[10px] font-extrabold text-teal-700 dark:text-teal-200">
            {platformLinks.length} رابط
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-slate-200/60 pt-1.5 text-[10px] font-bold dark:border-white/10">
          <span className="truncate text-slate-600 dark:text-slate-300" dir={authUser ? 'ltr' : 'rtl'}>
            {authUser ? authUser.email : 'مساحة زائر معزولة'}
          </span>
          <span className="shrink-0 rounded-full bg-slate-200/80 px-1.5 py-0.5 text-[9px] font-extrabold text-slate-700 dark:bg-[#0f172a] dark:text-emerald-200">
            v{schemaVersion}
          </span>
        </div>
      </div>
    </div>
  );

  const mobileBottomItems: { id: NavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'summary', label: 'الملخص', icon: <LayoutDashboard className="h-5 w-5" /> },
    { id: 'inbox', label: 'الرسائل', icon: <Inbox className="h-5 w-5" />, badge: unreadInboxCount },
    { id: 'publisher', label: 'النشر', icon: <PlusCircle className="h-5 w-5" /> },
    { id: 'analytics', label: 'التحليلات', icon: <BarChart3 className="h-5 w-5" /> },
    { id: 'settings', label: 'الإعدادات', icon: <Settings className="h-5 w-5" /> },
  ];

  return (
    <div className="min-h-screen pb-20 lg:flex lg:pb-0">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-72 lg:shrink-0 lg:flex-col lg:border-l lg:border-slate-200/70 lg:bg-white/85 lg:p-4 lg:backdrop-blur-2xl dark:lg:border-white/10 dark:lg:bg-[#0f172a]/95">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-950/65 backdrop-blur-sm lg:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            className="h-full w-80 max-w-[85vw] border-l border-slate-200 bg-white p-4 shadow-2xl dark:border-white/10 dark:bg-[#0f172a]"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarBody()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Sticky Header */}
        <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 px-3 py-2.5 backdrop-blur-2xl sm:px-6 dark:border-white/10 dark:bg-[#0f172a]/90">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5">
            {/* Mobile Menu + Bilingual Brand */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="فتح القائمة"
                className="emerald-surface-btn inline-flex h-9 w-9 items-center justify-center rounded-xl lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-2.5">
                <AppBrandLogo className="h-8 w-8 rounded-xl ring-1 ring-emerald-400/50 lg:hidden" />
                <div className="leading-tight">
                  <div className="flex items-center gap-2">
                    <span className="font-heading text-sm font-extrabold text-slate-900 dark:text-white">
                      مجمع المنصات
                    </span>
                    <span className="hidden text-slate-400 sm:inline">|</span>
                    <span className="hidden text-xs font-extrabold tracking-wide text-emerald-600 sm:inline dark:text-emerald-400">
                      Mujamma Al-Minasat
                    </span>
                  </div>
                  <span className="block text-[10px] font-bold tracking-wide text-emerald-600 sm:hidden dark:text-emerald-400">
                    Mujamma Al-Minasat
                  </span>
                </div>
              </div>
            </div>

            {/* Workspace Dropdown + Locked Live Status Badge */}
            <div className="flex flex-1 flex-wrap items-center justify-start gap-2 sm:flex-initial">
              <WorkspaceMenuDropdown
                refreshLabel="تحديث الـ 23 منصة"
                onRefresh={() => void reloadPrivateDataFromDisk()}
              />

              <div
                aria-label="حالة التشغيل الحقيقي"
                className="hidden items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/12 px-3 py-1.5 text-[11px] font-extrabold text-emerald-700 sm:inline-flex dark:text-emerald-200"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                <Radio className="h-3.5 w-3.5" />
                <span>متصل • وضع حقيقي</span>
              </div>
            </div>

            {/* Right Controls: Quick Post, Theme, Settings, Gmail Sign-In */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openNewPostModal()}
                className="inline-flex h-9 items-center gap-1.5 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 px-3 text-xs font-extrabold text-emerald-700 transition hover:bg-emerald-500/24 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/40 dark:text-emerald-200"
              >
                <PlusCircle className="h-4 w-4" />
                <span className="hidden sm:inline">إنشاء منشور جديد</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
                className="emerald-surface-btn inline-flex h-9 items-center gap-1.5 rounded-2xl px-3 text-xs font-bold shadow-sm"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-emerald-600" />}
                <span className="hidden xl:inline">{theme === 'dark' ? 'فاتح' : 'داكن'}</span>
              </button>

              <button
                type="button"
                onClick={() => go('settings')}
                aria-label="الإعدادات"
                className={`inline-flex h-9 items-center gap-1.5 rounded-2xl border px-3 text-xs font-bold shadow-sm transition ${
                  activeTab === 'settings'
                    ? 'emerald-surface-btn-active'
                    : 'emerald-surface-btn'
                }`}
              >
                <Settings className="h-4 w-4" />
                <span className="hidden md:inline">الإعدادات</span>
              </button>

              {/* Sign-In / Signed-in Gmail Pill */}
              {authUser ? (
                <button
                  type="button"
                  onClick={() => setSignInModalOpen(true)}
                  className="inline-flex h-9 items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/14 px-2.5 text-xs font-extrabold text-slate-900 transition hover:bg-emerald-500/22 dark:text-white"
                  title={authUser.email}
                >
                  {authUser.avatarUrl ? (
                    <img src={authUser.avatarUrl} alt={authUser.name} className="h-6 w-6 rounded-full object-cover" />
                  ) : (
                    <GmailGlyph className="h-4 w-4 shrink-0" />
                  )}
                  <span className="hidden max-w-[110px] truncate sm:inline">{authUser.name}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setSignInModalOpen(true)}
                  className="studio-gradient-btn inline-flex h-9 items-center gap-1.5 rounded-2xl px-3.5 text-xs font-extrabold"
                >
                  <LogIn className="h-4 w-4" />
                  <span>تسجيل الدخول</span>
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-5 sm:px-6 sm:py-7">
          <QuickActionsBar
            refreshLabel="تحديث الـ 23 منصة"
            onRefresh={() => void reloadPrivateDataFromDisk()}
          />
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="شريط التنقل للجوال"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-slate-200/80 bg-white/95 px-1 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] backdrop-blur-2xl lg:hidden dark:border-white/10 dark:bg-[#0f172a]/95"
      >
        {mobileBottomItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => go(item.id)}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-xl py-1 text-[11px] font-bold transition ${
                active ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-300'
              }`}
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="absolute right-3 top-0.5 rounded-full bg-emerald-500 px-1.5 text-[9px] font-extrabold text-white">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};
