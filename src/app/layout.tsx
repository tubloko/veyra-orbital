import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { SkipLink } from '@/components/skip-link';
import { heroCopy } from '@/config/hero';
import { siteUrl } from '@/config/site';
import { motionPreferenceScript } from '@/motion/motion-preference-script';
import { fontVariableClassNames } from '@/theme/fonts';
import { readThemeFileColor } from '@/theme/read-theme-file-color';
import './globals.css';

const title = 'Veyra Orbital. One week, 112 sunrises.';

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title,
  description: heroCopy.lead,
  openGraph: { title, description: heroCopy.lead, type: 'website', siteName: 'Veyra Orbital' },
  twitter: { card: 'summary_large_image', title, description: heroCopy.lead },
};

export const viewport: Viewport = {
  themeColor: readThemeFileColor('color-night'),
  colorScheme: 'dark',
};

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      className={fontVariableClassNames}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionPreferenceScript }} />
      </head>
      <body>
        <SkipLink />
        {children}
      </body>
    </html>
  );
}
