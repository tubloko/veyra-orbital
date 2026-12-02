import localFont from 'next/font/local';

// next/font reads its options at build time, so every option has to be a literal.
export const fraunces = localFont({
  src: '../../node_modules/@fontsource-variable/fraunces/files/fraunces-latin-opsz-normal.woff2',
  weight: '100 900',
  style: 'normal',
  variable: '--font-fraunces',
  display: 'swap',
  fallback: ['Fraunces Fallback', 'Iowan Old Style', 'Palatino Linotype', 'Georgia', 'serif'],
  adjustFontFallback: false,
});

export const frauncesItalic = localFont({
  src: '../../node_modules/@fontsource-variable/fraunces/files/fraunces-latin-opsz-italic.woff2',
  weight: '100 900',
  style: 'italic',
  variable: '--font-fraunces-italic',
  display: 'swap',
  preload: false,
  fallback: [
    'Fraunces Italic Fallback',
    'Iowan Old Style',
    'Palatino Linotype',
    'Georgia',
    'serif',
  ],
  adjustFontFallback: false,
});

export const hankenGrotesk = localFont({
  src: '../../node_modules/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2',
  weight: '100 900',
  style: 'normal',
  variable: '--font-hanken-grotesk',
  display: 'swap',
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
  adjustFontFallback: 'Arial',
});

export const fontVariableClassNames = [
  fraunces.variable,
  frauncesItalic.variable,
  hankenGrotesk.variable,
].join(' ');
