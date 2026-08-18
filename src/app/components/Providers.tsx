'use client';

import React from 'react';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import { ThemeProvider } from '@/utils/theme/ThemeContext';
import { QueryProvider } from '@/lib/react-query/QueryProvider';
import { ToastProvider } from '@/contexts/ToastContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { DynamicModalProvider } from '@/hooks/useDynamicModal';
import { DynamicModalHost } from './DynamicModalHost';
import { ThemeMode } from '@/types/theme';

interface ProvidersProps {
  children: React.ReactNode;
  initialThemeMode?: ThemeMode;
}

export const Providers: React.FC<ProvidersProps> = ({
  children,
  initialThemeMode = 'dark',
}) => {
  return (
    <AppRouterCacheProvider options={{ key: 'css', enableCssLayer: true }}>
      <ThemeProvider initialMode={initialThemeMode}>
        <QueryProvider>
          <ToastProvider>
            <AuthProvider>
              <DynamicModalProvider>
                {children}
                <DynamicModalHost />
              </DynamicModalProvider>
            </AuthProvider>
          </ToastProvider>
        </QueryProvider>
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
};
