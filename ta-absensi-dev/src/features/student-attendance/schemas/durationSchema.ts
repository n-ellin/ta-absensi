import { z } from 'zod';
import { todayIso } from '../utils';

/** Tanggal dan lama pengajuan. Bagian "jam" hanya dipakai untuk pengajuan satu hari. */
export const durationSchema = z
  .object({
    date: z.string().min(1, 'Tanggal mulai wajib diisi').refine((value) => !value || value >= todayIso(), 'Tanggal tidak boleh sudah lewat'),
    endDate: z.string().min(1, 'Tanggal selesai wajib diisi'),
    span: z.enum(['penuh', 'jam']),
    from: z.string(),
    to: z.string(),
  })
  .superRefine((value, ctx) => {
    if (value.endDate < value.date) ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'Tanggal selesai tidak boleh sebelum tanggal mulai' });
    if (value.span !== 'jam' || value.date !== value.endDate) return;
    if (!value.from) ctx.addIssue({ code: 'custom', path: ['from'], message: 'Pilih jam mulai' });
    if (!value.to) ctx.addIssue({ code: 'custom', path: ['to'], message: 'Pilih jam selesai' });
    else if (Number(value.to) < Number(value.from)) ctx.addIssue({ code: 'custom', path: ['to'], message: 'Jam selesai tidak boleh sebelum jam mulai' });
  });

export type DurationValues = z.infer<typeof durationSchema>;
