'use client';

import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Link from 'next/link';
import {
  IconSparkles,
  IconSun,
  IconMoon,
  IconBrandGithub,
} from '@tabler/icons-react';
import { useAppTheme } from '@/utils/theme/ThemeContext';
import { AppButton } from '@/components/ui/AppButton';

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { mode, toggleTheme } = useAppTheme();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'background.default',
      }}
    >
      {/* Header */}
      <Box
        component="header"
        sx={{
          borderBottom: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'background.paper',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          backdropFilter: 'blur(12px)',
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              height: 68,
            }}
          >
            {/* Logo */}
            <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: 2,
                    background:
                      'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff',
                    boxShadow: '0 4px 12px rgba(99, 102, 241, 0.35)',
                  }}
                >
                  <IconSparkles size={20} />
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  Pulse<span style={{ color: '#6366f1' }}>Feedback</span>
                </Typography>
              </Box>
            </Link>

            {/* Navigation & Controls */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Tooltip
                title={`Switch to ${mode === 'dark' ? 'Light' : 'Dark'} mode`}
              >
                <IconButton onClick={toggleTheme} color="inherit" size="small">
                  {mode === 'dark' ? (
                    <IconSun size={20} />
                  ) : (
                    <IconMoon size={20} />
                  )}
                </IconButton>
              </Tooltip>

              <Link href="/dashboard" style={{ textDecoration: 'none' }}>
                <AppButton variant="primary" size="medium">
                  Go to Dashboard
                </AppButton>
              </Link>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1 }}>
        {children}
      </Box>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          borderTop: '1px solid',
          borderColor: 'divider',
          py: 4,
          backgroundColor: 'background.paper',
          textAlign: 'center',
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Built with Next.js 15 App Router, React 19, Material UI v7, Tailwind
            CSS v4, and TanStack Query v5.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}
