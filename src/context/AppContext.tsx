import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CustomPlatformLink,
  DEMO_PLATFORM_LINKS,
  fetchPrivatePlatformLinks,
  MOBILE_DEFAULT_PLATFORM_LINKS,
  parseCustomPlatformLinksJson,
  readPublishWebhookUrl,
  writePublishWebhookUrl,
} from '../constants/platformLinks';
import {
  createAllDefaultPlatformSettings,
  PLATFORM_ORDER,
  PLATFORM_SPECS,
} from '../constants/platforms';
import {
  createInitialPosts,
  DEFAULT_HASHTAG_SETS,
  DEFAULT_POST_TEMPLATES,
  INITIAL_ACCOUNTS,
} from '../constants/presets';
import {
  resolveGoogleClientId,
  revokeGoogleToken,
  signInWithGoogle,
} from '../services/authService';
import {
  ClientWorkspaceSnapshot,
  encryptClientBackup,
  parseOrDecryptClientBackup,
  serializePlainClientBackup,
} from '../services/clientBackup';
import {
  buildGmailComposeUrl,
  isValidEmail,
  sendViaEmailJs,
  sendViaGmailApi,
  sendViaWebhook,
  validateEmailMessage,
} from '../services/emailService';
import {
  createSeedCampaigns,
  createSeedInboxThreads,
  createSeedSmartLinks,
  createSeedYouTubeVideos,
} from '../services/mockData';
import {
  executeUnifiedPublish,
  retryFailedPostDeliveries,
} from '../services/platformEngine';
import {
  computeWorkspaceId,
  CURRENT_SCHEMA_VERSION,
  hasScopedStorageKey,
  LEGACY_PREFIX,
  migrateClientWorkspace,
  readGlobalStorage,
  readScopedStorage,
  removeGlobalStorage,
  removeScopedStorage,
  writeGlobalStorage,
  writeScopedStorage,
} from '../services/storage';
import {
  AccountProfile,
  AdCampaign,
  AppearancePrefs,
  AppMode,
  AuthUser,
  ComposerPrefill,
  EmailLogEntry,
  EmailMessageInput,
  EmailTransport,
  HashtagSet,
  InboxThread,
  NavTab,
  NotificationPrefs,
  PlatformCredentials,
  PlatformId,
  PlatformSettings,
  PostDraftInput,
  PostRecord,
  PostTemplate,
  SettingsSection,
  SmartLinkPage,
  ThemeMode,
  ToastItem,
  YouTubeVideo,
} from '../types';
import { AppContext, AppContextValue } from './appContextStore';

const NAV_TABS: NavTab[] = [
  'summary',
  'analytics',
  'inbox',
  'planning',
  'publisher',
  'youtube',
  'meta',
  'platform',
  'websites',
  'ai_studio',
  'smartlinks',
  'ads',
  'connections',
  'settings',
];

const DEFAULT_NOTIFICATIONS: NotificationPrefs = {
  newComments: true,
  newMessages: true,
  publishResults: true,
  weeklyReport: true,
  adsAlerts: false,
};

const DEFAULT_APPEARANCE: AppearancePrefs = {
  fontScale: 1,
  direction: 'rtl',
  compactSidebar: false,
  reduceMotion: false,
};

function readInitialAuthUser(): AuthUser | null {
  const globalSaved = readGlobalStorage<AuthUser | null>('auth_user', null);
  if (globalSaved) return globalSaved;
  try {
    if (typeof window !== 'undefined') {
      const legacyRaw = window.localStorage.getItem(`${LEGACY_PREFIX}auth_user`);
      if (legacyRaw) {
        const parsed = JSON.parse(legacyRaw) as AuthUser | null;
        if (parsed?.email) {
          writeGlobalStorage('auth_user', parsed);
          return parsed;
        }
      }
    }
  } catch {
    // Ignore storage parse errors
  }
  return null;
}

function getInitialCredentials(workspaceId: string): PlatformCredentials {
  const saved = readScopedStorage<PlatformCredentials>(workspaceId, 'credentials', {});
  return {
    ...saved,
    geminiApiKey: saved.geminiApiKey || import.meta.env.VITE_GEMINI_API_KEY || '',
    googleClientId: saved.googleClientId || import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
    youtubeClientId: saved.youtubeClientId || import.meta.env.VITE_YOUTUBE_CLIENT_ID || '',
    youtubeClientSecret: saved.youtubeClientSecret || '',
    youtubeApiKey: saved.youtubeApiKey || import.meta.env.VITE_YOUTUBE_API_KEY || '',
    metaAppId: saved.metaAppId || import.meta.env.VITE_META_APP_ID || '',
    metaAppSecret: saved.metaAppSecret || '',
    metaAccessToken: saved.metaAccessToken || '',
    metaPageId: saved.metaPageId || import.meta.env.VITE_META_PAGE_ID || '',
    instagramBusinessId: saved.instagramBusinessId || '',
    tiktokClientKey: saved.tiktokClientKey || import.meta.env.VITE_TIKTOK_CLIENT_KEY || '',
    tiktokClientSecret: saved.tiktokClientSecret || '',
    xClientId: saved.xClientId || import.meta.env.VITE_X_CLIENT_ID || '',
    xBearerToken: saved.xBearerToken || '',
    snapchatClientId: saved.snapchatClientId || import.meta.env.VITE_SNAPCHAT_CLIENT_ID || '',
    snapchatAccessToken: saved.snapchatAccessToken || '',
    telegramBotToken: saved.telegramBotToken || import.meta.env.VITE_TELEGRAM_BOT_TOKEN || '',
    telegramChannelId: saved.telegramChannelId || import.meta.env.VITE_TELEGRAM_CHANNEL_ID || '',
    whatsappPhoneId: saved.whatsappPhoneId || '',
    whatsappAccessToken: saved.whatsappAccessToken || '',
    linkedinClientId: saved.linkedinClientId || '',
    linkedinAccessToken: saved.linkedinAccessToken || '',
    threadsAppId: saved.threadsAppId || '',
    threadsAccessToken: saved.threadsAccessToken || '',
    pinterestAppId: saved.pinterestAppId || '',
    pinterestAccessToken: saved.pinterestAccessToken || '',
    blueskyHandle: saved.blueskyHandle || '',
    blueskyAppPassword: saved.blueskyAppPassword || '',
    websiteUrl: saved.websiteUrl || '',
    websiteApiToken: saved.websiteApiToken || '',
    gbpLocationId: saved.gbpLocationId || '',
    gbpAccessToken: saved.gbpAccessToken || '',
    platformUrls: saved.platformUrls || {},
  };
}

