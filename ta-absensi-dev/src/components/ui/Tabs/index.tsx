import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";

export const tabStyle = (active: boolean): CSSProperties => ({
  fontSize: "12px",
  fontWeight: 500,
  padding: "7px 14px",
  borderRadius: "10px",
  color: active ? "var(--color-text-light)" : "var(--color-text-secondary)",
  backgroundColor: active ? "var(--color-brand-primary)" : "var(--color-bg-card)",
  borderColor: active ? "var(--color-brand-primary)" : "var(--color-border)",
});

export function Tabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
}: {
  label: string;
  tabs: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="tablist" aria-label={label} className="d-flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <Button
          variant="custom"
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          className="btn"
          style={tabStyle(value === tab.value)}
          onClick={() => onChange(tab.value)}
        >
          {tab.label}
        </Button>
      ))}
    </div>
  );
}
