import { forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input, type InputProps } from "../Input";

export type PasswordInputProps = Omit<InputProps, "type" | "rightElement">;

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  (props, ref) => {
    const [visible, setVisible] = useState(false);

    return (
      <Input
        ref={ref}
        {...props}
        type={visible ? "text" : "password"}
        rightElement={
          <button
            type="button"
            className="ui-field__icon-button px-3"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={
              visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
            }
            aria-pressed={visible}
          >
            {visible ? <Eye size={18} /> : <EyeOff size={18} />}
          </button>
        }
      />
    );
  },
);

PasswordInput.displayName = "PasswordInput";
