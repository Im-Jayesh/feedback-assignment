'use client';

import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import InputAdornment from '@mui/material/InputAdornment';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Link from 'next/link';
import {
  IconSearch,
  IconChecklist,
  IconTrash,
  IconUser,
  IconExternalLink,
  IconFlame,
  IconEdit,
} from '@tabler/icons-react';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { AppEmptyState } from '@/components/ui/AppEmptyState';
import { SectionErrorBoundary } from '@/components/ui/SectionErrorBoundary';
import { EditActionDialog } from '@/components/ui/EditActionDialog';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import {
  useActions,
  useUpdateAction,
  useDeleteAction,
} from '@/hooks/useActions';
import { useDynamicModal } from '@/hooks/useDynamicModal';
import { useToast } from '@/contexts/ToastContext';
import { PRIORITIES, ACTION_STATUSES } from '@/constants/enums';
import { ActionItem, ActionStatus, Priority } from '@/types/feedback';

export default function ActionsTrackerPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [editingAction, setEditingAction] = useState<ActionItem | null>(null);

  const { data: actions = [], isLoading } = useActions({
    q: search || undefined,
    status: status !== 'all' ? (status as ActionStatus) : undefined,
    priority: priority !== 'all' ? (priority as Priority) : undefined,
  });

  const { mutateAsync: updateAction } = useUpdateAction();
  const { mutateAsync: deleteAction } = useDeleteAction();
  const { openModal } = useDynamicModal();
  const { success, error } = useToast();

  const handleToggleStatus = async (
    id: string,
    currentStatus: ActionStatus
  ) => {
    const nextStatus: ActionStatus =
      currentStatus === 'COMPLETED' ? 'OPEN' : 'COMPLETED';
    try {
      await updateAction({ id, data: { status: nextStatus } });
      success(`Action marked as ${nextStatus.toLowerCase()}`);
    } catch (err: any) {
      error(err.message || 'Failed to update status');
    }
  };

  const handleDelete = (act: ActionItem) => {
    openModal({
      id: `delete-action-${act.id}`,
      modal: ({ open, onClose }) => (
        <ConfirmDialog
          open={open}
          onClose={onClose}
          title="Delete Action Item"
          message={`Are you sure you want to delete "${act.description}"?`}
          confirmText="Delete"
          isDestructive
          onConfirm={async () => {
            try {
              await deleteAction(act.id);
              success('Action item removed');
              onClose();
            } catch (err: any) {
              error(err.message || 'Failed to delete action');
            }
          }}
        />
      ),
    });
  };

  return (
    <SectionErrorBoundary>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Page Header */}
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: 'text.primary',
              letterSpacing: '-0.02em',
            }}
          >
            Action Items Tracker
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Cross-feedback task board. Track follow-ups, triage assignments, and
            roadmap resolutions.
          </Typography>
        </Box>

        {/* Filters Bar */}
        <Paper
          className="shadcn-card"
          elevation={0}
          sx={{
            p: 2.5,
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
            backgroundColor: 'background.paper',
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr 1fr' },
              gap: 2,
              alignItems: 'center',
            }}
          >
            <TextField
              size="small"
              placeholder="Search action items, owner, or feedback title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <IconSearch size={16} />
                    </InputAdornment>
                  ),
                },
              }}
              fullWidth
            />

            <FormControl size="small" fullWidth>
              <InputLabel id="action-status-label">Status</InputLabel>
              <Select
                labelId="action-status-label"
                label="Status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <MenuItem value="all">All Statuses</MenuItem>
                {ACTION_STATUSES.map((s) => (
                  <MenuItem key={s.value} value={s.value}>
                    {s.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" fullWidth>
              <InputLabel id="action-priority-label">Priority</InputLabel>
              <Select
                labelId="action-priority-label"
                label="Priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <MenuItem value="all">All Priorities</MenuItem>
                {PRIORITIES.map((p) => (
                  <MenuItem key={p.value} value={p.value}>
                    {p.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Paper>

        {/* Action Items List */}
        {isLoading ? (
          <TableSkeleton rows={5} columns={4} />
        ) : actions.length === 0 ? (
          <AppEmptyState
            icon={<IconChecklist size={44} />}
            title="No action items found"
            description="Create action items inside feedback details or convert AI recommendations directly."
          />
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {actions.map((act) => {
              const isCompleted = act.status === 'COMPLETED';

              return (
                <Paper
                  key={act.id}
                  className="shadcn-card"
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    backgroundColor: 'background.paper',
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    justifyContent: 'space-between',
                    gap: 1.5,
                    transition: 'border-color 0.15s ease',
                    '&:hover': {
                      borderColor: 'text.primary',
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      flexGrow: 1,
                      minWidth: 0,
                    }}
                  >
                    <Checkbox
                      size="small"
                      checked={isCompleted}
                      onChange={() => handleToggleStatus(act.id, act.status)}
                    />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        variant="subtitle2"
                        sx={{
                          textDecoration: isCompleted ? 'line-through' : 'none',
                          color: isCompleted
                            ? 'text.secondary'
                            : 'text.primary',
                          fontWeight: 600,
                        }}
                      >
                        {act.description}
                      </Typography>

                      {act.feedback && (
                        <Link
                          href={`/feedback/${act.feedback.id}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            textDecoration: 'none',
                            color: 'inherit',
                            fontSize: '0.75rem',
                            marginTop: 2,
                          }}
                        >
                          <Typography
                            variant="caption"
                            sx={{
                              color: 'text.secondary',
                              '&:hover': { textDecoration: 'underline' },
                            }}
                          >
                            Source: {act.feedback.title}
                          </Typography>
                          <IconExternalLink size={12} color="#71717a" />
                        </Link>
                      )}
                    </Box>
                  </Box>

                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      alignSelf: { xs: 'flex-end', sm: 'center' },
                    }}
                  >
                    <Chip
                      icon={<IconUser size={12} />}
                      label={act.owner}
                      size="small"
                      sx={{ height: 22, fontSize: '0.65rem', borderRadius: 1 }}
                    />

                    <Chip
                      icon={
                        act.priority === 'HIGH' ? (
                          <IconFlame size={12} />
                        ) : undefined
                      }
                      label={act.priority}
                      size="small"
                      sx={{
                        height: 22,
                        fontSize: '0.65rem',
                        borderRadius: 1,
                        fontWeight: 600,
                        backgroundColor:
                          act.priority === 'HIGH'
                            ? 'primary.main'
                            : 'action.hover',
                        color:
                          act.priority === 'HIGH'
                            ? 'primary.contrastText'
                            : 'text.primary',
                      }}
                    />

                    <Chip
                      label={act.status}
                      size="small"
                      variant="outlined"
                      sx={{ height: 22, fontSize: '0.65rem', borderRadius: 1 }}
                    />

                    <Tooltip title="Edit action">
                      <IconButton
                        size="small"
                        onClick={() => setEditingAction(act)}
                      >
                        <IconEdit size={14} />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Delete action">
                      <IconButton
                        size="small"
                        onClick={() => handleDelete(act)}
                        sx={{
                          color: 'text.secondary',
                          '&:hover': { color: 'error.main' },
                        }}
                      >
                        <IconTrash size={14} />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Paper>
              );
            })}
          </Box>
        )}

        {/* Edit Action Modal */}
        <EditActionDialog
          open={!!editingAction}
          onClose={() => setEditingAction(null)}
          action={editingAction}
          onSave={async (data) => {
            if (editingAction) {
              await updateAction({ id: editingAction.id, data });
              success('Action item updated');
            }
          }}
        />
      </Box>
    </SectionErrorBoundary>
  );
}
