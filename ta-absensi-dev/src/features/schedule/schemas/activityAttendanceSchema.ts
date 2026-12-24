import { z } from "zod";

const note = z.string().trim().max(255, "Catatan maksimal 255 karakter");

export const correctionSchema = z.object({
  status: z.string().min(1, "Status baru wajib dipilih"),
  note,
  reason: z.string().trim().min(1, "Alasan koreksi wajib diisi"),
});

export type CorrectionValues = z.infer<typeof correctionSchema>;

export const checklistRowSchema = z
  .object({ status: z.string(), note })
  .refine((row) => row.status || !row.note, { path: ["note"], message: "Pilih status kehadiran dulu" });

export const dateRangeSchema = z
  .object({ start: z.string().min(1), end: z.string().min(1) })
  .refine((range) => range.start <= range.end);
