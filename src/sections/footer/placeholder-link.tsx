'use client';

import type { ReactNode } from 'react';

type PlaceholderLinkProps = {
  children: ReactNode;
};

export function PlaceholderLink({ children }: PlaceholderLinkProps) {
  return (
    <a
      href="#"
      aria-disabled="true"
      onClick={(event) => event.preventDefault()}
      className="py-xs text-navigation text-bone-muted no-underline"
    >
      {children}
    </a>
  );
}
