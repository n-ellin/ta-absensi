import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { Lock } from "lucide-react";
import { ErrorText } from "../ErrorText";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: ReactNode;
  rightElement?: ReactNode;
  error?: string;
  helperText?: string;
  locked?: boolean;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      icon,
      rightElement,
      error,
      helperText,
      locked = false,
      id,
      className = "",
      containerClassName = "mb-3",
      readOnly,
      ...props
    },
    ref,
  ) => {
    const autoId = useId();
    const inputId = id ?? autoId;

    const resolvedRightElement =
      rightElement ??
      (locked ? (
        <span className="px-3 d-inline-flex align-items-center text-secondary">
          <Lock size={16} aria-hidden="true" />
        </span>
      ) : undefined);

    const classes = [
      "form-control",
      icon ? "border-start-0" : "",
      resolvedRightElement ? "border-end-0" : "",
      error ? "is-invalid" : "",
      locked ? "auth-input--locked" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div className={containerClassName}>
        {label && (
          <label
            htmlFor={inputId}
            className="form-label small fw-semibold mb-1"
          >
            {label}
          </label>
        )}

        <div className="input-group">
          {icon && (
            <span className="input-group-text bg-white text-secondary border-end-0">
              {icon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            className={classes}
            aria-invalid={!!error}
            readOnly={readOnly ?? locked}
            {...props}
          />

          {resolvedRightElement && (
            <span className="input-group-text bg-white border-start-0 p-0">
              {resolvedRightElement}
            </span>
          )}
        </div>

        {error ? (
          <ErrorText message={error} />
        ) : (
          helperText && (
            <p className="text-muted small mt-1 mb-0" style={{ fontSize: "0.75rem" }}>
              {helperText}
            </p>
          )
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
