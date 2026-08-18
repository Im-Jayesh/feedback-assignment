'use client';

import React from 'react';
import Button, { ButtonProps } from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';

export interface AppButtonProps extends Omit<ButtonProps, 'variant'> {
  variant?: 'primary' | 'secondary' | 'outlined' | 'ghost' | 'danger';
  loading?: boolean;
  loadingText?: string;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
}

export const AppButton: React.FC<AppButtonProps> = ({
  children,
  variant = 'primary',
  loading = false,
  loadingText,
  disabled = false,
  startIcon,
  endIcon,
  sx,
  ...props
}) => {
  const getMuiVariant = (): ButtonProps['variant'] => {
    switch (variant) {
      case 'primary':
      case 'danger':
        return 'contained';
      case 'outlined':
        return 'outlined';
      case 'secondary':
      case 'ghost':
      default:
        return 'text';
    }
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: '#0f172a',
          color: '#f8fafc',
          '&:hover': {
            backgroundColor: '#1e293b',
          },
        };
      case 'secondary':
        return {
          backgroundColor: '#f1f5f9',
          color: '#0f172a',
          '&:hover': {
            backgroundColor: '#e2e8f0',
          },
        };
      case 'outlined':
        return {
          borderColor: '#e2e8f0',
          color: 'text.primary',
          backgroundColor: 'transparent',
          '&:hover': {
            backgroundColor: '#f8fafc',
            color: '#0f172a',
          },
        };
      case 'ghost':
        return {
          color: 'text.secondary',
          '&:hover': {
            color: 'text.primary',
            backgroundColor: '#f1f5f9',
          },
        };
      case 'danger':
        return {
          backgroundColor: '#ef4444',
          color: '#ffffff',
          '&:hover': {
            backgroundColor: '#dc2626',
          },
        };
      default:
        return {};
    }
  };

  return (
    <Button
      variant={getMuiVariant()}
      disabled={disabled || loading}
      startIcon={!loading ? startIcon : undefined}
      endIcon={!loading ? endIcon : undefined}
      disableElevation
      disableRipple
      sx={{
        textTransform: 'none',
        fontWeight: 500,
        borderRadius: '0.5rem',
        boxShadow: 'none',
        position: 'relative',
        transition: 'background-color 0.2s, transform 0.1s',
        '&:active': {
          transform: 'scale(0.97)',
        },
        ...getVariantStyles(),
        ...sx,
      }}
      {...props}
    >
      {loading && (
        <CircularProgress
          size={18}
          color="inherit"
          sx={{
            mr: children || loadingText ? 1 : 0,
          }}
        />
      )}
      {loading && loadingText ? loadingText : children}
    </Button>
  );
};
