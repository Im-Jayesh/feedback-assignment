'use client';

import React from 'react';
import Dialog, { DialogProps } from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { IconX } from '@tabler/icons-react';

export interface BaseDialogProps extends Omit<DialogProps, 'title'> {
  title?: React.ReactNode;
  subtitle?: string;
  actions?: React.ReactNode;
  showCloseButton?: boolean;
  onClose?: () => void;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

export const BaseDialog: React.FC<BaseDialogProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  actions,
  showCloseButton = true,
  maxWidth = 'sm',
  ...props
}) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth={maxWidth}
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
            p: 1,
          },
        },
      }}
      {...props}
    >
      {title && (
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pb: subtitle ? 0.5 : 1.5,
            pt: 2,
            px: 2.5,
          }}
        >
          <Box>
            {typeof title === 'string' ? (
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {title}
              </Typography>
            ) : (
              title
            )}
            {subtitle && (
              <Typography
                variant="body2"
                sx={{ color: 'text.secondary', mt: 0.25 }}
              >
                {subtitle}
              </Typography>
            )}
          </Box>
          {showCloseButton && onClose && (
            <IconButton
              aria-label="close"
              onClick={onClose}
              size="small"
              sx={{
                color: 'text.secondary',
                '&:hover': { color: 'text.primary' },
              }}
            >
              <IconX size={20} />
            </IconButton>
          )}
        </DialogTitle>
      )}

      <DialogContent sx={{ px: 2.5, py: 2 }}>{children}</DialogContent>

      {actions && (
        <DialogActions sx={{ px: 2.5, pb: 2, pt: 1, gap: 1 }}>
          {actions}
        </DialogActions>
      )}
    </Dialog>
  );
};
