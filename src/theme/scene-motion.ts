/*
 * Motion that exists only inside 3D scenes, from docs/design/direction.md, section 5 and 6.
 * Interface motion stays in theme.css.
 */
export const stationMotion = {
  idleDriftRadiansPerSecond: 0.05,
  // Selection and turns ease with 1 - exp(-rate × seconds), which settles in about 600 ms.
  easingRatePerSecond: 5,
  dragRadiansPerPixel: 0.006,
  keyTurnRadians: Math.PI / 12,
} as const;
