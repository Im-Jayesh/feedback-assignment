'use client';

import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Chip from '@mui/material/Chip';
import Link from 'next/link';
import {
  IconSparkles,
  IconChartBar,
  IconMoodSmile,
  IconAlertTriangle,
  IconBulb,
  IconExternalLink,
  IconFlame,
  IconChecklist,
  IconUser,
} from '@tabler/icons-react';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { SectionErrorBoundary } from '@/components/ui/SectionErrorBoundary';
import { useProductInsights } from '@/hooks/useInsights';

export default function ProductInsightsPage() {
  const { data: insights, isLoading } = useProductInsights();

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          Product Insights
        </Typography>
        <TableSkeleton rows={6} columns={3} />
      </Box>
    );
  }

  const byCategory = insights?.byCategory || [];
  const bySentiment = insights?.bySentiment || [];
  const bySource = insights?.bySource || [];
  const topRisks = insights?.topRisks || [];
  const topFeatures = insights?.topFeatureRequests || [];
  const highPriorityFeedbacks = insights?.highPriorityFeedbacks || [];

  return (
    <SectionErrorBoundary>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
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
            Product Intelligence & Insights
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Synthesized trends, sentiment distributions, and AI-extracted
            feature demand.
          </Typography>
        </Box>

        {/* 3 Metric Distribution Panels */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: 2.5,
          }}
        >
          {/* Panel 1: By Category */}
          <Paper
            className="shadcn-card"
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              backgroundColor: 'background.paper',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <IconChartBar size={18} />
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Breakdown by Category
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
              {byCategory.map((item) => (
                <Box key={item.category}>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      mb: 0.5,
                    }}
                  >
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>
                      {item.category.replace('_', ' ')}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: 'text.secondary' }}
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
                      }}
                    />
                  </Box>
                </Box>
              ))}
            </Box>
          </Paper>

          {/* Panel 2: By Sentiment */}
          <Paper
            className="shadcn-card"
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              backgroundColor: 'background.paper',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <IconMoodSmile size={18} />
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Sentiment Analysis
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
              {bySentiment.map((item) => (
                <Box key={item.sentiment}>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      mb: 0.5,
                    }}
                  >
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>
                      {item.sentiment.replace('_', ' ')}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: 'text.secondary' }}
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
                        backgroundColor:
                          item.sentiment === 'VERY_POSITIVE' ||
                          item.sentiment === 'POSITIVE'
                            ? 'primary.main'
                            : 'secondary.main',
                        borderRadius: 3,
                      }}
                    />
                  </Box>
                </Box>
              ))}
            </Box>
          </Paper>

          {/* Panel 3: By Source Channel */}
          <Paper
            className="shadcn-card"
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              backgroundColor: 'background.paper',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <IconSparkles size={18} />
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Feedback Channels
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
              {bySource.map((item) => (
                <Box key={item.source}>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      mb: 0.5,
                    }}
                  >
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>
                      {item.source.replace('_', ' ')}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: 'text.secondary' }}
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
                      }}
                    />
                  </Box>
                </Box>
              ))}
            </Box>
          </Paper>
        </Box>

        {/* Two Column Deep Dive: Top Extracted Features & Identified Risks */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '1.4fr 1fr' },
            gap: 3,
          }}
        >
          {/* Most Requested Features */}
          <Paper
            className="shadcn-card"
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              backgroundColor: 'background.paper',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <IconBulb size={18} />
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                Most Requested Features (AI Extracted)
              </Typography>
            </Box>

            {topFeatures.length === 0 ? (
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                No feature requests extracted yet. Run AI analysis on customer
                feedback to extract features.
              </Typography>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {topFeatures.map((feat) => (
                  <Box
                    key={feat.id}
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
                        alignItems: 'flex-start',
                        mb: 0.5,
                      }}
                    >
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {feat.description}
                      </Typography>
                      <Chip
                        label={`${feat.priority} Priority`}
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: '0.65rem',
                          fontWeight: 600,
                        }}
                      />
                    </Box>

                    {feat.customerImpact && (
                      <Typography
                        variant="caption"
                        sx={{
                          color: 'text.secondary',
                          display: 'block',
                          mb: 0.5,
                        }}
                      >
                        <strong>Impact:</strong> {feat.customerImpact}
                      </Typography>
                    )}

                    {feat.feedback && (
                      <Link
                        href={`/feedback/${feat.feedback.id}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          textDecoration: 'none',
                          color: 'inherit',
                          fontSize: '0.75rem',
                        }}
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            color: 'text.secondary',
                            '&:hover': { textDecoration: 'underline' },
                          }}
                        >
                          Customer: {feat.feedback.customerName} •{' '}
                          {feat.feedback.title}
                        </Typography>
                        <IconExternalLink size={12} />
                      </Link>
                    )}
                  </Box>
                ))}
              </Box>
            )}
          </Paper>

          {/* Identified Risks & Pain Points */}
          <Paper
            className="shadcn-card"
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              backgroundColor: 'background.paper',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <IconAlertTriangle size={18} />
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                Synthesized Operational Risks
              </Typography>
            </Box>

            {topRisks.length === 0 ? (
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                No active operational or compliance risks identified.
              </Typography>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                {topRisks.map((risk, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      p: 1.5,
                      borderRadius: 1.5,
                      backgroundColor: 'action.hover',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 1,
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{ color: 'error.main', fontWeight: 800 }}
                    >
                      •
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {risk}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
          </Paper>
        </Box>

        {/* High Priority / Urgent Feedback List */}
        <Paper
          className="shadcn-card"
          elevation={0}
          sx={{
            p: 3,
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
            backgroundColor: 'background.paper',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <IconFlame size={18} />
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              High-Priority Escalations
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {highPriorityFeedbacks.length === 0 ? (
              <Typography variant="body2" sx={{ color: 'text.secondary', py: 1 }}>
                No high priority escalations recorded.
              </Typography>
            ) : (
              highPriorityFeedbacks.map((fb) => (
                <Link
                  key={fb.id}
                  href={`/feedback/${fb.id}`}
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 1.5,
                      border: '1px solid',
                      borderColor: 'divider',
                      backgroundColor: 'background.paper',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      transition: 'border-color 0.15s ease',
                      '&:hover': { borderColor: 'primary.main' },
                    }}
                  >
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                        {fb.title}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{ color: 'text.secondary' }}
                      >
                        {fb.customerName} • Channel: {fb.source.replace('_', ' ')}{' '}
                        • Status: {fb.status}
                      </Typography>
                    </Box>
                    <Chip
                      label="High Priority"
                      size="small"
                      sx={{
                        backgroundColor: 'primary.main',
                        color: 'primary.contrastText',
                        fontWeight: 700,
                        fontSize: '0.65rem',
                        height: 22,
                      }}
                    />
                  </Box>
                </Link>
              ))
            )}
          </Box>
        </Paper>

        {/* Section: Open Action Items */}
        <Paper
          className="shadcn-card"
          elevation={0}
          sx={{
            p: 3,
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
            backgroundColor: 'background.paper',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <IconChecklist size={18} />
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                Active Action Items ({insights?.openActions?.length || 0})
              </Typography>
            </Box>
            <Link href="/actions" style={{ textDecoration: 'none' }}>
              <Typography
                variant="caption"
                sx={{
                  color: 'primary.main',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  '&:hover': { textDecoration: 'underline' },
                }}
              >
                View all in Tracker <IconExternalLink size={12} />
              </Typography>
            </Link>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {(insights?.openActions || []).length === 0 ? (
              <Typography variant="body2" sx={{ color: 'text.secondary', py: 1 }}>
                All action items are completed.
              </Typography>
            ) : (
              (insights?.openActions || []).map((act) => (
                <Box
                  key={act.id}
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    border: '1px solid',
                    borderColor: 'divider',
                    backgroundColor: 'background.paper',
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    justifyContent: 'space-between',
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    gap: 1.5,
                  }}
                >
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      {act.description}
                    </Typography>
                    {act.feedback && (
                      <Link
                        href={`/feedback/${act.feedback.id}`}
                        style={{ textDecoration: 'none', color: 'inherit' }}
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            color: 'text.secondary',
                            '&:hover': { textDecoration: 'underline' },
                          }}
                        >
                          Source: {act.feedback.title} ({act.feedback.category.replace('_', ' ')})
                        </Typography>
                      </Link>
                    )}
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip
                      icon={<IconUser size={12} />}
                      label={act.owner}
                      size="small"
                      sx={{ height: 22, fontSize: '0.65rem', borderRadius: 1 }}
                    />
                    <Chip
                      label={act.priority}
                      size="small"
                      sx={{
                        height: 22,
                        fontSize: '0.65rem',
                        fontWeight: 600,
                        backgroundColor:
                          act.priority === 'HIGH' ? 'primary.main' : 'action.hover',
                        color:
                          act.priority === 'HIGH' ? 'primary.contrastText' : 'text.primary',
                        borderRadius: 1,
                      }}
                    />
                    <Chip
                      label={act.status}
                      size="small"
                      variant="outlined"
                      sx={{ height: 22, fontSize: '0.65rem', borderRadius: 1 }}
                    />
                  </Box>
                </Box>
              ))
            )}
          </Box>
        </Paper>
      </Box>
    </SectionErrorBoundary>
  );
}
