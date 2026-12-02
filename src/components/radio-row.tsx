import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';

type RadioRowProps = Omit<
  ComponentPropsWithRef<'input'>,
  'id' | 'type' | 'className' | 'children' | 'size'
> & {
  title: ReactNode;
  detail?: ReactNode;
  status?: string;
  isUnavailable?: boolean;
  visual?: ReactNode;
  titleSize?: 'list' | 'display';
};

const titleSizeClassNames = {
  list: 'text-list-name',
  display: 'text-display-3',
};

export function RadioRow({
  title,
  detail,
  status,
  isUnavailable = false,
  visual,
  titleSize = 'list',
  disabled,
  ...inputProps
}: RadioRowProps) {
  const rowId = useId();
  const titleId = `${rowId}-title`;
  const detailId = `${rowId}-detail`;
  const statusId = `${rowId}-status`;
  const describedBy =
    [detail === undefined ? undefined : detailId, status === undefined ? undefined : statusId]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <label
      data-unavailable={isUnavailable ? 'true' : undefined}
      className="group/row flex min-h-row cursor-pointer items-center gap-md border-t border-hairline py-sm last:border-b data-[unavailable=true]:cursor-not-allowed"
    >
      <input
        {...inputProps}
        type="radio"
        disabled={disabled || isUnavailable}
        aria-labelledby={titleId}
        aria-describedby={describedBy}
        className="grid size-selector shrink-0 cursor-[inherit] appearance-none place-content-center rounded-circle border border-bone-faint bg-transparent transition-hover group-data-[unavailable=true]/row:border-dashed before:size-xs before:scale-0 before:rounded-circle before:bg-amber checked:border-amber checked:before:scale-100 hover:border-bone-muted"
      />
      {visual}
      <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-md gap-y-2xs">
        <span className="grid gap-2xs">
          <span
            id={titleId}
            className={`font-display font-light group-has-disabled/row:text-bone-faint group-data-[unavailable=true]/row:line-through ${titleSizeClassNames[titleSize]}`}
          >
            {title}
          </span>
          {detail === undefined ? null : (
            <span id={detailId} className="text-hint text-bone-muted">
              {detail}
            </span>
          )}
        </span>
        {status === undefined ? null : (
          <span id={statusId} className="text-hint text-bone-muted">
            {status}
          </span>
        )}
      </span>
    </label>
  );
}
