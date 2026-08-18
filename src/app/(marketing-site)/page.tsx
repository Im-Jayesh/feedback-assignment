'use client';

import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Chip from '@mui/material/Chip';
import Link from 'next/link';
import {
  IconSparkles,
  IconShieldLock,
  IconChecklist,
  IconChartBar,
  IconLayersLinked,
  IconDatabase,
  IconArrowRight,
} from '@tabler/icons-react';
import { AppButton } from '@/components/ui/AppButton';

const PILLARS = [
  {
    icon: <IconSparkles size={22} />,
    title: 'Google Gemini & LangChain AI',
    description:
      'Automated executive summaries, sentiment scoring, feature request extractions, and risk logs with structured output contracts.',
  },
  {
    icon: <IconDatabase size={22} />,
    title: 'Neon Cloud PostgreSQL',
    description:
      'Production-grade serverless relational database managed through Neon and type-safe Prisma ORM schema.',
  },
  {
    icon: <IconShieldLock size={22} />,
    title: 'JWT Auth & Middleware Guard',
    description:
      'Bcrypt password hashing (cost 12), Jose JWT tokens, httpOnly cookies, and strict Next.js App Router route guarding.',
  },
  {
    icon: <IconChecklist size={22} />,
    title: 'Action Items & 1-Click Conversion',
    description:
      'Seamlessly convert AI recommended next steps directly into assigned action items with due dates and statuses.',
  },
  {
    icon: <IconLayersLinked size={22} />,
    title: 'TanStack Query v5 + Zod',
    description:
      'Robust query key factories, optimistic mutations, server-side data validations, and standardized error handling wrappers.',
  },
  {
    icon: <IconChartBar size={22} />,
    title: 'Product Intelligence Analytics',
    description:
      'Computed metrics by category, sentiment, and source channel to empower product managers in roadmap triage.',
  },
];

export default function MarketingPage() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: 'background.default',
        color: 'text.primary',
      }}
    >
      {/* Top Simple Header */}
      <Box
        sx={{
          borderBottom: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'background.paper',
          py: 2,
          px: { xs: 2, sm: 4 },
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Box
            sx={{
              width: 32,
              height: 32,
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
          <Typography
            variant="subtitle1"
            sx={{ fontWeight: 800, letterSpacing: '-0.02em' }}
          >
            VibeCheck
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Link href="/login" style={{ textDecoration: 'none' }}>
            <AppButton variant="ghost" size="small">
              Sign In
            </AppButton>
          </Link>
          <Link href="/dashboard" style={{ textDecoration: 'none' }}>
            <AppButton variant="primary" size="small">
              Open App
            </AppButton>
          </Link>
        </Box>
      </Box>

      {/* Hero Section */}
      <Container
        maxWidth="md"
        sx={{ py: { xs: 8, md: 12 }, textAlign: 'center' }}
      >
        <Chip
          icon={<IconSparkles size={14} />}
          label="AI Customer Feedback & Product Insights Tracker"
          sx={{
            mb: 3,
            fontWeight: 600,
            fontSize: '0.75rem',
            backgroundColor: 'action.hover',
            border: '1px solid',
            borderColor: 'divider',
          }}
        />

        <Typography
          variant="h1"
          sx={{
            fontWeight: 900,
            letterSpacing: '-0.03em',
            fontSize: { xs: '2.5rem', sm: '3.5rem', md: '4rem' },
            lineHeight: 1.15,
            mb: 2.5,
            color: 'text.primary',
          }}
        >
          Customer Feedback Intelligence for Fast-Moving Teams
        </Typography>

        <Typography
          variant="h6"
          sx={{
            color: 'text.secondary',
            fontWeight: 400,
            maxWidth: 620,
            mx: 'auto',
            lineHeight: 1.6,
            mb: 4.5,
            fontSize: { xs: '1rem', sm: '1.15rem' },
          }}
        >
          Automate triage with Google Gemini AI, extract high-impact feature
          requests, detect churn risks, and track roadmap actions in a
          minimalist modern workspace.
        </Typography>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          <Link href="/dashboard" style={{ textDecoration: 'none' }}>
            <AppButton
              variant="primary"
              size="large"
              endIcon={<IconArrowRight size={18} />}
              sx={{ px: 3.5, py: 1.25 }}
            >
              Enter Workspace
            </AppButton>
          </Link>

          <Link href="/feedback" style={{ textDecoration: 'none' }}>
            <AppButton variant="outlined" size="large" sx={{ px: 3, py: 1.25 }}>
              Explore Feedback Hub
            </AppButton>
          </Link>
        </Box>
      </Container>

      {/* Features Grid */}
      <Container maxWidth="lg" sx={{ pb: { xs: 8, md: 12 } }}>
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography
            variant="h4"
            sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}
          >
            Enterprise Product Pillars
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Designed for scale, type safety, and zero-hallucination structured
            AI extractions.
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: '1fr 1fr',
              md: 'repeat(3, 1fr)',
            },
            gap: 2.5,
          }}
        >
          {PILLARS.map((p) => (
            <Paper
              key={p.title}
              className="shadcn-card"
              elevation={0}
              sx={{
                p: 3,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 1.5,
                  backgroundColor: 'action.hover',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 2,
                }}
              >
                {p.icon}
              </Box>

              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                {p.title}
              </Typography>

              <Typography
                variant="body2"
                sx={{ color: 'text.secondary', lineHeight: 1.6 }}
              >
                {p.description}
              </Typography>
            </Paper>
          ))}
        </Box>
      </Container>
    </Box>
  );
}
