import Link from 'next/link';
import { headerLinks, reserveLink } from '@/config/navigation';
import { TextLink } from './text-link';
import { Wordmark } from './wordmark';

export function SiteHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-5 flex items-center justify-between gap-lg px-page-margin py-lg">
      <Wordmark />
      <nav aria-label="Primary" className="hidden gap-2xl md:flex">
        {headerLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="py-xs text-navigation text-bone-muted no-underline transition-hover hover:text-bone"
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <TextLink href={reserveLink.href} size="navigation">
        {reserveLink.label}
      </TextLink>
    </header>
  );
}
