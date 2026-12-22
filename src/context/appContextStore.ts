import { createContext, useContext } from 'react';
import { CustomPlatformLink } from '../constants/platformLinks';
import {
  AccountProfile,
  AdCampaign,
  AppearancePrefs,
  AppMode,
  AuthUser,
  ComposerPrefill,
  EmailLogEntry,
  EmailMessageInput,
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

export interface AppContextValue {
  accounts: AccountProfile[];
  activeAccount: AccountProfile;
  setActiveAccountId: (id: string) => void;
  togglePlatformConnection: (platformId: PlatformId) => void;
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  /** Platform shown when activeTab === 'platform' (and preselected in Meta/Web workspaces). */
  activePlatform: PlatformId;
  navigate: (tab: NavTab, options?: { platform?: PlatformId; settingsSection?: SettingsSection }) => void;
  settingsSection: SettingsSection;
  setSettingsSection: (section: SettingsSection) => void;
  settingsPlatform: PlatformId;
  setSettingsPlatform: (platform: PlatformId) => void;

  // Auth & Gmail
  authUser: AuthUser | null;
  googleAccessToken: string | null;
  signInModalOpen: boolean;
  setSignInModalOpen: (open: boolean) => void;
  signInWithGoogleAccount: (options?: { includeGmailSend?: boolean; clientId?: string }) => Promise<AuthUser>;
  signInDemoGmail: (name: string, email: string) => AuthUser;
  signOut: () => void;
  sendEmailToGmail: (msg: EmailMessageInput) => Promise<EmailLogEntry>;
  emailLogs: EmailLogEntry[];
  notificationPrefs: NotificationPrefs;
  updateNotificationPrefs: (partial: Partial<NotificationPrefs>) => void;

  // Per-platform & appearance settings
  platformSettings: Record<PlatformId, PlatformSettings>;
  updatePlatformSettings: (platform: PlatformId, partial: Partial<PlatformSettings>) => void;
  appearance: AppearancePrefs;
  updateAppearance: (partial: Partial<AppearancePrefs>) => void;

  // Posts & templates
  posts: PostRecord[];
  activeAccountPosts: PostRecord[];
  hashtagSets: HashtagSet[];
  templates: PostTemplate[];
  addPostTemplate: (template: Omit<PostTemplate, 'id'>) => PostTemplate;
  credentials: PlatformCredentials;
  hasGeminiKey: boolean;
  updateCredentials: (partial: Partial<PlatformCredentials>) => void;
  clearAllCredentials: () => void;
  composerPrefill: ComposerPrefill | null;
  clearComposerPrefill: () => void;
  openPublisherWithPrefill: (prefill: ComposerPrefill) => void;
  workspaceId: string;
  schemaVersion: number;
  exportClientBackupJson: (passphrase?: string) => Promise<{
    filename: string;
    content: string;
    encrypted: boolean;
  }>;
  importClientBackupJson: (
    rawJson: string,
    passphrase?: string,
  ) => Promise<{ ok: boolean; needsPassphrase?: boolean; message: string }>;
  platformLinks: CustomPlatformLink[];
  platformLinksSource: 'demo' | 'custom';
  privateDataLoaded: boolean;
  privateDataError: string | null;
  reloadPrivateDataFromDisk: () => Promise<void>;
  importPlatformLinksJson: (rawJson: string) => { ok: boolean; count: number; message: string };
  addPlatformLink: (link: Omit<CustomPlatformLink, 'id'>) => void;
  removePlatformLink: (id: string) => void;
  clearPlatformLinks: () => void;
  resetDemoPlatformLinks: () => void;
  newPostModalOpen: boolean;
  newPostModalTargets: string[];
  openNewPostModal: (targetIds?: string[]) => void;
  closeNewPostModal: () => void;
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  addHashtagSet: (name: string, category: string, tags: string[]) => HashtagSet;
  saveDraftPost: (draft: PostDraftInput) => PostRecord;
  publishOrSchedulePost: (
    draft: PostDraftInput,
    options?: {
      simulateFailurePlatform?: PlatformId | null;
      onPlatformStage?: (platform: PlatformId, stageLabel: string) => void;
    },
  ) => Promise<PostRecord>;
  retryPost: (postId: string) => Promise<void>;
  publishScheduledNow: (postId: string) => Promise<void>;
  reschedulePost: (postId: string, nextIso: string) => void;
  deletePost: (postId: string) => void;
  analyticsDemoEnabled: boolean;
  loadDemoData: () => void;
  clearInboxThreads: () => void;
  clearScheduledPosts: () => void;
  clearPublishHistory: () => void;
  clearAnalyticsStats: () => void;
  resetSandboxData: () => void;

  // Unified Inbox
  inboxThreads: InboxThread[];
  unreadInboxCount: number;
  replyToThread: (threadId: string, text: string) => void;
  toggleThreadResolved: (threadId: string) => void;
  markThreadRead: (threadId: string) => void;

  // Ads, SmartLinks, YouTube Studio
  adCampaigns: AdCampaign[];
  toggleCampaignStatus: (id: string) => void;
  createCampaign: (campaign: Omit<AdCampaign, 'id' | 'spend' | 'impressions' | 'clicks' | 'conversions' | 'revenue'>) => void;
  smartLinkPage: SmartLinkPage;
  updateSmartLinkPage: (next: SmartLinkPage) => void;
  youtubeVideos: YouTubeVideo[];
  addYouTubeVideo: (video: Omit<YouTubeVideo, 'id' | 'views' | 'likes' | 'comments' | 'watchHours' | 'ctr'>) => void;
  updateYouTubeVideo: (id: string, partial: Partial<YouTubeVideo>) => void;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
