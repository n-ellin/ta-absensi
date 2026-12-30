import {
  forwardRef,
  useId,
  type TextareaHTMLAttributes,
} from "react";
import { ErrorText } from "../ErrorText";

export interface TextareaFieldProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  containerClassName?: string;
}

export const TextareaField = forwardRef<
  HTMLTextAreaElement,
  TextareaFieldProps
>(
  (
    {
      label,
      error,
      helperText,
      containerClassName = "mb-3",
      id,
      className = "",
      required,
      disabled,
      ...props
    },
    ref,
  ) => {
    const autoId = useId();
    const fieldId = id ?? autoId;
    const hintId = `${fieldId}-hint`;
    const hint = error ?? helperText;
    const state = error ? "error" : disabled ? "disabled" : "default";

    return (
      <div className={`ui-field ui-field--${state} ${containerClassName}`.trim()}>
        {label && (
          <label htmlFor={fieldId} className="ui-field__label">
            {label}
            {required && <span className="ui-field__required" aria-hidden="true">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={fieldId}
          className={`ui-textarea ${className}`.trim()}
          aria-invalid={!!error}
          aria-describedby={hint ? hintId : undefined}
          disabled={disabled}
          required={required}
          {...props}
        />
        {error ? (
          <ErrorText id={hintId} message={error} />
        ) : (
          hint && (
            <p id={hintId} className="ui-field__help">
              {hint}
            </p>
          )
        )}
      </div>
    );
  },
);

TextareaField.displayName = "TextareaField";
