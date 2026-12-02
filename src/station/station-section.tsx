import { Reveal } from '@/components/reveal';
import { SectionHeader } from '@/components/section-header';
import { stationCopy, stationSectionId } from '@/config/station';
import { StationStage } from './station-stage';

export function StationSection() {
  return (
    <section
      id={stationSectionId}
      aria-labelledby="station-title"
      className="relative isolate pt-section-gap"
    >
      <div className="relative z-3 grid gap-lg px-page-margin">
        <SectionHeader
          label={stationCopy.label}
          title={<span id="station-title">{stationCopy.title}</span>}
          headingLevel={2}
        />
        <Reveal>
          <p className="max-w-measure text-bone-muted">{stationCopy.hint}</p>
        </Reveal>
      </div>
      <StationStage />
    </section>
  );
}
