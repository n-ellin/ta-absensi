import { z } from "zod";

const text = (message: string) => z.string().trim().min(1, message);
const materi = (message: string) => text(message).max(255, "Materi maksimal 255 karakter");
const BOTH = "Materi dan deskripsi kegiatan wajib diisi";

export const teacherJournalSchema = z.object({
  materi: materi("Materi wajib diisi"),
  deskripsi: text("Deskripsi kegiatan wajib diisi"),
  alasan: z.string(),
});

export const adminJournalSchema = z.object({
  materi: materi(BOTH),
  deskripsi: text(BOTH),
  alasan: text("Alasan koreksi wajib diisi untuk keperluan audit"),
});

export type JournalForm = z.infer<typeof adminJournalSchema>;
