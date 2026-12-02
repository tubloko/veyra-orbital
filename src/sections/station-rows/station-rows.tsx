import { Reveal } from '@/components/reveal';
import { stationRows } from '@/config/station-rows';
import { HorizonStill } from '@/horizon/horizon-still';

export function StationRows() {
  return (
    <div className="mx-page-margin border-b border-hairline">
      {stationRows.map((row) => (
        <Reveal
          key={row.id}
          as="section"
          className="grid gap-xl border-t border-hairline py-3xl lg:grid-cols-12 lg:gap-gutter lg:py-4xl"
        >
          <div className="grid content-start gap-lg lg:col-span-5">
            <h2 className="font-display text-display-2 font-light text-balance">{row.name}</h2>
            <p className="max-w-measure text-lead text-bone-muted">{row.description}</p>
          </div>
          <HorizonStill preset={row.preset} className="aspect-video lg:col-span-7" />
        </Reveal>
      ))}
    </div>
  );
}
