import { z } from "zod";

export const convertActivitySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama kegiatan wajib diisi")
    .max(150, "Nama kegiatan maksimal 150 karakter"),
});

export type ConvertActivityValues = z.infer<typeof convertActivitySchema>;
