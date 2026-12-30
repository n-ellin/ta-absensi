import type { PasswordRule, PasswordStrengthLevel } from "../interface/passwordRules";

// Satu sumber aturan kata sandi sesuai BE (utils/password_policy.go) dan Figma.
export const PASSWORD_RULES: readonly PasswordRule[] = [
  {
    id: "length",
    label: "Minimal 8 karakter",
    test: (v) => v.length >= 8,
  },
  {
    id: "upper",
    label: "Mengandung huruf besar",
    test: (v) => /[A-Z]/.test(v),
  },
  {
    id: "lower",
    label: "Mengandung huruf kecil",
    test: (v) => /[a-z]/.test(v),
  },
  {
    id: "number",
    label: "Mengandung angka",
    test: (v) => /\d/.test(v),
  },
  {
    id: "symbol",
    label: "Mengandung simbol",
    test: (v) => /[^A-Za-z0-9\s]/.test(v),
  },
];

// Dipakai fitur Reset Password; sekarang memakai aturan 5 syarat yang sama.
export const RESET_PASSWORD_RULES: readonly PasswordRule[] = PASSWORD_RULES;

export function getPasswordStrength(
  value: string,
  rules: readonly PasswordRule[] = PASSWORD_RULES,
) {
  const total = rules.length;
  const passed = rules.filter((rule) => rule.test(value)).length;
  const level: PasswordStrengthLevel =
    passed === total
      ? "strong"
      : passed >= Math.ceil(total / 2)
        ? "medium"
        : "weak";

  return { passed, total, level };
}
