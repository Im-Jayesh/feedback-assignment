export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    ME: '/api/auth/me',
    LOGOUT: '/api/auth/logout',
  },
  FEEDBACKS: {
    BASE: '/api/feedback',
    DETAIL: '/api/feedback/:id',
    ANALYZE: '/api/feedback/:id/analyze',
    NOTES: '/api/feedback/:id/notes',
  },
  ACTIONS: {
    BASE: '/api/actions',
    DETAIL: '/api/actions/:id',
  },
  NOTES: {
    DETAIL: '/api/notes/:id',
  },
  DASHBOARD: {
    BASE: '/api/dashboard',
  },
  INSIGHTS: {
    BASE: '/api/insights',
  },
} as const;
