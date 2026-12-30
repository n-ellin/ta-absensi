import { z } from "zod";

const NAME_ERROR = "Nama kelas baru wajib diisi dan tidak boleh duplikat";

const newYearDates = z
  .object({
    start: z.string().min(1, "Tanggal mulai wajib diisi"),
    semester2: z.string().min(1, "Awal Semester 2 wajib diisi"),
    end: z.string().min(1, "Tanggal selesai wajib diisi"),
  })
  .superRefine(({ start, semester2, end }, ctx) => {
    if (semester2 <= start) ctx.addIssue({ code: "custom", path: ["semester2"], message: "Awal Semester 2 harus setelah tanggal mulai" });
    if (end < semester2) ctx.addIssue({ code: "custom", path: ["end"], message: "Tanggal selesai tidak boleh sebelum awal Semester 2" });
  });

/** `takenNames`: nama kelas baru dari baris yang sudah terisi otomatis. */
export const promotionSchema = (rules: { takenNames: string[]; manualYear: boolean; cooldown: boolean; needDates: boolean }) =>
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
    // Objek sendiri supaya urutannya tetap diperiksa walau isian lain masih salah.
    dates: rules.needDates ? newYearDates : z.object({ start: z.string(), semester2: z.string(), end: z.string() }),
    acked: z
      .boolean()
      .refine((acked) => acked || !rules.cooldown, "Centang konfirmasi cooldown terlebih dahulu untuk melanjutkan migrasi"),
  });

export type PromotionValues = z.infer<ReturnType<typeof promotionSchema>>;
