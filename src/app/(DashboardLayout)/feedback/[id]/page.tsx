'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false });
import 'react-quill-new/dist/quill.snow.css';
import {
  IconArrowLeft,
  IconSparkles,
  IconRefresh,
  IconPlus,
  IconTrash,
  IconCheck,
  IconAlertTriangle,
  IconBulb,
  IconFlame,
  IconClock,
  IconSend,
  IconUser,
  IconEdit,
  IconDeviceFloppy,
  IconX,
} from '@tabler/icons-react';
import { AppButton } from '@/components/ui/AppButton';
import { SectionErrorBoundary } from '@/components/ui/SectionErrorBoundary';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EditActionDialog } from '@/components/ui/EditActionDialog';
import { EditNoteDialog } from '@/components/ui/EditNoteDialog';
import {
  useFeedbackDetail,
  useUpdateFeedback,
  useDeleteFeedback,
  useAnalyzeFeedback,
} from '@/hooks/useFeedbacks';
import {
  useCreateAction,
  useUpdateAction,
  useDeleteAction,
} from '@/hooks/useActions';
import { useCreateNote, useUpdateNote, useDeleteNote } from '@/hooks/useNotes';
import { useDynamicModal } from '@/hooks/useDynamicModal';
import { useToast } from '@/contexts/ToastContext';
import {
  FEEDBACK_CATEGORIES,
  FEEDBACK_STATUSES,
  PRIORITIES,
  ACTION_STATUSES,
} from '@/constants/enums';
import { formatRelativeTime } from '@/utils/formatters';
import {
  FeedbackStatus,
  FeedbackCategory,
  ActionStatus,
  Priority,
  KeyInsight,
  ActionItem,
  InternalNote,
} from '@/types/feedback';

