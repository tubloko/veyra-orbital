import { useEffect, useRef } from 'react';
import { Button } from '@/components/button';
import { reservationCopy } from '@/config/reservation';

type MissionsStatusProps = {
  status: 'loading' | 'failed';
  focusOnFailure: boolean;
  onRetry: () => void;
};

export function MissionsStatus({ status, focusOnFailure, onRetry }: MissionsStatusProps) {
  const failureReference = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (status === 'failed' && focusOnFailure) {
      failureReference.current?.focus();
    }
  }, [status, focusOnFailure]);

  return (
    <div role="status" className="grid justify-items-start gap-lg lg:col-start-2">
      {status === 'loading' ? (
        <p className="text-bone-muted">{reservationCopy.loadingMissions}</p>
      ) : (
        <>
          <p ref={failureReference} tabIndex={-1} className="text-ember">
            {reservationCopy.missionsFailed}
          </p>
          <Button variant="quiet" onClick={onRetry}>
            {reservationCopy.retry}
          </Button>
        </>
      )}
    </div>
  );
}
