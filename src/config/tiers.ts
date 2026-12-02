import { reservationPath } from './reservation';
import { faqAnchorId } from './faq';

export const missionsSectionId = 'missions';

export const missionsCopy = {
  label: 'Missions',
  title: 'Every guest gets 112. Choose how you see them.',
  openByDefault: 'walker',
} as const;

/* Prices use non-breaking spaces so a price never wraps onto two lines. */
export const tiers = [
  {
    id: 'resident',
    numeral: { parts: ['112'], spoken: '112' },
    name: 'Resident',
    summary: 'Every sunrise through glass.',
    price: 'From\u00a0$2.8\u00a0million',
    priceNote: 'Per guest, training and flights included',
    tallyCaption: 'Seven nights · 112 sunrises',
    tallyDescription: 'All 112 sunrises, seen from inside',
    litTicks: 112,
    description:
      'The week as the station was designed for it. Your own cabin, a seat at the table, and the cupola open at any hour.',
    facts: [
      { term: 'Nights aboard', value: 'Seven' },
      { term: 'Training before launch', value: 'Five days' },
      { term: 'Your cabin', value: 'Wake, Nadir or Prograde' },
    ],
    action: { label: 'Reserve as a Resident', href: reservationPath },
  },
  {
    id: 'walker',
    numeral: { parts: ['111', '+', '1'], spoken: '111 plus 1' },
    name: 'Walker',
    summary: 'One sunrise from outside.',
    price: 'From\u00a0$4.1\u00a0million',
    priceNote: 'Per guest, training and flights included',
    tallyCaption: 'Seven nights · 111 inside, one outside',
    tallyDescription: '111 sunrises inside, one outside',
    litTicks: 112,
    specialSunrise: 56,
    description:
      'On the fourth day you put on a suit and go out through the airlock, tethered beside a crew member. You are outside for forty minutes. The walk is timed so the sun comes up while you are there.',
    facts: [
      { term: 'Training before launch', value: 'Nine days, four in the pool' },
      { term: 'Time outside', value: '40 minutes, one sunrise' },
      { term: 'Places per mission', value: 'Two' },
      { term: 'Everything in Resident', value: 'Included' },
    ],
    action: { label: 'Reserve as a Walker', href: reservationPath },
  },
  {
    id: 'charter',
    numeral: { parts: ['112', '×', '6'], spoken: '112 times 6' },
    name: 'Charter',
    summary: 'The whole station is yours.',
    price: 'From\u00a0$21\u00a0million',
    priceNote: 'Per mission, up to six guests',
    tallyCaption: 'Seven nights · all four cabins',
    tallyDescription: 'All 112 sunrises, for six guests',
    litTicks: 112,
    description:
      'All four cabins and all six places on one mission. You choose who is at the table. The crew of two stays; nobody else does.',
    facts: [
      { term: 'Cabins', value: 'All four' },
      { term: 'Guests', value: 'Up to six' },
      { term: 'Crew aboard', value: 'Two' },
    ],
    action: { label: 'Ask about a charter', href: `#${faqAnchorId('charter')}` },
  },
] as const;
