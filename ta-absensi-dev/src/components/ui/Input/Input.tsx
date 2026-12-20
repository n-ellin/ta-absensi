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
  successText?: string;
  active?: boolean;
  locked?: boolean;
  containerClassName?: string;
}

type FieldState = "default" | "active" | "error" | "success" | "disabled" | "locked";

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      icon,
      rightElement,
      error,
      helperText,
      successText,
      active = false,
      locked = false,
      id,
      className = "",
      containerClassName = "mb-3",
      readOnly,
      required,
      disabled,
      ...props
    },
    ref,
  ) => {
    const autoId = useId();
    const inputId = id ?? autoId;
    const hintId = `${inputId}-hint`;
    const state: FieldState = error
      ? "error"
      : disabled
        ? "disabled"
        : locked || readOnly
          ? "locked"
          : active
            ? "active"
            : successText
              ? "success"
              : "default";

    const resolvedRightElement =
      rightElement ??
      (locked ? (
        <span className="px-3 d-inline-flex align-items-center text-secondary">
          <Lock size={16} aria-hidden="true" />
        </span>
      ) : undefined);

    const classes = [
      "form-control",
      "ui-field__control",
      icon ? "border-start-0" : "",
      resolvedRightElement ? "border-end-0" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    const hint = error ?? successText ?? helperText;

    return (
      <div className={`ui-field ui-field--${state} ${containerClassName}`.trim()}>
        {label && (
          <label htmlFor={inputId} className="ui-field__label">
            {label}
            {required && <span className="ui-field__required" aria-hidden="true">*</span>}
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
            aria-describedby={hint ? hintId : undefined}
            readOnly={readOnly ?? locked}
            disabled={disabled}
            required={required}
            {...props}
          />

          {resolvedRightElement && (
            <span className="input-group-text bg-white border-start-0 p-0">
              {resolvedRightElement}
            </span>
          )}
        </div>

        {error ? (
          <ErrorText id={hintId} message={error} />
        ) : (
          hint && (
            <p
              id={hintId}
              className={`ui-field__${successText ? "success" : "help"}`}
            >
              {hint}
            </p>
          )
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
