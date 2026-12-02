import type { ReactNode } from 'react';
import { reservationCopy } from '@/config/reservation';
import { formatLongDate } from './dates';
import type { Mission } from './missions-client';

type SummaryRowProps = {
  term: string;
  value: string;
};

export function SummaryRow({ term, value }: SummaryRowProps) {
  return (
    <div className="flex justify-between gap-lg border-t border-hairline py-sm last:border-b">
      <dt className="text-bone-muted">{term}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  );
}

type ReservationSummaryProps = {
  mission: Mission;
  children?: ReactNode;
};

export function ReservationSummary({ mission, children }: ReservationSummaryProps) {
  return (
    <aside
      aria-label={reservationCopy.summaryLabel}
      className="grid max-w-summary content-start gap-xl lg:col-start-1 lg:row-start-1"
    >
      <dl>
        <SummaryRow term={reservationCopy.mission} value={mission.id.toUpperCase()} />
        <SummaryRow term={reservationCopy.departs} value={formatLongDate(mission.departsOn)} />
        <SummaryRow term={reservationCopy.returns} value={formatLongDate(mission.returnsOn)} />
      </dl>
      {children}
    </aside>
  );
}
