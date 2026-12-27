import { z } from 'zod';
import { durationSchema } from './durationSchema';
import { evidenceSchema } from './evidenceSchema';

export const dispensationSchema = z.object({
  studentIds: z.array(z.string()).min(1, 'Pilih minimal satu siswa'),
  duration: durationSchema,
  purpose: z.string().trim().min(1, 'Keperluan wajib diisi').max(500, 'Keperluan maksimal 500 karakter'),
  evidence: evidenceSchema('Surat tugas wajib dilampirkan'),
});

export type DispensationValues = z.infer<typeof dispensationSchema>;
