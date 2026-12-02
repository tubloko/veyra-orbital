'use client';

import { usePrefersReducedMotion } from '@/motion/use-prefers-reduced-motion';

export function MotionStatus() {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <p role="status" className="text-hint text-bone-muted">
      Motion preference: {prefersReducedMotion ? 'reduced, nothing animates' : 'full'}
    </p>
  );
}
