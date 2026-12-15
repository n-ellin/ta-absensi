import { z } from "zod";

export const completeGoogleSchema = z.object({
  nisn: z
    .string()
    .trim()
    .min(1, "NISN wajib diisi")
    .regex(/^\d{10}$/, "NISN harus terdiri dari tepat 10 digit angka"),
});

export type CompleteGoogleFormValues = z.infer<typeof completeGoogleSchema>;
