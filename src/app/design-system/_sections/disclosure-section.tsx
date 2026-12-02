import { DisclosureList } from '@/components/disclosure-list';
import { Tally } from '@/components/tally';
import { PreviewGroup } from './preview-group';
import { PreviewSection } from './preview-section';

const questions = [
  {
    value: 'training',
    heading: (
      <span className="font-display text-list-name font-light">How long is the training?</span>
    ),
    content: (
      <p className="max-w-measure text-bone-muted">
        Twelve weeks, in four blocks. The last block is two weeks in a centrifuge and a pool.
      </p>
    ),
  },
  {
    value: 'return',
    heading: <span className="font-display text-list-name font-light">How do I get home?</span>,
    content: (
      <p className="max-w-measure text-bone-muted">
        The capsule that took you up brings you down, ninety minutes after undocking.
      </p>
    ),
  },
  {
    value: 'cancel',
    heading: <span className="font-display text-list-name font-light">Can I cancel?</span>,
    content: (
      <p className="max-w-measure text-bone-muted">
        Until the cabin is confirmed in step four, yes. Nothing is charged before then.
      </p>
    ),
  },
] as const;

const tiers = [
  {
    value: 'resident',
    heading: (
      <span className="grid gap-xs">
        <span className="font-display text-numeral font-light text-bone">112</span>
        <span className="font-display text-display-3 font-light">Resident</span>
        <span className="text-bone-muted">Every sunrise through glass. From $2.8 million</span>
      </span>
    ),
    content: (
      <div className="grid gap-xl">
        <Tally litTicks={112} size="tier" description="All 112 sunrises" />
        <p className="max-w-measure text-lead">
          The week as the station was designed for it. Your own cabin, a seat at the table, and the
          cupola open at any hour.
        </p>
      </div>
    ),
  },
  {
    value: 'walker',
    heading: (
      <span className="grid gap-xs">
        <span className="font-display text-numeral font-light text-bone">111 + 1</span>
        <span className="font-display text-display-3 font-light">Walker</span>
        <span className="text-bone-muted">One sunrise from outside. From $4.1 million</span>
      </span>
    ),
    content: (
      <div className="grid gap-xl">
        <Tally
          litTicks={112}
          specialSunrise={56}
          size="tier"
          description="111 inside, one outside"
        />
        <p className="max-w-measure text-lead">
          On the fourth day you go out through the airlock for forty minutes, timed to a sunrise.
        </p>
      </div>
    ),
  },
] as const;

export function DisclosureSection() {
  return (
    <PreviewSection label="Components" title="Disclosure list">
      <PreviewGroup title="Question rows, one open at a time">
        <DisclosureList items={questions} headingLevel={3} defaultValue="training" />
      </PreviewGroup>
      <PreviewGroup title="Tier rows">
        <DisclosureList items={tiers} headingLevel={3} />
      </PreviewGroup>
    </PreviewSection>
  );
}
