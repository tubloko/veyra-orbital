import type { CSSProperties } from 'react';
import { describeTally, tickCount, ticksPerDay } from './describe-tally';

type TallyProps = {
  litTicks: number;
  specialSunrise?: number;
  size?: 'standard' | 'tier';
  description: string;
};

type TickStyle = CSSProperties & Record<`--${string}`, number>;

const unlitTicks =
  'bg-[repeating-linear-gradient(to_right,var(--color-bone-faint)_0_1px,transparent_1px_var(--tally-pitch))]';
const litTicksBackground =
  'bg-[repeating-linear-gradient(to_right,var(--color-amber)_0_1px,transparent_1px_var(--tally-pitch))]';

export function Tally({ litTicks, specialSunrise, size = 'standard', description }: TallyProps) {
  const days = describeTally({ litTicks, specialSunrise });
  const rootStyle: TickStyle = { '--ticks-per-day': ticksPerDay };

  return (
    <div
      role="img"
      aria-label={description}
      data-tally-size={size}
      data-tick-count={tickCount}
      style={rootStyle}
      className="flex flex-wrap content-start gap-x-(--tally-day-gap) gap-y-xs"
    >
      {days.map((day, dayIndex) => {
        const dayStyle: TickStyle = { '--lit-ticks': day.litTicks };
        const specialStyle: TickStyle = { '--tick-index': day.specialTickIndex ?? 0 };
        return (
          <span
            key={dayIndex}
            style={dayStyle}
            className={`relative h-(--tally-height) w-[calc(var(--ticks-per-day)*var(--tally-pitch))] ${unlitTicks}`}
          >
            <span
              className={`absolute inset-y-0 left-0 w-[calc(var(--lit-ticks)*var(--tally-pitch))] ${litTicksBackground}`}
            />
            {day.specialTickIndex === undefined ? null : (
              <span
                style={specialStyle}
                className="absolute bottom-0 left-[calc(var(--tick-index)*var(--tally-pitch))] z-1 h-[calc(var(--tally-height)*1.7)] w-px bg-bone shadow-[0_0_0_1px_var(--color-night)]"
              />
            )}
          </span>
        );
      })}
    </div>
  );
}
