import type { ReactNode } from 'react';

type PreviewGroupProps = {
  title: string;
  children: ReactNode;
};

export function PreviewGroup({ title, children }: PreviewGroupProps) {
  return (
    <div className="grid gap-lg border-t border-hairline pt-lg">
      <h3 className="text-label text-bone-muted uppercase">{title}</h3>
      {children}
    </div>
  );
}
