import { SiteHeader } from '@/components/site-header';
import { mainContentId } from '@/config/navigation';
import { Faq } from '@/sections/faq/faq';
import { SiteFooter } from '@/sections/footer/site-footer';
import { Hero } from '@/sections/hero/hero';
import { Missions } from '@/sections/missions/missions';
import { StationRows } from '@/sections/station-rows/station-rows';

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id={mainContentId}>
        <Hero />
        <div className="mt-section-gap">
          <StationRows />
        </div>
        <div className="mt-section-gap">
          <Missions />
        </div>
        <div className="mt-section-gap">
          <Faq />
        </div>
      </main>
      <div className="mt-section-gap">
        <SiteFooter />
      </div>
    </>
  );
}
