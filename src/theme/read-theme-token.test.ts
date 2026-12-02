import { afterEach, describe, expect, it, vi } from 'vitest';
import { readThemeDuration, readThemeToken } from './read-theme-token';

function stubThemeProperties(properties: Record<string, string>) {
  vi.stubGlobal('document', { documentElement: {} });
  vi.stubGlobal('getComputedStyle', () => ({
    getPropertyValue: (name: string) => properties[name] ?? '',
  }));
}

describe('readThemeToken', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the trimmed value of the custom property', () => {
    stubThemeProperties({ '--color-amber': ' #f2a33a ' });

    expect(readThemeToken('color-amber')).toBe('#f2a33a');
  });

  it('fails visibly when the theme does not define the token', () => {
    stubThemeProperties({});

    expect(() => readThemeToken('color-amber')).toThrow('--color-amber');
  });
});

describe('readThemeDuration', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('keeps milliseconds as they are', () => {
    stubThemeProperties({ '--duration-fast': '180ms' });

    expect(readThemeDuration('duration-fast')).toBe(180);
  });

  it('converts seconds to milliseconds', () => {
    stubThemeProperties({ '--duration-slow': '0.9s', '--duration-sunrise': '3s' });

    expect(readThemeDuration('duration-slow')).toBe(900);
    expect(readThemeDuration('duration-sunrise')).toBe(3000);
  });

  it('rejects a value that is not a duration', () => {
    stubThemeProperties({ '--duration-base': 'fast' });

    expect(() => readThemeDuration('duration-base')).toThrow('--duration-base');
  });
});
