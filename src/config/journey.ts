import type { HorizonPresetName } from '@/horizon/horizon-presets';

type JourneyStage = {
  still: HorizonPresetName;
  altitude: string;
  label: string;
  title: string;
  text: string;
};

export const journeyCopy = {
  title: 'The journey, from launch to orbit',
  altitudeUnit: 'kilometres',
  stages: [
    {
      still: 'journeyLaunch',
      altitude: '0 km',
      label: 'Launch · 05:40',
      title: 'You leave before dawn.',
      text: 'The pad is dark and the horizon is a straight line. It is the last time this week you will see it that way.',
    },
    {
      still: 'journeyMinuteThree',
      altitude: '100 km',
      label: 'Minute three',
      title: 'The sky runs out.',
      text: 'Blue thins to a film and stays behind. Above it there is no colour at all. Your hands float up from the armrests.',
    },
    {
      still: 'journeyOrbit',
      altitude: '420 km',
      label: 'Minute nine · Orbit',
      title: 'The horizon bends.',
      text: 'The engines stop. The whole sky you grew up under is now one thin line, and the sun is about to come over it.',
    },
  ] satisfies readonly JourneyStage[],
  firstSunrise: 'Sunrise 001 of 112',
  progress: { start: 'Launch', end: 'Orbit' },
} as const;

export const journeyReturnCopy = {
  label: 'Return',
  sentence: 'After sunrise 112 you come down, and the sky looks thicker than you remember.',
  count: { current: 'Sunrise 112', total: 'of 112' },
} as const;
