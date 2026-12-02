import { horizonSpectrum, horizonSurface } from '@/theme/scene-colors';
import { parseHexColor } from './parse-hex-color';

function glslColor(hexColor: string): string {
  const [red, green, blue] = parseHexColor(hexColor);
  return `vec3(${red.toFixed(4)}, ${green.toFixed(4)}, ${blue.toFixed(4)})`;
}

export const horizonVertexShader = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

export function createHorizonFragmentShader(octaveCount: number): string {
  return `
// Some mobile GPUs have no high precision in fragment shaders.
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 viewportSize;
uniform vec2 limbCenter;
uniform float limbRadius;
uniform float atmosphereHeight;
uniform float glowSpread;
uniform float glowIntensity;
uniform float sunAzimuth;
uniform float sunElevation;
uniform vec3 lightDirection;
uniform float surfaceTime;
uniform vec3 spaceColor;

float hash(vec3 point) {
  point = fract(point * 0.3183099 + 0.1);
  point *= 17.0;
  return fract(point.x * point.y * point.z * (point.x + point.y + point.z));
}

float valueNoise(vec3 point) {
  vec3 cell = floor(point);
  vec3 blend = fract(point);
  blend = blend * blend * (3.0 - 2.0 * blend);
  return mix(
    mix(
      mix(hash(cell), hash(cell + vec3(1.0, 0.0, 0.0)), blend.x),
      mix(hash(cell + vec3(0.0, 1.0, 0.0)), hash(cell + vec3(1.0, 1.0, 0.0)), blend.x),
      blend.y
    ),
    mix(
      mix(hash(cell + vec3(0.0, 0.0, 1.0)), hash(cell + vec3(1.0, 0.0, 1.0)), blend.x),
      mix(hash(cell + vec3(0.0, 1.0, 1.0)), hash(cell + vec3(1.0, 1.0, 1.0)), blend.x),
      blend.y
    ),
    blend.z
  );
}

float fractalNoise(vec3 point) {
  float total = 0.0;
  float amplitude = 0.5;
  for (int octave = 0; octave < ${octaveCount}; octave++) {
    total += amplitude * valueNoise(point);
    point = point * 2.03 + vec3(11.7, 5.3, 2.9);
    amplitude *= 0.5;
  }
  return total;
}

vec3 atmosphereColor(float height) {
  vec3 color = mix(${glslColor(horizonSpectrum.ember)}, ${glslColor(horizonSpectrum.amber)}, smoothstep(0.0, 0.14, height));
  color = mix(color, ${glslColor(horizonSpectrum.gold)}, smoothstep(0.10, 0.27, height));
  color = mix(color, ${glslColor(horizonSpectrum.pale)}, smoothstep(0.23, 0.40, height));
  color = mix(color, ${glslColor(horizonSpectrum.blue)}, smoothstep(0.36, 0.60, height));
  color = mix(color, ${glslColor(horizonSpectrum.deep)}, smoothstep(0.56, 0.86, height));
  return color;
}

void main() {
  vec2 point = (gl_FragCoord.xy - 0.5 * viewportSize) / viewportSize.y;
  vec2 fromCenter = point - limbCenter;
  float centerDistance = length(fromCenter);
  float altitude = centerDistance - limbRadius;
  vec2 radial = fromCenter / centerDistance;
  vec2 sunDirection = vec2(sin(sunAzimuth), cos(sunAzimuth));
  float sunAngle = atan(
    abs(radial.x * sunDirection.y - radial.y * sunDirection.x),
    dot(radial, sunDirection)
  );
  float arcDistance = sunAngle * limbRadius;
  float warmReach = exp(-pow(arcDistance / glowSpread, 2.0));
  float coolReach = 0.06 + 0.94 * exp(-pow(arcDistance / (glowSpread * 2.6), 2.0));

  vec3 light = vec3(0.0);
  float spaceShade = 1.0;

  if (altitude > 0.0) {
    float height = altitude / atmosphereHeight;
    float layerReach = mix(warmReach, coolReach, smoothstep(0.22, 0.46, height));
    float density = mix(1.0, 0.34, smoothstep(0.28, 0.6, height));
    density *= 1.0 - smoothstep(0.62, 1.0, height);
    light += atmosphereColor(height) * density * layerReach * glowIntensity * 1.5;
  } else {
    vec2 disc = fromCenter / limbRadius;
    float depth = sqrt(max(0.0, 1.0 - dot(disc, disc)));
    vec3 normal = vec3(disc, depth);
    float incidence = dot(normal, lightDirection);
    float daylight = smoothstep(-0.02, 0.24, incidence);
    spaceShade = 0.5;
    if (daylight > 0.001) {
      float turn = surfaceTime;
      vec3 surface = vec3(
        normal.x,
        normal.y * cos(turn) - normal.z * sin(turn),
        normal.y * sin(turn) + normal.z * cos(turn)
      );
      float swirl = fractalNoise(surface * 3.1 + 7.0);
      float cloud = fractalNoise(surface * vec3(9.0, 9.0, 5.0) + swirl * 2.2);
      cloud += (fractalNoise(surface * 31.0 + swirl * 4.0) - 0.5) * 0.16;
      float cloudCover = smoothstep(0.40, 0.60, cloud);
      float cloudDepth = smoothstep(0.50, 0.78, cloud);
      vec3 cloudColor = mix(${glslColor(horizonSurface.cloudShade)}, ${glslColor(horizonSurface.cloudTop)}, cloudDepth);
      vec3 albedo = mix(${glslColor(horizonSurface.ocean)}, cloudColor, cloudCover);
      vec3 sunlight = mix(
        ${glslColor(horizonSurface.lowSunlight)},
        ${glslColor(horizonSurface.highSunlight)},
        smoothstep(0.02, 0.30, incidence)
      );
      light += albedo * sunlight * daylight * 1.6;
    }
    float haze = exp(altitude / min(atmosphereHeight * 0.8, 0.028));
    light += atmosphereColor(0.07) * haze * warmReach * glowIntensity * 1.1;
    light += ${glslColor(horizonSurface.earthshine)} * exp(altitude / min(atmosphereHeight * 2.4, 0.09))
      * coolReach * glowIntensity * 0.12;
  }

  vec2 sunPosition = limbCenter + sunDirection * (limbRadius + sunElevation);
  float sunDistance = length(point - sunPosition);
  float sunPresence = smoothstep(-0.03, 0.008, sunElevation);
  float aboveLimb = smoothstep(-0.003, 0.003, altitude);
  vec3 sunColor = mix(
    ${glslColor(horizonSurface.lowSun)},
    ${glslColor(horizonSurface.highSun)},
    smoothstep(0.0, 0.03, sunElevation)
  );
  float sunCore = smoothstep(0.011, 0.005, sunDistance) * aboveLimb * 8.0;
  float sunHalo = 1.1 * exp(-sunDistance / 0.03)
    + 0.34 * exp(-sunDistance / 0.12)
    + 0.06 * exp(-sunDistance / 0.45);
  // The streak lights the limb under a sun near it; under a high sun it would be a ring in space.
  float limbStreak = exp(-abs(altitude - max(sunElevation, 0.002)) / 0.005)
    * exp(-arcDistance / 0.42) * 0.9 * (1.0 - smoothstep(0.1, 0.3, sunElevation));
  light += sunColor * sunPresence
    * (sunCore + (sunHalo + limbStreak) * mix(0.22, 1.0, aboveLimb));

  vec3 color = spaceColor * spaceShade + (1.0 - exp(-light * 1.25));
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  color += (grain - 0.5) / 255.0;
  gl_FragColor = vec4(color, 1.0);
}
`;
}
