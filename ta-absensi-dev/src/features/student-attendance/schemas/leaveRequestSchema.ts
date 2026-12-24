import { z } from 'zod';
import { evidenceSchema } from './evidenceSchema';

export const leaveRequestSchema = z.object({
  type: z.enum(['izin', 'sakit'], { message: 'Pilih jenis pengajuan' }),
  reason: z.string().trim().min(1, 'Keterangan wajib diisi').max(500, 'Keterangan maksimal 500 karakter'),
  evidence: evidenceSchema('Bukti wajib dilampirkan'),
});

export type LeaveRequestValues = z.infer<typeof leaveRequestSchema>;
