import Link from 'next/link';
import type { ReactNode } from 'react';

type TextLinkProps = {
  href: string;
  size?: 'inline' | 'navigation';
  children: ReactNode;
};

const sizeClassNames = {
  inline: '',
  navigation: 'py-xs text-navigation',
};

export function TextLink({ href, size = 'inline', children }: TextLinkProps) {
  return (
    <Link
      href={href}
      className={`text-bone underline decoration-bone-faint decoration-1 underline-offset-(--underline-offset-link) transition-hover hover:decoration-amber ${sizeClassNames[size]}`}
    >
      {children}
    </Link>
  );
}
