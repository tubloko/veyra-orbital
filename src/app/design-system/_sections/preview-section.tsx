import type { ReactNode } from 'react';
import { SectionHeader } from '@/components/section-header';

type PreviewSectionProps = {
  label: string;
  title: string;
  children: ReactNode;
};

export function PreviewSection({ label, title, children }: PreviewSectionProps) {
  return (
    <section className="px-page-margin pt-4xl">
      <SectionHeader label={label} title={title} headingLevel={2} />
      <div className="mt-2xl grid gap-3xl">{children}</div>
    </section>
  );
}
