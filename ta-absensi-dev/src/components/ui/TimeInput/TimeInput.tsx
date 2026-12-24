import { forwardRef } from "react";
import { Input, type InputProps } from "../Input";

export type TimeInputProps = Omit<InputProps, "value" | "onChange" | "type"> & {
  /** Format internal "HH.MM" (sinkron dengan data jadwal). */
  value: string;
  /** Dipanggil dengan format "HH.MM". */
  onChange: (value: string) => void;
};

export const TimeInput = forwardRef<HTMLInputElement, TimeInputProps>(
  ({ value, onChange, placeholder = "HH:MM", ...props }, ref) => (
    <Input
      ref={ref}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      placeholder={placeholder}
      value={value.replace(".", ":")}
      onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
        onChange(
          digits.length > 2 ? `${digits.slice(0, 2)}.${digits.slice(2)}` : digits,
        );
      }}
      {...props}
    />
  ),
);

TimeInput.displayName = "TimeInput";
