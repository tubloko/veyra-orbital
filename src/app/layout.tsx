import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { SkipLink } from '@/components/skip-link';
import { heroCopy } from '@/config/hero';
import { motionPreferenceScript } from '@/motion/motion-preference-script';
import { fontVariableClassNames } from '@/theme/fonts';
import { readThemeFileColor } from '@/theme/read-theme-file-color';
import './globals.css';

export const metadata: Metadata = {
  title: 'Veyra Orbital. One week, 112 sunrises.',
  description: heroCopy.lead,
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
