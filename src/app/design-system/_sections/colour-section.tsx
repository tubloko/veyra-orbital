import { colorTokens, type ColorToken } from '@/theme/theme-tokens';
import { PreviewSection } from './preview-section';
import { TokenValue } from './token-value';

const swatchClassNames: Record<ColorToken, string> = {
  'color-night': 'bg-night',
  'color-night-raised': 'bg-night-raised',
  'color-hairline': 'bg-hairline',
  'color-bone': 'bg-bone',
  'color-bone-muted': 'bg-bone-muted',
  'color-bone-faint': 'bg-bone-faint',
  'color-amber': 'bg-amber',
  'color-amber-bright': 'bg-amber-bright',
  'color-ember': 'bg-ember',
};

export function ColourSection() {
  return (
    <PreviewSection label="Direction, section 2" title="Colour">
      <ul className="grid gap-x-gutter gap-y-lg sm:grid-cols-2 lg:grid-cols-3">
        {colorTokens.map((token) => (
          <li key={token} className="flex items-center gap-md">
            <span
              aria-hidden="true"
              className={`size-3xl shrink-0 border border-hairline ${swatchClassNames[token]}`}
            />
            <span className="grid text-hint">
              <span className="text-bone">{token}</span>
              <span className="text-bone-muted">
                <TokenValue token={token} />
              </span>
            </span>
          </li>
        ))}
      </ul>
    </PreviewSection>
  );
}
