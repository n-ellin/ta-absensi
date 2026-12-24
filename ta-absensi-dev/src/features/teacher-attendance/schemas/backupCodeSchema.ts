import { z } from "zod";

const code = z.string().trim().toUpperCase();

export const backupCodeSchema = z.object({
  code: code.regex(/^[A-Z0-9]{6}$/, "Masukkan 6 karakter kode cadangan"),
});

export const demoBackupCodeSchema = z.object({
  code: code.regex(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/, "Format kode: XXXX-XXXX"),
});

export type BackupCodeForm = z.infer<typeof backupCodeSchema>;
