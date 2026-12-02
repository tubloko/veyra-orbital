import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { ColorToken } from './theme-tokens';

/*
 * For values the server writes into the document head, such as the theme colour, where no
 * stylesheet can be read. The theme file stays the one place each colour is defined.
 */
export function readThemeFileColor(token: ColorToken): string {
  const theme = readFileSync(path.join(process.cwd(), 'src/theme/theme.css'), 'utf8');
  const match = new RegExp(`--${token}:\\s*(#[\\da-f]{6});`, 'i').exec(theme);
  if (match?.[1] === undefined) {
    throw new Error(`The theme file does not define --${token} as a hex colour.`);
  }
  return match[1];
}
