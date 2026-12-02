import { Tally } from '@/components/tally';
import { PreviewGroup } from './preview-group';
import { PreviewSection } from './preview-section';

export function TallySection() {
  return (
    <PreviewSection label="Components" title="Tally">
      <PreviewGroup title="Standard, no tick lit">
        <Tally litTicks={0} description="112 sunrises, none yet" />
      </PreviewGroup>
      <PreviewGroup title="Standard, sunrise 001 lit">
        <Tally litTicks={1} description="Sunrise 1 of 112" />
      </PreviewGroup>
      <PreviewGroup title="Standard, 50 lit">
        <Tally litTicks={50} description="Sunrise 50 of 112" />
      </PreviewGroup>
      <PreviewGroup title="Standard, all 112 lit with a special sunrise on tick 56">
        <Tally
          litTicks={112}
          specialSunrise={56}
          description="112 sunrises, the walk is on sunrise 56"
        />
      </PreviewGroup>
      <PreviewGroup title="Tier size">
        <Tally litTicks={112} size="tier" description="All 112 sunrises" />
      </PreviewGroup>
    </PreviewSection>
  );
}
