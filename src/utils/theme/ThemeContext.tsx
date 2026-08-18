'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeContextValue, ThemeMode } from '@/types/theme';
import { COOKIES } from '@/constants/cookies';
import { getCookie, setCookie } from '@/utils/cookies';
import { createAppTheme } from './theme';

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
  initialMode?: ThemeMode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  initialMode = 'dark',
}) => {
  const [mode, setModeState] = useState<ThemeMode>(initialMode);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const localMode = localStorage.getItem('themeMode') as ThemeMode | null;
    const cookieMode = getCookie(COOKIES.THEME_MODE) as ThemeMode | null;
    const resolvedMode = localMode || cookieMode || initialMode;
    if (resolvedMode && (resolvedMode === 'light' || resolvedMode === 'dark')) {
      setModeState(resolvedMode);
    }
  }, [initialMode]);

  const setMode = (newMode: ThemeMode) => {
    setModeState(newMode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('themeMode', newMode);
      setCookie(COOKIES.THEME_MODE, newMode, { expires: 365 });
      document.documentElement.classList.remove('light', 'dark');
      document.documentElement.classList.add(newMode);
      document.documentElement.setAttribute('data-theme', newMode);
    }
  };

  const toggleTheme = () => {
    setMode(mode === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    if (mounted) {
      document.documentElement.classList.remove('light', 'dark');
      document.documentElement.classList.add(mode);
      document.documentElement.setAttribute('data-theme', mode);
    }
  }, [mode, mounted]);

  const theme = useMemo(() => createAppTheme(mode), [mode]);

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme, setMode }}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};

export const useAppTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used within a ThemeProvider');
  }
  return context;
};
