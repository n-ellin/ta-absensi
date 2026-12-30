import { z } from 'zod';
import { PRD_REVISI } from '@/core/prdRevisi';
import type { PermissionLetterType } from '../interface';
import { evidenceSchema } from './evidenceSchema';

export const permissionLetterSchema = (type: PermissionLetterType) => z.object({
  studentId: z.string().min(1, 'Pilih siswa terlebih dahulu'),
  letterDate: z.string().min(1, 'Tanggal surat wajib diisi'),
  leaveTime: PRD_REVISI && type === 'pulang_tatib'
    ? z.string().min(1, 'Jam pulang wajib diisi').regex(/^$|^([01]\d|2[0-3])\.[0-5]\d$/, 'Jam pulang tidak valid')
    : z.string(),
  evidence: evidenceSchema('File surat wajib dilampirkan'),
  note: z.string().trim().min(type === 'dispensasi' ? 1 : 0, 'Keperluan wajib diisi').max(500, 'Catatan maksimal 500 karakter'),
});

export type PermissionLetterValues = z.infer<ReturnType<typeof permissionLetterSchema>>;
