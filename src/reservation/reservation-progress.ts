import { useMemo, useSyncExternalStore } from 'react';
import { z } from 'zod';
import { cabins } from '@/config/cabins';

const storageKey = 'veyra-reservation';

const progressSchema = z.object({
  missionId: z.string().optional(),
  cabinId: z.enum(cabins.map(({ id }) => id)).optional(),
});

export type ReservationProgress = z.output<typeof progressSchema>;

export function parseProgress(serialized: string | null): ReservationProgress {
  if (serialized === null) {
    return {};
  }
  try {
    const result = progressSchema.safeParse(JSON.parse(serialized));
    return result.success ? result.data : {};
  } catch {
    return {};
  }
}

const listeners = new Set<() => void>();
let currentSerialized: string | null | undefined;

function readStorage(): string | null {
  try {
    return window.sessionStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function getSnapshot(): string | null {
  currentSerialized ??= readStorage();
  return currentSerialized;
}

function getServerSnapshot(): string | null {
  return null;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function updateProgress(update: (progress: ReservationProgress) => ReservationProgress) {
  currentSerialized = JSON.stringify(update(parseProgress(getSnapshot())));
  try {
    window.sessionStorage.setItem(storageKey, currentSerialized);
  } catch {
    // Storage can be unavailable or full; the answers then live for this page visit only.
  }
  for (const listener of listeners) {
    listener();
  }
}

export function useReservationProgress() {
  const serialized = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const progress = useMemo(() => parseProgress(serialized), [serialized]);
  return { progress, updateProgress };
}
