'use client';

import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import dynamic from 'next/dynamic';
import { BaseDialog } from './BaseDialog';
import { AppButton } from './AppButton';
import { InternalNote } from '@/types/feedback';

const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false });
import 'react-quill-new/dist/quill.snow.css';

export interface EditNoteDialogProps {
  open: boolean;
  onClose: () => void;
  note: InternalNote | null;
  onSave: (content: string) => Promise<void>;
}

export const EditNoteDialog: React.FC<EditNoteDialogProps> = ({
  open,
  onClose,
  note,
  onSave,
}) => {
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (note) {
      setContent(note.content || '');
    }
  }, [note]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    try {
      setIsSaving(true);
      await onSave(content.trim());
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <BaseDialog
      open={open}
      onClose={onClose}
      title="Edit Internal Note"
      subtitle="Modify internal team update or triage instructions"
      maxWidth="sm"
    >
      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
        <Box sx={{ '.ql-editor': { minHeight: 120 } }}>
          <ReactQuill theme="snow" value={content} onChange={setContent} />
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 1 }}>
          <AppButton variant="ghost" onClick={onClose} disabled={isSaving}>
            Cancel
          </AppButton>
          <AppButton
            type="submit"
            variant="primary"
            disabled={isSaving || !content.trim()}
            startIcon={isSaving ? <CircularProgress size={16} color="inherit" /> : undefined}
          >
            {isSaving ? 'Saving...' : 'Save Note'}
          </AppButton>
        </Box>
      </Box>
    </BaseDialog>
  );
};
