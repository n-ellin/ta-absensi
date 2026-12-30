import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Eye, Pencil } from "lucide-react";
import "./ActionButtons.css";

export interface ActionButtonProps {
  onClick?: () => void;
  to?: string;
  disabled?: boolean;
  title?: string;
  label?: string;
  ariaLabel?: string;
  size?: "sm" | "md";
  className?: string;
}

export function EditButton({
  onClick,
  to,
  disabled = false,
  title = "Edit",
  label,
  ariaLabel,
  size = "md",
  className = "",
}: ActionButtonProps) {
  const cls = `ui-action-btn ui-action-btn--edit${size === "sm" ? " ui-action-btn--sm" : ""}${className ? ` ${className}` : ""}`;
  const content = (
    <>
      <Pencil size={size === "sm" ? 13 : 14} aria-hidden="true" />
      {label && <span>{label}</span>}
    </>
  );

  if (to && !disabled) {
    return (
      <Link to={to} className={cls} title={title} aria-label={ariaLabel ?? label ?? title}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={cls}
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={ariaLabel ?? label ?? title}
    >
      {content}
    </button>
  );
}

export function DetailButton({
  onClick,
  to,
  disabled = false,
  title = "Detail",
  label,
  ariaLabel,
  size = "md",
  className = "",
}: ActionButtonProps) {
  const cls = `ui-action-btn ui-action-btn--detail${size === "sm" ? " ui-action-btn--sm" : ""}${className ? ` ${className}` : ""}`;
  const content = (
    <>
      <Eye size={size === "sm" ? 13 : 14} aria-hidden="true" />
      {label && <span>{label}</span>}
    </>
  );

  if (to && !disabled) {
    return (
      <Link to={to} className={cls} title={title} aria-label={ariaLabel ?? label ?? title}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={cls}
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={ariaLabel ?? label ?? title}
    >
      {content}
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
