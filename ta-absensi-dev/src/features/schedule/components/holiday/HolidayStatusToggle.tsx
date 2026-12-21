import { Button } from "@/components/ui/Button";
export interface HolidayStatusToggleProps {
  active: boolean;
  disabled?: boolean;
  /** Mis. "Hari Kemerdekaan RI" untuk aria-label. */
  name: string;
  onToggle: () => void;
}

/**
 * Sakelar status libur (36×20, knob 16) sesuai frame Figma. Warna saat
 * nonaktif (#D1C7D1) adalah inferensi — frame Figma hanya memuat keadaan aktif.
 */
export function HolidayStatusToggle({
  active,
  disabled = false,
  name,
  onToggle,
}: HolidayStatusToggleProps) {
  return (
    <Button variant="custom"
      type="button"
      role="switch"
      aria-checked={active}
      aria-label={`Status libur ${name}`}
      disabled={disabled}
      onClick={onToggle}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border-0 transition-colors ${
        active ? "bg-[#282333]" : "bg-[#D1C7D1]"
      } ${disabled ? "opacity-60" : ""}`}
    >
      <span
        className={`absolute h-4 w-4 rounded-full bg-white transition-all ${
          active ? "left-[18px]" : "left-0.5"
        }`}
      />
    </Button>
  );
}
