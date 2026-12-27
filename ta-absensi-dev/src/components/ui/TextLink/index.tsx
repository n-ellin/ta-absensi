import type { ReactNode } from "react";
import { Link, type LinkProps } from "react-router-dom";

type TextLinkProps =
  | (LinkProps & { onClick?: LinkProps["onClick"]; children: ReactNode })
  | {
      to?: undefined;
      type?: "button" | "submit" | "reset";
      className?: string;
      disabled?: boolean;
      onClick?: () => void;
      children: ReactNode;
    };

export function TextLink({ className = "", children, ...props }: TextLinkProps) {
  const cls = `link-underline ${className}`.trim();
  if (props.to !== undefined) {
    return (
      <Link className={cls} {...(props as LinkProps)}>
        {children}
      </Link>
    );
  }
  const { type = "button", ...rest } = props;
  return (
    <button type={type} className={`btn btn-link p-0 border-0 ${cls}`} {...rest}>
      {children}
    </button>
  );
}
