import { describe, expect, it } from 'vitest';
import { choosePixelRatio } from './render-resolution';

describe('choosePixelRatio', () => {
  it('caps the pixel ratio at 1.5 below 768 pixels', () => {
    expect(choosePixelRatio({ devicePixelRatio: 3, viewportWidth: 375 })).toBe(1.5);
    expect(choosePixelRatio({ devicePixelRatio: 2, viewportWidth: 767 })).toBe(1.5);
  });

  it('caps the pixel ratio at 2 from 768 pixels', () => {
    expect(choosePixelRatio({ devicePixelRatio: 3, viewportWidth: 768 })).toBe(2);
    expect(choosePixelRatio({ devicePixelRatio: 2.5, viewportWidth: 1920 })).toBe(2);
  });

  it('keeps a device pixel ratio that is below the cap', () => {
    expect(choosePixelRatio({ devicePixelRatio: 1, viewportWidth: 375 })).toBe(1);
    expect(choosePixelRatio({ devicePixelRatio: 1.25, viewportWidth: 1440 })).toBe(1.25);
  });
});
