import { z } from "zod";

export const correctionSchema = z
  .object({
    status: z.string().min(1, "Pilih status baru"),
    sub: z.string(),
    reason: z.string().trim().min(1, "Alasan koreksi wajib diisi"),
  })
  .refine((v) => v.status !== "Pengganti" || v.sub, {
    path: ["sub"],
    message: "Pilih guru pengganti yang berbeda dari guru terjadwal",
    // Tetap diperiksa walau isian lain salah, supaya semua pesan tampil sekaligus.
    when: () => true,
  });

export type CorrectionForm = z.infer<typeof correctionSchema>;
