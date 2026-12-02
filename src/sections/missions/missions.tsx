import { ButtonLink } from '@/components/button-link';
import { DisclosureList } from '@/components/disclosure-list';
import { FactList } from '@/components/fact-list';
import { SectionHeader } from '@/components/section-header';
import { Tally } from '@/components/tally';
import { missionsCopy, missionsSectionId, tiers } from '@/config/tiers';

type Tier = (typeof tiers)[number];

const reservationHref = '/reserve';
const tierColumns = 'lg:grid-cols-12 lg:gap-x-gutter';

function TierHeading({ tier }: { tier: Tier }) {
  const [leading, operator, trailing] = tier.numeral.parts;

  return (
    <span className={`grid gap-xs lg:items-baseline ${tierColumns}`}>
      <span
        aria-hidden="true"
        className="font-display text-numeral font-light text-bone-muted transition-hover group-hover:text-bone group-data-[state=open]:text-bone lg:col-span-5"
      >
        {leading}
        {operator === undefined ? null : (
          <span className="px-[0.08em] text-bone-faint italic">{operator}</span>
        )}
        {trailing}
      </span>
      <span className="sr-only">{tier.numeral.spoken}</span>
      <span className="font-display text-display-3 font-light lg:col-span-4">{tier.name}</span>
      <span className="text-bone-muted lg:col-span-3">
        {tier.summary} <span className="whitespace-nowrap">{tier.price}</span>
      </span>
    </span>
  );
}

function TierDetail({ tier }: { tier: Tier }) {
  return (
    <div
      className={`grid gap-xl lg:pr-[calc(var(--spacing-arrow)+var(--spacing-gutter))] ${tierColumns}`}
    >
      <div className="grid content-start gap-lg lg:col-span-5">
        <p className="text-label text-bone-muted uppercase">{tier.tallyCaption}</p>
        <Tally
          litTicks={tier.litTicks}
          specialSunrise={'specialSunrise' in tier ? tier.specialSunrise : undefined}
          size="tier"
          description={tier.tallyDescription}
        />
      </div>
      <div className="grid content-start gap-xl lg:col-span-4">
        <p className="max-w-measure text-lead">{tier.description}</p>
        <FactList facts={tier.facts} />
      </div>
      <div className="grid content-start justify-items-start gap-lg lg:col-span-3">
        <div className="grid gap-xs">
          <p className="font-display text-display-3 font-light">{tier.price}</p>
          <p className="text-bone-muted">{tier.priceNote}</p>
        </div>
        <ButtonLink href={reservationHref} variant="primary">
          {tier.action}
        </ButtonLink>
      </div>
    </div>
  );
}

export function Missions() {
  const items = tiers.map((tier) => ({
    value: tier.id,
    heading: <TierHeading tier={tier} />,
    content: <TierDetail tier={tier} />,
  }));

  return (
    <section id={missionsSectionId} aria-label={missionsCopy.label} className="px-page-margin">
      <SectionHeader label={missionsCopy.label} title={missionsCopy.title} headingLevel={2} />
      <div className="mt-3xl">
        <DisclosureList items={items} headingLevel={3} defaultValue={missionsCopy.openByDefault} />
      </div>
    </section>
  );
}
