import { stationCopy } from '@/config/station';
import { stationRooms, type StationRoomId } from '@/config/station-rooms';

type RoomListProps = {
  chosenRoomId: StationRoomId | null;
  onRoomChosen: (roomId: StationRoomId) => void;
};

export function RoomList({ chosenRoomId, onRoomChosen }: RoomListProps) {
  return (
    <div role="group" aria-label={stationCopy.roomListLabel}>
      <ul className="grid grid-cols-2 gap-x-gutter lg:grid-cols-1">
        {stationRooms.map((room) => (
          <li key={room.id}>
            <button
              type="button"
              aria-pressed={room.id === chosenRoomId}
              onClick={() => onRoomChosen(room.id)}
              className="group grid w-full cursor-pointer grid-cols-[auto_1fr] items-baseline gap-sm border-t border-hairline py-sm text-left text-bone-muted transition-hover hover:text-bone aria-pressed:text-bone lg:pointer-events-auto"
            >
              <span
                aria-hidden="true"
                className="size-xs self-center rounded-circle border border-bone-faint transition-hover group-aria-pressed:border-amber group-aria-pressed:bg-amber"
              />
              <span className="font-display text-list-name font-light">{room.name}</span>
              <span className="col-start-2 text-hint text-bone-muted">{room.kind}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
