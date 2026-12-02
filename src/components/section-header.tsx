import type { ReactNode, Ref } from 'react';
import { Reveal } from './reveal';

type SectionHeaderProps = {
  label: string;
  title: ReactNode;
  lead?: ReactNode;
  headingLevel: 1 | 2 | 3;
  headingRef?: Ref<HTMLHeadingElement>;
};

export function SectionHeader({
  label,
  title,
  lead,
  headingLevel,
  headingRef,
}: SectionHeaderProps) {
  const Heading = `h${headingLevel}` as const;

  return (
    <Reveal as="header" className="grid max-w-header gap-lg">
      <p className="text-label text-bone-muted uppercase">{label}</p>
      <Heading
        ref={headingRef}
        tabIndex={headingRef === undefined ? undefined : -1}
        className="font-display text-display-2 font-light text-balance"
      >
        {title}
      </Heading>
      {lead === undefined ? null : (
        <p className="max-w-measure text-lead text-bone-muted">{lead}</p>
      )}
    </Reveal>
  );
}
