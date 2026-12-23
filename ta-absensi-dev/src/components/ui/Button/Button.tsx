import type { ComponentPropsWithRef } from "react";

export interface ButtonProps extends ComponentPropsWithRef<"button"> {
  variant?: "primary" | "outline" | "danger" | "danger-outline" | "custom";
  /** md = 40px (bawaan), sm = 32px */
  size?: "sm" | "md";
  isLoading?: boolean;
}

const VARIANT_CLASS = {
  primary: "btn-dark",
  outline: "btn-outline-secondary",
  danger: "btn-danger",
  "danger-outline": "btn-outline-danger",
} as const;

export function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled,
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={variant === "custom" ? className : `btn ${size === "sm" ? "btn-sm " : ""}w-100 d-flex align-items-center justify-content-center gap-2 ${VARIANT_CLASS[variant]} ${className}`.trim()}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && (
        <span className="spinner-border spinner-border-sm" aria-hidden="true" />
      )}
      {children}
    </button>
  );
}
