import { DisclosureList } from '@/components/disclosure-list';
import { SectionHeader } from '@/components/section-header';
import { faqAnchorId, faqCopy, faqQuestions } from '@/config/faq';

const items = faqQuestions.map((item) => ({
  value: item.id,
  id: faqAnchorId(item.id),
  heading: (
    <span className="block pr-2xl font-display text-list-name font-light">{item.question}</span>
  ),
  content: <p className="max-w-measure text-bone-muted">{item.answer}</p>,
}));

export function Faq() {
  return (
    <section
      aria-label={faqCopy.label}
      className="grid gap-3xl px-page-margin lg:grid-cols-12 lg:gap-gutter"
    >
      <div className="lg:col-span-5">
        <SectionHeader label={faqCopy.label} title={faqCopy.title} headingLevel={2} />
      </div>
      <div className="lg:col-span-7">
        <DisclosureList items={items} headingLevel={3} />
      </div>
    </section>
  );
}
