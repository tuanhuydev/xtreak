import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from 'react';

import { xtreakDarkTheme, xtreakTheme } from '@/configs/theme';
import type { ColorMode, ColorModeService } from '@/types/shell';

interface ThemeContextType {
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

const DARK_QUERY = '(prefers-color-scheme: dark)';

// Looked up directly (not via getShellService) so standalone dev, where the
// shell is absent, falls back quietly instead of warning on every render.
const getColorModeService = (): ColorModeService | null => {
  const registry =
    typeof window === 'undefined' ? undefined : window.__SHELL_SERVICES__;
  if (!registry || registry.has?.('colorMode') === false) return null;
  return registry.get<ColorModeService>('colorMode');
};

const subscribe = (onChange: () => void) => {
  const service = getColorModeService();
  if (service) return service.subscribe(onChange);
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

const getMode = (): ColorMode => {
  const service = getColorModeService();
  if (service) return service.getMode();
  return typeof window !== 'undefined' &&
    window.matchMedia?.(DARK_QUERY).matches
    ? 'dark'
    : 'light';
};

const getServerMode = (): ColorMode => 'light';

/**
 * Follows the shell's colour mode (the `colorMode` shell service) live, so
 * xtreak switches with the shell's account-menu toggle without a reload.
 * Standalone it follows prefers-color-scheme.
 */
export const ThemeProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const mode = useSyncExternalStore(subscribe, getMode, getServerMode);
  const isDarkMode = mode === 'dark';

  const toggleTheme = useCallback(() => {
    getColorModeService()?.setPreference(isDarkMode ? 'light' : 'dark');
  }, [isDarkMode]);

  const value = useMemo(
    () => ({ isDarkMode, toggleTheme }),
    [isDarkMode, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>
      <MuiThemeProvider theme={isDarkMode ? xtreakDarkTheme : xtreakTheme}>
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};
