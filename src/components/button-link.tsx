import Link from 'next/link';
import type { ReactNode } from 'react';
import { getButtonClassName } from './button-appearance';
import { ButtonContent } from './button-content';

type ButtonLinkProps = {
  href: string;
  variant: 'primary' | 'quiet';
  children: ReactNode;
};

export function ButtonLink({ href, variant, children }: ButtonLinkProps) {
  return (
    <Link href={href} className={getButtonClassName(variant)}>
      <ButtonContent variant={variant}>{children}</ButtonContent>
    </Link>
  );
}
