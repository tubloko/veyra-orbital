import { HorizonStill } from '@/horizon/horizon-still';
import { horizonPresets, type HorizonPresetName } from '@/horizon/horizon-presets';
import { PreviewGroup } from './preview-group';
import { PreviewSection } from './preview-section';

function isPresetName(name: string): name is HorizonPresetName {
  return name in horizonPresets;
}

const presetNames = Object.keys(horizonPresets).filter(isPresetName);

export function HorizonSection() {
  return (
    <PreviewSection label="Horizon" title="Horizon stills">
      <PreviewGroup title="Every preset, drawn by one shared renderer">
        <ul className="grid gap-gutter md:grid-cols-2 xl:grid-cols-3">
          {presetNames.map((presetName) => (
            <li key={presetName} className="grid gap-xs">
              <HorizonStill preset={presetName} className="aspect-video" />
              <p className="text-hint text-bone-muted">{presetName}</p>
            </li>
          ))}
        </ul>
      </PreviewGroup>
      <PreviewGroup title="With a text alternative">
        <HorizonStill
          preset="stationRowView"
          alt="The Earth under cloud, seen from the cupola"
          className="aspect-video max-w-header"
        />
      </PreviewGroup>
    </PreviewSection>
  );
}
