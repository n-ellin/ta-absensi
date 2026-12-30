import { z } from 'zod';

export const lateReasonSchema = z.string().trim().min(1, 'Alasan wajib diisi').max(500, 'Alasan maksimal 500 karakter');
