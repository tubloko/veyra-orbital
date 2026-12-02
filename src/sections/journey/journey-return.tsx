'use client';

import { useRef } from 'react';
import { Tally } from '@/components/tally';
import { tickCount } from '@/components/describe-tally';
import { journeyReturnCopy } from '@/config/journey';
import { HorizonCanvas, type HorizonFrame } from '@/horizon/horizon-canvas';
import { HorizonStill } from '@/horizon/horizon-still';
import { describeJourneyHorizon } from '@/horizon/journey-mapping';
import { usePrefersReducedMotion } from '@/motion/use-prefers-reduced-motion';
import { measurePinnedElements } from './pinned-scroll';

/*
 * The last scene before the footer. With full motion it is pinned and the climb plays backwards,
 * so the orbit's curve straightens into the horizon seen from the ground. No other live canvas
 * is anywhere near the end of the page, so this one follows its own visibility. Otherwise the
 * straight horizon is a still.
 */
export function JourneyReturn() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);

  function describeFrame({ aspectRatio }: HorizonFrame) {
    const section = sectionRef.current;
    const scene = sceneRef.current;
    const progress =
      section === null || scene === null ? 0 : measurePinnedElements(section, scene).progress;
    return describeJourneyHorizon({ aspectRatio, climb: 1 - progress });
  }

  const { label, sentence, count } = journeyReturnCopy;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="return-title"
      className="relative motion-full:h-return-length"
    >
      <div
        ref={sceneRef}
        className="relative isolate grid min-h-svh grid-rows-[1fr_auto] overflow-clip px-page-margin pt-hero-top pb-xl motion-full:sticky motion-full:top-0 motion-full:h-svh"
      >
        <div aria-hidden="true" className="absolute inset-0 -z-1">
          <div className="absolute inset-0 motion-full:hidden">
            <HorizonStill preset="journeyLaunch" className="size-full" />
          </div>
          <div className="absolute inset-0 hidden motion-full:block">
            <HorizonStill preset="journeyOrbit" className="size-full" />
          </div>
          {prefersReducedMotion ? null : (
            <HorizonCanvas
              describeFrame={describeFrame}
              isAnimated={false}
              className="absolute inset-0 horizon-appears-at-once"
            />
          )}
          <div className="absolute inset-0 bg-linear-to-b from-night from-2% to-transparent to-46%" />
          <div className="absolute inset-x-0 bottom-0 h-[22%] bg-linear-to-t from-night to-transparent" />
        </div>
        <div className="max-w-hero">
          <p className="text-label text-bone-muted uppercase">{label}</p>
          <h2
            id="return-title"
            className="mt-lg font-display text-display-2 font-light text-balance"
          >
            {sentence}
          </h2>
        </div>
        <div className="mt-2xl grid gap-sm">
          <p className="text-label text-bone-muted uppercase">
            <strong className="font-medium text-bone">{count.current}</strong> {count.total}
          </p>
          <div aria-hidden="true">
            <Tally litTicks={tickCount} description={`${count.current} ${count.total}`} />
          </div>
        </div>
      </div>
    </section>
  );
}
