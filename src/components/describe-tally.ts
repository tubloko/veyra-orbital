export const ticksPerDay = 16;
export const dayCount = 7;
export const tickCount = ticksPerDay * dayCount;

export type TallyDay = {
  litTicks: number;
  specialTickIndex?: number;
};

type DescribeTallyOptions = {
  litTicks: number;
  specialSunrise?: number;
};

function assertWithinTally(name: string, value: number, minimum: number) {
  if (!Number.isInteger(value) || value < minimum || value > tickCount) {
    throw new RangeError(`${name} must be a whole number from ${minimum} to ${tickCount}.`);
  }
}

export function describeTally({ litTicks, specialSunrise }: DescribeTallyOptions): TallyDay[] {
  assertWithinTally('litTicks', litTicks, 0);
  if (specialSunrise !== undefined) {
    assertWithinTally('specialSunrise', specialSunrise, 1);
  }
  const specialTickPosition = specialSunrise === undefined ? undefined : specialSunrise - 1;

  return Array.from({ length: dayCount }, (_, dayIndex) => {
    const firstTickOfDay = dayIndex * ticksPerDay;
    const day: TallyDay = {
      litTicks: Math.min(Math.max(litTicks - firstTickOfDay, 0), ticksPerDay),
    };
    if (
      specialTickPosition !== undefined &&
      Math.floor(specialTickPosition / ticksPerDay) === dayIndex
    ) {
      day.specialTickIndex = specialTickPosition - firstTickOfDay;
    }
    return day;
  });
}
