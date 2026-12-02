import type { MouseEventHandler, ReactNode, Ref } from 'react';
import { getButtonClassName, type ButtonVariant } from './button-appearance';
import { ButtonContent } from './button-content';

type ButtonProps = {
  variant: ButtonVariant;
  type?: 'button' | 'submit';
  onClick?: MouseEventHandler<HTMLButtonElement>;
  buttonRef?: Ref<HTMLButtonElement>;
  children: ReactNode;
};

export function Button({ variant, type = 'button', onClick, buttonRef, children }: ButtonProps) {
  const isLoading = variant === 'loading';

  return (
    <button
      ref={buttonRef}
      type={isLoading ? 'button' : type}
      onClick={isLoading ? undefined : onClick}
      aria-disabled={isLoading || undefined}
      aria-busy={isLoading || undefined}
      className={getButtonClassName(variant)}
    >
      <ButtonContent variant={variant}>{children}</ButtonContent>
    </button>
  );
}
