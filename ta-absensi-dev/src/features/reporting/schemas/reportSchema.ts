import { z } from "zod";

const DAY = 86_400_000;

export const reportPeriodSchema = z
  .object({ start: z.string(), end: z.string() })
  .refine((p) => p.start && p.end, { message: "Periode wajib diisi", abort: true })
  .refine((p) => p.start <= p.end, { message: "Rentang tanggal tidak valid", abort: true })
  .refine((p) => Date.parse(p.end) - Date.parse(p.start) <= 365 * DAY, "Rentang periode maksimal 1 tahun ajaran");
