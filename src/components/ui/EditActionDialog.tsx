'use client';

import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import CircularProgress from '@mui/material/CircularProgress';
import { BaseDialog } from './BaseDialog';
import { AppButton } from './AppButton';
import { ActionItem, Priority, ActionStatus } from '@/types/feedback';
import { PRIORITIES, ACTION_STATUSES } from '@/constants/enums';

export interface EditActionDialogProps {
  open: boolean;
  onClose: () => void;
  action: ActionItem | null;
  onSave: (data: {
    description: string;
    owner: string;
    priority: Priority;
    status: ActionStatus;
    dueDate: string | null;
  }) => Promise<void>;
}

export const EditActionDialog: React.FC<EditActionDialogProps> = ({
  open,
  onClose,
  action,
  onSave,
}) => {
  const [description, setDescription] = useState('');
  const [owner, setOwner] = useState('Unassigned');
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [status, setStatus] = useState<ActionStatus>('OPEN');
  const [dueDate, setDueDate] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (action) {
      setDescription(action.description || '');
      setOwner(action.owner || 'Unassigned');
      setPriority(action.priority || 'MEDIUM');
      setStatus(action.status || 'OPEN');
      setDueDate(
        action.dueDate ? new Date(action.dueDate).toISOString().split('T')[0] : ''
      );
    }
  }, [action]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    try {
      setIsSaving(true);
      await onSave({
        description: description.trim(),
        owner: owner.trim() || 'Unassigned',
        priority,
        status,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      });
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <BaseDialog
      open={open}
      onClose={onClose}
      title="Edit Action Item"
      subtitle="Update action details, assignee, urgency priority, and progress status"
      maxWidth="sm"
    >
      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
        <TextField
          label="Action Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          fullWidth
          required
          multiline
          rows={2}
        />

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
          <TextField
            label="Assignee / Owner"
            value={owner}
            onChange={(e) => setOwner(e.target.value)}
            fullWidth
          />

          <TextField
            label="Due Date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            fullWidth
          />
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
          <FormControl fullWidth size="medium">
            <InputLabel id="edit-action-priority-label">Priority</InputLabel>
            <Select
              labelId="edit-action-priority-label"
              label="Priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
            >
              {PRIORITIES.map((p) => (
                <MenuItem key={p.value} value={p.value}>
                  {p.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth size="medium">
            <InputLabel id="edit-action-status-label">Status</InputLabel>
            <Select
              labelId="edit-action-status-label"
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as ActionStatus)}
            >
              {ACTION_STATUSES.map((s) => (
                <MenuItem key={s.value} value={s.value}>
                  {s.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 1 }}>
          <AppButton variant="ghost" onClick={onClose} disabled={isSaving}>
            Cancel
          </AppButton>
          <AppButton
            type="submit"
            variant="primary"
            disabled={isSaving || !description.trim()}
            startIcon={isSaving ? <CircularProgress size={16} color="inherit" /> : undefined}
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </AppButton>
        </Box>
      </Box>
    </BaseDialog>
  );
};
