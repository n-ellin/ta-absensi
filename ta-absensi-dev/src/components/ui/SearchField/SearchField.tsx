import type { ComponentPropsWithRef } from "react";
import { Search, X } from "lucide-react";

export interface SearchFieldProps extends Omit<ComponentPropsWithRef<"input">, "onChange" | "value"> {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
  clearable?: boolean;
  autoFocus?: boolean;
}

export function SearchField({
  value,
  onChange,
  placeholder = "Cari...",
  ariaLabel,
  className = "",
  disabled = false,
  clearable = false,
  autoFocus,
  ...inputProps
}: SearchFieldProps) {
  return (
    <div className={`ui-search ${className}`.trim()}>
      <Search size={16} className="ui-search__icon" aria-hidden="true" />
      <input
        type="search"
        {...inputProps}
        className="ui-search__input"
        placeholder={placeholder}
        aria-label={ariaLabel ?? placeholder}
        value={value}
        disabled={disabled}
        autoFocus={autoFocus}
        onChange={(event) => onChange(event.target.value)}
      />
      {clearable && value && !disabled && (
        <button
          type="button"
          className="ui-search__clear"
          aria-label="Hapus pencarian"
          onClick={() => onChange("")}
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
