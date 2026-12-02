'use client';

import { useCallback, useState, type ReactNode } from 'react';

type RevealProps = {
  as?: 'div' | 'header' | 'section';
  className?: string;
  children: ReactNode;
};

const revealedViewportShare = 0.12;

function getBottomMargin(element: HTMLElement) {
  const distanceToPageEnd =
    document.documentElement.scrollHeight - (element.getBoundingClientRect().top + window.scrollY);
  // Near the end of the page the top can never rise 12% above the bottom edge, so the margin shrinks to what is reachable.
  return Math.max(0, Math.min(window.innerHeight * revealedViewportShare, distanceToPageEnd - 1));
}

export function Reveal({ as: Element = 'div', className, children }: RevealProps) {
  const [isRevealed, setIsRevealed] = useState(false);

  const observeElement = useCallback((element: HTMLElement | null) => {
    if (element === null) {
      return;
    }
    document.documentElement.setAttribute('data-reveal-observing', '');
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsRevealed(true);
          observer.disconnect();
        }
      },
      { rootMargin: `0px 0px -${getBottomMargin(element)}px 0px` },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Element
      ref={observeElement}
      data-revealed={isRevealed}
      className={`motion-full:transition-[opacity,translate] motion-full:duration-slow motion-full:ease-out reveal-pending:data-[revealed=false]:translate-y-(--distance-reveal) reveal-pending:data-[revealed=false]:opacity-0 ${className ?? ''}`}
    >
      {children}
    </Element>
  );
}
