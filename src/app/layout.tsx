import type { Metadata } from 'next';
import { Inter, Geist } from 'next/font/google';
import { cookies } from 'next/headers';
import { COOKIES } from '@/constants/cookies';
import { ThemeMode } from '@/types/theme';
import { Providers } from './components/Providers';
import './global.css';
import { cn } from '@/lib/utils';

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'VibeCheck | Product Feedback & Intelligence',
  description:
    'Modern, minimal Shadcn-style product feedback intelligence platform powered by Next.js App Router, Neon Cloud PostgreSQL, and Google Gemini AI.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const themeCookie = cookieStore.get(COOKIES.THEME_MODE)?.value as
    | ThemeMode
    | undefined;
  const initialThemeMode: ThemeMode =
    themeCookie === 'light' || themeCookie === 'dark' ? themeCookie : 'light';

  return (
    <html
      lang="en"
      className={cn(
        inter.variable,
        initialThemeMode,
        'font-sans',
        geist.variable
      )}
      data-theme={initialThemeMode}
    >
      <body className={inter.className}>
        <Providers initialThemeMode={initialThemeMode}>{children}</Providers>
      </body>
    </html>
  );
}
