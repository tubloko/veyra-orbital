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
  const content = <ButtonContent variant={variant}>{children}</ButtonContent>;

  // Next's Link changes a same-page hash without a hashchange event, which pages listening for the hash would miss.
  if (href.startsWith('#')) {
    return (
      <a href={href} className={getButtonClassName(variant)}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={getButtonClassName(variant)}>
      {content}
    </Link>
  );
}
