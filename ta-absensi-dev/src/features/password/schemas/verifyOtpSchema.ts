import { z } from "zod";

import { demo } from "@/features/auth/utils/demo";

export const OTP_LENGTH = demo ? 6 : Number(import.meta.env.VITE_OTP_LENGTH || 6);

export const verifyOtpSchema = z.object({
  code: z
    .string()
    .regex(
      new RegExp(`^${demo ? "[0-9]" : "[A-Z0-9]"}{${OTP_LENGTH}}$`),
      `Masukkan ${OTP_LENGTH} karakter kode verifikasi secara lengkap`,
    ),
});

export type VerifyOtpFormValues = z.infer<typeof verifyOtpSchema>;
