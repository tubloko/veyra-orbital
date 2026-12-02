import type { ReactNode } from 'react';
import { ArrowIcon } from './arrow-icon';
import type { ButtonVariant } from './button-appearance';

type ButtonContentProps = {
  variant: ButtonVariant;
  children: ReactNode;
};

export function ButtonContent({ variant, children }: ButtonContentProps) {
  return (
    <>
      {children}
      {variant === 'primary' ? <ArrowIcon /> : null}
      {variant === 'loading' ? (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 hidden origin-left border-b-2 border-amber motion-full:block motion-full:animate-progress-fill"
        />
      ) : null}
    </>
  );
}
