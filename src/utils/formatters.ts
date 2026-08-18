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
