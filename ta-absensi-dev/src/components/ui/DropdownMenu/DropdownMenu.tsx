import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface DropdownMenuOption {
  value: string;
  label: string;
}

export interface DropdownMenuProps {
  label?: string;
  value: string;
  options: DropdownMenuOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  icon?: ReactNode;
  className?: string;
}

export function DropdownMenu({
  label,
  value,
  options,
  onChange,
  placeholder = "Semua",
  icon,
  className = "",
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) =>
      e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const selected =
    options.find((option) => option.value === value)?.label ?? placeholder;
  const display = label ? `${label} : ${selected}` : selected;

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        className="inline-flex h-10 items-center gap-1.5 border border-[#D1C7D1] bg-white text-[var(--color-text-primary)]"
        style={{
          fontSize: "13px",
          fontWeight: 500,
          padding: "0 9px",
          borderRadius: "10px",
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        {icon && <span className="text-secondary">{icon}</span>}
        <span className="whitespace-nowrap">{display}</span>
        <ChevronDown
          size={16}
          className={`text-secondary transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 top-full z-20 mt-1 min-w-full max-w-[calc(100vw-1.5rem)] max-h-64 overflow-auto rounded-lg border border-[#E8E3E8] bg-white py-1 shadow-lg"
        >
          {options.map((option) => {
            const isActive = option.value === value;
            return (
              <li key={option.value} role="option" aria-selected={isActive}>
                <button
                  type="button"
                  className={`flex w-full items-center justify-between gap-3 whitespace-nowrap px-3 py-2 text-start text-sm hover:bg-[#F9F5F5] ${
                    isActive
                      ? "font-semibold text-[var(--color-text-primary)]"
                      : "text-[var(--color-text-secondary)]"
                  }`}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                >
                  {option.label}
                  {isActive && (
                    <Check size={14} aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
