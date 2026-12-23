import type { ReactNode } from "react";

export type AlertVariant =
  | "danger"
  | "warning"
  | "success"
  | "info"
  | "neutral"
  | "holiday";

export interface AlertAction {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

export interface AlertProps {
  variant?: AlertVariant;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  action?: AlertAction;
}

export function Alert({
  variant = "danger",
  icon,
  children,
  className = "",
  action,
}: AlertProps) {
  return (
    <div
      className={`ui-banner ui-banner--${variant} ${className}`.trim()}
      role="alert"
    >
      {icon && <span className="ui-banner__icon">{icon}</span>}
      <span className="ui-banner__body">{children}</span>
      {action && (
        <button
          type="button"
          className="ui-banner__action"
          onClick={action.onClick}
          disabled={action.disabled}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
