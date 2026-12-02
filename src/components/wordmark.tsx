import Link from 'next/link';
import { homeHref } from '@/config/navigation';

export function Wordmark() {
  return (
    <Link
      href={homeHref}
      className="py-xs text-label font-semibold tracking-wordmark uppercase no-underline"
    >
      Veyra Orbital
    </Link>
  );
}
