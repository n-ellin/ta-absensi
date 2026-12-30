export function StatCards({ items }: { items: [label: string, value: number][] }) {
  return (
    <div className={`mg-stats${items.length === 4 ? " mg-stats--4" : ""}`}>
      {items.map(([label, value]) => (
        <div className="mg-stat-card" key={label}>
          <div className="mg-stat-card__num">{value}</div>
          <div className="mg-stat-card__label">{label}</div>
        </div>
      ))}
    </div>
  );
}
