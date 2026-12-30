import { z } from "zod";
import { RESET_PASSWORD_RULES } from "@/features/auth/schemas/passwordRules";

export const PASSWORD_MIN_LENGTH = 8;

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(1, "Kata sandi baru wajib diisi")
      .min(
        PASSWORD_MIN_LENGTH,
        `Kata sandi minimal ${PASSWORD_MIN_LENGTH} karakter`,
      )
      .refine(
        (value) => RESET_PASSWORD_RULES.every((rule) => rule.test(value)),
        "Kata sandi harus mengandung huruf besar, huruf kecil, angka, dan simbol",
      ),
    confirmPassword: z.string().min(1, "Konfirmasi kata sandi wajib diisi"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi kata sandi tidak sama",
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
