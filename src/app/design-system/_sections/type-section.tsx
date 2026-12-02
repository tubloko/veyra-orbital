import { PreviewSection } from './preview-section';

const displayTokens = [
  {
    name: 'type-display-1',
    range: '60 to 168 px',
    className: 'font-display text-display-1 font-light',
    sample: (
      <>
        112 <em>sunrises.</em>
      </>
    ),
  },
  {
    name: 'type-numeral',
    range: '56 to 128 px',
    className: 'font-display text-numeral font-light',
    sample: '111 + 1',
  },
  {
    name: 'type-display-2',
    range: '34 to 80 px',
    className: 'font-display text-display-2 font-light text-balance',
    sample: 'Every sunrise comes straight at you.',
  },
  {
    name: 'type-display-3',
    range: '28 to 48 px',
    className: 'font-display text-display-3 font-light',
    sample: 'From $2.8 million',
  },
] as const;

const textTokens = [
  {
    name: 'type-lead',
    range: '18 to 24 px',
    className: 'text-lead',
    sample: 'Seven nights aboard Veyra Station, 420 kilometres up. Nobody gets used to it.',
  },
  {
    name: 'type-body',
    range: '16 to 18 px',
    className: 'text-body',
    sample: 'The sun rises every ninety minutes. The window is in the floor.',
  },
  {
    name: 'type-label',
    range: '12 to 13 px',
    className: 'text-label uppercase text-bone-muted',
    sample: 'First guests · 21 March 2031',
  },
] as const;

const fixedTokens = [
  {
    name: 'type-control',
    range: '16 px',
    className: 'text-control font-medium',
    sample: 'Reserve a week',
  },
  {
    name: 'type-navigation',
    range: '15 px',
    className: 'text-navigation text-bone-muted',
    sample: 'Journey Station Missions',
  },
  {
    name: 'type-hint',
    range: '14 px',
    className: 'text-hint text-bone-muted',
    sample: 'As it appears on your passport.',
  },
  {
    name: 'type-list-name',
    range: '22 px',
    className: 'font-display text-list-name font-light',
    sample: 'Prograde',
  },
] as const;

const allTokens = [...displayTokens, ...textTokens, ...fixedTokens];

export function TypeSection() {
  return (
    <PreviewSection label="Direction, section 3" title="Type">
      <ul className="grid gap-2xl">
        {allTokens.map((token) => (
          <li key={token.name} className="grid gap-sm border-t border-hairline pt-lg">
            <p className="text-hint text-bone-muted">
              <span className="text-bone">{token.name}</span> · {token.range}
            </p>
            <p className={token.className}>{token.sample}</p>
          </li>
        ))}
      </ul>
    </PreviewSection>
  );
}