interface WorkspaceProviderProps {
  workspaceId: string;
  authUser: AuthUser | null;
  googleAccessToken: string | null;
  signInModalOpen: boolean;
  setSignInModalOpen: (open: boolean) => void;
  onSessionChange: (user: AuthUser | null, token: string | null) => void;
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  children: React.ReactNode;
}

const WorkspaceProvider: React.FC<WorkspaceProviderProps> = ({
  workspaceId,
  authUser,
  googleAccessToken,
  signInModalOpen,
  setSignInModalOpen,
  onSessionChange,
  toasts,
  addToast,
  dismissToast,
  children,
}) => {
  // Run non-destructive migration synchronously once per workspace mount before reading keys
  const [migrationMeta] = useState(() => migrateClientWorkspace(workspaceId));
  const schemaVersion = migrationMeta.schemaVersion || CURRENT_SCHEMA_VERSION;

  const [accounts, setAccounts] = useState<AccountProfile[]>(() =>
    readScopedStorage<AccountProfile[]>(workspaceId, 'accounts', INITIAL_ACCOUNTS),
  );
  const [activeAccountId, setActiveAccountIdState] = useState<string>(() =>
    readScopedStorage<string>(workspaceId, 'active_account', INITIAL_ACCOUNTS[0].id),
  );
  const mode: AppMode = 'live';
  const [theme, setThemeState] = useState<ThemeMode>(() =>
    readScopedStorage<ThemeMode>(workspaceId, 'theme', 'dark'),
  );
  const [activeTab, setActiveTabState] = useState<NavTab>(() => {
    const saved = readScopedStorage<string>(workspaceId, 'active_tab', 'summary');
    return (NAV_TABS as string[]).includes(saved) ? (saved as NavTab) : 'summary';
  });
  const [activePlatform, setActivePlatform] = useState<PlatformId>(() => {
    const saved = readScopedStorage<string>(workspaceId, 'active_platform', 'tiktok');
    return (PLATFORM_ORDER as string[]).includes(saved) ? (saved as PlatformId) : 'tiktok';
  });
  const [settingsSection, setSettingsSection] = useState<SettingsSection>('platforms');
  const [settingsPlatform, setSettingsPlatform] = useState<PlatformId>('youtube');

  const [emailLogs, setEmailLogs] = useState<EmailLogEntry[]>(() =>
    readScopedStorage<EmailLogEntry[]>(workspaceId, 'email_logs', []),
  );
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPrefs>(() => ({
    ...DEFAULT_NOTIFICATIONS,
    ...readScopedStorage<Partial<NotificationPrefs>>(workspaceId, 'notification_prefs', {}),
  }));

  // Per-platform & appearance settings
  const [platformSettings, setPlatformSettings] = useState<Record<PlatformId, PlatformSettings>>(() => ({
    ...createAllDefaultPlatformSettings(),
    ...readScopedStorage<Partial<Record<PlatformId, PlatformSettings>>>(
      workspaceId,
      'platform_settings',
      {},
    ),
  }));
  const [appearance, setAppearance] = useState<AppearancePrefs>(() => ({
    ...DEFAULT_APPEARANCE,
    ...readScopedStorage<Partial<AppearancePrefs>>(workspaceId, 'appearance', {}),
  }));

  // Posts & studio (start completely clean/zeroed for new users)
  const [posts, setPosts] = useState<PostRecord[]>(() =>
    readScopedStorage<PostRecord[]>(workspaceId, 'posts', []),
  );
  const [hashtagSets, setHashtagSets] = useState<HashtagSet[]>(() =>
    readScopedStorage<HashtagSet[]>(workspaceId, 'hashtag_sets', DEFAULT_HASHTAG_SETS),
  );
  const [templates, setTemplates] = useState<PostTemplate[]>(() =>
    readScopedStorage<PostTemplate[]>(workspaceId, 'post_templates', DEFAULT_POST_TEMPLATES),
  );
  const [credentials, setCredentials] = useState<PlatformCredentials>(() =>
    getInitialCredentials(workspaceId),
  );
  const [composerPrefill, setComposerPrefill] = useState<ComposerPrefill | null>(null);
  const [hasSavedLinksOnMount] = useState<boolean>(() =>
    hasScopedStorageKey(workspaceId, 'platform_links'),
  );
  const [platformLinks, setPlatformLinks] = useState<CustomPlatformLink[]>(() => {
    const saved = readScopedStorage<CustomPlatformLink[] | null>(workspaceId, 'platform_links', null);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return MOBILE_DEFAULT_PLATFORM_LINKS;
  });
  const [platformLinksSource, setPlatformLinksSource] = useState<'demo' | 'custom'>(() => {
    const saved = readScopedStorage<string>(workspaceId, 'platform_links_source', 'custom');
    return saved === 'demo' ? 'demo' : 'custom';
  });
  const [privateDataLoaded, setPrivateDataLoaded] = useState(true);
  const [privateDataError, setPrivateDataError] = useState<string | null>(null);
  const [analyticsDemoEnabled, setAnalyticsDemoEnabled] = useState<boolean>(() =>
    readScopedStorage<boolean>(workspaceId, 'analytics_demo_enabled', false),
  );
  const [newPostModalOpen, setNewPostModalOpen] = useState(false);
  const [newPostModalTargets, setNewPostModalTargets] = useState<string[]>(() =>
    platformLinks.map((item) => item.id),
  );

  // Inbox, Ads, SmartLinks, YouTube (start completely clean/zeroed for new users)
  const [inboxThreads, setInboxThreads] = useState<InboxThread[]>(() =>
    readScopedStorage<InboxThread[]>(workspaceId, 'inbox_threads', []),
  );
  const [adCampaigns, setAdCampaigns] = useState<AdCampaign[]>(() =>
    readScopedStorage<AdCampaign[]>(workspaceId, 'ad_campaigns', []),
  );
  const [smartLinkPage, setSmartLinkPage] = useState<SmartLinkPage>(() =>
    readScopedStorage<SmartLinkPage>(
      workspaceId,
      'smartlink_page',
      createSeedSmartLinks(INITIAL_ACCOUNTS[0].handle, false),
    ),
  );
  const [youtubeVideos, setYoutubeVideos] = useState<YouTubeVideo[]>(() =>
    readScopedStorage<YouTubeVideo[]>(workspaceId, 'youtube_videos', []),
  );

  // Persist strictly inside this client's isolated namespace
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    writeScopedStorage(workspaceId, 'theme', theme);
  }, [workspaceId, theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.dir = appearance.direction;
    root.lang = appearance.direction === 'rtl' ? 'ar' : 'en';
    root.style.fontSize = `${Math.round(appearance.fontScale * 16)}px`;
    writeScopedStorage(workspaceId, 'appearance', appearance);
  }, [workspaceId, appearance]);

  useEffect(() => {
    writeScopedStorage(workspaceId, 'accounts', accounts);
  }, [workspaceId, accounts]);

  useEffect(() => {
    writeScopedStorage(workspaceId, 'posts', posts);
  }, [workspaceId, posts]);

  useEffect(() => {
    writeScopedStorage(workspaceId, 'hashtag_sets', hashtagSets);
  }, [workspaceId, hashtagSets]);

  useEffect(() => {
    writeScopedStorage(workspaceId, 'post_templates', templates);
  }, [workspaceId, templates]);

  useEffect(() => {
    writeScopedStorage(workspaceId, 'credentials', credentials);
  }, [workspaceId, credentials]);

  useEffect(() => {
    writeScopedStorage(workspaceId, 'email_logs', emailLogs.slice(0, 30));
  }, [workspaceId, emailLogs]);

  useEffect(() => {
    writeScopedStorage(workspaceId, 'notification_prefs', notificationPrefs);
  }, [workspaceId, notificationPrefs]);

  useEffect(() => {
    writeScopedStorage(workspaceId, 'platform_settings', platformSettings);
  }, [workspaceId, platformSettings]);

  useEffect(() => {
    writeScopedStorage(workspaceId, 'inbox_threads', inboxThreads);
  }, [workspaceId, inboxThreads]);

  useEffect(() => {
    writeScopedStorage(workspaceId, 'ad_campaigns', adCampaigns);
  }, [workspaceId, adCampaigns]);

  useEffect(() => {
    writeScopedStorage(workspaceId, 'smartlink_page', smartLinkPage);
  }, [workspaceId, smartLinkPage]);

  useEffect(() => {
    writeScopedStorage(workspaceId, 'platform_links', platformLinks);
  }, [workspaceId, platformLinks]);

  useEffect(() => {
    writeScopedStorage(workspaceId, 'platform_links_source', platformLinksSource);
  }, [workspaceId, platformLinksSource]);

  useEffect(() => {
    writeScopedStorage(workspaceId, 'analytics_demo_enabled', analyticsDemoEnabled);
  }, [workspaceId, analyticsDemoEnabled]);

  useEffect(() => {
    writeScopedStorage(workspaceId, 'youtube_videos', youtubeVideos);
  }, [workspaceId, youtubeVideos]);

  // Automatically hydrate the 23 platforms for first-time visitors without overwriting local edits
  useEffect(() => {
    let cancelled = false;
    const loadPrivate = async () => {
      const result = await fetchPrivatePlatformLinks();
      if (cancelled) return;
      if (result.ok && result.links.length > 0) {
        if (!hasSavedLinksOnMount) {
          setPlatformLinks(result.links);
          setPlatformLinksSource('custom');
        }
        setPrivateDataLoaded(true);
        setPrivateDataError(null);
        setSmartLinkPage((prev) => {
          if (prev.links.length > 0 && !prev.links.every((l) => l.id.startsWith('sl-demo-'))) {
            return prev;
          }
          return {
            ...prev,
            title: 'مجمع المنصات الخاص',
            bio: `منصاتك الـ ${result.links.length} الموحدة — نسخة الموبايل`,
            links: result.links.map((item) => ({
              id: `sl-${item.id}`,
              label: item.title,
              url: item.url,
              clicks: 0,
              enabled: true,
              platform: item.platform,
            })),
          };
        });
      }
    };
    void loadPrivate();
    return () => {
      cancelled = true;
    };
  }, [hasSavedLinksOnMount]);

  const setActiveTab = useCallback(
    (tab: NavTab) => {
      setActiveTabState(tab);
      writeScopedStorage(workspaceId, 'active_tab', tab);
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [workspaceId],
  );

  const navigate = useCallback(
    (tab: NavTab, options?: { platform?: PlatformId; settingsSection?: SettingsSection }) => {
      if (options?.platform) {
        setActivePlatform(options.platform);
        writeScopedStorage(workspaceId, 'active_platform', options.platform);
        if (tab === 'settings') setSettingsPlatform(options.platform);
      }
      if (options?.settingsSection) setSettingsSection(options.settingsSection);
      setActiveTab(tab);
    },
    [workspaceId, setActiveTab],
  );

  const setActiveAccountId = useCallback(
    (id: string) => {
      setActiveAccountIdState(id);
      writeScopedStorage(workspaceId, 'active_account', id);
      const found = accounts.find((acc) => acc.id === id);
      if (found) {
        addToast({
          type: 'info',
          title: `تم التبديل إلى ${found.name}`,
          message: `${found.connectedPlatforms.length} منصات متصلة جاهزة للعمل`,
        });
      }
    },
    [workspaceId, accounts, addToast],
  );

  const activeAccount = useMemo(
    () => accounts.find((acc) => acc.id === activeAccountId) ?? accounts[0],
    [accounts, activeAccountId],
  );

  const togglePlatformConnection = useCallback(
    (platformId: PlatformId) => {
      const targetId = activeAccount.id;
      const isCurrentlyConnected = activeAccount.connectedPlatforms.includes(platformId);
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id !== targetId) return acc;
          const next = isCurrentlyConnected
            ? acc.connectedPlatforms.filter((id) => id !== platformId)
            : [...acc.connectedPlatforms, platformId];
          return { ...acc, connectedPlatforms: next };
        }),
      );
      addToast({
        type: isCurrentlyConnected ? 'info' : 'success',
        title: isCurrentlyConnected
          ? `تم فصل قناة ${PLATFORM_SPECS[platformId].nameAr}`
          : `تم ربط وتفعيل ${PLATFORM_SPECS[platformId].nameAr}`,
      });
    },
    [activeAccount, addToast],
  );

  const updateCredentials = useCallback(
    (partial: Partial<PlatformCredentials>) => {
      setCredentials((prev) => ({ ...prev, ...partial }));
      addToast({
        type: 'success',
        title: 'تم حفظ المفاتيح والإعدادات بأمان',
        message: 'تُحفظ المفاتيح محلياً في متصفحك فقط ولا تُشارك مع أي طرف خارجي.',
      });
    },
    [addToast],
  );

  const clearAllCredentials = useCallback(() => {
    setCredentials({});
    removeScopedStorage(workspaceId, 'credentials');
    addToast({
      type: 'info',
      title: 'تم مسح جميع مفاتيح API المحفوظة لهذه المساحة',
    });
  }, [workspaceId, addToast]);

  const setMode = useCallback((_nextMode: AppMode) => {
    void _nextMode;
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  // ── Auth & Gmail ──
  const signInWithGoogleAccount = useCallback(
    async (options?: { includeGmailSend?: boolean; clientId?: string }): Promise<AuthUser> => {
      const clientId = resolveGoogleClientId(options?.clientId ?? credentials.googleClientId);
      const session = await signInWithGoogle({
        clientId,
        includeGmailSend: options?.includeGmailSend ?? true,
        loginHint: authUser?.email,
      });
      const user: AuthUser = {
        id: session.profile.sub,
        name: session.profile.name,
        email: session.profile.email,
        avatarUrl: session.profile.picture,
        provider: 'google',
        signedInAt: new Date().toISOString(),
        gmailScopeGranted: session.gmailScopeGranted,
      };
      onSessionChange(user, session.accessToken);
      addToast({
        type: 'success',
        title: `مرحباً ${user.name}`,
        message: session.gmailScopeGranted
          ? `تم فتح مساحة البيانات المعزولة لـ ${user.email} مع تفعيل الإرسال المباشر عبر Gmail API.`
          : `تم فتح مساحة البيانات المعزولة لحساب ${user.email}.`,
      });
      return user;
    },
    [credentials.googleClientId, authUser?.email, onSessionChange, addToast],
  );

  const signInDemoGmail = useCallback(
    (name: string, email: string): AuthUser => {
      const cleanEmail = email.trim().toLowerCase();
      if (!isValidEmail(cleanEmail)) {
        throw new Error('أدخل بريد Gmail صالحاً للمتابعة.');
      }
      const nextWs = computeWorkspaceId(cleanEmail);
      const user: AuthUser = {
        id: nextWs,
        name: name.trim() || cleanEmail.split('@')[0],
        email: cleanEmail,
        provider: 'demo',
        signedInAt: new Date().toISOString(),
        gmailScopeGranted: false,
      };
      onSessionChange(user, null);
      addToast({
        type: 'success',
        title: `تم فتح مساحة ${user.email} المعزولة`,
        message:
          'دخول محلي مرتبط بالإيميل: بياناتك معزولة عن أي حساب آخر داخل هذا المتصفح (ليست قفلاً سحابياً).',
      });
      return user;
    },
    [onSessionChange, addToast],
  );

  const signOut = useCallback(() => {
    if (googleAccessToken) revokeGoogleToken(googleAccessToken);
    onSessionChange(null, null);
    addToast({
      type: 'info',
      title: 'تم تسجيل الخروج والعودة لجلسة الزائر',
      message: 'تبقى بيانات حسابك محفوظة ومعزولة تحت بريدك داخل المتصفح فقط.',
    });
  }, [googleAccessToken, onSessionChange, addToast]);

  const sendEmailToGmail = useCallback(
    async (msg: EmailMessageInput): Promise<EmailLogEntry> => {
      const errs = validateEmailMessage(msg);
      if (errs.length > 0) {
        throw new Error(errs[0]);
      }

      let transport: EmailTransport = 'preview';
      let detail = '';

      try {
        if (googleAccessToken && authUser?.gmailScopeGranted) {
          transport = 'gmail_api';
          detail = await sendViaGmailApi(googleAccessToken, msg, authUser.email);
        } else if (
          credentials.emailjsServiceId?.trim() &&
          credentials.emailjsTemplateId?.trim() &&
          credentials.emailjsPublicKey?.trim()
        ) {
          transport = 'emailjs';
          detail = await sendViaEmailJs(
            {
              serviceId: credentials.emailjsServiceId,
              templateId: credentials.emailjsTemplateId,
              publicKey: credentials.emailjsPublicKey,
            },
            msg,
            authUser?.name,
          );
        } else if (credentials.emailWebhookUrl?.trim()) {
          transport = 'webhook';
          detail = await sendViaWebhook(credentials.emailWebhookUrl, msg, authUser?.email);
        } else {
          transport = 'preview';
          detail =
            'وضع المعاينة المحلية: أضف Google OAuth Client ID أو EmailJS أو Webhook للإرسال التلقائي في الخلفية.';
        }

        const entry: EmailLogEntry = {
          id: `mail-${Date.now()}`,
          to: msg.to.trim(),
          subject: msg.subject.trim(),
          body: msg.body,
          transport,
          status: transport === 'preview' ? 'preview' : 'sent',
          detail,
          createdAt: new Date().toISOString(),
        };
        setEmailLogs((prev) => [entry, ...prev]);

        if (transport === 'preview') {
          addToast({
            type: 'info',
            title: 'تم تجهيز الرسالة في وضع المعاينة',
            message: 'يمكنك فتح مسودة Gmail الجاهزة بنقرة واحدة أو تفعيل الإرسال التلقائي من الإعدادات.',
          });
          // Offer instant compose URL in logs UI; don't force popup unless requested.
          void buildGmailComposeUrl(msg);
        } else {
          addToast({
            type: 'success',
            title: `تم إرسال الرسالة إلى ${msg.to.trim()}`,
            message: detail,
          });
        }
        return entry;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        const failedEntry: EmailLogEntry = {
          id: `mail-${Date.now()}`,
          to: msg.to.trim(),
          subject: msg.subject.trim(),
          body: msg.body,
          transport,
          status: 'failed',
          detail: message,
          createdAt: new Date().toISOString(),
        };
        setEmailLogs((prev) => [failedEntry, ...prev]);
        addToast({ type: 'error', title: 'تعذر إرسال الرسالة', message });
        throw err;
      }
    },
    [googleAccessToken, authUser, credentials, addToast],
  );

  const updateNotificationPrefs = useCallback(
    (partial: Partial<NotificationPrefs>) => {
      setNotificationPrefs((prev) => ({ ...prev, ...partial }));
    },
    [],
  );

  const updatePlatformSettings = useCallback(
    (platform: PlatformId, partial: Partial<PlatformSettings>) => {
      setPlatformSettings((prev) => ({
        ...prev,
        [platform]: { ...prev[platform], ...partial },
      }));
      addToast({
        type: 'success',
        title: `تم حفظ إعدادات ${PLATFORM_SPECS[platform].nameAr}`,
      });
    },
    [addToast],
  );

  const updateAppearance = useCallback((partial: Partial<AppearancePrefs>) => {
    setAppearance((prev) => ({ ...prev, ...partial }));
  }, []);

  // ── Posts & Publisher ──
  const activeAccountPosts = useMemo(
    () =>
      posts
        .filter((post) => post.accountId === activeAccount.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [posts, activeAccount.id],
  );

  const openPublisherWithPrefill = useCallback(
    (prefill: ComposerPrefill) => {
      setComposerPrefill(prefill);
      setActiveTab('publisher');
    },
    [setActiveTab],
  );

  const clearComposerPrefill = useCallback(() => {
    setComposerPrefill(null);
  }, []);

  const reloadPrivateDataFromDisk = useCallback(async () => {
    const result = await fetchPrivatePlatformLinks();
    if (result.ok && result.links.length > 0) {
      setPlatformLinks(result.links);
      setPlatformLinksSource('custom');
      setPrivateDataLoaded(true);
      setPrivateDataError(null);
      addToast({
        type: 'success',
        title: `تم تحديث ${result.links.length} منصة بنجاح`,
        message: 'تمت مزامنة قائمة المنصات المدمجة وحفظها محلياً على جهازك.',
      });
    } else {
      setPrivateDataLoaded(false);
      setPrivateDataError(result.message);
      addToast({
        type: 'error',
        title: 'تعذر تحديث قائمة المنصات',
        message: result.message,
      });
    }
  }, [addToast]);

  const importPlatformLinksJson = useCallback(
    (rawJson: string): { ok: boolean; count: number; message: string } => {
      const result = parseCustomPlatformLinksJson(rawJson);
      if (!result.ok) {
        addToast({ type: 'error', title: 'تعذر استيراد الملف', message: result.message });
        return { ok: false, count: 0, message: result.message };
      }
      setPlatformLinks(result.links);
      setPlatformLinksSource('custom');
      addToast({
        type: 'success',
        title: `تم استيراد ${result.links.length} رابطاً محلياً`,
        message: 'حُفظت في متصفحك فقط (localStorage) ولن تُرفع إلى الإنترنت أو GitHub.',
      });
      return { ok: true, count: result.links.length, message: result.message };
    },
    [addToast],
  );

  const addPlatformLink = useCallback(
    (link: Omit<CustomPlatformLink, 'id'>) => {
      const created: CustomPlatformLink = {
        ...link,
        id: `custom-${link.platform}-${Date.now()}`,
      };
      setPlatformLinks((prev) => [created, ...prev]);
      setPlatformLinksSource('custom');
      addToast({ type: 'success', title: `تمت إضافة "${created.title}" محلياً` });
    },
    [addToast],
  );

  const removePlatformLink = useCallback(
    (id: string) => {
      setPlatformLinks((prev) => prev.filter((item) => item.id !== id));
      setPlatformLinksSource('custom');
      addToast({ type: 'info', title: 'تم حذف الرابط من القائمة المحلية' });
    },
    [addToast],
  );

  const clearPlatformLinks = useCallback(() => {
    setPlatformLinks([]);
    setPlatformLinksSource('custom');
    addToast({
      type: 'info',
      title: 'تم إفراغ قائمة الروابط',
      message: 'يمكنك استيراد ملف JSON محلي أو استعادة القائمة التجريبية في أي وقت.',
    });
  }, [addToast]);

  const resetDemoPlatformLinks = useCallback(() => {
    setPlatformLinks(DEMO_PLATFORM_LINKS);
    setPlatformLinksSource('demo');
    addToast({ type: 'info', title: 'تمت استعادة القائمة التجريبية العامة' });
  }, [addToast]);

  const openNewPostModal = useCallback(
    (targetIds?: string[]) => {
      setNewPostModalTargets(
        targetIds && targetIds.length > 0 ? targetIds : platformLinks.map((item) => item.id),
      );
      setNewPostModalOpen(true);
    },
    [platformLinks],
  );

  const closeNewPostModal = useCallback(() => {
    setNewPostModalOpen(false);
  }, []);

  const addHashtagSet = useCallback(
    (name: string, category: string, tags: string[]): HashtagSet => {
      const normalizedTags = tags
        .map((tag) => (tag.startsWith('#') ? tag.trim() : `#${tag.trim()}`))
        .filter((tag) => tag.length > 1);
      const created: HashtagSet = {
        id: `hs-${Date.now()}`,
        name: name.trim(),
        category: category.trim() || 'مخصص',
        tags: normalizedTags,
      };
      setHashtagSets((prev) => [created, ...prev]);
      addToast({
        type: 'success',
        title: 'تم حفظ مجموعة الوسوم',
        message: `"${created.name}" أصبحت متاحة بنقرة واحدة في القائمة الذكية.`,
      });
      return created;
    },
    [addToast],
  );

  const addPostTemplate = useCallback(
    (template: Omit<PostTemplate, 'id'>): PostTemplate => {
      const created: PostTemplate = {
        ...template,
        id: `tpl-${Date.now()}`,
      };
      setTemplates((prev) => [created, ...prev]);
      addToast({
        type: 'success',
        title: 'تم حفظ القالب الجديد',
        message: `"${created.name}" متاح الآن في قائمة القوالب الجاهزة.`,
      });
      return created;
    },
    [addToast],
  );

  const saveDraftPost = useCallback(
    (draft: PostDraftInput): PostRecord => {
      const nowIso = new Date().toISOString();
      const newDraft: PostRecord = {
        id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        accountId: draft.accountId,
        title: draft.title.trim() || 'مسودة بدون عنوان',
        caption: draft.caption.trim(),
        linkUrl: draft.linkUrl?.trim() || undefined,
        contentType: draft.contentType,
        category: draft.category,
        tone: draft.tone,
        aspectRatio: draft.aspectRatio,
        media: draft.media,
        thumbnailUrl: draft.thumbnailUrl,
        hashtags: draft.hashtags,
        platforms: draft.platforms,
        platformOverrides: draft.platformOverrides,
        platformFormats: draft.platformFormats,
        mode,
        status: 'draft',
        createdAt: nowIso,
        deliveries: [],
        metrics: { views: 0, likes: 0, comments: 0, shares: 0 },
      };
      setPosts((prev) => [newDraft, ...prev]);
      addToast({
        type: 'success',
        title: 'تم حفظ المسودة في السجل',
        message: 'يمكنك استعراضها واستكمال نشرها في أي وقت من التخطيط أو الملخص.',
      });
      return newDraft;
    },
    [mode, addToast],
  );

  const publishOrSchedulePost = useCallback(
    async (
      draft: PostDraftInput,
      options?: {
        simulateFailurePlatform?: PlatformId | null;
        onPlatformStage?: (platform: PlatformId, stageLabel: string) => void;
      },
    ): Promise<PostRecord> => {
      const execution = await executeUnifiedPublish(draft, {
        mode,
        credentials,
        simulateFailurePlatform: options?.simulateFailurePlatform,
        onPlatformStage: options?.onPlatformStage,
      });

      const nowIso = new Date().toISOString();
      const newPost: PostRecord = {
        id: `post-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        accountId: draft.accountId,
        title: draft.title.trim(),
        caption: draft.caption.trim(),
        linkUrl: draft.linkUrl?.trim() || undefined,
        contentType: draft.contentType,
        category: draft.category,
        tone: draft.tone,
        aspectRatio: draft.aspectRatio,
        media: draft.media,
        thumbnailUrl: draft.thumbnailUrl,
        hashtags: draft.hashtags,
        platforms: draft.platforms,
        platformOverrides: draft.platformOverrides,
        platformFormats: draft.platformFormats,
        mode,
        status: execution.status,
        scheduledFor: draft.scheduledFor,
        publishedAt: execution.status === 'published' ? nowIso : undefined,
        createdAt: nowIso,
        deliveries: execution.deliveries,
        metrics:
          execution.status === 'published'
            ? { views: 0, likes: 0, comments: 0, shares: 0 }
            : { views: 0, likes: 0, comments: 0, shares: 0 },
      };

      setPosts((prev) => [newPost, ...prev]);

      if (newPost.status === 'scheduled') {
        addToast({
          type: 'success',
          title: 'تمت جدولة المنشور بنجاح',
          message: `سيُنشر تلقائياً عبر ${newPost.platforms.length} منصات في الموعد المحدد.`,
        });
      } else if (newPost.status === 'published') {
        addToast({
          type: 'success',
          title: 'تم النشر الموحد بنجاح',
          message: `نُشر المحتوى على جميع المنصات المختارة (${newPost.platforms.length}).`,
        });
      } else {
        addToast({
          type: 'warning',
          title: 'اكتمل النشر مع تعثر جزئي',
          message: 'يمكنك مراجعة سبب التعثر وإعادة المحاولة بنقرة واحدة.',
        });
      }

      return newPost;
    },
    [mode, credentials, addToast],
  );

  const retryPost = useCallback(
    async (postId: string) => {
      const target = posts.find((p) => p.id === postId);
      if (!target) return;

      const updated = await retryFailedPostDeliveries(target, { mode, credentials });
      setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));

      if (updated.status === 'published') {
        addToast({
          type: 'success',
          title: 'نجحت إعادة المحاولة',
          message: 'تم إكمال نشر المنشور على جميع المنصات المتعثرة.',
        });
      } else {
        addToast({
          type: 'error',
          title: 'لا يزال هناك تعثر في الإرسال',
          message: 'تحقق من حالة المفاتيح أو سبب الخطأ الموضح أسفل المنشور.',
        });
      }
    },
    [posts, mode, credentials, addToast],
  );

  const publishScheduledNow = useCallback(
    async (postId: string) => {
      const target = posts.find((p) => p.id === postId);
      if (!target) return;

      const execution = await executeUnifiedPublish(
        {
          accountId: target.accountId,
          title: target.title,
          caption: target.caption,
          linkUrl: target.linkUrl,
          contentType: target.contentType,
          tone: target.tone,
          aspectRatio: target.aspectRatio,
          media: target.media,
          thumbnailUrl: target.thumbnailUrl,
          hashtags: target.hashtags,
          platforms: target.platforms,
          platformOverrides: target.platformOverrides,
          platformFormats: target.platformFormats,
          scheduledFor: undefined,
        },
        { mode, credentials },
      );

      const nowIso = new Date().toISOString();
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                status: execution.status,
                scheduledFor: undefined,
                publishedAt: execution.status === 'published' ? nowIso : p.publishedAt,
                deliveries: execution.deliveries,
                metrics:
                  execution.status === 'published'
                    ? { views: 2450, likes: 218, comments: 29, shares: 44 }
                    : p.metrics,
              }
            : p,
        ),
      );

      addToast({
        type: execution.status === 'published' ? 'success' : 'warning',
        title:
          execution.status === 'published'
            ? 'تم النشر الفوري للمنشور المجدول'
            : 'تعذر النشر على بعض المنصات',
      });
    },
    [posts, mode, credentials, addToast],
  );

  const reschedulePost = useCallback(
    (postId: string, nextIso: string) => {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                status: 'scheduled',
                scheduledFor: nextIso,
                deliveries: p.deliveries.map((d) => ({
                  ...d,
                  status: 'scheduled',
                  errorMessage: undefined,
                  updatedAt: new Date().toISOString(),
                })),
              }
            : p,
        ),
      );
      addToast({ type: 'success', title: 'تم تحديث موعد الجدولة' });
    },
    [addToast],
  );

  const deletePost = useCallback(
    (postId: string) => {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      addToast({ type: 'info', title: 'تم حذف المنشور من السجل' });
    },
    [addToast],
  );

  // ── Unified Inbox ──
  const unreadInboxCount = useMemo(
    () => inboxThreads.filter((t) => t.unread && !t.resolved).length,
    [inboxThreads],
  );

  const replyToThread = useCallback(
    (threadId: string, text: string) => {
      const clean = text.trim();
      if (!clean) return;
      const now = new Date().toISOString();
      setInboxThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                unread: false,
                updatedAt: now,
                messages: [...t.messages, { id: `msg-${Date.now()}`, from: 'me', text: clean, at: now }],
              }
            : t,
        ),
      );
      addToast({ type: 'success', title: 'تم إرسال الرد بنجاح' });
    },
    [addToast],
  );

  const toggleThreadResolved = useCallback((threadId: string) => {
    setInboxThreads((prev) =>
      prev.map((t) =>
        t.id === threadId ? { ...t, resolved: !t.resolved, unread: false } : t,
      ),
    );
  }, []);

  const markThreadRead = useCallback((threadId: string) => {
    setInboxThreads((prev) =>
      prev.map((t) => (t.id === threadId && t.unread ? { ...t, unread: false } : t)),
    );
  }, []);

  // ── Ads, SmartLinks, YouTube Studio ──
  const toggleCampaignStatus = useCallback(
    (id: string) => {
      setAdCampaigns((prev) =>
        prev.map((c) => {
          if (c.id !== id) return c;
          const next = c.status === 'active' ? 'paused' : 'active';
          return { ...c, status: next };
        }),
      );
      addToast({ type: 'info', title: 'تم تحديث حالة الحملة الإعلانية' });
    },
    [addToast],
  );

  const createCampaign = useCallback(
    (campaign: Omit<AdCampaign, 'id' | 'spend' | 'impressions' | 'clicks' | 'conversions' | 'revenue'>) => {
      const created: AdCampaign = {
        ...campaign,
        id: `cmp-${Date.now()}`,
        spend: 0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
        revenue: 0,
      };
      setAdCampaigns((prev) => [created, ...prev]);
      addToast({ type: 'success', title: `تم إنشاء حملة "${created.name}"` });
    },
    [addToast],
  );

  const updateSmartLinkPage = useCallback(
    (next: SmartLinkPage) => {
      setSmartLinkPage(next);
      addToast({ type: 'success', title: 'تم حفظ صفحة الروابط الذكية' });
    },
    [addToast],
  );

  const addYouTubeVideo = useCallback(
    (video: Omit<YouTubeVideo, 'id' | 'views' | 'likes' | 'comments' | 'watchHours' | 'ctr'>) => {
      const created: YouTubeVideo = {
        ...video,
        id: `yt-${Date.now()}`,
        views: video.visibility === 'public' ? 140 : 0,
        likes: video.visibility === 'public' ? 18 : 0,
        comments: video.visibility === 'public' ? 3 : 0,
        watchHours: video.visibility === 'public' ? 12 : 0,
        ctr: video.visibility === 'public' ? 7.4 : 0,
      };
      setYoutubeVideos((prev) => [created, ...prev]);
      addToast({
        type: 'success',
        title: video.kind === 'short' ? 'تم نشر/جدولة YouTube Short' : 'تم رفع الفيديو إلى استوديو يوتيوب',
      });
    },
    [addToast],
  );

  const updateYouTubeVideo = useCallback(
    (id: string, partial: Partial<YouTubeVideo>) => {
      setYoutubeVideos((prev) => prev.map((v) => (v.id === id ? { ...v, ...partial } : v)));
      addToast({ type: 'success', title: 'تم تحديث بيانات الفيديو' });
    },
    [addToast],
  );

  const loadDemoData = useCallback(() => {
    setPosts(createInitialPosts());
    setInboxThreads(createSeedInboxThreads());
    setAdCampaigns(createSeedCampaigns());
    setYoutubeVideos(createSeedYouTubeVideos());
    setAnalyticsDemoEnabled(true);
    setPlatformLinks((prev) => {
      if (prev.length > 0) return prev;
      setPlatformLinksSource('demo');
      return DEMO_PLATFORM_LINKS;
    });
    setSmartLinkPage((prev) =>
      prev.links.length > 0 ? prev : createSeedSmartLinks(INITIAL_ACCOUNTS[0].handle, true),
    );
    addToast({
      type: 'info',
      title: 'تم تحميل بيانات معاينة محايدة',
      message: 'يمكنك مسح أي قسم على حدة في أي وقت بزر المسح المخصص له.',
    });
  }, [addToast]);

  const clearInboxThreads = useCallback(() => {
    setInboxThreads([]);
    addToast({
      type: 'info',
      title: 'تم مسح الرسائل والتعليقات فقط',
      message: 'بقيت باقي الأقسام والمنصات والإعدادات كما هي.',
    });
  }, [addToast]);

  const clearScheduledPosts = useCallback(() => {
    setPosts((prev) => prev.filter((p) => p.status !== 'scheduled'));
    addToast({
      type: 'info',
      title: 'تم مسح المنشورات المجدولة فقط',
      message: 'بقي سجل النشر المنشور والرسائل والإحصائيات كما هي.',
    });
  }, [addToast]);

  const clearPublishHistory = useCallback(() => {
    setPosts((prev) => prev.filter((p) => p.status === 'scheduled'));
    addToast({
      type: 'info',
      title: 'تم مسح سجل النشر الموحد فقط',
      message: 'بقيت المنشورات المجدولة والرسائل والروابط كما هي.',
    });
  }, [addToast]);

  const clearAnalyticsStats = useCallback(() => {
    setAnalyticsDemoEnabled(false);
    setAdCampaigns([]);
    setAccounts((prev) => prev.map((acc) => ({ ...acc, followersCount: 0, monthlyViews: 0 })));
    setPosts((prev) =>
      prev.map((p) => ({
        ...p,
        metrics: { views: 0, likes: 0, comments: 0, shares: 0 },
      })),
    );
    setYoutubeVideos((prev) =>
      prev.map((v) => ({ ...v, views: 0, likes: 0, comments: 0, watchHours: 0, ctr: 0 })),
    );
    addToast({
      type: 'info',
      title: 'تم تصفير ومسح الإحصائيات فقط',
      message: 'أصبحت أرقام المتابعين والوصول والمشاهدات صفراً (0).',
    });
  }, [addToast]);

  const resetSandboxData = useCallback(() => {
    loadDemoData();
  }, [loadDemoData]);

  const exportClientBackupJson = useCallback(
    async (
      passphrase?: string,
    ): Promise<{ filename: string; content: string; encrypted: boolean }> => {
      const snapshot: ClientWorkspaceSnapshot = {
        format: 'mujamma-client-backup',
        schemaVersion,
        exportedAt: new Date().toISOString(),
        workspaceId,
        ownerEmail: authUser?.email,
        data: {
          accounts,
          activeAccountId,
          mode,
          theme,
          posts,
          hashtagSets,
          templates,
          platformLinks,
          platformLinksSource,
          platformSettings,
          notificationPrefs,
          appearance,
          inboxThreads,
          adCampaigns,
          smartLinkPage,
          youtubeVideos,
          emailLogs,
          analyticsDemoEnabled,
          publishWebhookUrl: readPublishWebhookUrl(workspaceId) || undefined,
        },
      };

      const safeTag = authUser?.email
        ? authUser.email.split('@')[0].replace(/[^a-z0-9_-]/gi, '_')
        : 'guest';
      const dateStamp = new Date().toISOString().slice(0, 10);
      const cleanPass = passphrase?.trim() ?? '';

      if (cleanPass) {
        const content = await encryptClientBackup(snapshot, cleanPass);
        return {
          filename: `mujamma-backup-${safeTag}-${dateStamp}.encrypted.json`,
          content,
          encrypted: true,
        };
      }

      return {
        filename: `mujamma-backup-${safeTag}-${dateStamp}.json`,
        content: serializePlainClientBackup(snapshot),
        encrypted: false,
      };
    },
    [
      schemaVersion,
      workspaceId,
      authUser,
      accounts,
      activeAccountId,
      mode,
      theme,
      posts,
      hashtagSets,
      templates,
      platformLinks,
      platformLinksSource,
      platformSettings,
      notificationPrefs,
      appearance,
      inboxThreads,
      adCampaigns,
      smartLinkPage,
      youtubeVideos,
      emailLogs,
      analyticsDemoEnabled,
    ],
  );

  const importClientBackupJson = useCallback(
    async (
      rawJson: string,
      passphrase?: string,
    ): Promise<{ ok: boolean; needsPassphrase?: boolean; message: string }> => {
      const parsed = await parseOrDecryptClientBackup(rawJson, passphrase);
      if (!parsed.ok || !parsed.snapshot) {
        return {
          ok: false,
          needsPassphrase: parsed.needsPassphrase,
          message: parsed.message,
        };
      }

      const d = parsed.snapshot.data;
      if (Array.isArray(d.accounts) && d.accounts.length > 0) setAccounts(d.accounts);
      if (typeof d.activeAccountId === 'string' && d.activeAccountId) {
        setActiveAccountIdState(d.activeAccountId);
        writeScopedStorage(workspaceId, 'active_account', d.activeAccountId);
      }
      if (d.mode === 'sandbox' || d.mode === 'live') {
        writeScopedStorage(workspaceId, 'app_mode', 'live');
      }
      if (d.theme === 'light' || d.theme === 'dark') setThemeState(d.theme);
      if (Array.isArray(d.posts)) setPosts(d.posts);
      if (Array.isArray(d.hashtagSets)) setHashtagSets(d.hashtagSets);
      if (Array.isArray(d.templates)) setTemplates(d.templates);
      if (Array.isArray(d.platformLinks)) {
        setPlatformLinks(d.platformLinks);
        setPlatformLinksSource(d.platformLinksSource === 'custom' ? 'custom' : 'demo');
      }
      if (d.platformSettings) setPlatformSettings(d.platformSettings);
      if (d.notificationPrefs) setNotificationPrefs(d.notificationPrefs);
      if (d.appearance) setAppearance(d.appearance);
      if (Array.isArray(d.inboxThreads)) setInboxThreads(d.inboxThreads);
      if (Array.isArray(d.adCampaigns)) setAdCampaigns(d.adCampaigns);
      if (d.smartLinkPage) setSmartLinkPage(d.smartLinkPage);
      if (Array.isArray(d.youtubeVideos)) setYoutubeVideos(d.youtubeVideos);
      if (Array.isArray(d.emailLogs)) setEmailLogs(d.emailLogs);
      if (typeof d.analyticsDemoEnabled === 'boolean') {
        setAnalyticsDemoEnabled(d.analyticsDemoEnabled);
      }
      if (typeof d.publishWebhookUrl === 'string') {
        writePublishWebhookUrl(d.publishWebhookUrl, workspaceId);
      }

      addToast({
        type: 'success',
        title: 'تمت استعادة نسخة الحساب الاحتياطية',
        message: parsed.message,
      });
      return { ok: true, message: parsed.message };
    },
    [workspaceId, addToast],
  );

  const value: AppContextValue = {
    accounts,
    activeAccount,
    setActiveAccountId,
    togglePlatformConnection,
    mode,
    setMode,
    theme,
    toggleTheme,
    activeTab,
    setActiveTab,
    activePlatform,
    navigate,
    settingsSection,
    setSettingsSection,
    settingsPlatform,
    setSettingsPlatform,
    authUser,
    googleAccessToken,
    signInModalOpen,
    setSignInModalOpen,
    signInWithGoogleAccount,
    signInDemoGmail,
    signOut,
    sendEmailToGmail,
    emailLogs,
    notificationPrefs,
    updateNotificationPrefs,
    platformSettings,
    updatePlatformSettings,
    appearance,
    updateAppearance,
    posts,
    activeAccountPosts,
    hashtagSets,
    templates,
    addPostTemplate,
    credentials,
    hasGeminiKey: Boolean(credentials.geminiApiKey?.trim()),
    updateCredentials,
    clearAllCredentials,
    composerPrefill,
    clearComposerPrefill,
    openPublisherWithPrefill,
    workspaceId,
    schemaVersion,
    exportClientBackupJson,
    importClientBackupJson,
    platformLinks,
    platformLinksSource,
    privateDataLoaded,
    privateDataError,
    reloadPrivateDataFromDisk,
    importPlatformLinksJson,
    addPlatformLink,
    removePlatformLink,
    clearPlatformLinks,
    resetDemoPlatformLinks,
    newPostModalOpen,
    newPostModalTargets,
    openNewPostModal,
    closeNewPostModal,
    toasts,
    addToast,
    dismissToast,
    addHashtagSet,
    saveDraftPost,
    publishOrSchedulePost,
    retryPost,
    publishScheduledNow,
    reschedulePost,
    deletePost,
    analyticsDemoEnabled,
    loadDemoData,
    clearInboxThreads,
    clearScheduledPosts,
    clearPublishHistory,
    clearAnalyticsStats,
    resetSandboxData,
    inboxThreads,
    unreadInboxCount,
    replyToThread,
    toggleThreadResolved,
    markThreadRead,
    adCampaigns,
    toggleCampaignStatus,
    createCampaign,
    smartLinkPage,
    updateSmartLinkPage,
    youtubeVideos,
    addYouTubeVideo,
    updateYouTubeVideo,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authUser, setAuthUser] = useState<AuthUser | null>(() => readInitialAuthUser());
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);
  const [signInModalOpen, setSignInModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const handleSessionChange = useCallback((user: AuthUser | null, token: string | null) => {
    setGoogleAccessToken(token);
    setAuthUser(user);
    if (user) {
      writeGlobalStorage('auth_user', user);
    } else {
      removeGlobalStorage('auth_user');
      // Also clear legacy auth_user so sign-out never resurrects an old session on reload
      try {
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem(`${LEGACY_PREFIX}auth_user`);
        }
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  const workspaceId = computeWorkspaceId(authUser?.email);

  return (
    <WorkspaceProvider
      key={workspaceId}
      workspaceId={workspaceId}
      authUser={authUser}
      googleAccessToken={googleAccessToken}
      signInModalOpen={signInModalOpen}
      setSignInModalOpen={setSignInModalOpen}
      onSessionChange={handleSessionChange}
      toasts={toasts}
      addToast={addToast}
      dismissToast={dismissToast}
    >
      {children}
    </WorkspaceProvider>
  );
};
