import type { ReactNode } from "react";

export type BadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "dark";

export interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}

const VARIANT_CLASS: Record<BadgeVariant, string> = {
  default:
    "bg-[#E8E3E8] border-[#D1C7D1] text-[var(--color-text-secondary)]",
  success:
    "bg-[var(--color-success-bg)] border-[var(--color-success)] text-[var(--color-success)]",
  warning:
    "bg-[var(--color-warning-bg)] border-[var(--color-warning)] text-[var(--color-warning)]",
  danger:
    "bg-[var(--color-danger-bg)] border-[var(--color-danger)] text-[var(--color-danger)]",
  info: "bg-[var(--color-info-bg)] border-[var(--color-info)] text-[var(--color-info)]",
  dark: "bg-[var(--color-brand-primary)] border-transparent text-white",
};

export function Badge({
  variant = "default",
  className = "",
  children,
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium leading-[18px] ${VARIANT_CLASS[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
