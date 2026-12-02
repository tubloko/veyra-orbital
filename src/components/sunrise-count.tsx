import type { Ref } from 'react';
import { Tally } from './tally';

type SunriseCountProps = {
  current: string;
  total: string;
  litTicks: number;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/* The count under a horizon scene: "Sunrise 001 of 112" above the tally it describes. */
export function SunriseCount({ current, total, litTicks, className, ref }: SunriseCountProps) {
  return (
    <div ref={ref} className={`mt-2xl grid gap-sm ${className ?? ''}`}>
      <p className="text-label text-bone-muted uppercase">
        <strong className="font-medium text-bone">{current}</strong> {total}
      </p>
      <div aria-hidden="true">
        <Tally litTicks={litTicks} description={`${current} ${total}`} />
      </div>
    </div>
  );
}
