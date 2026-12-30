import { forwardRef, useLayoutEffect, useRef } from "react";
import { Input, type InputProps } from "../Input";

export type TimeInputProps = Omit<InputProps, "value" | "onChange" | "type"> & {
  /** Format internal "HH.MM" (sinkron dengan data jadwal). */
  value: string;
  /** Dipanggil dengan format "HH.MM". */
  onChange: (value: string) => void;
};

export const TimeInput = forwardRef<HTMLInputElement, TimeInputProps>(
  ({ value, onChange, onKeyDown, onFocus, placeholder = "JJ:MM", ...props }, ref) => {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const digits = value.replace(/\D/g, "").slice(0, 4);
    const displayValue = `${digits.slice(0, 2)}:${digits.slice(2, 4)}`;
    const caretPos = digits.length < 2 ? digits.length : digits.length + 1;

    useLayoutEffect(() => {
      const el = inputRef.current;
      if (el && document.activeElement === el) {
        el.setSelectionRange(caretPos, caretPos);
      }
    }, [caretPos, displayValue]);

    const emitDigits = (next: string) => {
      const clean = next.replace(/\D/g, "").slice(0, 4);
      onChange(
        clean.length > 2 ? `${clean.slice(0, 2)}.${clean.slice(2)}` : clean,
      );
    };

    return (
      <Input
        ref={(node) => {
          inputRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        value={displayValue}
        onFocus={(e) => {
          onFocus?.(e);
          e.currentTarget.setSelectionRange(caretPos, caretPos);
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.defaultPrevented || e.key !== "Backspace") return;
          const el = e.currentTarget;
          if (
            el.selectionStart === el.selectionEnd &&
            el.selectionStart !== null &&
            el.value[el.selectionStart - 1] === ":"
          ) {
            e.preventDefault();
            emitDigits(digits.slice(0, -1));
          }
        }}
        onChange={(e) => emitDigits(e.target.value)}
        {...props}
      />
    );
  },
);

TimeInput.displayName = "TimeInput";
