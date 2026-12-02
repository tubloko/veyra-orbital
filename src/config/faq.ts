export const faqCopy = {
  label: 'Questions',
  title: 'The careful questions.',
} as const;

export function faqAnchorId(questionId: string) {
  return `faq-${questionId}`;
}

export const faqQuestions = [
  {
    id: 'training',
    question: 'Do I need to be an astronaut?',
    answer:
      'No. You need to be healthy. A flight surgeon reviews every application, and you train for five days before launch, or nine if you are walking. Four of those nine are in a pool, in the suit.',
  },
  {
    id: 'delay',
    question: 'What if the launch is delayed?',
    answer:
      'Your cabin moves to the next departure with space, and we tell you the new dates the day we know them. If they do not suit you, say so and we will refund what you have paid.',
  },
  {
    id: 'included',
    question: 'What is included in the price?',
    answer:
      'Training, the flights up and down, your cabin and every meal at the table. Getting to the launch site is yours to arrange.',
  },
  {
    id: 'charter',
    question: 'Can we have the whole station?',
    answer:
      'Yes. Reserve one cabin and say in the notes that you want a charter. We arrange the rest with you.',
  },
  {
    id: 'contact',
    question: 'Can I stay in touch with Earth?',
    answer:
      'Yes. The station has a data link to the ground for messages, calls and video. Expect a short delay, and a gap now and then when the station is out of range of a relay.',
  },
  {
    id: 'packing',
    question: 'What should I bring?',
    answer:
      'Very little. Clothing for the week, toiletries and food are supplied. You bring a few personal items, and we send the weight allowance with your training schedule. Nothing with a flame, nothing in a glass bottle.',
  },
  {
    id: 'age',
    question: 'How old do I have to be?',
    answer: 'Eighteen. There is no upper limit; the medical review decides.',
  },
  {
    id: 'return',
    question: 'How do I get home?',
    answer:
      'The capsule that took you up brings you down. You return on the day your mission ends.',
  },
] as const;
