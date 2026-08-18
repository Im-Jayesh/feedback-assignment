export const COOKIES = {
  ACCESS_TOKEN: 'auth_access_token',
  REFRESH_TOKEN: 'auth_refresh_token',
  THEME_MODE: 'themeMode',
} as const;

export const TOKEN_EXPIRY_THRESHOLD_SECONDS = 30; // Proactive refresh 30s before expiry
