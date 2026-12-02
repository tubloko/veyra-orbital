'use client';

import type { ThreeElements } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { CylinderGeometry, EdgesGeometry, Quaternion, Vector3, type Material } from 'three';
import type { StationRoomId } from '@/config/station-rooms';
import { nodePositions, solarWing } from './station-dimensions';
import type { StationMaterialSet } from './station-materials';

type Triple = readonly [number, number, number];

export type RoomHulls = Record<StationRoomId, Material>;

type StationModelProps = {
  materials: StationMaterialSet;
  roomHulls: RoomHulls;
  capsuleHull: Material;
};

type PressureModuleProps = {
  roomId: StationRoomId;
  axis: Triple;
  center: Triple;
  length: number;
  radius: number;
  endWindowRadius?: number;
  portholeHeights?: readonly number[];
  hull: Material;
  materials: StationMaterialSet;
};

export const roomOutwardAxes: Record<StationRoomId, Triple> = {
  prograde: [1, 0, 0],
  nadir: [0, -1, 0],
  wake: [-1, 0, 0],
  table: [0.15, 0.62, 0.77],
  cupola: [0.2, -1, 0.1],
};

const modules = {
  table: { axis: [1, 0, 0], center: [0, 0, 0], length: 3.3, radius: 1.2 },
  prograde: { axis: [1, 0, 0], center: [4.9, 0, 0], length: 2.9, radius: 1, window: 0.55 },
  nadir: { axis: [0, -1, 0], center: [-2.55, -2.45, 0], length: 2.4, radius: 0.86, window: 0.48 },
  wake: { axis: [-1, 0, 0], center: [-4.55, 0, 0], length: 2.2, radius: 0.56, window: 0.3 },
} as const;

const wakeOffsets = [-0.6, 0.6] as const;
const upAxis = new Vector3(0, 1, 0);
const roundSegments = 64;
const portholeAngle = Math.PI / 2 - 0.5;

/* Panels are about 2.8 units around and 1.6 along, whatever the size of the module. */
function hullRepeatFor(radius: number, length: number): readonly [number, number] {
  return [
    Math.max(1, Math.round((2 * Math.PI * radius) / 2.8)),
    Math.max(1, Math.round(length / 1.6)),
  ];
}

export function roomHullRepeats() {
  return {
    table: hullRepeatFor(modules.table.radius, modules.table.length),
    prograde: hullRepeatFor(modules.prograde.radius, modules.prograde.length),
    nadir: hullRepeatFor(modules.nadir.radius, modules.nadir.length),
    wake: hullRepeatFor(modules.wake.radius, modules.wake.length),
    cupola: [3, 1],
  } as const satisfies Record<StationRoomId, readonly [number, number]>;
}

function Part(props: ThreeElements['mesh']) {
  return <mesh castShadow receiveShadow {...props} />;
}

function PressureModule({
  roomId,
  axis,
  center,
  length,
  radius,
  endWindowRadius,
  portholeHeights = [],
  hull,
  materials,
}: PressureModuleProps) {
  const orientation = useMemo(
    () => new Quaternion().setFromUnitVectors(upAxis, new Vector3(...axis).normalize()),
    [axis],
  );
  const capLength = radius * 0.34;
  const seamCount = Math.round(length / 0.8);
  const endOffset = length / 2 + capLength + 0.012;

  return (
    <group position={center} quaternion={orientation} userData={{ roomId }}>
      <Part material={hull}>
        <cylinderGeometry args={[radius, radius, length, roundSegments, 1, true]} />
      </Part>
      {Array.from({ length: seamCount - 1 }, (_, index) => (
        <Part
          key={index}
          material={materials.seam}
          position-y={-length / 2 + ((index + 1) / seamCount) * length}
        >
          <cylinderGeometry
            args={[radius * 1.006, radius * 1.006, 0.035, roundSegments, 1, true]}
          />
        </Part>
      ))}
      {[1, -1].map((direction) => (
        <group key={direction}>
          <Part material={hull} position-y={direction * (length / 2 + capLength / 2)}>
            <cylinderGeometry
              args={[
                direction === 1 ? radius * 0.7 : radius,
                direction === 1 ? radius : radius * 0.7,
                capLength,
                roundSegments,
              ]}
            />
          </Part>
          <Part material={materials.darkMetal} position-y={direction * (length / 2)}>
            <cylinderGeometry
              args={[radius * 1.012, radius * 1.012, 0.07, roundSegments, 1, true]}
            />
          </Part>
        </group>
      ))}
      {endWindowRadius === undefined ? null : (
        <group position-y={endOffset}>
          <Part material={materials.windowLight} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[endWindowRadius, 48]} />
          </Part>
          <Part material={materials.darkMetal} rotation-x={Math.PI / 2}>
            <torusGeometry args={[endWindowRadius, 0.045, 12, 48]} />
          </Part>
        </group>
      )}
      {portholeHeights.map((height) => (
        <Part
          key={height}
          material={materials.windowLight}
          position={[
            Math.sin(portholeAngle) * (radius + 0.008),
            height,
            Math.cos(portholeAngle) * (radius + 0.008),
          ]}
          rotation-y={portholeAngle}
        >
          <circleGeometry args={[0.1, 24]} />
        </Part>
      ))}
    </group>
  );
}

