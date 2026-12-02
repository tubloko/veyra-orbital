import { z } from 'zod';
import { reservationCopy } from '@/config/reservation';
import { reservationSchema } from '@/reservations/reservation-schema';

export const guestFormSchema = reservationSchema.safeExtend({
  trainingConsent: z.boolean().refine((isGiven) => isGiven, {
    error: reservationCopy.trainingConsentRequired,
  }),
});

export type GuestFormValues = z.input<typeof guestFormSchema>;
export type GuestFormOutput = z.output<typeof guestFormSchema>;

export const guestFieldNames = ['fullName', 'email', 'phone', 'guestCount', 'notes'] as const;
