import { stationRooms } from '@/config/station-rooms';
import { RoomWindow } from './room-window';

/*
 * Draws every window view once, together with the stage's horizon, and keeps them cached.
 * Drawing a view the first time compiles the horizon shader, which would otherwise stall the
 * first frame after a room is chosen.
 */
export function PreparedWindows() {
  return (
    <div aria-hidden="true" className="invisible absolute top-0 left-0">
      {stationRooms.map((room) =>
        room.windowView === null ? null : <RoomWindow key={room.id} view={room.windowView} />,
      )}
    </div>
  );
}
