import { z } from 'zod';
import { todayIso } from '../utils';
import { addDays } from '../utils/date';
import { durationSchema } from './durationSchema';
import { evidenceSchema } from './evidenceSchema';

export const leaveRequestSchema = z.object({
  type: z.enum(['izin', 'sakit'], { message: 'Pilih jenis pengajuan' }),
  reason: z.string().trim().min(1, 'Keterangan wajib diisi').max(500, 'Keterangan maksimal 500 karakter'),
  evidence: evidenceSchema('Bukti wajib dilampirkan'),
});

export type LeaveRequestValues = z.infer<typeof leaveRequestSchema>;

export const SICK_MAX_DAYS = 3;

/** Izin untuk satu hari; sakit mulai hari ini, paling lama 3 hari. */
export const leaveRequestPeriodSchema = leaveRequestSchema.extend({
  duration: durationSchema.refine((value) => value.endDate <= addDays(todayIso(), SICK_MAX_DAYS - 1) || value.endDate === value.date, {
    path: ['endDate'],
    message: `Izin sakit paling lama ${SICK_MAX_DAYS} hari`,
  }),
});

export type LeaveRequestPeriodValues = z.infer<typeof leaveRequestPeriodSchema>;
