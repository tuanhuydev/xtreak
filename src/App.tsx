import { Alert, Box, Paper, SxProps } from '@mui/material';
import React, { useState } from 'react';

import { PageTabs } from './components/layout/PageTabs';
import { XtreakHeader, SettingsButton } from './components/layout/XtreakHeader';
import { TabContainer } from './components/PageContainer';
import { QueryProvider } from './components/providers/QueryProvider';
import { ThemeProvider } from './components/providers/ThemeProvider';
import { HabitsLanding } from './features/habits/HabitsLanding';
import { MonthLanding } from './features/month/MonthLanding';
import { SettingsDialog } from './features/settings/SettingsDialog';
import { TodayLanding } from './features/today/TodayLanding';
import { useXtreakTranslation } from './hooks/useI18n';
import { useLogoutListener } from './hooks/useLogoutListener';
import { useSyncTimezone } from './hooks/useSyncTimezone';
import { getStorage, initStorage } from './utils/storage';
import { visuallyHidden } from './utils/visuallyHidden';

const TAB_IDS = ['today', 'month', 'habits'] as const;

const readStoredTab = () => getStorage(TAB_IDS.length).get('activeTab');

interface AppProps {
  /** Capability the shell issues for xtreak's storage slice. */
  storageGrant?: string;
  /** Appbar element the shell lends the mounted app. */
  appBarSlot?: HTMLElement | null;
}

const hasShell = () =>
  typeof window !== 'undefined' && !!window.__SHELL_SERVICES__;

const Content: React.FC<Pick<AppProps, 'appBarSlot'>> = ({ appBarSlot }) => {
  const { t } = useXtreakTranslation();
  useLogoutListener();
  useSyncTimezone();
  const [activeTab, setActiveTab] = useState<number>(readStoredTab);
  // Panels mount on first visit and stay mounted afterwards.
  const [visited, setVisited] = useState<Set<number>>(
    () => new Set([readStoredTab()])
  );
  const [settingsOpen, setSettingsOpen] = useState(false);

  const handleChange = (next: number) => {
    setActiveTab(next);
    setVisited(prev => new Set(prev).add(next));
    getStorage(TAB_IDS.length).set('activeTab', next);
  };

  const tabs = [
    { id: 'today', label: t('tabs.today'), content: <TodayLanding /> },
    { id: 'month', label: t('tabs.month'), content: <MonthLanding /> },
    { id: 'habits', label: t('tabs.habits'), content: <HabitsLanding /> },
  ];

  const openSettings = () => setSettingsOpen(true);

  return (
    <Box sx={RootSx}>
      <Box component='h1' sx={visuallyHidden}>
        xtreak
      </Box>
      <XtreakHeader slot={appBarSlot} onOpenSettings={openSettings} />
      {!hasShell() && <Alert severity='info'>{t('common.noShell')}</Alert>}
      <Paper variant='outlined' sx={ContentCardSx}>
        <PageTabs
          tabs={tabs}
          value={activeTab}
          onChange={handleChange}
          ariaLabel='xtreak'
          end={
            appBarSlot ? undefined : (
              <SettingsButton
                label={t('header.settings')}
                onClick={openSettings}
              />
            )
          }
        />
        {tabs.map((tab, index) => (
          <TabContainer
            key={tab.id}
            id={tab.id}
            value={activeTab}
            index={index}
          >
            {visited.has(index) ? tab.content : null}
          </TabContainer>
        ))}
      </Paper>
      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </Box>
  );
};

const App: React.FC<AppProps> = ({ storageGrant, appBarSlot }) => {
  initStorage(storageGrant);
  return (
    <QueryProvider>
      <ThemeProvider>
        <Content appBarSlot={appBarSlot} />
      </ThemeProvider>
    </QueryProvider>
  );
};

export default App;

// Styles
const RootSx: SxProps = {
  containerType: 'inline-size',
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  // The shell leaves the space under the app to us, so it scrolls with content.
  pb: 'var(--app-frame-bottom, 0px)',
};

const ContentCardSx: SxProps = {
  overflow: 'hidden',
};
