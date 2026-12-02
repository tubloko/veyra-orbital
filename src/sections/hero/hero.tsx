import { ButtonLink } from '@/components/button-link';
import { TextLink } from '@/components/text-link';
import { heroCopy } from '@/config/hero';
import { HeroSunrise } from './hero-sunrise';

const titleLineClassName = '-mb-[0.14em] block overflow-hidden pt-[0.06em] pr-[0.08em] pb-[0.14em]';
const titleTextClassName = 'block motion-full:animate-title-rise';
const entranceClassName = 'motion-full:animate-hero-rise';

export function Hero() {
  const { label, title, lead, primaryAction, secondaryAction } = heroCopy;

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate grid min-h-svh grid-rows-[1fr_auto] overflow-clip px-page-margin pt-hero-top pb-xl"
    >
      <div className="max-w-hero">
        <p className={`text-label text-bone-muted uppercase ${entranceClassName}`}>{label}</p>
        <h1 id="hero-title" className="mt-lg font-display text-display-1 font-light">
          <span className={titleLineClassName}>
            <span className={titleTextClassName}>{title.firstLine}</span>
          </span>
          <span className={titleLineClassName}>
            <span
              className={`${titleTextClassName} motion-full:[animation-delay:var(--delay-title-second-line)]`}
            >
              {title.secondLine.plain} <em>{title.secondLine.emphasis}</em>
            </span>
          </span>
        </h1>
        <p
          className={`mt-xl max-w-measure text-lead text-bone ${entranceClassName} motion-full:[animation-delay:var(--delay-hero-lead)]`}
        >
          {lead}
        </p>
        <div
          className={`mt-2xl flex flex-wrap items-center gap-x-xl gap-y-lg ${entranceClassName} motion-full:[animation-delay:var(--delay-hero-actions)]`}
        >
          <ButtonLink href={primaryAction.href} variant="primary">
            {primaryAction.label}
          </ButtonLink>
          <TextLink href={secondaryAction.href}>{secondaryAction.label}</TextLink>
        </div>
      </div>
      <HeroSunrise
        countClassName={`${entranceClassName} motion-full:[animation-delay:var(--delay-hero-count)]`}
      />
    </section>
  );
}
