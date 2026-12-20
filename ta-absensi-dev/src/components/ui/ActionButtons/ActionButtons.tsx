import type { ReactNode } from "react";
import { Eye, Pencil } from "lucide-react";
import "./ActionButtons.css";

export interface ActionButtonProps {
  onClick?: () => void;
  disabled?: boolean;
  title?: string;
  label?: string;
  size?: "sm" | "md";
  className?: string;
}

export function EditButton({
  onClick,
  disabled = false,
  title = "Edit",
  label,
  size = "md",
  className = "",
}: ActionButtonProps) {
  return (
    <button
      type="button"
      className={`ui-action-btn ui-action-btn--edit${size === "sm" ? " ui-action-btn--sm" : ""}${className ? ` ${className}` : ""}`}
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={label ?? title}
    >
      <Pencil size={size === "sm" ? 13 : 14} />
      {label && <span>{label}</span>}
    </button>
  );
}

export function DetailButton({
  onClick,
  disabled = false,
  title = "Detail",
  label,
  size = "md",
  className = "",
}: ActionButtonProps) {
  return (
    <button
      type="button"
      className={`ui-action-btn ui-action-btn--detail${size === "sm" ? " ui-action-btn--sm" : ""}${className ? ` ${className}` : ""}`}
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={label ?? title}
    >
      <Eye size={size === "sm" ? 13 : 14} />
      {label && <span>{label}</span>}
    </button>
  );
}

export function ActionGroup({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`ui-action-group${className ? ` ${className}` : ""}`}>
      {children}
    </div>
  );
}