export default function FeedbackDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const { data: feedback, isLoading } = useFeedbackDetail(id);
  const { mutateAsync: updateFeedback } = useUpdateFeedback();
  const { mutateAsync: deleteFeedback } = useDeleteFeedback();
  const { mutateAsync: analyzeFeedback, isPending: isAnalyzing } =
    useAnalyzeFeedback();

  const { mutateAsync: createAction } = useCreateAction();
  const { mutateAsync: updateAction } = useUpdateAction();
  const { mutateAsync: deleteAction } = useDeleteAction();

  const { mutateAsync: createNote } = useCreateNote();
  const { mutateAsync: updateNote } = useUpdateNote();
  const { mutateAsync: deleteNote } = useDeleteNote();

  const { openModal } = useDynamicModal();
  const { success, error } = useToast();

  // Action states
  const [newActionText, setNewActionText] = useState('');
  const [newActionOwner, setNewActionOwner] = useState('Unassigned');
  const [newActionPriority, setNewActionPriority] =
    useState<Priority>('MEDIUM');
  const [isAddingAction, setIsAddingAction] = useState(false);
  const [editingAction, setEditingAction] = useState<ActionItem | null>(null);

  // Note states
  const [newNoteText, setNewNoteText] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [editingNote, setEditingNote] = useState<InternalNote | null>(null);

  // Edit form state
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Handle Delete Action with Confirmation
  const handleDeleteAction = (act: ActionItem) => {
    openModal({
      id: `delete-action-${act.id}`,
      modal: ({ open, onClose }) => (
        <ConfirmDialog
          open={open}
          onClose={onClose}
          title="Delete Action Item"
          message={`Are you sure you want to delete this action: "${act.description}"?`}
          confirmText="Delete"
          isDestructive
          onConfirm={async () => {
            try {
              await deleteAction(act.id);
              success('Action item deleted');
              onClose();
            } catch (err: any) {
              error(err.message || 'Failed to delete action');
            }
          }}
        />
      ),
    });
  };

  // Handle Delete Note with Confirmation
  const handleDeleteNote = (noteId: string) => {
    openModal({
      id: `delete-note-${noteId}`,
      modal: ({ open, onClose }) => (
        <ConfirmDialog
          open={open}
          onClose={onClose}
          title="Delete Internal Note"
          message="Are you sure you want to delete this internal note? This cannot be undone."
          confirmText="Delete"
          isDestructive
          onConfirm={async () => {
            try {
              await deleteNote({ id: noteId, feedbackId: feedback?.id || id });
              success('Internal note deleted');
              onClose();
            } catch (err: any) {
              error(err.message || 'Failed to delete note');
            }
          }}
        />
      ),
    });
  };

  if (isLoading) {
    return (
      <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!feedback) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6">Feedback record not found</Typography>
        <Link
          href="/feedback"
          style={{
            textDecoration: 'none',
            marginTop: 16,
            display: 'inline-block',
          }}
        >
          <AppButton variant="primary">Return to Tracker</AppButton>
        </Link>
      </Box>
    );
  }

  const analysis = feedback.analysis;
  const featureRequests = feedback.featureRequests || [];
  const actions = feedback.actions || [];
  const notes = feedback.notes || [];

  // Parse insights, risks, and recommended actions safely
  let keyInsights: KeyInsight[] = [];
  if (analysis?.keyInsights) {
    try {
      keyInsights = JSON.parse(analysis.keyInsights);
    } catch {}
  }

  let risks: string[] = [];
  if (analysis?.risks) {
    try {
      risks = JSON.parse(analysis.risks);
    } catch {}
  }

  let recommendedActions: string[] = [];
  if (analysis?.recommendedActions) {
    try {
      recommendedActions = JSON.parse(analysis.recommendedActions);
    } catch {}
  }

  // Handle Trigger AI Analysis
  const handleRunAnalysis = async () => {
    try {
      await analyzeFeedback(feedback.id);
      success('Gemini AI analysis generated successfully!');
    } catch (err: any) {
      error(err.message || 'AI analysis failed');
    }
  };

  // Handle Quick Status Update
  const handleStatusChange = async (newStatus: FeedbackStatus) => {
    try {
      await updateFeedback({ id: feedback.id, data: { status: newStatus } });
      success(`Status updated to ${newStatus}`);
    } catch (err: any) {
      error(err.message || 'Failed to update status');
    }
  };

  // Handle Edit Save
  const handleSaveEdit = async () => {
    try {
      setIsSavingEdit(true);
      await updateFeedback({
        id: feedback.id,
        data: { title: editTitle, content: editContent },
      });
      success('Feedback updated successfully');
      setIsEditing(false);
    } catch (err: any) {
      error(err.message || 'Failed to update feedback');
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Handle Quick Category Update
  const handleCategoryChange = async (newCategory: FeedbackCategory) => {
    try {
      await updateFeedback({
        id: feedback.id,
        data: { category: newCategory },
      });
      success(`Category updated to ${newCategory}`);
    } catch (err: any) {
      error(err.message || 'Failed to update category');
    }
  };

  // Handle Delete Feedback
  const handleDeleteFeedback = () => {
    openModal({
      id: `delete-feedback-${feedback.id}`,
      modal: ({ open, onClose }) => (
        <ConfirmDialog
          open={open}
          onClose={onClose}
          title="Delete Feedback"
          message={`Are you sure you want to permanently delete "${feedback.title}"? This cannot be undone.`}
          confirmText="Delete"
          isDestructive
          onConfirm={async () => {
            try {
              await deleteFeedback(feedback.id);
              success('Feedback deleted');
              onClose();
              router.push('/feedback');
            } catch (err: any) {
              error(err.message || 'Failed to delete');
            }
          }}
        />
      ),
    });
  };

  // Add Action Item
  const handleCreateAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActionText.trim()) return;

    try {
      setIsAddingAction(true);
      await createAction({
        feedbackId: feedback.id,
        description: newActionText.trim(),
        owner: newActionOwner || 'Unassigned',
        priority: newActionPriority,
        status: 'OPEN',
      });
      setNewActionText('');
      success('Action item created');
    } catch (err: any) {
      error(err.message || 'Failed to create action');
    } finally {
      setIsAddingAction(false);
    }
  };

  // 1-Click convert AI recommended action into concrete action item
  const handleConvertRecommendedAction = async (actionText: string) => {
    try {
      await createAction({
        feedbackId: feedback.id,
        description: actionText,
        owner: 'Unassigned',
        priority: analysis?.priority === 'HIGH' ? 'HIGH' : 'MEDIUM',
        status: 'OPEN',
      });
      success('Added to Action Items list');
    } catch (err: any) {
      error(err.message || 'Failed to add action item');
    }
  };

  // Toggle Action Status
  const handleToggleActionStatus = async (
    actionId: string,
    currentStatus: ActionStatus
  ) => {
    const nextStatus: ActionStatus =
      currentStatus === 'COMPLETED' ? 'OPEN' : 'COMPLETED';
    try {
      await updateAction({ id: actionId, data: { status: nextStatus } });
    } catch (err: any) {
      error(err.message || 'Failed to update action');
    }
  };

  // Add Note
  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;

    try {
      setIsAddingNote(true);
      await createNote({
        feedbackId: feedback.id,
        content: newNoteText.trim(),
      });
      setNewNoteText('');
      success('Internal note added');
    } catch (err: any) {
      error(err.message || 'Failed to add note');
    } finally {
      setIsAddingNote(false);
    }
  };

  return (
    <SectionErrorBoundary>
      <Box
        sx={{
          maxWidth: 1000,
          mx: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 3.5,
        }}
      >
        {/* Back navigation & Top Actions */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Link
            href="/feedback"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              textDecoration: 'none',
              color: 'inherit',
              fontSize: '0.85rem',
              fontWeight: 500,
            }}
          >
            <IconArrowLeft size={16} /> Back to Tracker
          </Link>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            {!isEditing && (
              <AppButton
                variant="outlined"
                size="small"
                startIcon={<IconEdit size={16} />}
                onClick={() => {
                  setEditTitle(feedback.title);
                  setEditContent(feedback.content || '');
                  setIsEditing(true);
                }}
              >
                Edit
              </AppButton>
            )}
            <AppButton
              variant="outlined"
              size="small"
              startIcon={<IconTrash size={16} />}
              onClick={handleDeleteFeedback}
              sx={{ color: 'error.main', borderColor: 'divider' }}
            >
              Delete Feedback
            </AppButton>
          </Box>
        </Box>

        {/* Feedback Title & Customer Header Banner */}
        <Paper
          className="shadcn-card"
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4 },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              justifyContent: 'space-between',
              gap: 2,
              mb: 2,
            }}
          >
            <Box sx={{ flexGrow: 1 }}>
              {isEditing ? (
                <TextField
                  size="small"
                  fullWidth
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  sx={{ mb: 1, fontWeight: 800 }}
                />
              ) : (
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 800,
                    letterSpacing: '-0.02em',
                    color: 'text.primary',
                    mb: 1,
                  }}
                >
                  {feedback.title}
                </Typography>
              )}

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  flexWrap: 'wrap',
                }}
              >
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Submitted by <strong>{feedback.customerName}</strong> (
                  {feedback.customerEmail})
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Channel: <strong>{feedback.source.replace('_', ' ')}</strong>
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {formatRelativeTime(feedback.createdAt)}
                </Typography>
              </Box>
            </Box>

            {/* Quick Status and Category Selectors */}
            <Box sx={{ display: 'flex', gap: 1.5, minWidth: { sm: 360 }, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
              <FormControl size="small" sx={{ minWidth: 175, flex: 1 }}>
                <InputLabel id="detail-category-label">Category</InputLabel>
                <Select
                  labelId="detail-category-label"
                  label="Category"
                  value={feedback.category}
                  onChange={(e) =>
                    handleCategoryChange(e.target.value as FeedbackCategory)
                  }
                >
                  {FEEDBACK_CATEGORIES.map((c) => (
                    <MenuItem key={c.value} value={c.value}>
                      {c.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 150, flex: 1 }}>
                <InputLabel id="detail-status-label">Status</InputLabel>
                <Select
                  labelId="detail-status-label"
                  label="Status"
                  value={feedback.status}
                  onChange={(e) =>
                    handleStatusChange(e.target.value as FeedbackStatus)
                  }
                >
                  {FEEDBACK_STATUSES.map((s) => (
                    <MenuItem key={s.value} value={s.value}>
                      {s.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Feedback Body Content */}
          <Typography
            variant="subtitle2"
            sx={{
              fontWeight: 700,
              mb: 1,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'text.secondary',
              fontSize: '0.75rem',
            }}
          >
            Raw Customer Submission
          </Typography>

          {isEditing ? (
            <Box sx={{ '.ql-editor': { minHeight: 150 }, mt: 1 }}>
              <ReactQuill
                theme="snow"
                value={editContent}
                onChange={setEditContent}
              />
              <Box
                sx={{
                  display: 'flex',
                  gap: 1,
                  mt: 2,
                  justifyContent: 'flex-end',
                }}
              >
                <AppButton
                  variant="ghost"
                  size="small"
                  onClick={() => setIsEditing(false)}
                  startIcon={<IconX size={14} />}
                >
                  Cancel
                </AppButton>
                <AppButton
                  variant="primary"
                  size="small"
                  onClick={handleSaveEdit}
                  disabled={isSavingEdit}
                  startIcon={
                    isSavingEdit ? (
                      <CircularProgress size={14} color="inherit" />
                    ) : (
                      <IconDeviceFloppy size={14} />
                    )
                  }
                >
                  {isSavingEdit ? 'Saving...' : 'Save Changes'}
                </AppButton>
              </Box>
            </Box>
          ) : (
            <Box
              className="prose prose-sm dark:prose-invert max-w-none"
              sx={{
                color: 'text.primary',
                lineHeight: 1.7,
                fontSize: '0.925rem',
                wordBreak: 'break-word',
                '& p': { my: 1 },
                '& a': { color: 'primary.main', textDecoration: 'underline' },
              }}
              dangerouslySetInnerHTML={{ __html: feedback.content || '' }}
            />
          )}
        </Paper>

        {/* AI Intelligence Suite Panel */}
        <Paper
          className="shadcn-card"
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4 },
            position: 'relative',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 2.5,
              flexWrap: 'wrap',
              gap: 2,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Box
                sx={{
                  p: 0.75,
                  borderRadius: 1.5,
                  backgroundColor: 'primary.main',
                  color: 'primary.contrastText',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <IconSparkles size={18} />
              </Box>
              <Box>
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 800, letterSpacing: '-0.01em' }}
                >
                  Gemini AI Intelligence & Insights
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Automated summary, sentiment scoring, feature extraction, and
                  risk assessment
                </Typography>
              </Box>
            </Box>

            <AppButton
              variant="primary"
              size="small"
              disabled={isAnalyzing}
              onClick={handleRunAnalysis}
              startIcon={
                isAnalyzing ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <IconRefresh size={16} />
                )
              }
            >
              {isAnalyzing
                ? 'Analyzing...'
                : analysis?.status === 'COMPLETED'
                  ? 'Re-analyze'
                  : 'Run AI Analysis'}
            </AppButton>
          </Box>

          {/* AI State 1: Processing */}
          {isAnalyzing ? (
            <Box
              sx={{
                p: 4,
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <CircularProgress size={32} />
              <Typography
                variant="body2"
                sx={{ color: 'text.secondary', fontWeight: 500 }}
              >
                Gemini AI is analyzing customer intent, extracting features, and
                scoring sentiment...
              </Typography>
            </Box>
          ) : analysis?.status === 'FAILED' ? (
            /* AI State 2: Failed with Retry */
            <Alert
              severity="error"
              action={
                <AppButton
                  variant="outlined"
                  size="small"
                  onClick={handleRunAnalysis}
                >
                  Retry Analysis
                </AppButton>
              }
              sx={{ borderRadius: 2 }}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                AI Analysis Failed
              </Typography>
              <Typography variant="caption">
                {analysis.errorMessage ||
                  'An error occurred while calling the AI model. Please retry.'}
              </Typography>
            </Alert>
          ) : analysis?.status === 'COMPLETED' ? (
            /* AI State 3: Completed Full Panel */
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {/* Executive Summary Callout */}
              <Box
                sx={{
                  p: 2.5,
                  borderRadius: 2,
                  backgroundColor: 'action.hover',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    display: 'block',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: 'text.secondary',
                    mb: 0.5,
                  }}
                >
                  Executive Summary
                </Typography>
                <Typography
                  variant="body1"
                  sx={{ fontWeight: 500, lineHeight: 1.6 }}
                >
                  {analysis.summary}
                </Typography>
              </Box>

              {/* Classification Badges */}
              <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
                {analysis.category && (
                  <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                    <Chip
                      label={`AI Category: ${analysis.category.replace('_', ' ')}`}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        borderRadius: 1,
                        backgroundColor: 'primary.main',
                        color: 'primary.contrastText',
                      }}
                    />
                    {analysis.category !== feedback.category && (
                      <AppButton
                        variant="outlined"
                        size="small"
                        startIcon={<IconCheck size={14} />}
                        onClick={() =>
                          handleCategoryChange(analysis.category as FeedbackCategory)
                        }
                        sx={{ py: 0.25, px: 1, fontSize: '0.75rem', height: 24 }}
                      >
                        Apply AI suggestion
                      </AppButton>
                    )}
                  </Box>
                )}

                {analysis.sentiment && (
                  <Chip
                    label={`Sentiment: ${analysis.sentiment.toLowerCase()}`}
                    size="small"
                    sx={{
                      fontWeight: 600,
                      borderRadius: 1,
                      backgroundColor: 'action.hover',
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                  />
                )}

                {analysis.priority && (
                  <Chip
                    icon={
                      analysis.priority === 'HIGH' ? (
                        <IconFlame size={14} />
                      ) : undefined
                    }
                    label={`Priority: ${analysis.priority}`}
                    size="small"
                    sx={{
                      fontWeight: 600,
                      borderRadius: 1,
                      backgroundColor:
                        analysis.priority === 'HIGH'
                          ? 'primary.main'
                          : 'action.hover',
                      color:
                        analysis.priority === 'HIGH'
                          ? 'primary.contrastText'
                          : 'text.primary',
                    }}
                  />
                )}

                {analysis.feedbackType && (
                  <Chip
                    label={`Type: ${analysis.feedbackType.replace('_', ' ')}`}
                    size="small"
                    sx={{
                      fontWeight: 600,
                      borderRadius: 1,
                      backgroundColor: 'action.hover',
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                  />
                )}

                {analysis.productArea && (
                  <Chip
                    label={`Module: ${analysis.productArea}`}
                    size="small"
                    sx={{
                      fontWeight: 600,
                      borderRadius: 1,
                      backgroundColor: 'action.hover',
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                  />
                )}
              </Box>

              {/* Key Insights & Risks (2 columns) */}
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                  gap: 2.5,
                }}
              >
                {/* Key Insights */}
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      mb: 1.5,
                    }}
                  >
                    <IconBulb size={18} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      Key Insights
                    </Typography>
                  </Box>

                  {keyInsights.length === 0 ? (
                    <Typography
                      variant="caption"
                      sx={{ color: 'text.secondary' }}
                    >
                      No distinct insights identified.
                    </Typography>
                  ) : (
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 1.25,
                      }}
                    >
                      {keyInsights.map((ki, idx) => (
                        <Box
                          key={idx}
                          sx={{
                            p: 1.5,
                            borderRadius: 1.5,
                            backgroundColor: 'action.hover',
                          }}
                        >
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 700,
                              color: 'text.secondary',
                              display: 'block',
                            }}
                          >
                            {ki.type}
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {ki.insight}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  )}
                </Box>

                {/* Identified Risks */}
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      mb: 1.5,
                    }}
                  >
                    <IconAlertTriangle size={18} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      Identified Risks
                    </Typography>
                  </Box>

                  {risks.length === 0 ? (
                    <Typography
                      variant="caption"
                      sx={{ color: 'text.secondary' }}
                    >
                      No critical churn or compliance risks detected.
                    </Typography>
                  ) : (
                    <Box
                      sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}
                    >
                      {risks.map((risk, idx) => (
                        <Box
                          key={idx}
                          sx={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 1,
                          }}
                        >
                          <Typography
                            variant="body2"
                            sx={{ color: 'error.main', fontWeight: 700 }}
                          >
                            •
                          </Typography>
                          <Typography variant="body2">{risk}</Typography>
                        </Box>
                      ))}
                    </Box>
                  )}
                </Box>
              </Box>

              {/* Extracted Feature Requests */}
              <Box
                sx={{
                  p: 2.5,
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 700, mb: 1.5 }}
                >
                  Extracted Feature Requests ({featureRequests.length})
                </Typography>

                {featureRequests.length === 0 ? (
                  <Typography
                    variant="caption"
                    sx={{ color: 'text.secondary' }}
                  >
                    No explicit new feature request extracted from this
                    submission.
                  </Typography>
                ) : (
                  <Box
                    sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}
                  >
                    {featureRequests.map((fr) => (
                      <Box
                        key={fr.id}
                        sx={{
                          p: 2,
                          borderRadius: 1.5,
                          backgroundColor: 'action.hover',
                          border: '1px solid',
                          borderColor: 'divider',
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            mb: 0.5,
                          }}
                        >
                          <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: 700 }}
                          >
                            {fr.description}
                          </Typography>
                          <Chip
                            label={`${fr.priority} Priority`}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: '0.65rem',
                              fontWeight: 600,
                            }}
                          />
                        </Box>
                        {fr.reason && (
                          <Typography
                            variant="caption"
                            sx={{
                              color: 'text.secondary',
                              display: 'block',
                              mb: 0.25,
                            }}
                          >
                            <strong>Rationale:</strong> {fr.reason}
                          </Typography>
                        )}
                        {fr.customerImpact && (
                          <Typography
                            variant="caption"
                            sx={{ color: 'text.secondary', display: 'block' }}
                          >
                            <strong>Customer Impact:</strong>{' '}
                            {fr.customerImpact}
                          </Typography>
                        )}
                      </Box>
                    ))}
                  </Box>
                )}
              </Box>

              {/* Recommended Actions with 1-Click Conversion */}
              {recommendedActions.length > 0 && (
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    sx={{ fontWeight: 700, mb: 1.5 }}
                  >
                    Recommended Next Actions
                  </Typography>

                  <Box
                    sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}
                  >
                    {recommendedActions.map((rec, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          p: 1.5,
                          borderRadius: 1.5,
                          backgroundColor: 'action.hover',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 2,
                        }}
                      >
                        <Typography variant="body2">{rec}</Typography>
                        <AppButton
                          variant="outlined"
                          size="small"
                          startIcon={<IconPlus size={14} />}
                          onClick={() => handleConvertRecommendedAction(rec)}
                        >
                          Add Action
                        </AppButton>
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}
            </Box>
          ) : (
            /* AI State 4: Not Yet Analyzed */
            <Box
              sx={{
                p: 4,
                textAlign: 'center',
                backgroundColor: 'action.hover',
                borderRadius: 2,
              }}
            >
              <IconSparkles
                size={32}
                style={{ marginBottom: 8, opacity: 0.7 }}
              />
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                Feedback Not Yet Analyzed
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                  maxWidth: 460,
                  mx: 'auto',
                  mb: 2.5,
                }}
              >
                Click below to generate automated executive summaries, sentiment
                ratings, feature request extractions, and risk logs using Gemini
                AI.
              </Typography>
              <AppButton
                variant="primary"
                startIcon={<IconSparkles size={16} />}
                onClick={handleRunAnalysis}
              >
                Run Gemini AI Analysis
              </AppButton>
            </Box>
          )}
        </Paper>

        {/* Action Items Tracker Section */}
        <Paper
          className="shadcn-card"
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4 },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 2,
            }}
          >
            <Box>
              <Typography
                variant="h6"
                sx={{ fontWeight: 800, letterSpacing: '-0.01em' }}
              >
                Action Items ({actions.length})
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Manage team follow-ups and assign responsibilities
              </Typography>
            </Box>
          </Box>

          {/* Action Items List */}
          {actions.length === 0 ? (
            <Typography variant="body2" sx={{ color: 'text.secondary', py: 1 }}>
              No action items recorded for this feedback yet.
            </Typography>
          ) : (
            <Box
              sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2.5 }}
            >
              {actions.map((act) => {
                const isCompleted = act.status === 'COMPLETED';

                return (
                  <Box
                    key={act.id}
                    sx={{
                      p: 1.5,
                      borderRadius: 1.5,
                      border: '1px solid',
                      borderColor: 'divider',
                      backgroundColor: 'background.paper',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1.5,
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        flexGrow: 1,
                        minWidth: 0,
                      }}
                    >
                      <Checkbox
                        size="small"
                        checked={isCompleted}
                        onChange={() =>
                          handleToggleActionStatus(act.id, act.status)
                        }
                      />
                      <Typography
                        variant="body2"
                        sx={{
                          textDecoration: isCompleted ? 'line-through' : 'none',
                          color: isCompleted
                            ? 'text.secondary'
                            : 'text.primary',
                          fontWeight: 500,
                        }}
                      >
                        {act.description}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Chip
                        icon={<IconUser size={12} />}
                        label={act.owner}
                        size="small"
                        sx={{
                          height: 22,
                          fontSize: '0.65rem',
                          borderRadius: 1,
                        }}
                      />
                      <Chip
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
                      <IconButton
                        size="small"
                        onClick={() => setEditingAction(act)}
                        title="Edit Action"
                      >
                        <IconEdit size={14} />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDeleteAction(act)}
                        title="Delete Action"
                        sx={{
                          color: 'text.secondary',
                          '&:hover': { color: 'error.main' },
                        }}
                      >
                        <IconTrash size={14} />
                      </IconButton>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          )}

          {/* Add Action Item Form */}
          <Box
            component="form"
            onSubmit={handleCreateAction}
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '2.5fr 1fr 1fr auto' },
              gap: 1.5,
              alignItems: 'center',
              p: 2,
              borderRadius: 2,
              backgroundColor: 'action.hover',
            }}
          >
            <TextField
              size="small"
              placeholder="Add new action item..."
              value={newActionText}
              onChange={(e) => setNewActionText(e.target.value)}
              fullWidth
            />
            <TextField
              size="small"
              placeholder="Assignee / Owner"
              value={newActionOwner}
              onChange={(e) => setNewActionOwner(e.target.value)}
              fullWidth
            />
            <FormControl size="small" fullWidth>
              <Select
                value={newActionPriority}
                onChange={(e) =>
                  setNewActionPriority(e.target.value as Priority)
                }
              >
                {PRIORITIES.map((p) => (
                  <MenuItem key={p.value} value={p.value}>
                    {p.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <AppButton
              type="submit"
              variant="primary"
              size="small"
              disabled={isAddingAction || !newActionText.trim()}
            >
              Add Action
            </AppButton>
          </Box>
        </Paper>

        {/* Internal Notes Section */}
        <Paper
          className="shadcn-card"
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4 },
          }}
        >
          <Box sx={{ mb: 2 }}>
            <Typography
              variant="h6"
              sx={{ fontWeight: 800, letterSpacing: '-0.01em' }}
            >
              Internal Notes ({notes.length})
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Private collaboration notes visible only to team members
            </Typography>
          </Box>

          {/* Add Note Box */}
          <Box component="form" onSubmit={handleCreateNote} sx={{ mb: 3 }}>
            <Box
              sx={{
                '.ql-editor': { minHeight: 100, fontSize: '0.875rem' },
                mb: 1.5,
              }}
            >
              <ReactQuill
                theme="snow"
                value={newNoteText}
                onChange={setNewNoteText}
                placeholder="Write an internal note or update for the team..."
              />
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <AppButton
                type="submit"
                variant="primary"
                size="small"
                disabled={isAddingNote || !newNoteText.trim()}
                startIcon={<IconSend size={14} />}
              >
                Post Note
              </AppButton>
            </Box>
          </Box>

          {/* Notes Stream */}
          {notes.length === 0 ? (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              No internal notes posted yet.
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {notes.map((note) => (
                <Box
                  key={note.id}
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    border: '1px solid',
                    borderColor: 'divider',
                    backgroundColor: 'action.hover',
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      mb: 1,
                    }}
                  >
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>
                      {note.createdBy?.name || 'Team Member'}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography
                        variant="caption"
                        sx={{ color: 'text.secondary' }}
                      >
                        {formatRelativeTime(note.createdAt)}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => setEditingNote(note)}
                        title="Edit Note"
                      >
                        <IconEdit size={14} />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDeleteNote(note.id)}
                        title="Delete Note"
                        sx={{
                          color: 'text.secondary',
                          '&:hover': { color: 'error.main' },
                        }}
                      >
                        <IconTrash size={14} />
                      </IconButton>
                    </Box>
                  </Box>
                  <Box
                    className="prose prose-sm dark:prose-invert max-w-none"
                    dangerouslySetInnerHTML={{ __html: note.content }}
                  />
                </Box>
              ))}
            </Box>
          )}
        </Paper>

        {/* Edit Action Dialog */}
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

        {/* Edit Note Dialog */}
        <EditNoteDialog
          open={!!editingNote}
          onClose={() => setEditingNote(null)}
          note={editingNote}
          onSave={async (content) => {
            if (editingNote) {
              await updateNote({
                id: editingNote.id,
                feedbackId: feedback.id,
                content,
              });
              success('Internal note updated');
            }
          }}
        />
      </Box>
    </SectionErrorBoundary>
  );
}
