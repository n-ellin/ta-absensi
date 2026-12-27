import { z } from "zod";

/** `alasan` hanya wajib saat Semester 2 dikembalikan ke Semester 1. */
export const tahunAjaranSchema = (rules: { semesterLama?: string; wajibAlasan: boolean }) =>
  z
    .object({
      nama: z.string().trim().min(1, "Nama tahun ajaran wajib diisi"),
      semester: z.string().min(1, "Semester wajib dipilih"),
      mulai: z.string().min(1, "Tanggal mulai wajib diisi"),
      mulaiSemester2: z.string().optional(),
      selesai: z.string().optional(),
      alasan: z.string().trim().max(500, "Alasan maksimal 500 karakter"),
      aktif: z.boolean(),
    })
    .refine((v) => !v.mulai || !v.selesai || v.selesai >= v.mulai, {
      path: ["selesai"],
      message: "Tanggal selesai tidak boleh lebih awal dari tanggal mulai",
    })
    .refine((v) => !v.mulaiSemester2 || (v.mulaiSemester2 > v.mulai && (!v.selesai || v.mulaiSemester2 <= v.selesai)), {
      path: ["mulaiSemester2"],
      message: "Awal Semester 2 harus setelah tanggal mulai dan tidak melewati tanggal selesai",
    })
    .refine((v) => !rules.wajibAlasan || !kembaliKeSemester1(rules.semesterLama, v.semester) || v.alasan !== "", {
      path: ["alasan"],
      message: "Alasan wajib diisi",
    });

export const kembaliKeSemester1 = (lama: string | undefined, baru: string) => lama === "Semester 2" && baru === "Semester 1";

export type TahunAjaranValues = z.infer<ReturnType<typeof tahunAjaranSchema>>;
