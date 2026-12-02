import { useId, type ComponentPropsWithRef } from 'react';
import { fieldControlClassName } from './field-control-class-name';
import { FieldFrame } from './field-frame';

type TextAreaFieldProps = Omit<ComponentPropsWithRef<'textarea'>, 'id' | 'className'> & {
  label: string;
  isOptional?: boolean;
  hint?: string;
  error?: string;
};

export function TextAreaField({
  label,
  isOptional = false,
  hint,
  error,
  rows = 3,
  ...textareaProps
}: TextAreaFieldProps) {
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
      <textarea
        {...textareaProps}
        id={controlId}
        rows={rows}
        aria-invalid={error === undefined ? undefined : true}
        aria-describedby={describedBy}
        className={`${fieldControlClassName} resize-none`}
      />
    </FieldFrame>
  );
}
