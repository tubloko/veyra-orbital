import type { HorizonPresetName } from '@/horizon/horizon-presets';
import { HorizonStill } from '@/horizon/horizon-still';

type RoomWindowProps = {
  view: HorizonPresetName;
};

export function RoomWindow({ view }: RoomWindowProps) {
  return (
    <div className="m-xs size-station-window rounded-circle border border-bone-faint outline outline-offset-(--spacing-station-window-ring) outline-hairline">
      <HorizonStill preset={view} className="size-full rounded-circle" />
    </div>
  );
}
