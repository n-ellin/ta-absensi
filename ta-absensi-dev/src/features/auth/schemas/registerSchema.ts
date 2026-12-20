import { z } from "zod";
import { PASSWORD_RULES } from "./passwordRules";

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Nama lengkap wajib diisi")
      .min(2, "Nama lengkap minimal 2 karakter")
      .max(150, "Nama lengkap maksimal 150 karakter"),
    email: z
      .string()
      .trim()
      .min(1, "Surel wajib diisi")
      .email("Format surel tidak valid")
      .max(255, "Surel maksimal 255 karakter"),
    nisn: z
      .string()
      .trim()
      .min(1, "NISN wajib diisi")
      .regex(/^\d{10}$/, "NISN harus terdiri dari tepat 10 digit angka"),
    password: z
      .string()
      .min(1, "Kata sandi wajib diisi")
      .min(8, "Kata sandi minimal 8 karakter")
      .max(72, "Kata sandi maksimal 72 karakter")
      .refine((v) => !/\s/.test(v), "Kata sandi tidak boleh mengandung spasi")
      .refine(
        (value) => PASSWORD_RULES.every((rule) => rule.test(value)),
        "Kata sandi belum memenuhi semua ketentuan",
      ),
    confirmPassword: z.string().min(1, "Konfirmasi kata sandi wajib diisi"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi kata sandi tidak sama",
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
