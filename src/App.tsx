import React, { Suspense, lazy } from 'react';
import { AppProvider } from './context/AppContext';
import { useApp } from './context/appContextStore';
import { AppShell } from './components/layout/AppShell';
import { ToastContainer } from './components/ui/ToastContainer';

const SignInModal = lazy(() =>
  import('./components/auth/SignInModal').then((m) => ({ default: m.SignInModal })),
);
const NewPostQuickModal = lazy(() =>
  import('./components/publisher/NewPostQuickModal').then((m) => ({
    default: m.NewPostQuickModal,
  })),
);
const SummaryView = lazy(() =>
  import('./components/dashboard/SummaryView').then((m) => ({ default: m.SummaryView })),
);
const AnalyticsView = lazy(() =>
  import('./components/analytics/AnalyticsView').then((m) => ({ default: m.AnalyticsView })),
);
const UnifiedInboxView = lazy(() =>
  import('./components/inbox/UnifiedInboxView').then((m) => ({ default: m.UnifiedInboxView })),
);
const ContentCalendar = lazy(() =>
  import('./components/calendar/ContentCalendar').then((m) => ({ default: m.ContentCalendar })),
);
const UnifiedPublisher = lazy(() =>
  import('./components/publisher/UnifiedPublisher').then((m) => ({ default: m.UnifiedPublisher })),
);
const YouTubeStudioView = lazy(() =>
  import('./components/platforms/YouTubeStudioView').then((m) => ({ default: m.YouTubeStudioView })),
);
const MetaSuiteView = lazy(() =>
  import('./components/platforms/MetaSuiteView').then((m) => ({ default: m.MetaSuiteView })),
);
const PlatformWorkspaceView = lazy(() =>
  import('./components/platforms/PlatformWorkspaceView').then((m) => ({
    default: m.PlatformWorkspaceView,
  })),
);
const WebsitesView = lazy(() =>
  import('./components/platforms/WebsitesView').then((m) => ({ default: m.WebsitesView })),
);
const AIStudioView = lazy(() =>
  import('./components/studio/AIStudioView').then((m) => ({ default: m.AIStudioView })),
);
const SmartLinksView = lazy(() =>
  import('./components/smartlinks/SmartLinksView').then((m) => ({ default: m.SmartLinksView })),
);
const AdsManagerView = lazy(() =>
  import('./components/ads/AdsManagerView').then((m) => ({ default: m.AdsManagerView })),
);
const ConnectionsView = lazy(() =>
  import('./components/settings/ConnectionsView').then((m) => ({ default: m.ConnectionsView })),
);
const SettingsView = lazy(() =>
  import('./components/settings/SettingsView').then((m) => ({ default: m.SettingsView })),
);

const ViewFallback: React.FC = () => (
  <div className="space-y-4 animate-pulse" aria-busy="true" aria-label="جاري تحميل القسم">
    <div className="glass-panel h-28 rounded-3xl" />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="glass-panel h-24 rounded-3xl" />
      <div className="glass-panel h-24 rounded-3xl" />
      <div className="glass-panel h-24 rounded-3xl" />
      <div className="glass-panel h-24 rounded-3xl" />
    </div>
    <div className="glass-panel h-64 rounded-3xl" />
  </div>
);

const ActiveView: React.FC = () => {
  const { activeTab, activePlatform } = useApp();

  switch (activeTab) {
    case 'summary':
      return <SummaryView />;
    case 'analytics':
      return <AnalyticsView />;
    case 'inbox':
      return <UnifiedInboxView />;
    case 'planning':
      return <ContentCalendar />;
    case 'publisher':
      return <UnifiedPublisher />;
    case 'youtube':
      return <YouTubeStudioView />;
    case 'meta':
      return <MetaSuiteView />;
    case 'platform':
      return <PlatformWorkspaceView key={activePlatform} platform={activePlatform} />;
    case 'websites':
      return <WebsitesView />;
    case 'ai_studio':
      return <AIStudioView />;
    case 'smartlinks':
      return <SmartLinksView />;
    case 'ads':
      return <AdsManagerView />;
    case 'connections':
      return <ConnectionsView />;
    case 'settings':
      return <SettingsView />;
  }
};

export function App() {
  return (
    <AppProvider>
      <AppShell>
        <Suspense fallback={<ViewFallback />}>
          <ActiveView />
        </Suspense>
      </AppShell>
      <Suspense fallback={null}>
        <SignInModal />
        <NewPostQuickModal />
      </Suspense>
      <ToastContainer />
    </AppProvider>
  );
}

export default App;
