import { useState, type FormEvent } from 'react';
import { Button } from '@/components/button';
import type { CabinId } from '@/config/cabins';
import { reservationCopy } from '@/config/reservation';
import { CabinChoice } from './cabin-choice';
import type { Mission } from './missions-client';

type StepCabinProps = {
  mission: Mission;
  missions: readonly Mission[];
  selectedCabinId: CabinId | undefined;
  notice: string | undefined;
  onChoose: (cabinId: CabinId) => void;
  onContinue: () => void;
};

export function StepCabin({
  mission,
  missions,
  selectedCabinId,
  notice,
  onChoose,
  onContinue,
}: StepCabinProps) {
  const [hasTriedToContinue, setHasTriedToContinue] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selectedCabinId === undefined) {
      setHasTriedToContinue(true);
      return;
    }
    onContinue();
  }

  const missingChoiceMessage =
    hasTriedToContinue && selectedCabinId === undefined ? reservationCopy.cabinRequired : undefined;

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="grid max-w-form gap-xl lg:col-start-2 motion-full:animate-panel-rise"
    >
      <CabinChoice
        mission={mission}
        missions={missions}
        selectedCabinId={selectedCabinId}
        onChoose={onChoose}
        message={notice ?? missingChoiceMessage}
        variant="choice"
      />
      <div>
        <Button variant="primary" type="submit">
          {reservationCopy.continueToGuests}
        </Button>
      </div>
    </form>
  );
}
