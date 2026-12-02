import { SectionHeader } from '@/components/section-header';
import { SiteHeader } from '@/components/site-header';
import { TextLink } from '@/components/text-link';
import { homeHref, mainContentId } from '@/config/navigation';
import { notFoundCopy } from '@/config/site';

export default function NotFoundPage() {
  return (
    <>
      <SiteHeader />
      <main id={mainContentId} className="grid min-h-svh content-center gap-2xl px-page-margin">
        <SectionHeader
          label={notFoundCopy.label}
          title={notFoundCopy.title}
          lead={notFoundCopy.lead}
          headingLevel={1}
        />
        <p>
          <TextLink href={homeHref}>{notFoundCopy.homeLink}</TextLink>
        </p>
      </main>
    </>
  );
}
