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
  guestsLegend: 'Guests',
  guestCountOptions: [
    { value: 1, label: 'One guest' },
    { value: 2, label: 'Two guests' },
  ],
  fullName: 'Full name',
  fullNameHint: 'As it appears on your passport.',
  email: 'Email',
  phone: 'Phone',
  phoneHint: 'With the country code. Our flight surgeon calls every guest once.',
  notes: 'Notes',
  notesHint: 'Anything we should know before launch.',
  trainingConsent: 'I can give the training my mission needs in the two weeks before launch.',
  trainingConsentRequired: 'Confirm that you can attend training. Nobody flies without it.',
  submit: 'Hold my cabin',
  retrySubmit: 'Try again',
  assurance:
    'Nothing is charged today. We hold the cabin for fourteen days while our flight surgeon reviews your application.',
  requestFailed:
    'We could not save your reservation. Your details are kept; try again in a moment.',
  submissionReceived:
    'We already received a reservation from this page with the details you sent first. Our team will confirm those details with you.',
  detailsNeedAttention: 'Some details need attention. Check the fields above.',
  holding: (cabinName: string) => `Holding ${cabinName}…`,
  holdingAnnouncement: (cabinName: string) => `Holding ${cabinName} for you.`,
  cabin: 'Cabin',
  guests: 'Guests',
  reference: 'Reference',
  tallyDescription: 'Sunrise 1 of 112 is yours',
  addToCalendar: 'Add to calendar',
  mission: 'Mission',
  departs: 'Departs',
  returns: 'Returns',
} as const;
