'use client';

import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerAuth } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setServerError(null);
      await registerAuth(data);
      router.push('/dashboard');
    } catch (err: any) {
      setServerError(err.message || 'Registration failed');
    }
  };

  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: 440,
        backgroundColor: '#121212',
        borderRadius: '12px',
        border: '1px solid #2a2a2a',
        overflow: 'hidden',
        boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <Box sx={{ p: { xs: 4, md: 5 } }}>
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: '#ffffff',
              mb: 1,
              fontSize: '1.5rem',
            }}
          >
            Create Account
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: '#888888', fontSize: '0.9rem' }}
          >
            Set up your credentials to access your workspace
          </Typography>
        </Box>

        {serverError && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {serverError}
          </Alert>
        )}

        <Box
          component="form"
          onSubmit={handleSubmit(onSubmit)}
          sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}
        >
          <Box>
            <Box
              component="input"
              placeholder="Username"
              type="text"
              {...register('name')}
              sx={{
                width: '100%',
                p: '16px',
                borderRadius: 2.5,
                backgroundColor: '#1a1a1a',
                border: '1px solid #333333',
                color: '#ffffff',
                outline: 'none',
                fontSize: '0.95rem',
                transition: 'border-color 0.2s',
                '&:focus': {
                  borderColor: '#555555',
                },
                '&::placeholder': {
                  color: '#666666',
                },
              }}
            />
            {errors.name && (
              <Typography
                variant="caption"
                sx={{ color: '#ff5252', mt: 0.5, display: 'block', px: 1 }}
              >
                {errors.name.message}
              </Typography>
            )}
          </Box>

          <Box>
            <Box
              component="input"
              placeholder="Email"
              type="email"
              {...register('email')}
              sx={{
                width: '100%',
                p: '16px',
                borderRadius: 2.5,
                backgroundColor: '#1a1a1a',
                border: '1px solid #333333',
                color: '#ffffff',
                outline: 'none',
                fontSize: '0.95rem',
                transition: 'border-color 0.2s',
                '&:focus': {
                  borderColor: '#555555',
                },
                '&::placeholder': {
                  color: '#666666',
                },
              }}
            />
            {errors.email && (
              <Typography
                variant="caption"
                sx={{ color: '#ff5252', mt: 0.5, display: 'block', px: 1 }}
              >
                {errors.email.message}
              </Typography>
            )}
          </Box>

          <Box>
            <Box
              component="input"
              placeholder="Password"
              type="password"
              {...register('password')}
              sx={{
                width: '100%',
                p: '16px',
                borderRadius: 2.5,
                backgroundColor: '#1a1a1a',
                border: '1px solid #333333',
                color: '#ffffff',
                outline: 'none',
                fontSize: '0.95rem',
                transition: 'border-color 0.2s',
                '&:focus': {
                  borderColor: '#555555',
                },
                '&::placeholder': {
                  color: '#666666',
                },
              }}
            />
            {errors.password && (
              <Typography
                variant="caption"
                sx={{ color: '#ff5252', mt: 0.5, display: 'block', px: 1 }}
              >
                {errors.password.message}
              </Typography>
            )}
          </Box>

          <Box
            component="button"
            type="submit"
            disabled={isSubmitting}
            sx={{
              width: '100%',
              backgroundColor: '#ffffff',
              color: '#000000',
              fontWeight: 800,
              fontSize: '0.9rem',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              borderRadius: '8px',
              p: '18px',
              border: 'none',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              opacity: isSubmitting ? 0.7 : 1,
              transition: 'background-color 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mt: 1,
              '&:hover': {
                backgroundColor: '#e6e6e6',
              },
            }}
          >
            {isSubmitting ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              'Unlock'
            )}
          </Box>
        </Box>
      </Box>

      {/* Footer Section */}
      <Box
        sx={{
          backgroundColor: '#1a1a1a',
          p: 4,
          borderTop: '1px solid #2a2a2a',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          gap: 2.5,
        }}
      >
        <Link
          href="/login"
          style={{
            color: '#888888',
            textDecoration: 'none',
            fontSize: '0.85rem',
            fontWeight: 500,
          }}
        >
          Already have an account? Login
        </Link>
      </Box>
    </Box>
  );
}
