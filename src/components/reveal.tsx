'use client';

import { useCallback, useState, type ReactNode } from 'react';

type RevealProps = {
  as?: 'div' | 'header' | 'section';
  className?: string;
  children: ReactNode;
};

const revealedOnceOnEnteringViewport = { rootMargin: '0px 0px -12% 0px' };

export function Reveal({ as: Element = 'div', className, children }: RevealProps) {
  const [isRevealed, setIsRevealed] = useState(false);

  const observeElement = useCallback((element: HTMLElement | null) => {
    if (element === null) {
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setIsRevealed(true);
        observer.disconnect();
      }
    }, revealedOnceOnEnteringViewport);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Element
      ref={observeElement}
      data-revealed={isRevealed}
      className={`motion-full:transition-[opacity,translate] motion-full:duration-slow motion-full:ease-out motion-full:data-[revealed=false]:translate-y-(--distance-reveal) motion-full:data-[revealed=false]:opacity-0 ${className ?? ''}`}
    >
      {children}
    </Element>
  );
}
