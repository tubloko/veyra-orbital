import type { CSSProperties } from 'react';
import { horizonSpectrum } from '@/theme/scene-colors';

type HorizonFallbackProps = {
  className?: string;
};

// The planet is half the value of the night sky, as in the shader.
const planetColor = 'rgb(from var(--color-night) calc(r / 2) calc(g / 2) calc(b / 2))';

const fallbackStyle: CSSProperties = {
  backgroundImage: `radial-gradient(140% 70% at 68% 128%, ${planetColor} 0 60.4%, rgb(from var(--color-amber) r g b / 0.85) 60.7%, rgb(from var(--color-bone) r g b / 0.5) 61.1%, rgb(from ${horizonSpectrum.blue} r g b / 0.3) 61.8%, transparent 64%)`,
};

export function HorizonFallback({ className }: HorizonFallbackProps) {
  return (
    <div
      aria-hidden="true"
      style={fallbackStyle}
      className={`absolute inset-0 ${className ?? ''}`}
    />
  );
}
