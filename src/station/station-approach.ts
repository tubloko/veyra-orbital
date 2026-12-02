import { clamp } from '@/horizon/horizon-math';

type ApproachInput = {
  stageTop: number;
  viewportHeight: number;
  scrollRemaining: number;
  // How far the top of the stage sits below the top of the section.
  stageOffset: number;
};

type ApproachUnit = 'kilometres' | 'metres';

const startingDistanceMetres = 2000;
// The station is about 18 units across, which makes one unit about four metres.
const metresPerUnit = 4;

/*
 * The approach runs from 0, as the top of the model's stage enters the bottom of the viewport,
 * to 1, when the section fills the viewport, or wherever it stops if the page ends before that.
 * It follows scroll directly, with no smoothing.
 */
export function measureApproach({
  stageTop,
  viewportHeight,
  scrollRemaining,
  stageOffset,
}: ApproachInput): number {
  const finalStageTop = Math.max(stageOffset, stageTop - scrollRemaining);
  const travel = viewportHeight - finalStageTop;
  if (travel <= 0) {
    return stageTop <= finalStageTop ? 1 : 0;
  }
  return clamp((viewportHeight - stageTop) / travel, 0, 1);
}

export function measureApproachOnPage(stage: HTMLElement): number {
  const scrollRemaining =
    document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
  const stageTop = stage.getBoundingClientRect().top;
  const sectionTop = stage.closest('section')?.getBoundingClientRect().top ?? stageTop;
  return measureApproach({
    stageTop,
    viewportHeight: window.innerHeight,
    scrollRemaining,
    stageOffset: stageTop - sectionTop,
  });
}

export function remainingMetres(progress: number): number {
  return startingDistanceMetres * (1 - clamp(progress, 0, 1));
}

/* The camera closes the remaining distance, so the station grows slowly and then quickly. */
export function approachCameraDistance(fittingDistance: number, progress: number): number {
  return fittingDistance + remainingMetres(progress) / metresPerUnit;
}

export function describeApproachDistance(metres: number): { value: string; unit: ApproachUnit } {
  const roundedMetres = Math.round(metres / 10) * 10;
  if (roundedMetres >= 1000) {
    return { value: (metres / 1000).toFixed(1), unit: 'kilometres' };
  }
  return { value: String(roundedMetres), unit: 'metres' };
}
