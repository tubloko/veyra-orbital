import * as Accordion from '@radix-ui/react-accordion';
import type { ReactNode } from 'react';

type DisclosureItem = {
  value: string;
  heading: ReactNode;
  content: ReactNode;
};

type DisclosureListProps = {
  items: readonly DisclosureItem[];
  headingLevel: 2 | 3 | 4;
  defaultValue?: string;
};

export function DisclosureList({ items, headingLevel, defaultValue }: DisclosureListProps) {
  const Heading = `h${headingLevel}` as const;

  return (
    <Accordion.Root
      type="single"
      collapsible
      defaultValue={defaultValue}
      className="border-b border-hairline"
    >
      {items.map((item) => (
        <Accordion.Item key={item.value} value={item.value} className="border-t border-hairline">
          <Accordion.Header asChild>
            <Heading>
              <Accordion.Trigger className="group flex w-full cursor-pointer items-center justify-between gap-gutter py-lg text-left lg:py-xl">
                <span className="min-w-0 flex-1">{item.heading}</span>
                <span aria-hidden="true" className="relative size-arrow shrink-0">
                  <span className="absolute top-1/2 h-px w-full bg-bone" />
                  <span className="absolute top-1/2 h-px w-full rotate-90 bg-bone group-data-[state=open]:rotate-0 motion-full:transition-transform motion-full:duration-base motion-full:ease-out" />
                </span>
              </Accordion.Trigger>
            </Heading>
          </Accordion.Header>
          <Accordion.Content className="pt-md pb-3xl motion-full:data-[state=open]:animate-panel-rise">
            {item.content}
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