function Cupola({ hull, materials }: { hull: Material; materials: StationMaterialSet }) {
  const glassGeometry = useMemo(() => new CylinderGeometry(1, 0.5, 0.62, 6), []);
  const frameGeometry = useMemo(() => new EdgesGeometry(glassGeometry), [glassGeometry]);
  useEffect(
    () => () => {
      glassGeometry.dispose();
      frameGeometry.dispose();
    },
    [glassGeometry, frameGeometry],
  );

  return (
    <group position={[2.55, -1, 0]} userData={{ roomId: 'cupola' }}>
      <Part material={hull} position-y={-0.2}>
        <cylinderGeometry args={[0.8, 1, 0.45, 48]} />
      </Part>
      <Part material={materials.glass} geometry={glassGeometry} position-y={-0.74} />
      <lineSegments geometry={frameGeometry} material={materials.cupolaFrame} position-y={-0.74} />
      <Part
        material={materials.windowLight}
        rotation-x={Math.PI / 2}
        rotation-z={Math.PI / 6}
        position-y={-1.06}
      >
        <circleGeometry args={[0.47, 6]} />
      </Part>
    </group>
  );
}

function Capsule({ hull, materials }: { hull: Material; materials: StationMaterialSet }) {
  return (
    <group position={[2.55, 1, 0]}>
      <Part material={materials.darkMetal} position-y={0.15}>
        <cylinderGeometry args={[0.42, 0.42, 0.4, 32]} />
      </Part>
      <Part material={hull} position-y={0.87}>
        <cylinderGeometry args={[0.84, 0.5, 1.05, 48]} />
      </Part>
      <Part material={materials.darkMetal} position-y={1.64}>
        <cylinderGeometry args={[0.84, 0.84, 0.5, 48]} />
      </Part>
    </group>
  );
}

function SolarWings({ materials }: { materials: StationMaterialSet }) {
  return nodePositions.flatMap((nodeX) =>
    [1, -1].map((side) => (
      <group key={`${nodeX}:${side}`} position-x={nodeX} rotation-z={solarWing.tilt}>
        <Part
          material={materials.darkMetal}
          rotation-x={Math.PI / 2}
          position-z={side * solarWing.mastOffset}
        >
          <cylinderGeometry args={[0.06, 0.06, solarWing.mastLength, 12]} />
        </Part>
        {[1, -1].map((blanketSide) => (
          <Part
            key={blanketSide}
            material={materials.solarArray}
            position={[blanketSide * solarWing.blanketOffset, 0, side * solarWing.blanketCentre]}
          >
            <boxGeometry
              args={[solarWing.blanketWidth, solarWing.blanketThickness, solarWing.blanketLength]}
            />
          </Part>
        ))}
      </group>
    )),
  );
}

function Antenna({ materials }: { materials: StationMaterialSet }) {
  return (
    <group position={[-0.4, 1.2, 0]}>
      <Part material={materials.darkMetal} position-y={0.45}>
        <cylinderGeometry args={[0.035, 0.035, 0.9, 8]} />
      </Part>
      <Part material={materials.dish} position-y={1.42} rotation={[Math.PI, 0, 0.5]}>
        <sphereGeometry args={[0.55, 32, 12, 0, Math.PI * 2, 0, 0.75]} />
      </Part>
    </group>
  );
}

/*
 * One spine from aft to forward: Wake, node, The Table, node, Prograde. Nadir and The Cupola hang
 * toward the Earth, which is below the station (negative y). Every room's group carries its id.
 */
export function StationModel({ materials, roomHulls, capsuleHull }: StationModelProps) {
  return (
    <>
      <PressureModule
        roomId="table"
        {...modules.table}
        portholeHeights={[-0.9, -0.3, 0.3, 0.9]}
        hull={roomHulls.table}
        materials={materials}
      />
      {nodePositions.map((nodeX) => (
        <Part key={nodeX} material={materials.foil} position-x={nodeX} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[1, 1, 1.5, 48]} />
        </Part>
      ))}
      <PressureModule
        roomId="prograde"
        {...modules.prograde}
        endWindowRadius={modules.prograde.window}
        portholeHeights={[-0.6, 0.4]}
        hull={roomHulls.prograde}
        materials={materials}
      />
      <PressureModule
        roomId="nadir"
        {...modules.nadir}
        endWindowRadius={modules.nadir.window}
        hull={roomHulls.nadir}
        materials={materials}
      />
      {wakeOffsets.map((offsetZ) => (
        <PressureModule
          key={offsetZ}
          roomId="wake"
          {...modules.wake}
          center={[modules.wake.center[0], modules.wake.center[1], offsetZ]}
          endWindowRadius={modules.wake.window}
          hull={roomHulls.wake}
          materials={materials}
        />
      ))}
      <Cupola hull={roomHulls.cupola} materials={materials} />
      <Capsule hull={capsuleHull} materials={materials} />
      <SolarWings materials={materials} />
      {[1, -1].map((side) => (
        <Part
          key={side}
          material={materials.radiator}
          position={[0, 0, side * 2.45]}
          rotation-z={0.62}
        >
          <boxGeometry args={[1.3, 0.03, 2.3]} />
        </Part>
      ))}
      <Antenna materials={materials} />
    </>
  );
}
