'use client';

import { HorizonCanvas, type HorizonFrame } from '@/horizon/horizon-canvas';
import type { HorizonParameters } from '@/horizon/horizon-parameters';
import { HorizonStill } from '@/horizon/horizon-still';

type JourneyHorizonProps = {
  isLive: boolean;
  isAtOrbit: boolean;
  describeFrame: (frame: HorizonFrame) => HorizonParameters;
};

/*
 * Before and after the pin the scene is at the very start or past the end of the climb, which
 * the launch and orbit stills show exactly, so the live canvas is needed only while pinned. The
 * stills also cover the frames before it has drawn. It takes over from a still of the same frame
 * and is scrubbed from then on, so its fade-in is switched off: fading would blend the live frame
 * with a stale one.
 */
export function JourneyHorizon({ isLive, isAtOrbit, describeFrame }: JourneyHorizonProps) {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-1 hidden motion-full:block">
      <div className="absolute inset-0">
        <HorizonStill preset="journeyLaunch" className="size-full" />
      </div>
      <div
        data-shown={isAtOrbit}
        className="absolute inset-0 opacity-0 data-[shown=true]:opacity-100"
      >
        <HorizonStill preset="journeyOrbit" className="size-full" />
      </div>
      {isLive ? (
        <HorizonCanvas
          describeFrame={describeFrame}
          isAnimated={false}
          className="absolute inset-0 [--duration-slow:initial]"
        />
      ) : null}
      <div className="absolute inset-0 bg-linear-to-b from-night from-2% to-transparent to-46%" />
      <div className="absolute inset-0 bg-linear-to-t from-night to-transparent to-14%" />
    </div>
  );
}
