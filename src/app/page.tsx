import { SiteHeader } from '@/components/site-header';
import { mainContentId } from '@/config/navigation';
import { Faq } from '@/sections/faq/faq';
import { SiteFooter } from '@/sections/footer/site-footer';
import { Hero } from '@/sections/hero/hero';
import { Journey } from '@/sections/journey/journey';
import { JourneyReturn } from '@/sections/journey/journey-return';
import { Missions } from '@/sections/missions/missions';
import { StationRows } from '@/sections/station-rows/station-rows';
import { StationSection } from '@/station/station-section';

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id={mainContentId}>
        <Hero />
        <Journey />
        <StationSection />
        <div className="mt-section-gap">
          <StationRows />
        </div>
        <div className="mt-section-gap">
          <Missions />
        </div>
        <div className="mt-section-gap">
          <Faq />
        </div>
        <div className="mt-section-gap">
          <JourneyReturn />
        </div>
      </main>
      <div className="mt-section-gap">
        <SiteFooter />
      </div>
    </>
  );
}
