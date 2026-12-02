type Fact = {
  term: string;
  value: string;
};

type FactListProps = {
  facts: readonly Fact[];
};

export function FactList({ facts }: FactListProps) {
  return (
    <dl className="grid border-b border-hairline">
      {facts.map((fact) => (
        <div
          key={fact.term}
          className="flex justify-between gap-lg border-t border-hairline py-sm text-body"
        >
          <dt className="text-bone-muted">{fact.term}</dt>
          <dd className="text-right">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
