/*
 * Lengths are in viewport heights with the origin at the centre of the frame. Angles are in
 * radians, measured from straight up along the limb.
 */
export type HorizonParameters = {
  limbCenter: readonly [x: number, y: number];
  limbRadius: number;
  atmosphereHeight: number;
  glowSpread: number;
  glowIntensity: number;
  sunAzimuth: number;
  sunElevation: number;
  lightDirection: readonly [x: number, y: number, z: number];
  surfaceTime: number;
};

export type HorizonPreset = (aspectRatio: number) => HorizonParameters;

export function grazingLight(
  sunAzimuth: number,
  terminatorDepth: number,
): HorizonParameters['lightDirection'] {
  const x = Math.sin(sunAzimuth) * terminatorDepth;
  const y = Math.cos(sunAzimuth) * terminatorDepth;
  const length = Math.hypot(x, y, 1);
  return [x / length, y / length, -1 / length];
}

export function normalizeDirection(
  x: number,
  y: number,
  z: number,
): HorizonParameters['lightDirection'] {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
}
