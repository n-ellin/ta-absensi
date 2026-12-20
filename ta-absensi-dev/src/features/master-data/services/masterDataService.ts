import api from "@/core/api/api";
import type {
  AkunGuru,
  Guru,
  Kelas,
  Mapel,
  Siswa,
  TahunAjaran,
} from "../data/store";

type ApiEnvelope<T> = {
  success: boolean;
  code: string;
  message: string;
  data: T;
};

function extractItems<T>(data: { items?: T[] } | T[]): T[] {
  return Array.isArray(data) ? data : (data?.items ?? []);
}

async function listPage<T>(
  path: string,
  params: Record<string, unknown>,
  mapper: (row: Record<string, unknown>) => T,
): Promise<{ items: T[]; total: number; totalPages: number }> {
  const res = await api.get<
    ApiEnvelope<{ items: Record<string, unknown>[]; meta?: { total?: number; total_pages?: number } }>
  >(path, { params });
  const data = res.data.data;
  const items = (data?.items ?? []).map(mapper);
  return {
    items,
    total: data?.meta?.total ?? items.length,
    totalPages: Math.max(1, data?.meta?.total_pages ?? 1),
  };
}

async function listAll(path: string) {
  const items: Record<string, unknown>[] = [];
  for (let page = 1; ; page++) {
    const res = await api.get<ApiEnvelope<{items: Record<string, unknown>[]; meta: {total_pages: number}}>>(path, {params: {page, limit: 100}});
    items.push(...(res.data.data.items ?? []));
    if (page >= res.data.data.meta.total_pages) return items;
  }
}

