import {
  CanvasTexture,
  DoubleSide,
  LineBasicMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  type Texture,
} from 'three';
import { stationMaterials } from '@/theme/scene-colors';

type GridTextureOptions = {
  size: number;
  background: string;
  lineColor: string;
  lineOpacity: number;
  cellsAcross: number;
  cellsDown: number;
  shadeVariation: number;
};

export type StationMaterialSet = {
  createHull: (repeatAround: number, repeatAlong: number) => MeshStandardMaterial;
  foil: MeshStandardMaterial;
  darkMetal: MeshStandardMaterial;
  seam: MeshStandardMaterial;
  glass: MeshStandardMaterial;
  solarArray: MeshStandardMaterial;
  radiator: MeshStandardMaterial;
  dish: MeshStandardMaterial;
  windowLight: MeshStandardMaterial;
  cupolaFrame: LineBasicMaterial;
  dispose: () => void;
};

type StationMaterialColors = {
  cupolaFrame: string;
  windowLight: string;
};

const windowGlowIntensity = 1.25;

function createCanvas(size: number) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (context === null) {
    throw new Error('A 2D canvas is needed to draw the station textures.');
  }
  return { canvas, context };
}

/* A fixed sequence, so the hull and foil look the same on every visit. */
function createPseudoRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296;
    return state / 4_294_967_296;
  };
}

function toRepeatingTexture(canvas: HTMLCanvasElement, isColor: boolean): CanvasTexture {
  const texture = new CanvasTexture(canvas);
  if (isColor) {
    texture.colorSpace = SRGBColorSpace;
  }
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

function drawGrid(options: GridTextureOptions): HTMLCanvasElement {
  const { size, background, lineColor, lineOpacity, cellsAcross, cellsDown, shadeVariation } =
    options;
  const { canvas, context } = createCanvas(size);
  const random = createPseudoRandom(cellsAcross * 31 + cellsDown);
  context.fillStyle = background;
  context.fillRect(0, 0, size, size);
  const cellWidth = size / cellsAcross;
  const cellHeight = size / cellsDown;
  for (let column = 0; column < cellsAcross; column += 1) {
    for (let row = 0; row < cellsDown; row += 1) {
      context.globalAlpha = random() * shadeVariation;
      context.fillStyle = lineColor;
      context.fillRect(column * cellWidth, row * cellHeight, cellWidth, cellHeight);
    }
  }
  context.globalAlpha = lineOpacity;
  context.strokeStyle = lineColor;
  context.lineWidth = Math.max(1, size / 256);
  context.beginPath();
  for (let column = 0; column <= cellsAcross; column += 1) {
    context.moveTo(column * cellWidth, 0);
    context.lineTo(column * cellWidth, size);
  }
  for (let row = 0; row <= cellsDown; row += 1) {
    context.moveTo(0, row * cellHeight);
    context.lineTo(size, row * cellHeight);
  }
  context.stroke();
  return canvas;
}

function heightAsGrey(height: number) {
  const level = Math.round(height * 255);
  return `rgb(${level} ${level} ${level})`;
}

/*
 * Multi-layer insulation is crumpled foil: small facets that each catch the sun differently.
 * The texture is a height map, so it is drawn in greys.
 */
function drawCrinkledFoil(size: number): HTMLCanvasElement {
  const { canvas, context } = createCanvas(size);
  const random = createPseudoRandom(7);
  context.fillStyle = heightAsGrey(0.5);
  context.fillRect(0, 0, size, size);
  for (let facet = 0; facet < 900; facet += 1) {
    const x = random() * size;
    const y = random() * size;
    const reach = size * (0.02 + random() * 0.06);
    context.fillStyle = heightAsGrey(0.27 + random() * 0.47);
    context.globalAlpha = 0.55;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + (random() - 0.5) * reach * 2, y + (random() - 0.5) * reach * 2);
    context.lineTo(x + (random() - 0.5) * reach * 2, y + (random() - 0.5) * reach * 2);
    context.closePath();
    context.fill();
  }
  return canvas;
}

