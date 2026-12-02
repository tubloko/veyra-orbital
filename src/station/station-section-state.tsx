'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';

export type SceneStatus = 'waiting' | 'loading' | 'shown' | 'unavailable';

type StationSectionState = {
  status: SceneStatus;
  setStatus: (status: SceneStatus) => void;
  viewport: HTMLElement | null;
  setViewport: (viewport: HTMLElement | null) => void;
};

const StationSectionContext = createContext<StationSectionState | null>(null);

/*
 * Shared by the stage and the approach numeral beside the section title: the model's status, and
 * the viewport whose position drives the approach.
 */
export function StationSectionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SceneStatus>('waiting');
  const [viewport, setViewport] = useState<HTMLElement | null>(null);
  return (
    <StationSectionContext value={{ status, setStatus, viewport, setViewport }}>
      {children}
    </StationSectionContext>
  );
}

export function useStationSectionState(): StationSectionState {
  const state = useContext(StationSectionContext);
  if (state === null) {
    throw new Error('useStationSectionState is used outside StationSectionProvider.');
  }
  return state;
}
