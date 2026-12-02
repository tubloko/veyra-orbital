import { RadioGroup } from '@/components/radio-group';
import { RadioRow } from '@/components/radio-row';
import { cabins, type CabinId } from '@/config/cabins';
import { reservationCopy } from '@/config/reservation';
import { describeCabinAvailability, findCabinUnits, findNextDeparture } from './availability';
import { CabinWindow } from './cabin-window';
import { formatDate } from './dates';
import type { Mission } from './missions-client';

type CabinChoiceProps = {
  mission: Mission;
  missions: readonly Mission[];
  selectedCabinId: CabinId | undefined;
  onChoose: (cabinId: CabinId) => void;
  message?: string;
  variant: 'choice' | 'summary';
  isDisabled?: boolean;
};

export function CabinChoice({
  mission,
  missions,
  selectedCabinId,
  onChoose,
  message,
  variant,
  isDisabled = false,
}: CabinChoiceProps) {
  return (
    <RadioGroup
      legend={`${reservationCopy.cabinLegend} on ${mission.id.toUpperCase()}`}
      message={message}
      isDisabled={isDisabled}
    >
      {cabins.map((cabin) => {
        const units = findCabinUnits(mission, cabin.id);
        const nextDeparture = findNextDeparture(missions, mission.id, cabin.id);
        const status =
          units === 0 && nextDeparture !== undefined
            ? `Sold out. Free on ${formatDate(nextDeparture.departsOn)}`
            : describeCabinAvailability(units);
        return (
          <RadioRow
            key={cabin.id}
            name="cabin"
            value={cabin.id}
            checked={selectedCabinId === cabin.id}
            onChange={() => onChoose(cabin.id)}
            isUnavailable={units === 0}
            visual={variant === 'choice' ? <CabinWindow /> : undefined}
            title={cabin.name}
            detail={
              variant === 'choice' ? (
                <>
                  <span className="block">{cabin.kind}</span>
                  <span className="block">{cabin.description}</span>
                </>
              ) : (
                cabin.kind
              )
            }
            status={status}
          />
        );
      })}
    </RadioGroup>
  );
}
