'use client';

import { HorizonCanvas, type HorizonFrame } from '@/horizon/horizon-canvas';
import type { HorizonParameters } from '@/horizon/horizon-parameters';
import { HorizonStill } from '@/horizon/horizon-still';
import { coverStills, type CoverStill } from './cover-still';

type JourneyHorizonProps = {
  isLive: boolean;
  coverStill: CoverStill;
  describeFrame: (frame: HorizonFrame) => HorizonParameters;
};

/*
 * The live canvas over the cover still nearest to the current climb. Outside the pin the scene
 * is at the very start or past the end of the climb, which the launch and orbit stills show
 * exactly; during a hand-over the nearest still stands in until the canvas draws, and the canvas
 * then appears at once.
 */
export function JourneyHorizon({ isLive, coverStill, describeFrame }: JourneyHorizonProps) {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-1 hidden motion-full:block">
      {coverStills.map(({ preset }) => (
        <div
          key={preset}
          data-shown={preset === coverStill}
          className="absolute inset-0 opacity-0 data-[shown=true]:opacity-100"
        >
          <HorizonStill preset={preset} className="size-full" />
        </div>
      ))}
      {isLive ? (
        <HorizonCanvas
          describeFrame={describeFrame}
          isAnimated={false}
          className="absolute inset-0 horizon-appears-at-once"
        />
      ) : null}
      <div className="absolute inset-0 bg-linear-to-b from-night from-2% to-transparent to-46%" />
      <div className="absolute inset-0 bg-linear-to-t from-night to-transparent to-14%" />
    </div>
  );
}
