'use client';

import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import {
  BackSide,
  Color,
  Mesh,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  SphereGeometry,
} from 'three';
import { stationEnvironment, stationLights } from '@/theme/scene-colors';
import { sunDirection } from './station-lights';

const vertexShader = `
  varying vec3 viewDirection;
  void main() {
    viewDirection = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// A dim Earth below, the thin limb just under the horizon, and a small, very bright sun.
const fragmentShader = `
  varying vec3 viewDirection;
  uniform vec3 sunDirection;
  uniform vec3 earthColor;
  uniform vec3 limbColor;
  uniform vec3 limbGlowColor;
  uniform vec3 sunColor;
  void main() {
    vec3 direction = normalize(viewDirection);
    float towardSun = max(dot(direction, sunDirection), 0.0);
    float earth = smoothstep(-0.05, -0.6, direction.y);
    float limb = exp(-pow((direction.y + 0.18) / 0.05, 2.0));
    vec3 color = earthColor * earth;
    color += limbColor * limb * 0.5;
    color += limbGlowColor * limb * pow(towardSun, 3.0) * 6.0;
    color += sunColor * pow(towardSun, 900.0) * 240.0;
    gl_FragColor = vec4(color, 1.0);
  }
`;

function createEnvironmentScene() {
  const scene = new Scene();
  const geometry = new SphereGeometry(50, 32, 16);
  const material = new ShaderMaterial({
    side: BackSide,
    vertexShader,
    fragmentShader,
    uniforms: {
      sunDirection: { value: sunDirection },
      earthColor: { value: new Color(stationEnvironment.earth) },
      limbColor: { value: new Color(stationEnvironment.limb) },
      limbGlowColor: { value: new Color(stationEnvironment.limbGlow) },
      sunColor: { value: new Color(stationLights.sun) },
    },
  });
  scene.add(new Mesh(geometry, material));
  return {
    scene,
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}

/* Reflections for the metal and glass, generated once from the scene the station sits in. */
export function StationEnvironment() {
  const getState = useThree((state) => state.get);

  useEffect(() => {
    const { gl: renderer, scene, invalidate } = getState();
    const generator = new PMREMGenerator(renderer);
    const environment = createEnvironmentScene();
    const target = generator.fromScene(environment.scene, 0.01);
    environment.dispose();
    generator.dispose();
    scene.environment = target.texture;
    invalidate();
    return () => {
      scene.environment = null;
      target.dispose();
      invalidate();
    };
  }, [getState]);

  return null;
}
