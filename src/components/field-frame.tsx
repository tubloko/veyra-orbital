import type { ReactNode } from 'react';

type FieldFrameProps = {
  controlId: string;
  label: string;
  isOptional: boolean;
  hint?: string;
  hintId: string;
  error?: string;
  errorId: string;
  children: ReactNode;
};

export function FieldFrame({
  controlId,
  label,
  isOptional,
  hint,
  hintId,
  error,
  errorId,
  children,
}: FieldFrameProps) {
  return (
    <div
      data-invalid={error === undefined ? undefined : 'true'}
      className="group/field grid gap-2xs"
    >
      <label
        htmlFor={controlId}
        className="text-navigation text-bone-muted transition-hover group-focus-within/field:text-amber group-has-disabled/field:text-bone-faint group-data-[invalid=true]/field:text-ember"
      >
        {label}
        {isOptional ? <span className="text-bone-faint"> (optional)</span> : null}
      </label>
      <div className="relative">
        {children}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-underline origin-left scale-x-0 bg-amber group-focus-within/field:scale-x-100 group-data-[invalid=true]/field:scale-x-100 group-data-[invalid=true]/field:bg-ember motion-full:transition-transform motion-full:duration-base motion-full:ease-out"
        />
      </div>
      {error === undefined ? (
        hint === undefined ? null : (
          <p id={hintId} className="mt-xs text-hint text-bone-muted">
            {hint}
          </p>
        )
      ) : (
        <p id={errorId} className="mt-xs text-navigation text-ember">
          {error}
        </p>
      )}
    </div>
  );
}
