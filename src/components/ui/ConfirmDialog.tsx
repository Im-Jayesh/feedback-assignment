'use client';

import React from 'react';
import { BaseDialog } from './BaseDialog';
import { AppButton } from './AppButton';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { IconAlertTriangle, IconInfoCircle } from '@tabler/icons-react';

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
  loading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDestructive = false,
  loading = false,
}) => {
  return (
    <BaseDialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth="xs"
      title={title}
      actions={
        <>
          <AppButton variant="outlined" onClick={onClose} disabled={loading}>
            {cancelText}
          </AppButton>
          <AppButton
            variant={isDestructive ? 'danger' : 'primary'}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmText}
          </AppButton>
        </>
      }
    >
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
        <Box
          sx={{
            p: 1,
            borderRadius: '50%',
            backgroundColor: isDestructive ? 'error.light' : 'info.light',
            color: isDestructive ? 'error.main' : 'info.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {isDestructive ? (
            <IconAlertTriangle size={24} />
          ) : (
            <IconInfoCircle size={24} />
          )}
        </Box>
        <Typography variant="body2" sx={{ color: 'text.secondary', pt: 0.5 }}>
          {message}
        </Typography>
      </Box>
    </BaseDialog>
  );
};
