export const heroCopy = {
  label: 'First guests · 21 March 2031',
  title: {
    firstLine: 'One week.',
    secondLine: { plain: '112', emphasis: 'sunrises.' },
  },
  lead: 'Seven nights aboard Veyra Station, 420 kilometres up. The sun rises every ninety minutes. Nobody gets used to it.',
  primaryAction: { label: 'Reserve a week', href: '/reserve' },
  secondaryAction: { label: 'See the station', href: '#station' },
  count: { current: 'Sunrise 001', total: 'of 112' },
} as const;