export const masterDataService = {
  async taughtClasses() {
    return [...new Set((await listAll("/schedules")).map(row => String(row.class_id)))];
  },
  async save(path: string, id: string | undefined, body: object) {
    if (id) await api.patch(path + "/" + id, body);
    else await api.post(path, body);
  },
  async remove(path: string, id: string) {
    await api.delete(path + "/" + id);
  },
  async listAcademicYears(): Promise<TahunAjaran[]> {
    return (await listAll("/academic-years")).map((y) => ({
      id: String(y.id), updatedAt: String(y.updated_at),
      nama: String(y.name ?? ""),
      semester:
        typeof y.semester === "number"
          ? `Semester ${y.semester}`
          : String(y.semester ?? "Semester 1"),
      mulai: String(y.start_date ?? "").slice(0, 10),
      selesai: String(y.end_date ?? "").slice(0, 10),
      aktif: Boolean(y.is_active),
      terkait: Boolean(y.is_in_use ?? y.has_classes ?? false),
    }));
  },
  async listAcademicYearsPage(params: { page: number; limit: number; q?: string; status?: string }) {
    return listPage("/academic-years", params, (y) => ({
      id: String(y.id), updatedAt: String(y.updated_at),
      nama: String(y.name ?? ""),
      semester: typeof y.semester === "number" ? `Semester ${y.semester}` : String(y.semester ?? "Semester 1"),
      mulai: String(y.start_date ?? "").slice(0, 10),
      selesai: String(y.end_date ?? "").slice(0, 10),
      aktif: Boolean(y.is_active),
      terkait: Boolean(y.is_in_use ?? y.has_classes ?? false),
    }));
  },
  async listSubjects(): Promise<Mapel[]> {
    return (await listAll("/subjects")).map((s) => ({
      id: String(s.id), updatedAt: String(s.updated_at),
      kode: String(s.code ?? ""),
      nama: String(s.name ?? ""),
      aktif: Boolean(s.is_active ?? true),
      dipakai: Boolean(s.is_in_use ?? false),
    }));
  },
  async listSubjectsPage(params: { page: number; limit: number; q?: string; status?: string }) {
    return listPage("/subjects", params, (s) => ({
      id: String(s.id), updatedAt: String(s.updated_at),
      kode: String(s.code ?? ""), nama: String(s.name ?? ""),
      aktif: Boolean(s.is_active ?? true),
      dipakai: Boolean(s.is_in_use ?? false),
    }));
  },
  async listClasses(): Promise<Kelas[]> {
    return (await listAll("/classes")).map((c) => {
      const ay = c.academic_year as Record<string, unknown> | undefined;
      const wk = c.wali_kelas as Record<string, unknown> | undefined;
      return {
        id: String(c.id), waliUserId: String(c.wali_kelas_user_id ?? ""), yearId: Number(c.academic_year_id), updatedAt: String(c.updated_at),
        nama: String(c.name ?? ""),
        tingkat: Number(c.grade_level ?? 10),
        tahun: String(ay?.name ?? c.academic_year_name ?? ""),
        waliKelas: wk?.name ? String(wk.name) : null,
        aktif: Boolean(c.is_active ?? true),
      };
    });
  },
  async listClassesPage(params: { page: number; limit: number; q?: string; grade_level?: number; academic_year_id?: number; status?: string }) {
    return listPage("/classes", params, (c) => {
      const ay = c.academic_year as Record<string, unknown> | undefined;
      const wali = c.wali_kelas as Record<string, unknown> | undefined;
      return {
        id: String(c.id), updatedAt: String(c.updated_at),
        yearId: Number(ay?.id ?? c.academic_year_id ?? 0) || undefined,
        waliUserId: wali?.id ? String(wali.id) : c.wali_kelas_user_id ? String(c.wali_kelas_user_id) : undefined,
        nama: String(c.name ?? ""),
        tingkat: Number(c.grade_level ?? 10),
        tahun: String(ay?.name ?? c.academic_year_name ?? ""),
        waliKelas: wali?.name ? String(wali.name) : null,
        aktif: Boolean(c.is_active ?? true),
      };
    });
  },
  async listTeachers(): Promise<Guru[]> {
    return (await listAll("/teachers")).map((t) => {
      const user = t.user as Record<string, unknown> | undefined;
      const subjects = (t.subjects as Record<string, unknown>[] | undefined) ?? [];
      return {
        id: String(t.id), userId: String(t.user_id), updatedAt: String(t.updated_at),
        nama: String(user?.name ?? t.name ?? ""),
        nip: String(t.nip ?? ""),
        email: String(user?.email ?? t.email ?? ""),
        mapelIds: subjects.map((s) => String(s.id)),
        aktif: Boolean(t.is_active ?? user?.is_active ?? true),
      };
    });
  },
  async listTeachersPage(params: { page: number; limit: number; q?: string; subject_id?: number; status?: string }) {
    return listPage("/teachers", params, (t) => {
      const user = t.user as Record<string, unknown> | undefined;
      const subjects = Array.isArray(t.subjects) ? t.subjects : [];
      return {
        id: String(t.id), userId: String(t.user_id), updatedAt: String(t.updated_at),
        nama: String(user?.name ?? t.name ?? ""),
        nip: String(t.nip ?? ""),
        email: String(user?.email ?? t.email ?? ""),
        mapelIds: subjects.map((s) => String((s as Record<string, unknown>).id ?? s)),
        aktif: Boolean(t.is_active ?? user?.is_active ?? true),
      };
    });
  },
  async listTeacherCandidates(): Promise<AkunGuru[]> {
    const res = await api.get<ApiEnvelope<{ items?: Record<string, unknown>[] }>>(
      "/teachers/candidates",
    );
    return extractItems(res.data.data).map((u) => ({
      id: String(u.user_id),
      nama: String(u.name ?? ""),
      email: String(u.email ?? ""),
    }));
  },
  async listStudents(): Promise<Siswa[]> {
    return (await listAll("/students")).map((s) => {
      const user = s.user as Record<string, unknown> | undefined;
      const cls = s.class as Record<string, unknown> | undefined;
      return {
        id: String(s.id), userId: String(s.user_id), updatedAt: String(s.updated_at),
        nama: String(user?.name ?? s.name ?? ""),
        nisn: String(s.nisn ?? ""),
        kelasId: cls?.id ? String(cls.id) : s.class_id ? String(s.class_id) : null,
        aktif: Boolean(s.is_active ?? user?.is_active ?? true),
        email: String(user?.email ?? s.email ?? ""),
        siswaInti: Boolean(s.siswa_inti_position),
        posisi: ({ketua_kelas: "Ketua Kelas", wakil_ketua: "Wakil Ketua Kelas", sekretaris_1: "Sekretaris 1", sekretaris_2: "Sekretaris 2"} as Record<string, Siswa["posisi"]>)[String(s.siswa_inti_position)],
      };
    });
  },
  async listStudentsPage(params: { page: number; limit: number; q?: string; class_id?: number; unassigned?: boolean; status?: string }) {
    return listPage("/students", params, (s) => {
      const user = s.user as Record<string, unknown> | undefined;
      const cls = s.class as Record<string, unknown> | undefined;
      return {
        id: String(s.id), userId: String(s.user_id), updatedAt: String(s.updated_at),
        nama: String(user?.name ?? s.name ?? ""),
        nisn: String(s.nisn ?? ""),
        kelasId: cls?.id ? String(cls.id) : s.class_id ? String(s.class_id) : null,
        aktif: Boolean(s.is_active ?? user?.is_active ?? true),
        email: String(user?.email ?? s.email ?? ""),
        siswaInti: Boolean(s.siswa_inti_position),
        posisi: ({ketua_kelas: "Ketua Kelas", wakil_ketua: "Wakil Ketua Kelas", sekretaris_1: "Sekretaris 1", sekretaris_2: "Sekretaris 2"} as Record<string, Siswa["posisi"]>)[String(s.siswa_inti_position)],
      };
    });
  },
};
