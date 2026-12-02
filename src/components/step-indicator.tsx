type StepIndicatorProps = {
  label: string;
  steps: readonly string[];
  currentIndex: number;
};

export function StepIndicator({ label, steps, currentIndex }: StepIndicatorProps) {
  return (
    <ol aria-label={label} className="flex flex-wrap gap-x-lg gap-y-xs text-navigation">
      {steps.map((step, index) => (
        <li
          key={step}
          aria-current={index === currentIndex ? 'step' : undefined}
          className="text-bone-muted aria-[current=step]:text-bone"
        >
          <span aria-hidden="true" className="text-bone-faint in-aria-[current=step]:text-amber">
            {index + 1}
            {' '}
          </span>
          {step}
        </li>
      ))}
    </ol>
  );
}
