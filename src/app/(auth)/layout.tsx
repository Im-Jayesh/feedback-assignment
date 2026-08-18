import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { IconSparkles } from '@tabler/icons-react';
import Link from 'next/link';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        backgroundColor: 'background.default',
      }}
    >
      {/* Left side: Form content */}
      <Box
        sx={{
          flex: { xs: 1, md: '0 0 45%', lg: '0 0 40%' },
          display: 'flex',
          flexDirection: 'column',
          p: { xs: 3, md: 6 },
        }}
      >
        <Box sx={{ mb: 'auto' }}>
          <Link
            href="/"
            style={{
              textDecoration: 'none',
              color: 'inherit',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: 1,
                backgroundColor: 'primary.main',
                color: 'primary.contrastText',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <IconSparkles size={16} />
            </Box>
            <Typography
              sx={{
                fontWeight: 800,
                letterSpacing: '-0.02em',
                color: 'text.primary',
              }}
            >
              VibeCheck
            </Typography>
          </Link>
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flex: 1,
          }}
        >
          <Box sx={{ width: '100%', maxWidth: 400 }}>{children}</Box>
        </Box>

        <Box sx={{ mt: 'auto' }}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            © {new Date().getFullYear()} VibeCheck. All rights reserved.
          </Typography>
        </Box>
      </Box>

      {/* Right side: Decorative / Branding */}
      <Box
        sx={{
          flex: 1,
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#09090b', // Dark background for contrast
          color: '#ffffff',
          position: 'relative',
          overflow: 'hidden',
          p: 8,
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '120%',
            height: '120%',
            background:
              'radial-gradient(circle at center, rgba(255,255,255,0.08) 0%, transparent 60%)',
            pointerEvents: 'none',
          }}
        />
        <Box sx={{ maxWidth: 480, textAlign: 'center', zIndex: 1 }}>
          <IconSparkles size={48} style={{ opacity: 0.8, marginBottom: 24 }} />
          <Typography
            variant="h3"
            sx={{
              fontWeight: 800,
              letterSpacing: '-0.03em',
              mb: 2,
              lineHeight: 1.1,
            }}
          >
            Customer Feedback Intelligence
          </Typography>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 400,
              color: 'rgba(255,255,255,0.7)',
              lineHeight: 1.5,
            }}
          >
            Automate triage with Google Gemini AI, extract high-impact feature
            requests, and detect churn risks in real-time.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
