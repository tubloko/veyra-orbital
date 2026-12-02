export const reservationSteps = [
  { id: 'date', label: 'Mission date', title: 'When do you leave?' },
  { id: 'cabin', label: 'Cabin', title: 'Which window?' },
  { id: 'guests', label: 'Guest details', title: 'Who is flying?' },
  { id: 'confirmation', label: 'Confirmation', title: 'Sunrise 001 is yours.' },
] as const;

export type StepId = (typeof reservationSteps)[number]['id'];

export const reservationPath = '/reserve';

export const reservationCopy = {
  headerLabel: (stepNumber: number) =>
    `Reservation · Step ${stepNumber} of ${reservationSteps.length}`,
  stepIndicatorLabel: 'Reservation steps',
  summaryLabel: 'Your reservation so far',
  loadingMissions: 'Loading departures…',
  missionsFailed: 'We could not load the departures. Check your connection and try again.',
  retry: 'Try again',
  departureLegend: 'Departures',
  departureRequired: 'Choose a departure.',
  continueToCabin: 'Choose a cabin',
  cabinLegend: 'Cabins',
  cabinRequired: 'Choose a cabin.',
  continueToGuests: 'Add your details',
  mission: 'Mission',
  departs: 'Departs',
  returns: 'Returns',
} as const;
