import { useId, type ComponentPropsWithRef } from 'react';
import { fieldControlClassName } from './field-control-class-name';
import { FieldFrame } from './field-frame';

type TextFieldProps = Omit<ComponentPropsWithRef<'input'>, 'id' | 'className'> & {
  label: string;
  isOptional?: boolean;
  hint?: string;
  error?: string;
};

export function TextField({
  label,
  isOptional = false,
  hint,
  error,
  type = 'text',
  ...inputProps
}: TextFieldProps) {
  const controlId = useId();
  const hintId = `${controlId}-hint`;
  const errorId = `${controlId}-error`;
  const describedBy = error === undefined ? (hint === undefined ? undefined : hintId) : errorId;

  return (
    <FieldFrame
      controlId={controlId}
      label={label}
      isOptional={isOptional}
      hint={hint}
      hintId={hintId}
      error={error}
      errorId={errorId}
    >
      <input
        {...inputProps}
        id={controlId}
        type={type}
        aria-invalid={error === undefined ? undefined : true}
        aria-describedby={describedBy}
        className={fieldControlClassName}
      />
    </FieldFrame>
  );
}
