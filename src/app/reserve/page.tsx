import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SiteHeader } from '@/components/site-header';
import { mainContentId } from '@/config/navigation';
import { ReservationFlow } from '@/reservation/reservation-flow';

export const metadata: Metadata = {
  title: 'Reserve a week',
};

export default function ReservePage() {
  return (
    <>
      <SiteHeader />
      <main id={mainContentId} className="px-page-margin pt-4xl pb-section-gap">
        <Suspense fallback={null}>
          <ReservationFlow />
        </Suspense>
      </main>
    </>
  );
}
