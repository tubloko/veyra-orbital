import { Button } from '@/components/button';
import { reservationCopy } from '@/config/reservation';

type MissionsStatusProps = {
  status: 'loading' | 'failed';
  onRetry: () => void;
};

export function MissionsStatus({ status, onRetry }: MissionsStatusProps) {
  return (
    <div role="status" className="grid justify-items-start gap-lg lg:col-start-2">
      {status === 'loading' ? (
        <p className="text-bone-muted">{reservationCopy.loadingMissions}</p>
      ) : (
        <>
          <p className="text-ember">{reservationCopy.missionsFailed}</p>
          <Button variant="quiet" onClick={onRetry}>
            {reservationCopy.retry}
          </Button>
        </>
      )}
    </div>
  );
}
