import { Check } from "lucide-react";

export interface StepperProps {
  steps: string[];
  /** Indeks langkah aktif (mulai dari 0). Langkah sebelumnya ditampilkan selesai (centang). */
  currentStep: number;
  /** md = lingkaran 32px (bawaan), sm = 28px dengan garis abu sebelum tercapai */
  size?: "sm" | "md";
}

const CONNECTOR_SIZE = 2;

export function Stepper({ steps, currentStep, size = "md" }: StepperProps) {
  const small = size === "sm";
  const circleSize = small ? 28 : 32;
  const stepWidth = small ? undefined : 76;

  return (
    <ol
      className="list-unstyled d-flex w-100 mx-auto mb-0 p-0"
      style={{ maxWidth: small ? "28.875rem" : "37.8125rem", gap: small ? 8 : undefined }}
      aria-label="Langkah"
    >
      {steps.map((label, index) => {
        const isLast = index === steps.length - 1;
        const isActive = index === currentStep;
        const isDone = index < currentStep;
        const isReached = isActive || isDone;

        return (
          <li
            key={label}
            className={`d-flex ${isLast ? "flex-shrink-0" : "flex-grow-1"}`}
            style={{ width: isLast ? stepWidth : undefined, gap: small ? 8 : undefined }}
            aria-current={isActive ? "step" : undefined}
          >
            <span
              className="d-flex flex-column align-items-center flex-shrink-0"
              style={{ width: stepWidth }}
            >
              <span
                className={`d-flex align-items-center justify-content-center rounded-circle border ${
                  isReached
                    ? "bg-dark text-white border-dark"
                    : "bg-white text-secondary"
                }`}
                style={{ width: circleSize, height: circleSize, fontSize: small ? 12 : 14, fontWeight: small ? (isReached ? 600 : 500) : undefined }}
              >
                {isDone ? <Check size={14} aria-hidden="true" /> : index + 1}
              </span>
              <span
                className={`text-nowrap ${
                  isReached ? "fw-semibold" : "text-secondary"
                }`}
                style={small ? { fontSize: 11, lineHeight: "17px", marginTop: 6 } : { fontSize: 13, marginTop: 8 }}
              >
                {label}
                {isDone && <span className="visually-hidden"> (selesai)</span>}
              </span>
            </span>

            {/* Konektor ke langkah berikutnya; sejajar dengan tengah lingkaran */}
            {!isLast && (
              <span
                className="flex-grow-1"
                style={{
                  // Bukan border-top: kelas Bootstrap itu !important sehingga warna inline kalah.
                  backgroundColor: small && !isDone ? "var(--color-border)" : "var(--color-brand-primary)",
                  marginTop: (circleSize - CONNECTOR_SIZE) / 2,
                  height: CONNECTOR_SIZE,
                }}
                aria-hidden="true"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
