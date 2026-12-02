import { describe, expect, it } from 'vitest';
import { describeTally, ticksPerDay, tickCount } from './describe-tally';

describe('describeTally', () => {
  it('splits 112 ticks into seven days of sixteen', () => {
    const days = describeTally({ litTicks: 0 });

    expect(tickCount).toBe(112);
    expect(ticksPerDay).toBe(16);
    expect(days).toHaveLength(7);
  });

  it('lights nothing when no tick is lit', () => {
    const days = describeTally({ litTicks: 0 });

    expect(days.map((day) => day.litTicks)).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });

  it('lights the first tick of the first day only', () => {
    const days = describeTally({ litTicks: 1 });

    expect(days.map((day) => day.litTicks)).toEqual([1, 0, 0, 0, 0, 0, 0]);
  });

  it('fills a day before starting the next one', () => {
    expect(describeTally({ litTicks: 16 }).map((day) => day.litTicks)).toEqual([
      16, 0, 0, 0, 0, 0, 0,
    ]);
    expect(describeTally({ litTicks: 17 }).map((day) => day.litTicks)).toEqual([
      16, 1, 0, 0, 0, 0, 0,
    ]);
    expect(describeTally({ litTicks: 50 }).map((day) => day.litTicks)).toEqual([
      16, 16, 16, 2, 0, 0, 0,
    ]);
  });

  it('lights every tick when all 112 are lit', () => {
    const days = describeTally({ litTicks: 112 });

    expect(days.map((day) => day.litTicks)).toEqual([16, 16, 16, 16, 16, 16, 16]);
  });

  it('rejects a lit count outside 0 to 112 or a fraction', () => {
    expect(() => describeTally({ litTicks: -1 })).toThrow(RangeError);
    expect(() => describeTally({ litTicks: 113 })).toThrow(RangeError);
    expect(() => describeTally({ litTicks: 1.5 })).toThrow(RangeError);
  });

  it('places the special sunrise by its one-based number', () => {
    const days = describeTally({ litTicks: 112, specialSunrise: 56 });

    expect(days[3]?.specialTickIndex).toBe(7);
    expect(days.filter((day) => day.specialTickIndex !== undefined)).toHaveLength(1);
  });

  it('places the first and last sunrise at the ends', () => {
    expect(describeTally({ litTicks: 0, specialSunrise: 1 })[0]?.specialTickIndex).toBe(0);
    expect(describeTally({ litTicks: 0, specialSunrise: 112 })[6]?.specialTickIndex).toBe(15);
  });

  it('rejects a special sunrise that does not exist', () => {
    expect(() => describeTally({ litTicks: 0, specialSunrise: 0 })).toThrow(RangeError);
    expect(() => describeTally({ litTicks: 0, specialSunrise: 113 })).toThrow(RangeError);
  });
});
