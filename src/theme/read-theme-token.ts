import type { DurationToken, ThemeToken } from './theme-tokens';

const durationPattern = /^(\d+(?:\.\d+)?|\.\d+)(ms|s)$/;

export function readThemeToken(token: ThemeToken): string {
  const propertyName = `--${token}`;
  const value = getComputedStyle(document.documentElement).getPropertyValue(propertyName).trim();
  if (value === '') {
    throw new Error(`The theme does not define ${propertyName}.`);
  }
  return value;
}

export function readThemeDuration(token: DurationToken): number {
  const value = readThemeToken(token);
  const match = durationPattern.exec(value);
  if (match === null) {
    throw new Error(`--${token} is "${value}", which is not a duration in ms or s.`);
  }
  const amount = Number(match[1]);
  return match[2] === 's' ? amount * 1000 : amount;
}
