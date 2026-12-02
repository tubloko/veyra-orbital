import { SiteHeader } from '@/components/site-header';
import { mainContentId } from '@/config/navigation';
import { Hero } from '@/sections/hero/hero';
import { Journey } from '@/sections/journey/journey';
import { JourneyReturn } from '@/sections/journey/journey-return';

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id={mainContentId}>
        <Hero />
        <Journey />
        <JourneyReturn />
      </main>
    </>
  );
}
