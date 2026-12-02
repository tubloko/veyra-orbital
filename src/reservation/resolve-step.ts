import type { CabinId } from '@/config/cabins';
import { reservationSteps, type StepId } from '@/config/reservation';

type StepProgress = {
  missionId?: string;
  cabinId?: CabinId;
  confirmation?: object;
};

export function parseStepId(value: string | null): StepId {
  return reservationSteps.find((step) => step.id === value)?.id ?? 'date';
}

function findFurthestStep({ missionId, cabinId }: StepProgress): StepId {
  if (missionId === undefined) {
    return 'date';
  }
  return cabinId === undefined ? 'cabin' : 'guests';
}

function indexOfStep(stepId: StepId): number {
  return reservationSteps.findIndex((step) => step.id === stepId);
}

export function resolveStep(requested: StepId, progress: StepProgress): StepId {
  if (requested === 'confirmation') {
    return progress.confirmation === undefined ? findFurthestStep(progress) : 'confirmation';
  }
  const furthest = findFurthestStep(progress);
  return indexOfStep(requested) <= indexOfStep(furthest) ? requested : furthest;
}
