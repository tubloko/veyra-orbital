import { SiteHeader } from '@/components/site-header';
import { mainContentId } from '@/config/navigation';
import { Hero } from '@/sections/hero/hero';
import { StationSection } from '@/station/station-section';

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id={mainContentId}>
        <Hero />
        <StationSection />
      </main>
    </>
  );
}
