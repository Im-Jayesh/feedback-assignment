'use client';

import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Chip from '@mui/material/Chip';
import Link from 'next/link';
import {
  IconMessageCircle,
  IconFlame,
  IconChecklist,
  IconCircleCheck,
  IconMoodSmile,
  IconMoodSad,
  IconPlus,
  IconArrowRight,
  IconSparkles,
} from '@tabler/icons-react';
import { AppButton } from '@/components/ui/AppButton';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { SectionErrorBoundary } from '@/components/ui/SectionErrorBoundary';
import { useDashboardMetrics } from '@/hooks/useDashboard';
import { FEEDBACK_CATEGORIES } from '@/constants/enums';
import { formatRelativeTime } from '@/utils/formatters';

export default function DashboardOverviewPage() {
  const { data: dashboardData, isLoading } = useDashboardMetrics();

  const metrics = dashboardData?.metrics || {
    totalFeedback: 0,
    positiveFeedback: 0,
    negativeFeedback: 0,
    highPriorityFeedback: 0,
    openActions: 0,
    completedActions: 0,
    unresolvedFeedback: 0,
  };

  const recentFeedback = dashboardData?.recentFeedback || [];
  const categoryBreakdown = dashboardData?.categoryBreakdown || [];

  return (
    <SectionErrorBoundary>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
        {/* Header Hero Banner */}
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
              Product Intelligence
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: 'text.secondary', mt: 0.5 }}
            >
              Track customer demand, AI classifications, and prioritize feature
              roadmaps.
            </Typography>
          </Box>

          <Link href="/feedback/new" style={{ textDecoration: 'none' }}>
            <AppButton variant="primary" startIcon={<IconPlus size={18} />}>
              Submit Feedback
            </AppButton>
          </Link>
        </Box>

        {/* Top Metric Cards */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(4, 1fr)',
            },
            gap: 2,
          }}
        >
          {/* Card 1: Total Feedback */}
          <Paper
            className="shadcn-card"
            elevation={0}
            sx={{
              p: 3,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 1.5,
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: 'text.secondary',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                Total Feedback
              </Typography>
              <IconMessageCircle size={18} />
            </Box>
            <Typography
              variant="h4"
              sx={{ fontWeight: 800, letterSpacing: '-0.02em' }}
            >
              {isLoading ? '...' : metrics.totalFeedback}
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}
            >
              {metrics.unresolvedFeedback} unresolved items
            </Typography>
          </Paper>

          {/* Card 2: High Priority */}
          <Paper
            className="shadcn-card"
            elevation={0}
            sx={{
              p: 3,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 1.5,
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: 'text.secondary',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                High Priority
              </Typography>
              <IconFlame size={18} />
            </Box>
            <Typography
              variant="h4"
              sx={{ fontWeight: 800, letterSpacing: '-0.02em' }}
            >
              {isLoading ? '...' : metrics.highPriorityFeedback}
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}
            >
              Requiring product attention
            </Typography>
          </Paper>

          {/* Card 3: Sentiment Breakdown */}
          <Paper
            className="shadcn-card"
            elevation={0}
            sx={{
              p: 3,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 1.5,
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: 'text.secondary',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                Sentiment Ratio
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                <IconMoodSmile size={16} />
                <IconMoodSad size={16} />
              </Box>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
              <Typography
                variant="h4"
                sx={{ fontWeight: 800, letterSpacing: '-0.02em' }}
              >
                {isLoading ? '...' : metrics.positiveFeedback}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                pos / {metrics.negativeFeedback} neg
              </Typography>
            </Box>
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}
            >
              Extracted via Gemini AI
            </Typography>
          </Paper>

          {/* Card 4: Open Action Items */}
          <Paper
            className="shadcn-card"
            elevation={0}
            sx={{
              p: 3,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 1.5,
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: 'text.secondary',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                Open Actions
              </Typography>
              <IconChecklist size={18} />
            </Box>
            <Typography
              variant="h4"
              sx={{ fontWeight: 800, letterSpacing: '-0.02em' }}
            >
              {isLoading ? '...' : metrics.openActions}
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}
            >
              {metrics.completedActions} completed tasks
            </Typography>
          </Paper>
        </Box>

        {/* Two Column Section: Category Distribution & Recent Feedbacks */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '1fr 2fr' },
            gap: 3,
          }}
        >
          {/* Category Distribution Card */}
          <Paper
            className="shadcn-card"
            elevation={0}
            sx={{
              p: 3,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <IconSparkles size={18} />
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                Feedback Categories
              </Typography>
            </Box>
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', mb: 2.5 }}
            >
              Live distribution of customer submissions across modules.
            </Typography>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                flexGrow: 1,
              }}
            >
              {categoryBreakdown.map((item) => {
                const meta = FEEDBACK_CATEGORIES.find(
                  (c) => c.value === item.category
                );
                return (
                  <Box key={item.category}>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        mb: 0.5,
                      }}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {meta?.label || item.category}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{ color: 'text.secondary', fontWeight: 600 }}
                      >
                        {item.count} ({item.percentage}%)
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: 'action.hover',
                        overflow: 'hidden',
                      }}
                    >
                      <Box
                        sx={{
                          height: '100%',
                          width: `${Math.max(item.percentage, item.count > 0 ? 8 : 0)}%`,
                          backgroundColor: 'primary.main',
                          borderRadius: 3,
                          transition: 'width 0.4s ease',
                        }}
                      />
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Paper>

          {/* Recent Feedbacks Table / List */}
          <Paper
            className="shadcn-card"
            elevation={0}
            sx={{
              p: 3,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2.5,
              }}
            >
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Recent Feedback Activity
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Latest submissions analyzed by Gemini AI
                </Typography>
              </Box>

              <Link href="/feedback" style={{ textDecoration: 'none' }}>
                <AppButton
                  variant="ghost"
                  size="small"
                  endIcon={<IconArrowRight size={16} />}
                >
                  View All
                </AppButton>
              </Link>
            </Box>

            {isLoading ? (
              <TableSkeleton rows={4} columns={3} />
            ) : recentFeedback.length === 0 ? (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  No feedback records found. Submit your first feedback item.
                </Typography>
              </Box>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {recentFeedback.map((item) => (
                  <Link
                    key={item.id}
                    href={`/feedback/${item.id}`}
                    style={{ textDecoration: 'none', color: 'inherit' }}
                  >
                    <Box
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
                        transition:
                          'border-color 0.15s ease, background-color 0.15s ease',
                        '&:hover': {
                          borderColor: 'primary.main',
                          backgroundColor: 'action.hover',
                        },
                      }}
                    >
                      <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            mb: 0.5,
                            flexWrap: 'wrap',
                          }}
                        >
                          <Typography
                            variant="subtitle2"
                            noWrap
                            sx={{ fontWeight: 600 }}
                          >
                            {item.title}
                          </Typography>
                          <Chip
                            label={item.category.replace('_', ' ')}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: '0.65rem',
                              fontWeight: 600,
                              borderRadius: 1,
                            }}
                          />
                          <Chip
                            label={item.status}
                            size="small"
                            variant="outlined"
                            sx={{
                              height: 20,
                              fontSize: '0.65rem',
                              fontWeight: 600,
                              borderRadius: 1,
                            }}
                          />
                        </Box>

                        {item.analysis?.summary && (
                          <Typography
                            variant="caption"
                            sx={{
                              color: 'text.secondary',
                              display: '-webkit-box',
                              WebkitLineClamp: 1,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                              mb: 0.5,
                            }}
                          >
                            AI: {item.analysis.summary}
                          </Typography>
                        )}

                        <Typography
                          variant="caption"
                          sx={{ color: 'text.secondary' }}
                        >
                          By {item.customerName} •{' '}
                          {formatRelativeTime(item.createdAt)}
                        </Typography>
                      </Box>

                      {item.analysis?.priority === 'HIGH' && (
                        <Chip
                          label="Urgent"
                          size="small"
                          sx={{
                            backgroundColor: 'error.main',
                            color: '#ffffff',
                            fontWeight: 700,
                            fontSize: '0.65rem',
                            height: 20,
                          }}
                        />
                      )}
                    </Box>
                  </Link>
                ))}
              </Box>
            )}
          </Paper>
        </Box>
      </Box>
    </SectionErrorBoundary>
  );
}
