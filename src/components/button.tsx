import type { MouseEventHandler, ReactNode } from 'react';
import { getButtonClassName, type ButtonVariant } from './button-appearance';
import { ButtonContent } from './button-content';

type ButtonProps = {
  variant: ButtonVariant;
  type?: 'button' | 'submit';
  onClick?: MouseEventHandler<HTMLButtonElement>;
  children: ReactNode;
};

export function Button({ variant, type = 'button', onClick, children }: ButtonProps) {
  const isLoading = variant === 'loading';

  return (
    <button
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
