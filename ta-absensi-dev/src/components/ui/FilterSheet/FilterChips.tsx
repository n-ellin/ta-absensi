import { useId } from "react";
import { Button } from "../Button";

export interface FilterChipsProps {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

export function FilterChips({ label, value, options, onChange }: FilterChipsProps) {
  const labelId = useId();
  return (
    <div className="ui-field">
      <span id={labelId} className="ui-field__label">{label}</span>
      <div className="d-flex flex-wrap gap-2" role="group" aria-labelledby={labelId}>
        {options.map((option) => (
          <Button
            key={option.value}
            type="button"
            variant={option.value === value ? "primary" : "outline"}
            className="w-auto btn-sm rounded-pill px-3"
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
