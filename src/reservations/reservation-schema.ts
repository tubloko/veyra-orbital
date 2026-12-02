import { z } from 'zod';
import { cabins } from '@/config/cabins';

const fullNameLengthRange = { minimum: 2, maximum: 100 };
const phoneDigitRange = { minimum: 7, maximum: 15 };
const maximumEmailLength = 254;
const maximumNotesLength = 500;

function countCharacters(text: string): number {
  return [...text].length;
}

function isStorableText(text: string): boolean {
  return !text.includes('\0') && text.isWellFormed();
}

function emptyToUndefined(text: string): string | undefined {
  return text === '' ? undefined : text;
}

function optionalText(schema: z.ZodType<string | undefined, string | undefined>) {
  return z
    .string()
    .trim()
    .transform(emptyToUndefined)
    .pipe(schema)
    .nullish()
    .transform((text) => text ?? undefined);
}

const phonePattern = /^\+?[\d ()-]+$/;

function countDigits(text: string): number {
  return text.replaceAll(/\D/g, '').length;
}

export const reservationSchema = z
  .object({
    submissionId: z.uuid({ error: 'The reservation attempt id is missing or invalid.' }),
    missionId: z
      .string({ error: 'Choose a mission.' })
      .trim()
      .min(1, { error: 'Choose a mission.' })
      .refine(isStorableText, { error: 'Choose a mission.' }),
    cabinId: z.enum(
      cabins.map(({ id }) => id),
      { error: 'Choose a cabin.' },
    ),
    guestCount: z
      .number({ error: 'Enter the number of guests.' })
      .int({ error: 'Enter a whole number of guests.' })
      .min(1, { error: 'At least one guest is required.' }),
    fullName: z
      .string({ error: 'Enter your full name.' })
      .trim()
      .refine(isStorableText, { error: 'Remove characters that cannot be stored.' })
      .refine(
        (name) =>
          countCharacters(name) >= fullNameLengthRange.minimum &&
          countCharacters(name) <= fullNameLengthRange.maximum,
        {
          error: `Use ${fullNameLengthRange.minimum} to ${fullNameLengthRange.maximum} characters.`,
        },
      ),
    email: z
      .string({ error: 'Enter your email address.' })
      .trim()
      .max(maximumEmailLength, { error: 'Use at most 254 characters.' })
      .pipe(z.email({ error: 'Enter a valid email address.' })),
    phone: optionalText(
      z
        .string()
        .regex(phonePattern, {
          error: 'Use digits, spaces, parentheses, hyphens and a leading plus.',
        })
        .refine(
          (phone) =>
            countDigits(phone) >= phoneDigitRange.minimum &&
            countDigits(phone) <= phoneDigitRange.maximum,
          { error: `Use ${phoneDigitRange.minimum} to ${phoneDigitRange.maximum} digits.` },
        )
        .optional(),
    ),
    notes: optionalText(
      z
        .string()
        .refine(isStorableText, { error: 'Remove characters that cannot be stored.' })
        .refine((notes) => countCharacters(notes) <= maximumNotesLength, {
          error: `Use at most ${maximumNotesLength} characters.`,
        })
        .optional(),
    ),
  })
  .superRefine((request, context) => {
    const cabin = cabins.find(({ id }) => id === request.cabinId);
    if (cabin && request.guestCount > cabin.maximumOccupancy) {
      context.addIssue({
        code: 'custom',
        path: ['guestCount'],
        message: `This cabin takes at most ${cabin.maximumOccupancy} ${cabin.maximumOccupancy === 1 ? 'guest' : 'guests'}.`,
      });
    }
  });

export type ReservationDetails = z.output<typeof reservationSchema>;
export type ReservationRequestInput = z.input<typeof reservationSchema>;

type ReservationParseResult =
  | { success: true; details: ReservationDetails }
  | { success: false; fields: Record<string, string> };

export function parseReservationRequest(request: unknown): ReservationParseResult {
  const result = reservationSchema.safeParse(request);
  if (result.success) {
    return { success: true, details: result.data };
  }
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (typeof field === 'string' && !(field in fields)) {
      fields[field] = issue.message;
    }
  }
  return { success: false, fields };
}
