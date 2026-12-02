'use client';

import { useEffect, useRef, useState } from 'react';
import { Tally } from '@/components/tally';
import { heroCopy } from '@/config/hero';
import type { HorizonFrame } from '@/horizon/horizon-canvas';
import { HorizonCanvas } from '@/horizon/horizon-canvas';
import {
  describeHeroHorizon,
  describeHeroSunrise,
  heroSunriseStartMark,
} from '@/horizon/hero-sunrise';
import { clamp } from '@/horizon/horizon-math';
import { usePrefersReducedMotion } from '@/motion/use-prefers-reduced-motion';
import { readThemeDuration } from '@/theme/read-theme-token';

type HeroSunriseProps = {
  countClassName: string;
};

const finishedSunrise = { sunriseProgress: 1, millisecondsUntilFirstSunrise: 0 };
// Clouds drift by this many radians of surface rotation per millisecond.
const cloudDriftPerMillisecond = 0.000012;

function hasEntranceBegun(element: HTMLElement | null): boolean {
  return (element?.getAnimations() ?? []).every((animation) => {
    const delay = animation.effect?.getTiming().delay ?? 0;
    const currentTime = animation.currentTime;
    return typeof currentTime !== 'number' || currentTime >= delay;
  });
}

/*
 * The horizon behind the hero and the tally that counts its first sunrise. Without JavaScript,
 * WebGL or full motion, the sunrise is already over and tick 001 is lit. A lit tick never turns
 * off: if the count is already entering when the sunrise starts, only the horizon plays it.
 * Otherwise the tick follows the sunrise's clock, so it lights even if no frame is drawn.
 */
export function HeroSunrise({ countClassName }: HeroSunriseProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const sceneRef = useRef<HTMLDivElement>(null);
  const sunriseDurationRef = useRef<number | null>(null);
  const countRef = useRef<HTMLDivElement>(null);
  const hasSunriseStartedRef = useRef(false);
  const tickTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [isFirstSunriseLit, setIsFirstSunriseLit] = useState(true);

  useEffect(() => () => clearTimeout(tickTimerRef.current), []);

  function startSunrise(millisecondsUntilFirstSunrise: number) {
    hasSunriseStartedRef.current = true;
    performance.mark(heroSunriseStartMark);
    if (millisecondsUntilFirstSunrise === 0 || hasEntranceBegun(countRef.current)) {
      return;
    }
    setIsFirstSunriseLit(false);
    tickTimerRef.current = setTimeout(
      () => setIsFirstSunriseLit(true),
      millisecondsUntilFirstSunrise,
    );
  }

  function describeFrame({ elapsedMilliseconds, aspectRatio }: HorizonFrame) {
    sunriseDurationRef.current ??= readThemeDuration('duration-sunrise');
    const sunrise = prefersReducedMotion
      ? finishedSunrise
      : describeHeroSunrise({
          elapsedMilliseconds,
          durationMilliseconds: sunriseDurationRef.current,
        });
    if (!hasSunriseStartedRef.current) {
      startSunrise(sunrise.millisecondsUntilFirstSunrise);
    }
    const sceneHeight = sceneRef.current?.offsetHeight ?? window.innerHeight;
    return describeHeroHorizon({
      aspectRatio,
      sunriseProgress: sunrise.sunriseProgress,
      sunLift: clamp(window.scrollY / sceneHeight, 0, 1),
      surfaceTime: prefersReducedMotion ? 0 : elapsedMilliseconds * cloudDriftPerMillisecond,
    });
  }

  const { current, total } = heroCopy.count;

  return (
    <>
      <div ref={sceneRef} className="absolute inset-0 -z-1">
        <HorizonCanvas
          describeFrame={describeFrame}
          isAnimated={!prefersReducedMotion}
          className="absolute inset-0"
        />
        <div className="absolute inset-x-0 bottom-0 h-[22%] bg-linear-to-t from-night to-transparent" />
      </div>
      <div ref={countRef} className={`mt-2xl grid gap-sm ${countClassName}`}>
        <p className="text-label text-bone-muted uppercase">
          <strong className="font-medium text-bone">{current}</strong> {total}
        </p>
        <div aria-hidden="true">
          <Tally litTicks={isFirstSunriseLit ? 1 : 0} description={`${current} ${total}`} />
        </div>
      </div>
    </>
  );
}
