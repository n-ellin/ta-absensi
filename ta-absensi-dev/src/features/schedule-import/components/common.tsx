import type { ReactNode } from "react";
import { Check, CircleAlert, X } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/Button/Button";

const STEPS = ["Unduh template", "Unggah dan validasi", "Hasil Import & Generate"];

export function ImportStepper({ current }: { current: number }) {
  return (
    <ol className="imp-card imp-stepper" aria-label="Langkah import">
      {STEPS.map((label, i) => (
        <li
          key={label}
          className={`imp-step${i <= current ? " is-reached" : ""}${i === current ? " is-active" : ""}`}
          aria-current={i === current ? "step" : undefined}
        >
          <span className="imp-step__dot">{i < current ? <Check size={14} aria-label="Selesai" /> : i + 1}</span>
          <span className="imp-step__label">{label}</span>
        </li>
      ))}
    </ol>
  );
}

/** Button existing + teks "Memproses..."; lebar penuh di mobile, otomatis di >=576px. */
export function ActionButton({ isLoading, children, ...props }: ButtonProps) {
  return (
    <div className="imp-action">
      <Button isLoading={isLoading} {...props}>
        {isLoading ? "Memproses..." : children}
      </Button>
    </div>
  );
}

interface StatusAlertProps {
  tone: "danger" | "warning" | "success";
  title?: string;
  children: ReactNode;
  action?: ReactNode;
  onClose?: () => void;
  toast?: boolean;
}

export function StatusAlert({ tone, title, children, action, onClose, toast }: StatusAlertProps) {
  return (
    <div
      className={`imp-alert imp-tone-${tone}${toast ? " imp-toast" : ""}`}
      role={tone === "success" ? "status" : "alert"}
    >
      <CircleAlert size={18} className="flex-shrink-0" aria-hidden="true" />
      <div className="imp-alert__body">
        {title && <strong className="d-block">{title}</strong>}
        {children}
      </div>
      {action}
      {onClose && (
        <button type="button" className="imp-icon-btn" aria-label="Tutup" onClick={onClose}>
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export function CardTitle({ icon, children, aside }: { icon: ReactNode; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="d-flex align-items-center gap-3 mb-3">
      <span className="imp-icon">{icon}</span>
      <h2 className="imp-card__title flex-grow-1">{children}</h2>
      {aside}
    </div>
  );
}
