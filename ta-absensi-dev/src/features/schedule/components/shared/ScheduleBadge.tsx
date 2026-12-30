import type { ReactNode } from "react";

export type ScheduleBadgeVariant = "default" | "success" | "info" | "warning" | "danger";

const VARIANT_CLASSES: Record<ScheduleBadgeVariant, string> = {
  default: "bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] border-[var(--color-border-light)]",
  success: "bg-[var(--color-success-bg-soft)] text-[var(--color-success-strong)] border-[var(--color-success-border-soft)]",
  info: "bg-[var(--color-info-bg-soft)] text-[var(--color-info-strong)] border-[var(--color-info-border-soft)]",
  warning: "bg-[var(--color-amber-bg)] text-[var(--color-amber)] border-[var(--color-amber-border)]",
  danger: "bg-[var(--color-danger-bg-soft)] text-[var(--color-danger-strong)] border-[var(--color-danger-border-soft)]",
};

export interface ScheduleBadgeProps {
  variant?: ScheduleBadgeVariant;
  className?: string;
  children: ReactNode;
}

export function ScheduleBadge({
  variant = "default",
  className = "",
  children,
}: ScheduleBadgeProps) {
  return (
    <span
      className={`d-inline-flex align-items-center rounded-pill border px-2.5 py-1 text-xs fw-medium ${VARIANT_CLASSES[variant]} ${className}`.trim()}
      style={{ fontSize: "12px", lineHeight: "14px", whiteSpace: "nowrap" }}
    >
      {children}
    </span>
  );
}
