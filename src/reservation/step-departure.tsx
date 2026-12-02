import { useState, type FormEvent } from 'react';
import { Button } from '@/components/button';
import { reservationCopy } from '@/config/reservation';
import { DepartureChoice } from './departure-choice';
import type { Mission } from './missions-client';

type StepDepartureProps = {
  missions: readonly Mission[];
  selectedMissionId: string | undefined;
  onChoose: (missionId: string) => void;
  onContinue: () => void;
};

export function StepDeparture({
  missions,
  selectedMissionId,
  onChoose,
  onContinue,
}: StepDepartureProps) {
  const [hasTriedToContinue, setHasTriedToContinue] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selectedMissionId === undefined) {
      setHasTriedToContinue(true);
      return;
    }
    onContinue();
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="grid max-w-form gap-xl lg:col-start-2 motion-full:animate-panel-rise"
    >
      <DepartureChoice
        missions={missions}
        selectedMissionId={selectedMissionId}
        onChoose={onChoose}
        message={
          hasTriedToContinue && selectedMissionId === undefined
            ? reservationCopy.departureRequired
            : undefined
        }
      />
      <div>
        <Button variant="primary" type="submit">
          {reservationCopy.continueToCabin}
        </Button>
      </div>
    </form>
  );
}
