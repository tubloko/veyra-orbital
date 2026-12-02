import { mainContentId } from '@/config/navigation';

export function SkipLink() {
  return (
    <a
      href={`#${mainContentId}`}
      className="absolute top-md left-page-margin z-10 -translate-y-[300%] rounded-small bg-bone px-md py-sm text-night focus-visible:translate-y-0"
    >
      Skip to content
    </a>
  );
}
