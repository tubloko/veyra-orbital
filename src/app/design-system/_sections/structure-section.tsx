import { Reveal } from '@/components/reveal';
import { SectionHeader } from '@/components/section-header';
import { PreviewGroup } from './preview-group';
import { PreviewSection } from './preview-section';

export function StructureSection() {
  return (
    <PreviewSection label="Components" title="Headers and reveal">
      <PreviewGroup title="SectionHeader, level 2 with a lead">
        <SectionHeader
          label="The station"
          headingLevel={2}
          title={
            <>
              Four rooms, one <em>horizon.</em>
            </>
          }
          lead="The station is 109 metres long and carries nine seats. Nobody gets used to it."
        />
      </PreviewGroup>
      <PreviewGroup title="SectionHeader, level 3 without a lead">
        <SectionHeader label="Missions" headingLevel={3} title="Three ways to spend a week" />
      </PreviewGroup>
      <PreviewGroup title="Reveal">
        <Reveal className="max-w-measure border-l border-amber pl-lg">
          <p className="text-bone-muted">
            This block rises and fades in once, when 12 percent of the viewport has scrolled into
            view. With reduced motion, or without JavaScript, it is simply there.
          </p>
        </Reveal>
      </PreviewGroup>
    </PreviewSection>
  );
}
