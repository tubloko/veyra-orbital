export type ButtonVariant = 'primary' | 'quiet' | 'loading';

const baseClassName =
  'group relative inline-flex min-h-control cursor-pointer items-center justify-center gap-sm overflow-hidden rounded-pill border px-control-inline text-control font-medium no-underline transition-hover';

const variantClassNames: Record<ButtonVariant, string> = {
  primary: 'border-transparent bg-amber text-night hover:bg-amber-bright',
  quiet: 'border-bone-faint bg-transparent text-bone hover:border-bone',
  loading: 'cursor-progress border-amber bg-transparent text-amber',
};

export function getButtonClassName(variant: ButtonVariant) {
  return `${baseClassName} ${variantClassNames[variant]}`;
}
