'use client';

import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Tally } from '@/components/tally';
import { journeyCopy } from '@/config/journey';
import type { HorizonFrame } from '@/horizon/horizon-canvas';
import { HorizonStill } from '@/horizon/horizon-still';
import { describeJourneyHorizon, mapJourneyProgress } from '@/horizon/journey-mapping';
import { usePrefersReducedMotion } from '@/motion/use-prefers-reduced-motion';
import { chooseCoverStill } from './cover-still';
import { JourneyHorizon } from './journey-horizon';
import { measurePinnedElements, type PinnedScroll } from './pinned-scroll';
import { useExclusiveCanvas } from './use-exclusive-canvas';
import { usePinnedScroll } from './use-pinned-scroll';

const stageClassName =
  'grid max-w-journey-stage gap-lg [--caption-visibility:0] first:[--caption-visibility:1] motion-full:absolute motion-full:top-0 motion-full:left-0 motion-full:block motion-full:max-w-journey-caption motion-full:translate-y-[calc((1_-_var(--caption-visibility))_*_var(--distance-caption))] motion-full:opacity-(--caption-visibility) motion-full:will-change-[opacity,translate]';

/*
 * Pinned and scrubbed directly by scroll with full motion; three stacked stages with stills
 * otherwise, and without JavaScript. The altitude numeral is decorative: each caption carries
 * its own altitude as text, so assistive technology hears it once per caption, not per frame.
 * Values that change every frame are written to the DOM in the scroll frame, not through state.
 */
export function Journey() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const altitudeRef = useRef<HTMLSpanElement>(null);
  const climbRef = useRef<HTMLSpanElement>(null);
  const stageRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [coverStill, setCoverStill] = useState(chooseCoverStill(0));
  const [isFirstSunriseLit, setIsFirstSunriseLit] = useState(false);
  const { isCanvasMounted, followScene } = useExclusiveCanvas();

  usePinnedScroll(sectionRef, sceneRef, !prefersReducedMotion, (scroll: PinnedScroll) => {
    const position = mapJourneyProgress(scroll.progress);
    if (altitudeRef.current !== null) {
      altitudeRef.current.textContent = String(Math.round(position.altitudeKilometres));
    }
    climbRef.current?.style.setProperty('--journey-climb', String(position.climb));
    stageRefs.current.forEach((stage, stageIndex) => {
      const visibility = position.captionVisibility[stageIndex] ?? 0;
      stage?.style.setProperty('--caption-visibility', String(visibility));
    });
    const nearestStill = chooseCoverStill(position.climb);
    if (nearestStill !== coverStill) {
      // Shown in this frame, which may be the one before the live canvas draws.
      flushSync(() => setCoverStill(nearestStill));
    }
    setIsFirstSunriseLit(position.isFirstSunriseLit);
    followScene(scroll.isSceneAlone);
  });

  function describeFrame({ aspectRatio }: HorizonFrame) {
    const section = sectionRef.current;
    const scene = sceneRef.current;
    const progress =
      section === null || scene === null ? 0 : measurePinnedElements(section, scene).progress;
    return describeJourneyHorizon({ aspectRatio, climb: mapJourneyProgress(progress).climb });
  }

  const { title, altitudeUnit, stages, firstSunrise, progress } = journeyCopy;

  return (
    <section
      ref={sectionRef}
      id="journey"
      aria-labelledby="journey-title"
      className="relative motion-full:h-journey-length"
    >
      <h2 id="journey-title" className="sr-only">
        {title}
      </h2>
      <div
        ref={sceneRef}
        className="contents motion-full:sticky motion-full:top-0 motion-full:isolate motion-full:block motion-full:h-svh motion-full:overflow-clip"
      >
        <JourneyHorizon
          isLive={!prefersReducedMotion && isCanvasMounted}
          coverStill={coverStill}
          describeFrame={describeFrame}
        />
        <p
          aria-hidden="true"
          className="absolute top-journey-top left-page-margin hidden items-baseline gap-sm font-display text-numeral leading-numeral-tight font-light lining-nums tabular-nums motion-full:flex"
        >
          <span ref={altitudeRef}>0</span>
          <span className="font-text text-label text-bone-muted uppercase">{altitudeUnit}</span>
        </p>
        <ol className="grid gap-4xl px-page-margin pt-section-gap motion-full:absolute motion-full:inset-x-page-margin motion-full:top-[calc(var(--spacing-journey-top)_+_var(--text-numeral)_+_var(--spacing-md))] motion-full:block motion-full:p-0">
          {stages.map((stage, stageIndex) => (
            <li
              key={stage.title}
              ref={(element) => {
                stageRefs.current[stageIndex] = element;
              }}
              className={stageClassName}
            >
              <HorizonStill
                preset={stage.still}
                className="aspect-portrait md:aspect-video motion-full:hidden"
              />
              <div>
                <p className="font-display text-numeral leading-numeral-tight font-light motion-full:sr-only">
                  {stage.altitude}
                </p>
                <p className="text-label text-bone-muted uppercase">{stage.label}</p>
                <h3 className="mt-sm font-display text-display-3 font-light">{stage.title}</h3>
                <p className="mt-md max-w-journey-text text-lead text-bone-muted">{stage.text}</p>
                {stageIndex === stages.length - 1 ? (
                  <div className="mt-lg grid gap-sm">
                    <p className="text-label text-bone-muted uppercase">{firstSunrise}</p>
                    <div aria-hidden="true">
                      <Tally
                        litTicks={prefersReducedMotion || isFirstSunriseLit ? 1 : 0}
                        description={firstSunrise}
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
        <div
          aria-hidden="true"
          className="absolute right-page-margin bottom-2xl hidden items-center gap-md motion-full:flex"
        >
          <span className="text-label text-bone-muted uppercase">{progress.start}</span>
          <span className="relative h-px w-journey-track bg-bone-faint">
            <span
              ref={climbRef}
              className="absolute inset-0 origin-left scale-x-(--journey-climb) bg-amber [--journey-climb:0]"
            />
          </span>
          <span className="text-label text-bone-muted uppercase">{progress.end}</span>
        </div>
      </div>
    </section>
  );
}
