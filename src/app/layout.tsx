import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SkipLink } from '@/components/skip-link';
import { motionPreferenceScript } from '@/motion/motion-preference-script';
import { fontVariableClassNames } from '@/theme/fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'Veyra Orbital',
  description: 'Week-long stays on a private space station.',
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
