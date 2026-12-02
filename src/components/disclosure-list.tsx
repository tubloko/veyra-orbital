'use client';

import * as Accordion from '@radix-ui/react-accordion';
import { useEffect, useState, type ReactNode } from 'react';

type DisclosureItem = {
  value: string;
  id?: string;
  heading: ReactNode;
  content: ReactNode;
};

type DisclosureListProps = {
  items: readonly DisclosureItem[];
  headingLevel: 2 | 3 | 4;
  defaultValue?: string;
};

function findItemForHash(items: readonly DisclosureItem[]): DisclosureItem | undefined {
  const { hash } = window.location;
  return hash === ''
    ? undefined
    : items.find((item) => item.id !== undefined && hash === `#${item.id}`);
}

export function DisclosureList({ items, headingLevel, defaultValue }: DisclosureListProps) {
  const Heading = `h${headingLevel}` as const;
  const [openValue, setOpenValue] = useState(defaultValue ?? '');

  useEffect(() => {
    function openItemNamedByHash() {
      const linkedItem = findItemForHash(items);
      if (linkedItem !== undefined) {
        setOpenValue(linkedItem.value);
        document.getElementById(linkedItem.id ?? '')?.scrollIntoView();
      }
    }
    openItemNamedByHash();
    window.addEventListener('hashchange', openItemNamedByHash);
    return () => window.removeEventListener('hashchange', openItemNamedByHash);
  }, [items]);

  return (
    <Accordion.Root
      type="single"
      collapsible
      value={openValue}
      onValueChange={setOpenValue}
      className="border-b border-hairline"
    >
      {items.map((item) => (
        <Accordion.Item
          key={item.value}
          id={item.id}
          value={item.value}
          className="border-t border-hairline"
        >
          <Accordion.Header asChild>
            <Heading>
              <Accordion.Trigger className="group relative block w-full cursor-pointer py-lg text-left lg:py-xl">
                <span className="block">{item.heading}</span>
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 right-0 size-arrow -translate-y-1/2"
                >
                  <span className="absolute top-1/2 h-px w-full bg-bone" />
                  <span className="absolute top-1/2 h-px w-full rotate-90 bg-bone group-data-[state=open]:rotate-0 motion-full:transition-transform motion-full:duration-base motion-full:ease-out" />
                </span>
              </Accordion.Trigger>
            </Heading>
          </Accordion.Header>
          <Accordion.Content
            forceMount
            className="pt-md pb-3xl data-[state=closed]:hidden motion-full:data-[state=open]:animate-panel-rise no-script:data-[state=closed]:block"
          >
            {item.content}
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
