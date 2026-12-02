import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SectionHeader } from '@/components/section-header';
import { SiteHeader } from '@/components/site-header';
import { mainContentId } from '@/config/navigation';
import { ColourSection } from './_sections/colour-section';
import { ControlsSection } from './_sections/controls-section';
import { DisclosureSection } from './_sections/disclosure-section';
import { HorizonSection } from './_sections/horizon-section';
import { MotionStatus } from './_sections/motion-status';
import { SpacingSection } from './_sections/spacing-section';
import { StructureSection } from './_sections/structure-section';
import { TallySection } from './_sections/tally-section';
import { TypeSection } from './_sections/type-section';

export const metadata: Metadata = {
  title: 'Design system',
  robots: { index: false },
};

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }

  return (
    <>
      <SiteHeader />
      <main id={mainContentId} className="pb-section-gap">
        <div className="grid gap-lg px-page-margin pt-4xl">
          <SectionHeader
            label="Development only"
            headingLevel={1}
            title="Design system"
            lead="Every token and shared component at real size."
          />
          <MotionStatus />
        </div>
        <ColourSection />
        <TypeSection />
        <SpacingSection />
        <ControlsSection />
        <TallySection />
        <HorizonSection />
        <StructureSection />
        <DisclosureSection />
      </main>
    </>
  );
}
