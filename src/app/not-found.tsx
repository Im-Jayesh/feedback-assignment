'use client';

import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { AppButton } from '@/components/ui/AppButton';
import { IconArrowLeft, IconError404 } from '@tabler/icons-react';

export default function NotFound() {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        textAlign: 'center',
        px: 3,
        backgroundColor: 'background.default',
      }}
    >
      <Box
        sx={{
          p: 2,
          borderRadius: '50%',
          backgroundColor: 'action.hover',
          color: 'primary.main',
          mb: 3,
        }}
      >
        <IconError404 size={64} stroke={1.5} />
      </Box>

      <Typography
        variant="h3"
        sx={{ fontWeight: 800, mb: 1, color: 'text.primary' }}
      >
        Page Not Found
      </Typography>

      <Typography
        variant="body1"
        sx={{ color: 'text.secondary', maxWidth: 480, mb: 4 }}
      >
        The page or resource you are looking for might have been moved, removed,
        or never existed.
      </Typography>

      <Link href="/dashboard" style={{ textDecoration: 'none' }}>
        <AppButton variant="primary" startIcon={<IconArrowLeft size={18} />}>
          Back to Dashboard
        </AppButton>
      </Link>
    </Box>
  );
}
