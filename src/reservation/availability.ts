import type { CabinId } from '@/config/cabins';
import type { Mission } from './missions-client';

type ChosenAnswers = {
  missionId?: string;
  cabinId?: CabinId;
};

function countUnits(mission: Mission, cabinId?: CabinId): number {
  return mission.cabins
    .filter((cabin) => cabinId === undefined || cabin.id === cabinId)
    .reduce((total, cabin) => total + cabin.availableUnits, 0);
}

export function describeCabinAvailability(availableUnits: number): string {
  if (availableUnits === 0) {
    return 'Sold out';
  }
  return availableUnits === 1 ? 'Last one' : `${availableUnits} left`;
}

export function describeMissionAvailability(mission: Mission): string {
  const units = countUnits(mission);
  if (units === 0) {
    return 'Fully booked';
  }
  return units === 1 ? 'Last cabin' : `${units} cabins left`;
}

export function isMissionBooked(mission: Mission): boolean {
  return countUnits(mission) === 0;
}

export function findCabinUnits(mission: Mission, cabinId: CabinId): number {
  return countUnits(mission, cabinId);
}

export function findNextDeparture(
  missions: readonly Mission[],
  missionId: string,
  cabinId: CabinId,
): Mission | undefined {
  const currentIndex = missions.findIndex((mission) => mission.id === missionId);
  if (currentIndex === -1) {
    return undefined;
  }
  return missions.slice(currentIndex + 1).find((mission) => countUnits(mission, cabinId) > 0);
}

export function reconcileWithMissions<Answers extends ChosenAnswers>(
  answers: Answers,
  missions: readonly Mission[],
): { progress: Answers; soldOutCabinId?: CabinId } {
  if (answers.missionId === undefined) {
    return { progress: answers };
  }
  const mission = missions.find(({ id }) => id === answers.missionId);
  if (mission === undefined || isMissionBooked(mission)) {
    const withoutMission = { ...answers };
    delete withoutMission.missionId;
    return { progress: withoutMission };
  }
  if (answers.cabinId !== undefined && countUnits(mission, answers.cabinId) === 0) {
    const withoutCabin = { ...answers };
    delete withoutCabin.cabinId;
    return { progress: withoutCabin, soldOutCabinId: answers.cabinId };
  }
  return { progress: answers };
}
