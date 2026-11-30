import type { Metadata } from 'next';
import { Geist_Mono, Inter } from 'next/font/google';
import { cookies } from 'next/headers';
import '../styles/globals.css';
import { Providers } from '@/providers/providers';
import { THEME_COOKIE, parseTheme } from '@/lib/theme';

const interSans = Inter({
  variable: '--font-inter-sans-next',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono-next',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Financy',
};

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  const cookieStore = await cookies();
  const theme = parseTheme(cookieStore.get(THEME_COOKIE)?.value);

  return (
    <html
      lang='pt-BR'
      // Without data-theme, the CSS follows prefers-color-scheme ("Automático").
      data-theme={theme === 'auto' ? undefined : theme}
      className={`${interSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className='min-h-full flex flex-col'>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
