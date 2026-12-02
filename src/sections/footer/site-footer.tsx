import { Wordmark } from '@/components/wordmark';
import { footerCopy } from '@/config/footer';

export function SiteFooter() {
  return (
    <footer className="mx-page-margin flex flex-wrap items-center justify-between gap-x-xl gap-y-md border-t border-hairline pt-xl pb-2xl">
      <div className="flex flex-wrap items-center gap-x-xl gap-y-xs">
        <Wordmark />
        <p className="text-bone-muted">{footerCopy.closing}</p>
      </div>
      <nav aria-label={footerCopy.legalNavigationLabel} className="flex gap-xl">
        {footerCopy.legalLinks.map((link) => (
          <a
            key={link.label}
            href={link.href}
            aria-disabled="true"
            className="py-xs text-navigation text-bone-muted no-underline transition-hover hover:text-bone"
          >
            {link.label}
            <span className="sr-only"> ({footerCopy.placeholderNotice})</span>
          </a>
        ))}
      </nav>
    </footer>
  );
}
