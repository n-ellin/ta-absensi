import { z } from "zod";

const NAME_ERROR = "Nama kelas baru wajib diisi dan tidak boleh duplikat";

/** `takenNames`: nama kelas baru dari baris yang sudah terisi otomatis. */
export const promotionSchema = (rules: { takenNames: string[]; manualYear: boolean; cooldown: boolean }) =>
  z.object({
    year: rules.manualYear
      ? z.string().trim().min(1, "Nama tahun ajaran baru wajib diisi").max(20, "Nama tahun ajaran maksimal 20 karakter")
      : z.string(),
    names: z
      .record(z.string(), z.string().trim().min(1, NAME_ERROR).max(50, "Nama kelas maksimal 50 karakter"))
      .superRefine((names, ctx) => {
        const entries = Object.entries(names).map(([id, name]) => [id, name.trim().toLowerCase()]);
        const all = [...rules.takenNames.map((name) => name.toLowerCase()), ...entries.map(([, name]) => name)];
        for (const [id, name] of entries)
          if (name && all.filter((other) => other === name).length > 1)
            ctx.addIssue({ code: "custom", path: [id], message: NAME_ERROR });
      }),
    acked: z
      .boolean()
      .refine((acked) => acked || !rules.cooldown, "Centang konfirmasi cooldown terlebih dahulu untuk melanjutkan migrasi"),
  });

export type PromotionValues = z.infer<ReturnType<typeof promotionSchema>>;
