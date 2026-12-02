import { RadioGroup } from '@/components/radio-group';
import { RadioRow } from '@/components/radio-row';
import { reservationCopy } from '@/config/reservation';
import { describeMissionAvailability, isMissionBooked } from './availability';
import { formatDate } from './dates';
import type { Mission } from './missions-client';

type DepartureChoiceProps = {
  missions: readonly Mission[];
  selectedMissionId: string | undefined;
  onChoose: (missionId: string) => void;
  message?: string;
};

export function DepartureChoice({
  missions,
  selectedMissionId,
  onChoose,
  message,
}: DepartureChoiceProps) {
  return (
    <RadioGroup legend={reservationCopy.departureLegend} message={message}>
      {missions.map((mission) => (
        <RadioRow
          key={mission.id}
          name="departure"
          value={mission.id}
          checked={selectedMissionId === mission.id}
          onChange={() => onChoose(mission.id)}
          isUnavailable={isMissionBooked(mission)}
          titleSize="display"
          title={formatDate(mission.departsOn)}
          detail={`${mission.id.toUpperCase()} · Returns ${formatDate(mission.returnsOn)}`}
          status={describeMissionAvailability(mission)}
        />
      ))}
    </RadioGroup>
  );
}
