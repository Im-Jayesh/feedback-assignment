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
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Pagination from '@mui/material/Pagination';
import Link from 'next/link';
import {
  IconSearch,
  IconPlus,
  IconTrash,
  IconMessageCircle,
  IconSparkles,
  IconFlame,
  IconExternalLink,
  IconFileText,
} from '@tabler/icons-react';
import { AppButton } from '@/components/ui/AppButton';
import { AppEmptyState } from '@/components/ui/AppEmptyState';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { SectionErrorBoundary } from '@/components/ui/SectionErrorBoundary';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useFeedbacks, useDeleteFeedback } from '@/hooks/useFeedbacks';
import { useDynamicModal } from '@/hooks/useDynamicModal';
import { useToast } from '@/contexts/ToastContext';
import {
  FEEDBACK_CATEGORIES,
  FEEDBACK_STATUSES,
  FEEDBACK_SOURCES,
  SENTIMENTS,
  PRIORITIES,
} from '@/constants/enums';
import { FeedbackItem } from '@/types/feedback';
import { formatRelativeTime, stripHtml } from '@/utils/formatters';

export default function FeedbackTrackerPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [sentiment, setSentiment] = useState('all');
  const [source, setSource] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [page, setPage] = useState(1);

  const { data: response, isLoading } = useFeedbacks({
    q: search || undefined,
    category: category !== 'all' ? category : undefined,
    status: status !== 'all' ? status : undefined,
    priority: priority !== 'all' ? priority : undefined,
    sentiment: sentiment !== 'all' ? sentiment : undefined,
    source: source !== 'all' ? source : undefined,
    sortBy,
    sortOrder: 'desc',
    page,
    limit: 8,
  });

  const { mutateAsync: deleteFeedback } = useDeleteFeedback();
  const { openModal } = useDynamicModal();
  const { success, error } = useToast();

  const feedbacks = response?.data || [];
  const meta = response?.meta || { total: 0, totalPages: 1 };

  const handleOpenDeleteModal = (item: FeedbackItem) => {
    openModal({
      id: `delete-feedback-${item.id}`,
      modal: ({ open, onClose }) => (
        <ConfirmDialog
          open={open}
          onClose={onClose}
          title="Delete Feedback"
          message={`Are you sure you want to permanently delete "${item.title}"? This will delete all associated AI analyses, feature requests, actions, and notes.`}
          confirmText="Delete Feedback"
          isDestructive
          onConfirm={async () => {
            try {
              await deleteFeedback(item.id);
              success('Feedback deleted successfully');
              onClose();
            } catch (err: any) {
              error(err.message || 'Failed to delete feedback');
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
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'center' },
            gap: 2,
          }}
        >
          <Box>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                color: 'text.primary',
                letterSpacing: '-0.02em',
              }}
            >
              Feedback Hub
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: 'text.secondary', mt: 0.5 }}
            >
              Curate, filter, and review customer submissions with automated
              Gemini AI insights.
            </Typography>
          </Box>

          <Link href="/feedback/new" style={{ textDecoration: 'none' }}>
            <AppButton variant="primary" startIcon={<IconPlus size={18} />}>
              Submit Feedback
            </AppButton>
          </Link>
        </Box>

        {/* Filters and Search Bar */}
        <Paper
          className="shadcn-card"
          elevation={0}
          sx={{
            p: 3,
            backgroundColor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                md: '2fr repeat(5, 1fr)',
              },
              gap: 1.5,
              alignItems: 'center',
            }}
          >
            {/* Search Input */}
            <TextField
              size="small"
              placeholder="Search title, customer, or content..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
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

            {/* Category Filter */}
            <FormControl size="small" fullWidth>
              <InputLabel id="filter-category-label">Category</InputLabel>
              <Select
                labelId="filter-category-label"
                label="Category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
              >
                <MenuItem value="all">All Categories</MenuItem>
                {FEEDBACK_CATEGORIES.map((c) => (
                  <MenuItem key={c.value} value={c.value}>
                    {c.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Status Filter */}
            <FormControl size="small" fullWidth>
              <InputLabel id="filter-status-label">Status</InputLabel>
              <Select
                labelId="filter-status-label"
                label="Status"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
              >
                <MenuItem value="all">All Statuses</MenuItem>
                {FEEDBACK_STATUSES.map((s) => (
                  <MenuItem key={s.value} value={s.value}>
                    {s.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Priority Filter */}
            <FormControl size="small" fullWidth>
              <InputLabel id="filter-priority-label">Priority</InputLabel>
              <Select
                labelId="filter-priority-label"
                label="Priority"
                value={priority}
                onChange={(e) => {
                  setPriority(e.target.value);
                  setPage(1);
                }}
              >
                <MenuItem value="all">All Priorities</MenuItem>
                {PRIORITIES.map((p) => (
                  <MenuItem key={p.value} value={p.value}>
                    {p.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Sentiment Filter */}
            <FormControl size="small" fullWidth>
              <InputLabel id="filter-sentiment-label">Sentiment</InputLabel>
              <Select
                labelId="filter-sentiment-label"
                label="Sentiment"
                value={sentiment}
                onChange={(e) => {
                  setSentiment(e.target.value);
                  setPage(1);
                }}
              >
                <MenuItem value="all">All Sentiments</MenuItem>
                {SENTIMENTS.map((s) => (
                  <MenuItem key={s.value} value={s.value}>
                    {s.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Source Filter */}
            <FormControl size="small" fullWidth>
              <InputLabel id="filter-source-label">Source</InputLabel>
              <Select
                labelId="filter-source-label"
                label="Source"
                value={source}
                onChange={(e) => {
                  setSource(e.target.value);
                  setPage(1);
                }}
              >
                <MenuItem value="all">All Sources</MenuItem>
                {FEEDBACK_SOURCES.map((src) => (
                  <MenuItem key={src.value} value={src.value}>
                    {src.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Paper>

        {/* Feedback List Section */}
        {isLoading ? (
          <TableSkeleton rows={6} columns={4} />
        ) : feedbacks.length === 0 ? (
          <AppEmptyState
            icon={<IconMessageCircle size={44} />}
            title="No feedback matching your filters"
            description="Try resetting your filters or search terms, or create a new feedback item."
            actionText="Submit First Feedback"
            onAction={() => (window.location.href = '/feedback/new')}
          />
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {feedbacks.map((item) => {
                const isHighPriority = item.analysis?.priority === 'HIGH';
                const isResolved =
                  item.status === 'RESOLVED' || item.status === 'CLOSED';

                return (
                  <Paper
                    key={item.id}
                    className="shadcn-card"
                    elevation={0}
                    sx={{
                      p: 3,
                      display: 'flex',
                      flexDirection: { xs: 'column', md: 'row' },
                      justifyContent: 'space-between',
                      alignItems: { xs: 'flex-start', md: 'center' },
                      gap: 2,
                      backgroundColor: 'background.paper',
                      borderColor: isHighPriority ? 'primary.main' : 'divider',
                      borderWidth: isHighPriority ? 2 : 1,
                      borderStyle: 'solid',
                    }}
                  >
                    {/* Main Content info */}
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          mb: 0.75,
                          flexWrap: 'wrap',
                        }}
                      >
                        <Link
                          href={`/feedback/${item.id}`}
                          style={{
                            textDecoration: 'none',
                            color: 'inherit',
                          }}
                        >
                          <Typography
                            variant="subtitle1"
                            sx={{
                              fontWeight: 700,
                              letterSpacing: '-0.01em',
                              '&:hover': { textDecoration: 'underline' },
                            }}
                          >
                            {item.title}
                          </Typography>
                        </Link>

                        {/* Category badge */}
                        <Chip
                          label={item.category.replace('_', ' ')}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: '0.65rem',
                            fontWeight: 600,
                            borderRadius: 1,
                            backgroundColor: 'action.hover',
                            color: 'text.secondary',
                          }}
                        />

                        {/* Status badge */}
                        <Chip
                          label={item.status}
                          size="small"
                          variant="outlined"
                          sx={{
                            height: 20,
                            fontSize: '0.65rem',
                            fontWeight: 600,
                            borderRadius: 1,
                            borderColor: isResolved ? 'divider' : 'primary.main',
                            color: isResolved ? 'text.secondary' : 'text.primary',
                          }}
                        />

                        {/* Priority Badge */}
                        {isHighPriority && (
                          <Chip
                            icon={
                              <IconFlame
                                size={12}
                              />
                            }
                            label="High Priority"
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: '0.65rem',
                              fontWeight: 800,
                              backgroundColor: 'primary.main',
                              color: 'primary.contrastText',
                              borderRadius: 1,
                            }}
                          />
                        )}

                        {/* Sentiment badge */}
                        {item.analysis?.sentiment && (
                          <Chip
                            label={item.analysis.sentiment.toLowerCase()}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: '0.65rem',
                              fontWeight: 500,
                              borderRadius: 1,
                              backgroundColor: 'action.hover',
                              color: 'text.secondary',
                            }}
                          />
                        )}
                      </Box>

                      {/* Content Preview */}
                      <Typography
                        variant="body2"
                        sx={{
                          color: 'text.secondary',
                          mb: 1.25,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          lineHeight: 1.5,
                        }}
                      >
                        {stripHtml(item.content)}
                      </Typography>

                      {/* Footer Metadata */}
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 2,
                          flexWrap: 'wrap',
                        }}
                      >
                        <Typography
                          variant="caption"
                          sx={{ color: 'text.secondary' }}
                        >
                          Customer: <strong>{item.customerName}</strong> (
                          {item.customerEmail})
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{ color: 'text.secondary' }}
                        >
                          Channel: {item.source.replace('_', ' ')}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{ color: 'text.secondary' }}
                        >
                          {formatRelativeTime(item.createdAt)}
                        </Typography>
                        {item._count && (
                          <Box sx={{ display: 'flex', gap: 1.5 }}>
                            {item._count.featureRequests > 0 && (
                              <Typography
                                variant="caption"
                                sx={{ fontWeight: 600 }}
                              >
                                {item._count.featureRequests} features
                              </Typography>
                            )}
                            {item._count.actions > 0 && (
                              <Typography
                                variant="caption"
                                sx={{ fontWeight: 600 }}
                              >
                                {item._count.actions} actions
                              </Typography>
                            )}
                            {item._count.notes > 0 && (
                              <Typography
                                variant="caption"
                                sx={{ fontWeight: 600 }}
                              >
                                {item._count.notes} notes
                              </Typography>
                            )}
                          </Box>
                        )}
                      </Box>
                    </Box>

                    {/* Actions */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Link
                        href={`/feedback/${item.id}`}
                        style={{ textDecoration: 'none' }}
                      >
                        <AppButton
                          variant="outlined"
                          size="small"
                          endIcon={<IconExternalLink size={14} />}
                        >
                          View Detail
                        </AppButton>
                      </Link>

                      <Tooltip title="Delete feedback">
                        <IconButton
                          size="small"
                          onClick={() => handleOpenDeleteModal(item)}
                          sx={{
                            color: 'text.secondary',
                            '&:hover': { color: 'error.main' },
                          }}
                        >
                          <IconTrash size={16} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Paper>
                );
              })}
            </Box>

            {/* Pagination Controls */}
            {(meta?.totalPages ?? 1) > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                <Pagination
                  count={meta?.totalPages ?? 1}
                  page={page}
                  onChange={(_, value) => setPage(value)}
                  shape="rounded"
                />
              </Box>
            )}
          </Box>
        )}
      </Box>
    </SectionErrorBoundary>
  );
}
