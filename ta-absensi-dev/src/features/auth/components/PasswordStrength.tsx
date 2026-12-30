import { CheckCircle2 } from "lucide-react";
import {
  PASSWORD_RULES,
  getPasswordStrength,
} from "../schemas/passwordRules";
import type {
  PasswordRule,
  PasswordStrengthLevel,
} from "../interface/passwordRules";

const LEVEL_META: Record<
  PasswordStrengthLevel,
  { label: string; color: string; activeBars: number }
> = {
  weak: { label: "Lemah", color: "var(--color-danger)", activeBars: 1 },
  medium: { label: "Sedang", color: "var(--color-warning)", activeBars: 2 },
  strong: { label: "Kuat", color: "var(--color-success)", activeBars: 3 },
};

const TOTAL_BARS = 3;
const TRANSITION = { transition: "all 0.2s ease" } as const;

interface PasswordStrengthProps {
  value: string;
  rules?: readonly PasswordRule[];
  id?: string;
}

export function PasswordStrength({
  value,
  rules = PASSWORD_RULES,
  id,
}: PasswordStrengthProps) {
  const { passed, total, level } = getPasswordStrength(value, rules);
  const meta = LEVEL_META[level];
  const hasValue = value.length > 0;

  return (
    <div aria-live="polite" id={id}>
      <div
        className="d-flex justify-content-between align-items-center"
        style={{ fontSize: "0.8125rem", lineHeight: "20px", marginBottom: 6 }}
      >
        <span className="fw-medium" style={{ color: "var(--color-brand-primary)" }}>
          Kekuatan kata sandi
        </span>
        {hasValue && (
          <span className="fw-medium" style={{ color: meta.color }}>
            {`${meta.label} · ${passed}/${total}`}
          </span>
        )}
      </div>

      {hasValue && (
        <div className="d-flex gap-2 mb-2">
          {Array.from({ length: TOTAL_BARS }, (_, idx) => {
            const isActive = idx < meta.activeBars;
            return (
              <div
                key={idx}
                className="flex-fill rounded-pill"
                style={{
                  height: 4,
                  backgroundColor: isActive ? meta.color : "var(--color-border)",
                  ...TRANSITION,
                }}
              />
            );
          })}
        </div>
      )}

      <ul
        className="list-unstyled mb-0 d-flex flex-column"
        style={{ fontSize: "0.8125rem", lineHeight: "20px", gap: 6 }}
      >
        {rules.map((rule) => {
          const ok = rule.test(value);
          return (
            <li
              key={rule.id}
              className="d-flex align-items-center gap-2"
              style={{
                color: ok
                  ? "var(--color-success)"
                  : hasValue
                    ? "var(--color-text-muted)"
                    : "var(--color-text-secondary)",
                ...TRANSITION,
              }}
            >
              <span
                className="d-inline-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width: 15, height: 15 }}
              >
                {ok ? (
                  <CheckCircle2 size={14} strokeWidth={2.2} />
                ) : hasValue ? (
                  <span
                    className="rounded-circle d-block"
                    style={{
                      width: 10,
                      height: 10,
                      backgroundColor: "var(--color-border)",
                    }}
                  />
                ) : (
                  <span
                    className="rounded-circle d-block"
                    style={{
                      width: 12,
                      height: 12,
                      border: "1.5px solid var(--color-text-disabled)",
                    }}
                  />
                )}
              </span>
              <span>{rule.label}</span>
              <span className="visually-hidden">
                {ok ? " (terpenuhi)" : " (belum terpenuhi)"}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
