import { useId, type ReactNode } from 'react';

type RadioGroupProps = {
  legend: string;
  message?: string;
  isDisabled?: boolean;
  children: ReactNode;
};

export function RadioGroup({ legend, message, isDisabled = false, children }: RadioGroupProps) {
  const messageId = useId();

  return (
    <fieldset disabled={isDisabled} aria-describedby={messageId} className="grid min-w-0 gap-sm">
      <legend className="mb-sm text-label text-bone-muted uppercase">{legend}</legend>
      <div>{children}</div>
      <p id={messageId} role="status" className="text-navigation text-ember empty:hidden">
        {message}
      </p>
    </fieldset>
  );
}
