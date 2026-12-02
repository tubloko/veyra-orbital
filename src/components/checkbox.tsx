import { useId, type ComponentPropsWithRef } from 'react';

type CheckboxProps = Omit<ComponentPropsWithRef<'input'>, 'id' | 'type' | 'className'> & {
  label: string;
  error?: string;
};

export function Checkbox({ label, error, ...inputProps }: CheckboxProps) {
  const controlId = useId();
  const errorId = `${controlId}-error`;

  return (
    <div
      data-invalid={error === undefined ? undefined : 'true'}
      className="group/checkbox grid grid-cols-[auto_1fr] items-start gap-x-md gap-y-xs has-disabled:text-bone-faint"
    >
      <span className="relative mt-2xs grid">
        <input
          {...inputProps}
          id={controlId}
          type="checkbox"
          aria-invalid={error === undefined ? undefined : true}
          aria-describedby={error === undefined ? undefined : errorId}
          className="peer size-selector cursor-pointer appearance-none rounded-small border border-bone-faint bg-transparent transition-hover group-data-[invalid=true]/checkbox:border-ember checked:border-amber checked:bg-amber hover:border-bone-muted disabled:cursor-not-allowed"
        />
        <svg
          viewBox="0 0 20 20"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden text-night peer-checked:block"
        >
          <path d="M5 10.5l3.2 3.2L15 7" stroke="currentColor" strokeWidth="1.8" fill="none" />
        </svg>
      </span>
      <label htmlFor={controlId} className="cursor-pointer">
        {label}
      </label>
      {error === undefined ? null : (
        <p id={errorId} className="col-start-2 text-navigation text-ember">
          {error}
        </p>
      )}
    </div>
  );
}
