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

export const stationLights = {
  sun: '#ffd6a8',
  hemisphereSky: '#14161c',
  hemisphereGround: '#34506f',
  rim: '#8fa4c8',
} as const;

export const stationMaterials = {
  hull: '#cbc4b6',
  foil: '#8f6224',
  solarArray: '#0a0d16',
  glass: '#0b0d12',
} as const;
