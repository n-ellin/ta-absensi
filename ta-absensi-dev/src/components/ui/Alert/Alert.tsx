import type { ReactNode } from "react";

export type AlertVariant = "danger" | "warning" | "success" | "info";

export interface AlertProps {
  variant?: AlertVariant;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

const VARIANT_CLASS: Record<AlertVariant, string> = {
  danger: "alert-danger",
  warning: "alert-warning",
  success: "alert-success",
  info: "alert-info",
};

export function Alert({
  variant = "danger",
  icon,
  children,
  className = "",
}: AlertProps) {
  return (
    <div
      className={`alert ${VARIANT_CLASS[variant]} py-2 d-flex align-items-center gap-2 ${className}`.trim()}
      role="alert"
    >
      {icon && <span className="d-flex flex-shrink-0">{icon}</span>}
      <span className="min-w-0">{children}</span>
    </div>
  );
}
