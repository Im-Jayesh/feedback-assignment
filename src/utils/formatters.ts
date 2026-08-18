import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns';

export const formatDate = (
  dateString?: string | Date | null,
  pattern = 'MMM dd, yyyy'
): string => {
  if (!dateString) return '-';
  const date =
    typeof dateString === 'string' ? parseISO(dateString) : dateString;
  if (!isValid(date)) return '-';
  return format(date, pattern);
};

export const formatRelativeTime = (
  dateString?: string | Date | null
): string => {
  if (!dateString) return '-';
  const date =
    typeof dateString === 'string' ? parseISO(dateString) : dateString;
  if (!isValid(date)) return '-';
  return formatDistanceToNow(date, { addSuffix: true });
};

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-US').format(num);
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
};

export const stripHtml = (html?: string | null): string => {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
};

