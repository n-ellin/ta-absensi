import { useId, type ReactNode } from "react";
import { ErrorText } from "../ErrorText";

export interface FormFieldProps {
  label?: ReactNode;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function FormField({
  label,
  htmlFor,
  required = false,
  error,
  hint,
  children,
  className = "",
}: FormFieldProps) {
  const autoId = useId();
  const fieldId = htmlFor ?? autoId;

  return (
    <div className={`mb-3 ${className}`}>
      {label && (
        <label htmlFor={fieldId} className="form-label small fw-semibold mb-1">
          {label}
          {required && (
            <span className="text-danger ms-1" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {hint && !error && (
        <p className="text-secondary small mt-1 mb-0">{hint}</p>
      )}
      <ErrorText message={error} />
    </div>
  );
}
