import { z } from 'zod';
import { evidenceSchema } from './evidenceSchema';

export const permissionLetterSchema = z.object({
  type: z.enum(['pulang_tatib', 'dispensasi']),
  studentId: z.string().min(1, 'Pilih siswa terlebih dahulu'),
  letterDate: z.string().min(1, 'Tanggal surat wajib diisi'),
  evidence: evidenceSchema('File surat wajib dilampirkan'),
  note: z.string().trim().max(500, 'Catatan maksimal 500 karakter'),
});

export type PermissionLetterValues = z.infer<typeof permissionLetterSchema>;
