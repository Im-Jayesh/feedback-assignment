'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { IconAlertTriangle, IconRefresh } from '@tabler/icons-react';
import { AppButton } from './AppButton';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class SectionErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('SectionErrorBoundary caught an error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <Box
          sx={{
            p: 4,
            my: 2,
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'error.light',
            backgroundColor: 'background.paper',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Box
            sx={{
              p: 1.5,
              borderRadius: '50%',
              backgroundColor: 'error.light',
              color: 'error.main',
              mb: 2,
            }}
          >
            <IconAlertTriangle size={32} />
          </Box>

          <Typography
            variant="h6"
            sx={{ fontWeight: 600, color: 'text.primary', mb: 1 }}
          >
            {this.props.fallbackTitle || 'Component Error'}
          </Typography>

          <Typography
            variant="body2"
            sx={{ color: 'text.secondary', maxWidth: 460, mb: 3 }}
          >
            {this.state.error?.message ||
              this.props.fallbackMessage ||
              'An unexpected error occurred while rendering this section.'}
          </Typography>

          <AppButton
            variant="outlined"
            startIcon={<IconRefresh size={18} />}
            onClick={this.handleReset}
          >
            Try Again
          </AppButton>
        </Box>
      );
    }

    return this.props.children;
  }
}
