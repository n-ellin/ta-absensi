import "./Toggle.css";

export interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  size?: "sm" | "md";
  ariaLabel?: string;
  className?: string;
}

export function Toggle({
  checked,
  onChange,
  disabled = false,
  label,
  size = "md",
  ariaLabel,
  className = "",
}: ToggleProps) {
  return (
    <span className={`ui-toggle-wrap${className ? ` ${className}` : ""}`}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel ?? label ?? "Toggle"}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`ui-toggle${size === "sm" ? " ui-toggle--sm" : ""}${checked ? " is-checked" : ""}`}
      >
        <span className="ui-toggle__thumb" />
      </button>
      {label && <span className="ui-toggle__label">{label}</span>}
    </span>
  );
}
