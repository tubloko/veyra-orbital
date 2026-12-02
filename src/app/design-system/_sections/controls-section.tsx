import { Button } from '@/components/button';
import { ButtonLink } from '@/components/button-link';
import { SiteHeader } from '@/components/site-header';
import { TextLink } from '@/components/text-link';
import { Wordmark } from '@/components/wordmark';
import { PreviewGroup } from './preview-group';
import { PreviewSection } from './preview-section';

export function ControlsSection() {
  return (
    <PreviewSection label="Components" title="Controls and navigation">
      <PreviewGroup title="Button">
        <div className="flex flex-wrap items-center gap-lg">
          <Button variant="primary">Reserve a week</Button>
          <Button variant="quiet">Reserve as a Resident</Button>
          <Button variant="loading">Holding Wake…</Button>
        </div>
      </PreviewGroup>
      <PreviewGroup title="ButtonLink">
        <div className="flex flex-wrap items-center gap-lg">
          <ButtonLink href="#reservation" variant="primary">
            Reserve a week
          </ButtonLink>
          <ButtonLink href="#reservation" variant="quiet">
            Ask about a charter
          </ButtonLink>
        </div>
      </PreviewGroup>
      <PreviewGroup title="TextLink">
        <p>
          Inline in a sentence, <TextLink href="#station">see the station</TextLink>, and at
          navigation size:{' '}
          <TextLink href="#reservation" size="navigation">
            Reserve
          </TextLink>
        </p>
      </PreviewGroup>
      <PreviewGroup title="Wordmark">
        <div>
          <Wordmark />
        </div>
      </PreviewGroup>
      <PreviewGroup title="SkipLink">
        <p className="max-w-measure text-bone-muted">
          Press Tab once after loading the page. The link appears at the top left and jumps to the
          main content.
        </p>
      </PreviewGroup>
      <PreviewGroup title="SiteHeader">
        <div className="relative -mx-page-margin h-3xl border-y border-hairline">
          <SiteHeader navigationLabel="Sample header" />
        </div>
      </PreviewGroup>
    </PreviewSection>
  );
}
