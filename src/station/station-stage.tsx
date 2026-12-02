'use client';

import { useCallback, useState } from 'react';
import { stationCopy } from '@/config/station';
import { stationRooms, type StationRoomId } from '@/config/station-rooms';
import { RoomList } from './room-list';
import { PreparedWindows } from './prepared-windows';
import { RoomPanel } from './room-panel';
import { useStationSectionState, type SceneStatus } from './station-section-state';
import { StationViewport } from './station-viewport';

const statusMessages: Record<SceneStatus, string> = {
  waiting: '',
  loading: stationCopy.loading,
  shown: '',
  unavailable: stationCopy.unavailable,
};

/*
 * The room list is the real control: the model, the list and a click on the model all choose
 * the same room, and choosing it again puts the station back.
 */
export function StationStage() {
  const [chosenRoomId, setChosenRoomId] = useState<StationRoomId | null>(null);
  const { status, setStatus } = useStationSectionState();
  const chosenRoom = stationRooms.find(({ id }) => id === chosenRoomId) ?? null;

  const toggleRoom = useCallback((roomId: StationRoomId) => {
    setChosenRoomId((current) => (current === roomId ? null : roomId));
  }, []);

  return (
    <div
      data-chosen={chosenRoom !== null}
      className="group/stage relative mt-xl grid grid-cols-1 lg:-mt-4xl lg:min-h-station-stage"
    >
      <StationViewport
        chosenRoomId={chosenRoomId}
        status={status}
        onRoomChosen={toggleRoom}
        onStatusChange={setStatus}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-1 hidden w-station-scrim bg-linear-to-r from-night via-night/86 via-59% to-transparent lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-1 hidden w-station-panel-scrim bg-linear-to-l from-night via-night/86 via-59% to-transparent opacity-0 group-data-[chosen=true]/stage:opacity-100 lg:block motion-full:transition-opacity motion-full:duration-base motion-full:ease-out"
      />
      <div className="relative z-2 mt-lg grid gap-md px-page-margin lg:pointer-events-none lg:mt-0 lg:mb-3xl lg:ml-page-margin lg:w-room-list lg:self-end lg:px-0">
        <p role="status" className="text-hint text-bone-muted empty:sr-only">
          {statusMessages[status]}
        </p>
        <RoomList chosenRoomId={chosenRoomId} onRoomChosen={toggleRoom} />
      </div>
      <RoomPanel room={chosenRoom} />
      {status === 'waiting' ? null : <PreparedWindows />}
    </div>
  );
}
