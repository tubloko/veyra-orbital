import { SiteHeader } from '@/components/site-header';
import { mainContentId } from '@/config/navigation';
import { Hero } from '@/sections/hero/hero';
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
      </main>
    </>
  );
}
