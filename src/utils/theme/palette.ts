import { PaletteOptions } from '@mui/material/styles';

export const lightPalette: PaletteOptions = {
  mode: 'light',
  primary: {
    main: '#09090b', // Shadcn pure black
    light: '#18181b',
    dark: '#000000',
    contrastText: '#f8fafc',
  },
  secondary: {
    main: '#f1f5f9', // Shadcn subtle gray
    light: '#f8fafc',
    dark: '#e2e8f0',
    contrastText: '#0f172a',
  },
  success: {
    main: '#09090b',
    light: '#18181b',
    dark: '#000000',
    contrastText: '#f8fafc',
  },
  warning: {
    main: '#f1f5f9',
    light: '#f8fafc',
    dark: '#e2e8f0',
    contrastText: '#0f172a',
  },
  error: {
    main: '#ef4444',
    light: '#f87171',
    dark: '#dc2626',
    contrastText: '#f8fafc',
  },
  info: {
    main: '#09090b',
    light: '#18181b',
    dark: '#000000',
    contrastText: '#f8fafc',
  },
  background: {
    default: '#ffffff', // Shadcn pure white canvas
    paper: '#ffffff', // Pure white card surface
  },
  text: {
    primary: '#09090b', // Deep slate
    secondary: '#64748b', // Slate muted
    disabled: '#94a3b8',
  },
  divider: '#e2e8f0', // Crisp subtle gray border
};

export const darkPalette: PaletteOptions = {
  mode: 'dark',
  primary: {
    main: '#f8fafc', // Shadcn pure white
    light: '#ffffff',
    dark: '#f1f5f9',
    contrastText: '#09090b',
  },
  secondary: {
    main: '#1e293b', // Muted slate dark
    light: '#334155',
    dark: '#0f172a',
    contrastText: '#f8fafc',
  },
  success: {
    main: '#f8fafc',
    light: '#ffffff',
    dark: '#f1f5f9',
    contrastText: '#09090b',
  },
  warning: {
    main: '#1e293b',
    light: '#334155',
    dark: '#0f172a',
    contrastText: '#f8fafc',
  },
  error: {
    main: '#f87171',
    light: '#fca5a5',
    dark: '#ef4444',
    contrastText: '#f8fafc',
  },
  info: {
    main: '#f8fafc',
    light: '#ffffff',
    dark: '#f1f5f9',
    contrastText: '#09090b',
  },
  background: {
    default: '#050505', // Deep dark slate background
    paper: '#121212', // Slightly lighter dark surface
  },
  text: {
    primary: '#f8fafc', // Bright white text
    secondary: '#94a3b8', // Muted dark text
    disabled: '#475569',
  },
  divider: '#1e293b', // Shadcn dark border
};
