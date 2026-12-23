export function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="d-flex align-items-start justify-content-between gap-3">
      <span className="text-xs text-[#807583]">{label}</span>
      <span className="text-xs fw-semibold text-end text-[#282333]">{value}</span>
    </div>
  );
}
