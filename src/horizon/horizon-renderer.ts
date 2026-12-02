import { readThemeToken } from '@/theme/read-theme-token';
import type { HorizonParameters } from './horizon-parameters';
import { createHorizonFragmentShader, horizonVertexShader } from './horizon-shader';
import { parseHexColor } from './parse-hex-color';
import type { RenderSize } from './render-resolution';

export type HorizonRenderer = {
  canvas: HTMLCanvasElement;
  render: (parameters: HorizonParameters, size: RenderSize) => boolean;
  release: () => void;
};

type HorizonProgram = {
  program: WebGLProgram;
  positionLocation: number;
  uniforms: Map<UniformName, WebGLUniformLocation | null>;
};

type UniformName = (typeof uniformNames)[number];

const uniformNames = [
  'viewportSize',
  'limbCenter',
  'limbRadius',
  'atmosphereHeight',
  'glowSpread',
  'glowIntensity',
  'sunAzimuth',
  'sunElevation',
  'lightDirection',
  'surfaceTime',
  'spaceColor',
] as const;

const fullScreenTriangle = new Float32Array([-1, -1, 3, -1, -1, 3]);

function compileShader(context: WebGLRenderingContext, type: GLenum, source: string): WebGLShader {
  const shader = context.createShader(type);
  if (shader === null) {
    throw new Error('The horizon shader could not be created.');
  }
  context.shaderSource(shader, source);
  context.compileShader(shader);
  if (!context.getShaderParameter(shader, context.COMPILE_STATUS) && !context.isContextLost()) {
    throw new Error(`The horizon shader failed to compile: ${context.getShaderInfoLog(shader)}`);
  }
  return shader;
}

function linkProgram(context: WebGLRenderingContext, octaveCount: number): HorizonProgram {
  const program = context.createProgram();
  context.attachShader(program, compileShader(context, context.VERTEX_SHADER, horizonVertexShader));
  context.attachShader(
    program,
    compileShader(context, context.FRAGMENT_SHADER, createHorizonFragmentShader(octaveCount)),
  );
  context.linkProgram(program);
  if (!context.getProgramParameter(program, context.LINK_STATUS) && !context.isContextLost()) {
    throw new Error(`The horizon program failed to link: ${context.getProgramInfoLog(program)}`);
  }
  const uniforms = new Map(
    uniformNames.map((name) => [name, context.getUniformLocation(program, name)]),
  );
  return { program, positionLocation: context.getAttribLocation(program, 'position'), uniforms };
}

type ContextListeners = {
  onContextLost?: () => void;
  onContextRestored: () => void;
};

/*
 * Returns null when the browser cannot give the canvas a WebGL context, or when its fragment
 * shaders have no high precision: the noise and grain overflow at medium precision and the
 * horizon would be mostly invalid colours, so the static fallback is better. After a lost
 * context the renderer skips frames until the browser restores it, then calls
 * onContextRestored so the owner can draw again.
 */
export function createHorizonRenderer(
  canvas: HTMLCanvasElement,
  listeners: ContextListeners,
): HorizonRenderer | null {
  const context = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false });
  if (context === null) {
    return null;
  }
  const highFloat = context.getShaderPrecisionFormat(context.FRAGMENT_SHADER, context.HIGH_FLOAT);
  if (highFloat?.precision === 0) {
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return null;
  }
  return bindRenderer(canvas, context, listeners);
}

function bindRenderer(
  canvas: HTMLCanvasElement,
  context: WebGLRenderingContext,
  { onContextLost, onContextRestored }: ContextListeners,
): HorizonRenderer {
  const spaceColor = parseHexColor(readThemeToken('color-night'));
  const programs = new Map<number, HorizonProgram>();

  function uploadTriangle() {
    context.bindBuffer(context.ARRAY_BUFFER, context.createBuffer());
    context.bufferData(context.ARRAY_BUFFER, fullScreenTriangle, context.STATIC_DRAW);
  }

  function selectProgram(octaveCount: number): HorizonProgram {
    const existing = programs.get(octaveCount);
    const horizonProgram = existing ?? linkProgram(context, octaveCount);
    programs.set(octaveCount, horizonProgram);
    context.useProgram(horizonProgram.program);
    context.enableVertexAttribArray(horizonProgram.positionLocation);
    context.vertexAttribPointer(horizonProgram.positionLocation, 2, context.FLOAT, false, 0, 0);
    return horizonProgram;
  }

  function handleContextLost(event: Event) {
    event.preventDefault();
    programs.clear();
    onContextLost?.();
  }

  function handleContextRestored() {
    uploadTriangle();
    onContextRestored();
  }

  canvas.addEventListener('webglcontextlost', handleContextLost);
  canvas.addEventListener('webglcontextrestored', handleContextRestored);
  uploadTriangle();

  function render(parameters: HorizonParameters, { width, height, octaveCount }: RenderSize) {
    if (context.isContextLost()) {
      return false;
    }
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const { uniforms } = selectProgram(octaveCount);
    const location = (name: UniformName) => uniforms.get(name) ?? null;
    context.viewport(0, 0, width, height);
    context.uniform2f(location('viewportSize'), width, height);
    context.uniform2f(location('limbCenter'), ...parameters.limbCenter);
    context.uniform1f(location('limbRadius'), parameters.limbRadius);
    context.uniform1f(location('atmosphereHeight'), parameters.atmosphereHeight);
    context.uniform1f(location('glowSpread'), parameters.glowSpread);
    context.uniform1f(location('glowIntensity'), parameters.glowIntensity);
    context.uniform1f(location('sunAzimuth'), parameters.sunAzimuth);
    context.uniform1f(location('sunElevation'), parameters.sunElevation);
    context.uniform3f(location('lightDirection'), ...parameters.lightDirection);
    context.uniform1f(location('surfaceTime'), parameters.surfaceTime);
    context.uniform3f(location('spaceColor'), ...spaceColor);
    context.drawArrays(context.TRIANGLES, 0, 3);
    return true;
  }

  function release() {
    canvas.removeEventListener('webglcontextlost', handleContextLost);
    canvas.removeEventListener('webglcontextrestored', handleContextRestored);
    context.getExtension('WEBGL_lose_context')?.loseContext();
  }

  return { canvas, render, release };
}