function drawWindowGlow(centreColor: string, middleColor: string, edgeColor: string) {
  const size = 128;
  const { canvas, context } = createCanvas(size);
  const glow = context.createRadialGradient(
    size * 0.42,
    size * 0.56,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  glow.addColorStop(0, centreColor);
  glow.addColorStop(0.45, middleColor);
  glow.addColorStop(1, edgeColor);
  context.fillStyle = glow;
  context.fillRect(0, 0, size, size);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function createStationMaterials(colors: StationMaterialColors): StationMaterialSet {
  const textures: Texture[] = [];
  const materials: (MeshStandardMaterial | LineBasicMaterial)[] = [];

  function keep<Kept extends Texture | MeshStandardMaterial | LineBasicMaterial>(item: Kept) {
    if (item instanceof MeshStandardMaterial || item instanceof LineBasicMaterial) {
      materials.push(item);
    } else {
      textures.push(item);
    }
    return item;
  }

  const hullPanels = keep(
    toRepeatingTexture(
      drawGrid({
        size: 512,
        background: stationMaterials.untinted,
        lineColor: stationMaterials.hullPanelLine,
        lineOpacity: 0.5,
        cellsAcross: 4,
        cellsDown: 2,
        shadeVariation: 0.07,
      }),
      true,
    ),
  );
  const solarCells = keep(
    toRepeatingTexture(
      drawGrid({
        size: 512,
        background: stationMaterials.solarArray,
        lineColor: stationMaterials.solarCellLine,
        lineOpacity: 0.1,
        cellsAcross: 4,
        cellsDown: 24,
        shadeVariation: 0.04,
      }),
      true,
    ),
  );
  const foilCrinkles = keep(toRepeatingTexture(drawCrinkledFoil(256), false));
  foilCrinkles.repeat.set(3, 1);
  const windowGlow = keep(
    drawWindowGlow(
      stationMaterials.windowLightCentre,
      colors.windowLight,
      stationMaterials.windowLightEdge,
    ),
  );

  function createHull(repeatAround: number, repeatAlong: number) {
    const panels = keep(hullPanels.clone());
    panels.repeat.set(repeatAround, repeatAlong);
    return keep(
      new MeshStandardMaterial({
        color: stationMaterials.hull,
        map: panels,
        bumpMap: panels,
        bumpScale: 1.2,
        roughness: 0.68,
        metalness: 0.1,
        envMapIntensity: 0.6,
      }),
    );
  }

  return {
    createHull,
    foil: keep(
      new MeshStandardMaterial({
        color: stationMaterials.foil,
        bumpMap: foilCrinkles,
        bumpScale: 1.4,
        roughness: 0.55,
        metalness: 1,
        envMapIntensity: 0.9,
      }),
    ),
    darkMetal: keep(
      new MeshStandardMaterial({
        color: stationMaterials.darkMetal,
        roughness: 0.45,
        metalness: 0.8,
      }),
    ),
    seam: keep(
      new MeshStandardMaterial({ color: stationMaterials.seam, roughness: 0.5, metalness: 0.5 }),
    ),
    glass: keep(
      new MeshStandardMaterial({
        color: stationMaterials.glass,
        roughness: 0.08,
        metalness: 0.9,
        envMapIntensity: 2.2,
        flatShading: true,
      }),
    ),
    solarArray: keep(
      new MeshStandardMaterial({
        map: solarCells,
        roughness: 0.34,
        metalness: 0.5,
        envMapIntensity: 0.55,
      }),
    ),
    radiator: keep(
      new MeshStandardMaterial({
        color: stationMaterials.radiator,
        roughness: 0.7,
        metalness: 0.05,
      }),
    ),
    dish: keep(
      new MeshStandardMaterial({
        color: stationMaterials.radiator,
        roughness: 0.7,
        metalness: 0.05,
        side: DoubleSide,
      }),
    ),
    windowLight: keep(
      new MeshStandardMaterial({
        color: stationMaterials.windowPane,
        emissive: stationMaterials.untinted,
        emissiveMap: windowGlow,
        emissiveIntensity: windowGlowIntensity,
        roughness: 0.2,
        metalness: 0.4,
      }),
    ),
    cupolaFrame: keep(new LineBasicMaterial({ color: colors.cupolaFrame })),
    dispose() {
      for (const material of materials) {
        material.dispose();
      }
      for (const texture of textures) {
        texture.dispose();
      }
    },
  };
}
