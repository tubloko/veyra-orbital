import { useMemo, useSyncExternalStore } from 'react';
import { z } from 'zod';
import { cabins } from '@/config/cabins';

const storageKey = 'veyra-reservation';

const guestDraftSchema = z.object({
  fullName: z.string(),
  email: z.string(),
  phone: z.string(),
  notes: z.string(),
  guestCount: z.number().int(),
  trainingConsent: z.boolean(),
});

const confirmationSchema = z.object({
  reference: z.string(),
  missionId: z.string(),
  cabinId: z.enum(cabins.map(({ id }) => id)),
  guestCount: z.number().int(),
  departsOn: z.iso.date(),
  returnsOn: z.iso.date(),
});

const progressSchema = z.object({
  missionId: z.string().optional(),
  cabinId: z.enum(cabins.map(({ id }) => id)).optional(),
  guest: guestDraftSchema.optional(),
  submissionId: z.uuid().optional(),
  isSubmissionReceived: z.boolean().optional(),
  confirmation: confirmationSchema.optional(),
});

export type ReservationProgress = z.output<typeof progressSchema>;
export type GuestDraft = z.output<typeof guestDraftSchema>;
export type Confirmation = z.output<typeof confirmationSchema>;

function parseProgress(serialized: string | null): ReservationProgress {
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

export function updateProgress(update: (progress: ReservationProgress) => ReservationProgress) {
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

export function useReservationProgress(): ReservationProgress {
  const serialized = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => parseProgress(serialized), [serialized]);
}
