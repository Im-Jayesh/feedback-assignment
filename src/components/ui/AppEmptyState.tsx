'use client';

import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { IconMoodEmpty } from '@tabler/icons-react';
import { AppButton } from './AppButton';

export interface AppEmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  actionText?: string;
  onAction?: () => void;
  actionIcon?: React.ReactNode;
}

export const AppEmptyState: React.FC<AppEmptyStateProps> = ({
  title = 'No items found',
  description = 'There are no records matching your current filter criteria.',
  icon,
  actionText,
  onAction,
  actionIcon,
}) => {
  return (
    <Box
      sx={{
        py: 8,
        px: 3,
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 3,
        border: '1px dashed',
        borderColor: 'divider',
        backgroundColor: 'background.paper',
        my: 2,
      }}
    >
      <Box
        sx={{
          mb: 2,
          p: 2,
          borderRadius: '50%',
          backgroundColor: 'action.hover',
          color: 'text.secondary',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {icon || <IconMoodEmpty size={40} stroke={1.5} />}
      </Box>

      <Typography
        variant="h6"
        sx={{ fontWeight: 600, mb: 1, color: 'text.primary' }}
      >
        {title}
      </Typography>

      <Typography
        variant="body2"
        sx={{ color: 'text.secondary', maxWidth: 440, mb: actionText ? 3 : 0 }}
      >
        {description}
      </Typography>

      {actionText && onAction && (
        <AppButton
          variant="primary"
          startIcon={actionIcon}
          onClick={onAction}
          sx={{ mt: 2 }}
        >
          {actionText}
        </AppButton>
      )}
    </Box>
  );
};
