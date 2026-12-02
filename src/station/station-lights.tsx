'use client';

import { Vector3 } from 'three';
import { stationLights } from '@/theme/scene-colors';

type StationLightsProps = {
  castsShadows: boolean;
};

// The sun comes from the lower left, where it has just cleared the limb.
export const sunDirection = new Vector3(-0.9, -0.14, 0.22).normalize();
const sunDistance = 60;
const sunPosition = sunDirection.clone().multiplyScalar(sunDistance).toArray();
const shadowReach = 9.5;
const shadowMapSize = 2048;

export function StationLights({ castsShadows }: StationLightsProps) {
  return (
    <>
      <directionalLight
        color={stationLights.sun}
        intensity={4.2}
        position={sunPosition}
        castShadow={castsShadows}
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-camera-left={-shadowReach}
        shadow-camera-right={shadowReach}
        shadow-camera-top={shadowReach}
        shadow-camera-bottom={-shadowReach}
        shadow-camera-near={sunDistance - shadowReach}
        shadow-camera-far={sunDistance + shadowReach}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <hemisphereLight args={[stationLights.hemisphereSky, stationLights.hemisphereGround, 0.95]} />
      <directionalLight color={stationLights.rim} intensity={0.3} position={[0.8, -0.35, -0.5]} />
    </>
  );
}
