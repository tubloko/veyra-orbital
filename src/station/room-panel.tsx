import { ButtonLink } from '@/components/button-link';
import { stationCopy } from '@/config/station';
import type { StationRoom } from '@/config/station-rooms';
import { RoomWindow } from './room-window';

type RoomPanelProps = {
  room: StationRoom | null;
};

/* Its content is replaced for each room, and the live region reads the new room aloud. */
export function RoomPanel({ room }: RoomPanelProps) {
  return (
    <div
      aria-live="polite"
      className="relative z-2 mt-2xl px-page-margin lg:absolute lg:top-1/2 lg:right-page-margin lg:mt-0 lg:w-room-panel lg:-translate-y-1/2 lg:px-0"
    >
      {room === null ? null : (
        <div key={room.id} className="grid max-w-measure gap-lg motion-full:animate-panel-rise">
          {room.windowView === null ? null : <RoomWindow view={room.windowView} />}
          <div>
            <p className="text-label text-bone-muted uppercase">
              {room.kind} · {room.facing}
            </p>
            <h3 className="mt-xs font-display text-display-3 font-light">{room.name}</h3>
          </div>
          <p className="text-bone-muted">{room.description}</p>
          <dl>
            {room.facts.map((fact) => (
              <div
                key={fact.term}
                className="flex justify-between gap-lg border-t border-hairline py-sm last:border-b"
              >
                <dt className="text-bone-muted">{fact.term}</dt>
                <dd className="text-right">{fact.value}</dd>
              </div>
            ))}
          </dl>
          {room.cabinId === null ? null : (
            <div>
              <ButtonLink href={stationCopy.reserveHref(room.cabinId)} variant="quiet">
                {stationCopy.reserveAction(room.name)}
              </ButtonLink>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
