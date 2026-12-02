'use client';

import { useEffect, useRef } from 'react';
import { stationCopy } from '@/config/station';
import { usePrefersReducedMotion } from '@/motion/use-prefers-reduced-motion';
import { useStationSectionState } from './station-section-state';
import {
  describeApproachDistance,
  measureApproachOnPage,
  remainingMetres,
} from './station-approach';

/*
 * The journey's numeral, now counting the distance to the station while the model's stage
 * scrolls in. It is decorative and hidden from assistive technology; it shows only with full motion and
 * when the model can be shown, and hides once the approach ends. Values change on every scroll,
 * so they are written to the DOM directly rather than through state.
 */
export function ApproachDistance() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { status, viewport } = useStationSectionState();
  const numeralRef = useRef<HTMLParagraphElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);
  const unitRef = useRef<HTMLSpanElement>(null);
  const isShown = !prefersReducedMotion && status !== 'unavailable';

  useEffect(() => {
    const numeral = numeralRef.current;
    if (!isShown || numeral === null || viewport === null) {
      return;
    }
    let frameRequest = 0;

    function update() {
      frameRequest = 0;
      if (numeral === null || viewport === null) {
        return;
      }
      const progress = measureApproachOnPage(viewport);
      const isApproaching = progress > 0 && progress < 1;
      numeral.dataset.approaching = String(isApproaching);
      if (isApproaching && valueRef.current !== null && unitRef.current !== null) {
        const { value, unit } = describeApproachDistance(remainingMetres(progress));
        valueRef.current.textContent = value;
        unitRef.current.textContent = stationCopy.approachUnits[unit];
      }
    }

    function scheduleUpdate() {
      if (frameRequest === 0) {
        frameRequest = requestAnimationFrame(update);
      }
    }

    update();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    return () => {
      cancelAnimationFrame(frameRequest);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [isShown, viewport]);

  return (
    <p
      ref={numeralRef}
      aria-hidden="true"
      data-approaching="false"
      className={`absolute bottom-full left-page-margin mb-lg items-baseline gap-sm font-display text-numeral leading-numeral-tight font-light lining-nums tabular-nums data-[approaching=false]:invisible ${isShown ? 'flex' : 'hidden'}`}
    >
      <span ref={valueRef} />
      <span ref={unitRef} className="font-text text-label text-bone-muted uppercase" />
    </p>
  );
}
