export const colorTokens = [
  'color-night',
  'color-night-raised',
  'color-hairline',
  'color-bone',
  'color-bone-muted',
  'color-bone-faint',
  'color-amber',
  'color-amber-bright',
  'color-ember',
] as const;

export const durationTokens = [
  'duration-fast',
  'duration-base',
  'duration-slow',
  'duration-sunrise',
] as const;

export const easingTokens = ['ease-out', 'ease-in-out'] as const;

export type ColorToken = (typeof colorTokens)[number];
export type DurationToken = (typeof durationTokens)[number];
export type EasingToken = (typeof easingTokens)[number];
export type ThemeToken = ColorToken | DurationToken | EasingToken;
