/*
 * Colours that exist only inside shaders and 3D scenes and never appear in the interface.
 * Interface colours stay in theme.css; read them with readThemeToken.
 */

export const horizonSpectrum = {
  ember: '#eb3d0d',
  amber: '#ff851a',
  gold: '#ffd685',
  pale: '#c7e0ff',
  blue: '#2457db',
  deep: '#08124d',
} as const;

export const horizonSurface = {
  ocean: '#040d21',
  cloudShade: '#9e9e9e',
  cloudTop: '#ffffff',
  lowSunlight: '#ff5c1a',
  highSunlight: '#ffebcc',
  earthshine: '#1a3d99',
  lowSun: '#ff8029',
  highSun: '#fff0d6',
} as const;

export const stationLights = {
  sun: '#ffd6a8',
  hemisphereSky: '#14161c',
  hemisphereGround: '#34506f',
  rim: '#8fa4c8',
} as const;

export const stationMaterials = {
  // White leaves the colour to a map: the hull's tint, or the glow drawn in a window.
  untinted: '#ffffff',
  hull: '#cbc4b6',
  hullPanelLine: '#28221c',
  foil: '#8f6224',
  solarArray: '#0a0d16',
  solarCellLine: '#96a0be',
  glass: '#0b0d12',
  darkMetal: '#2a2724',
  seam: '#8f887c',
  radiator: '#e9e4da',
  windowPane: '#0d0a07',
  windowLightCentre: '#ffe2b0',
  windowLightEdge: '#3a1c06',
} as const;

export const stationEnvironment = {
  earth: '#304b6f',
  limb: '#89b3ff',
  limbGlow: '#ffc47c',
} as const;
