import { Wordmark } from '@/components/wordmark';
import { footerCopy } from '@/config/footer';
import { PlaceholderLink } from './placeholder-link';

export function SiteFooter() {
  return (
    <footer className="mx-page-margin flex flex-wrap items-center justify-between gap-x-xl gap-y-md border-t border-hairline pt-xl pb-2xl">
      <div className="flex flex-wrap items-center gap-x-xl gap-y-xs">
        <Wordmark />
        <p className="text-bone-muted">{footerCopy.closing}</p>
      </div>
      <nav aria-label={footerCopy.legalNavigationLabel} className="flex gap-xl">
        {footerCopy.legalLinkLabels.map((label) => (
          <PlaceholderLink key={label}>
            {label}
            <span className="sr-only"> ({footerCopy.placeholderNotice})</span>
          </PlaceholderLink>
        ))}
      </nav>
    </footer>
  );
}
