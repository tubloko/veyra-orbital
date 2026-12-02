import { useEffect } from 'react';
import { Button } from '@/components/button';
import { Tally } from '@/components/tally';
import { cabins } from '@/config/cabins';
import { reservationCopy } from '@/config/reservation';
import { createCalendarFile } from './calendar-file';
import { formatLongDate } from './dates';
import { downloadFile } from './download-file';
import { useReservationProgress, type Confirmation } from './reservation-progress';
import { SummaryRow } from './reservation-summary';

type StepConfirmationProps = {
  confirmation: Confirmation;
};

export function StepConfirmation({ confirmation }: StepConfirmationProps) {
  const { updateProgress } = useReservationProgress();
  const cabinName = cabins.find(({ id }) => id === confirmation.cabinId)?.name ?? '';
  const missionName = confirmation.missionId.toUpperCase();

  useEffect(() => {
    updateProgress(() => ({ confirmation }));
  }, [confirmation, updateProgress]);

  function addToCalendar() {
    downloadFile(
      `veyra-orbital-${confirmation.reference}.ics`,
      createCalendarFile({
        reference: confirmation.reference,
        missionName,
        cabinName,
        departsOn: confirmation.departsOn,
        returnsOn: confirmation.returnsOn,
        createdAt: new Date(),
      }),
      'text/calendar;charset=utf-8',
    );
  }

  return (
    <>
      <aside
        aria-label={reservationCopy.summaryLabel}
        className="grid max-w-summary content-start lg:col-start-1 lg:row-start-1"
      >
        <dl>
          <SummaryRow term={reservationCopy.mission} value={missionName} />
          <SummaryRow
            term={reservationCopy.departs}
            value={formatLongDate(confirmation.departsOn)}
          />
          <SummaryRow
            term={reservationCopy.returns}
            value={formatLongDate(confirmation.returnsOn)}
          />
          <SummaryRow term={reservationCopy.cabin} value={cabinName} />
          <SummaryRow term={reservationCopy.guests} value={String(confirmation.guestCount)} />
        </dl>
      </aside>
      <div className="grid content-start justify-items-start gap-xl lg:col-start-2 motion-full:animate-panel-rise">
        <Tally litTicks={1} description={reservationCopy.tallyDescription} />
        <div className="grid gap-sm">
          <p className="text-label text-bone-muted uppercase">{reservationCopy.reference}</p>
          <p className="font-display text-display-2 font-light">{confirmation.reference}</p>
        </div>
        <Button variant="quiet" onClick={addToCalendar}>
          {reservationCopy.addToCalendar}
        </Button>
      </div>
    </>
  );
}
