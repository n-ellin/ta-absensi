import { z } from 'zod';

const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
export const EVIDENCE_ACCEPT = '.jpg,.jpeg,.png,.webp,.pdf';

export const evidenceSchema = (requiredMessage: string) =>
  z.instanceof(File, { message: requiredMessage }).refine((file) => TYPES.includes(file.type) && file.size <= 5 * 1024 * 1024, {
    message: 'Format atau ukuran file tidak valid (maks 5 MB, JPG, PNG, WEBP, atau PDF)',
  });
