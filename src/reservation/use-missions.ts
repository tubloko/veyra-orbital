import { useCallback, useEffect, useState } from 'react';
import { fetchMissions, type Mission } from './missions-client';

type MissionsState =
  { status: 'loading' } | { status: 'failed' } | { status: 'ready'; missions: Mission[] };

export function useMissions() {
  const [state, setState] = useState<MissionsState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    fetchMissions().then(
      (missions) => {
        if (isCurrent) {
          setState({ status: 'ready', missions });
        }
      },
      () => {
        if (isCurrent) {
          setState({ status: 'failed' });
        }
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((previous) => previous + 1);
  }, []);

  return { state, reload };
}
