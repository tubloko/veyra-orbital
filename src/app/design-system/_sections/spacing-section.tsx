import { PreviewSection } from './preview-section';

const spacingSteps = [
  { name: 'spacing-2xs', size: '4 px', barClassName: 'w-2xs' },
  { name: 'spacing-xs', size: '8 px', barClassName: 'w-xs' },
  { name: 'spacing-sm', size: '12 px', barClassName: 'w-sm' },
  { name: 'spacing-md', size: '16 px', barClassName: 'w-md' },
  { name: 'spacing-lg', size: '24 px', barClassName: 'w-lg' },
  { name: 'spacing-xl', size: '32 px', barClassName: 'w-xl' },
  { name: 'spacing-2xl', size: '48 px', barClassName: 'w-2xl' },
  { name: 'spacing-3xl', size: '64 px', barClassName: 'w-3xl' },
  { name: 'spacing-4xl', size: '96 px', barClassName: 'w-4xl' },
  { name: 'spacing-page-margin', size: '20 to 96 px', barClassName: 'w-page-margin' },
  { name: 'spacing-gutter', size: '16 to 32 px', barClassName: 'w-gutter' },
  { name: 'spacing-section-gap', size: '96 to 208 px', barClassName: 'w-section-gap' },
] as const;

export function SpacingSection() {
  return (
    <PreviewSection label="Direction, section 4" title="Space">
      <ul className="grid gap-md">
        {spacingSteps.map((step) => (
          <li key={step.name} className="grid gap-xs">
            <p className="text-hint text-bone-muted">
              <span className="text-bone">{step.name}</span> · {step.size}
            </p>
            <span aria-hidden="true" className={`h-md bg-amber ${step.barClassName}`} />
          </li>
        ))}
      </ul>
    </PreviewSection>
  );
}
