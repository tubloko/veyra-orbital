import { cabins, type CabinId } from '@/config/cabins';
import { findNextDeparture } from './availability';
import { formatDate } from './dates';
import type { Mission } from './missions-client';

export function describeSoldOutNotice(
  cabinId: CabinId,
  mission: Mission,
  missions: readonly Mission[],
): string {
  const cabin = cabins.find(({ id }) => id === cabinId);
  const nextDeparture = findNextDeparture(missions, mission.id, cabinId);
  const soldOut = `${cabin?.name ?? 'This cabin'} is sold out on ${formatDate(mission.departsOn)}.`;
  return nextDeparture === undefined
    ? `${soldOut} Choose another cabin for this mission.`
    : `${soldOut} It is free on ${formatDate(nextDeparture.departsOn)}, or choose another cabin for this mission.`;
}
