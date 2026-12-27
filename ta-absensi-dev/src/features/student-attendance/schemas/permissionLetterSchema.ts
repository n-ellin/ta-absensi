import { z } from 'zod';
import type { PermissionLetterType } from '../interface';
import { evidenceSchema } from './evidenceSchema';

export const permissionLetterSchema = (type: PermissionLetterType) => z.object({
  studentId: z.string().min(1, 'Pilih siswa terlebih dahulu'),
  letterDate: z.string().min(1, 'Tanggal surat wajib diisi'),
  evidence: evidenceSchema('File surat wajib dilampirkan'),
  note: z.string().trim().min(type === 'dispensasi' ? 1 : 0, 'Keperluan wajib diisi').max(500, 'Catatan maksimal 500 karakter'),
});

export type PermissionLetterValues = z.infer<ReturnType<typeof permissionLetterSchema>>;
