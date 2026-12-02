import { describe, expect, it } from 'vitest';
import { horizonPresets } from '@/horizon/horizon-presets';
import { describeJourneyHorizon } from '@/horizon/journey-mapping';
import { chooseCoverStill, coverStills } from './cover-still';

describe('chooseCoverStill', () => {
  it('chooses the still nearest to the climb', () => {
    expect(chooseCoverStill(0)).toBe('journeyLaunch');
    expect(chooseCoverStill(0.24)).toBe('journeyLaunch');
    expect(chooseCoverStill(0.26)).toBe('journeyMinuteThree');
    expect(chooseCoverStill(0.5)).toBe('journeyMinuteThree');
    expect(chooseCoverStill(0.74)).toBe('journeyMinuteThree');
    expect(chooseCoverStill(0.76)).toBe('journeyOrbit');
    expect(chooseCoverStill(1)).toBe('journeyOrbit');
  });

  it('describes each still by the climb its preset shows', () => {
    for (const aspectRatio of [375 / 812, 16 / 9]) {
      for (const { climb, preset } of coverStills) {
        expect(horizonPresets[preset](aspectRatio)).toEqual(
          describeJourneyHorizon({ aspectRatio, climb }),
        );
      }
    }
  });
});
