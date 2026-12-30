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

export const POSITIONS: Record<string, Siswa["posisi"]> = {
  ketua_kelas: "Ketua Kelas", wakil_ketua: "Wakil Ketua Kelas",
  sekretaris_1: "Sekretaris 1", sekretaris_2: "Sekretaris 2",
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

type Row = Record<string, unknown>;
const mappers = {
  tahun: (y: Row): TahunAjaran => ({
    id: String(y.id), updatedAt: String(y.updated_at),
    nama: String(y.name ?? ""),
    semester: typeof y.semester === "number" ? `Semester ${y.semester}` : String(y.semester ?? "Semester 1"),
    mulai: String(y.start_date ?? "").slice(0, 10),
    mulaiSemester2: String(y.semester_2_start_date ?? "").slice(0, 10),
    selesai: String(y.end_date ?? "").slice(0, 10),
    aktif: Boolean(y.is_active),
    terkait: Boolean(y.is_in_use ?? y.has_classes ?? false),
  }),
  mapel: (s: Row): Mapel => ({
    id: String(s.id), updatedAt: String(s.updated_at),
    kode: String(s.code ?? ""), nama: String(s.name ?? ""),
    aktif: Boolean(s.is_active ?? true),
    dipakai: Boolean(s.is_in_use ?? false),
  }),
  kelas: (c: Row): Kelas => {
    const ay = c.academic_year as Row | undefined;
    const wali = c.wali_kelas as Row | undefined;
    return {
      id: String(c.id), updatedAt: String(c.updated_at),
      yearId: Number(ay?.id ?? c.academic_year_id ?? 0) || undefined,
      tahunAktif: Boolean(ay?.is_active),
      waliUserId: wali?.id ? String(wali.id) : c.wali_kelas_user_id ? String(c.wali_kelas_user_id) : undefined,
      nama: String(c.name ?? ""),
      tingkat: Number(c.grade_level ?? 10),
      tahun: String(ay?.name ?? c.academic_year_name ?? ""),
      waliKelas: wali?.name ? String(wali.name) : null,
      aktif: Boolean(c.is_active ?? true),
    };
  },
  guru: (t: Row): Guru => {
    const user = t.user as Row | undefined;
    const subjects = Array.isArray(t.subjects) ? t.subjects : [];
    return {
      id: String(t.id), userId: String(t.user_id), updatedAt: String(t.updated_at),
      nama: String(user?.name ?? t.name ?? ""),
      nip: String(t.nip ?? ""),
      email: String(user?.email ?? t.email ?? ""),
      mapelIds: subjects.map((s) => String((s as Row).id ?? s)),
      aktif: Boolean(t.is_active ?? user?.is_active ?? true),
    };
  },
  siswa: (s: Row): Siswa => {
    const user = s.user as Row | undefined;
    const cls = s.class as Row | undefined;
    return {
      id: String(s.id), userId: String(s.user_id), updatedAt: String(s.updated_at),
      nama: String(user?.name ?? s.name ?? ""),
      nisn: String(s.nisn ?? ""),
      kelasId: cls?.id ? String(cls.id) : s.class_id ? String(s.class_id) : null,
      aktif: Boolean(s.is_active ?? user?.is_active ?? true),
      email: String(user?.email ?? s.email ?? ""),
      siswaInti: Boolean(s.siswa_inti_position),
      posisi: POSITIONS[String(s.siswa_inti_position)],
    };
  },
};

export const masterDataService = {
  async detail<K extends keyof typeof mappers>(key: K, path: string, id: string) {
    const res = await api.get<ApiEnvelope<Row>>(`${path}/${id}`);
    return mappers[key](res.data.data) as ReturnType<(typeof mappers)[K]>;
  },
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
  async listAcademicYears() {
    return (await listAll("/academic-years")).map(mappers.tahun);
  },
  async listAcademicYearsPage(params: { page: number; limit: number; q?: string; status?: string }) {
    return listPage("/academic-years", params, mappers.tahun);
  },
  async listSubjects() {
    return (await listAll("/subjects")).map(mappers.mapel);
  },
  async listSubjectsPage(params: { page: number; limit: number; q?: string; status?: string }) {
    return listPage("/subjects", params, mappers.mapel);
  },
  async listClasses() {
    return (await listAll("/classes")).map(mappers.kelas);
  },
  async listClassesPage(params: { page: number; limit: number; q?: string; grade_level?: number; academic_year_id?: number; status?: string }) {
    return listPage("/classes", params, mappers.kelas);
  },
  async listTeachers() {
    return (await listAll("/teachers")).map(mappers.guru);
  },
  async listTeachersPage(params: { page: number; limit: number; q?: string; subject_id?: number; status?: string }) {
    return listPage("/teachers", params, mappers.guru);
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
  async listStudents() {
    return (await listAll("/students")).map(mappers.siswa);
  },
  // Siswa tidak punya izin GET /students; anggota kelasnya dibaca dari sini.
  async listMembers(classId: string): Promise<Siswa[]> {
    const res = await api.get<ApiEnvelope<{ members: Record<string, unknown>[] | null }>>(`/classes/${classId}/members`);
    return (res.data.data.members ?? []).map((m) => ({
      id: String(m.student_id), userId: String(m.user_id), updatedAt: "",
      nama: String(m.name ?? ""), nisn: String(m.nisn ?? ""), email: String(m.email ?? ""),
      kelasId: classId, aktif: Boolean(m.is_active),
      siswaInti: Boolean(m.siswa_inti_position), posisi: POSITIONS[String(m.siswa_inti_position)],
    }));
  },
  /** Siswa aktif tanpa kelas yang bisa diundang wali kelas (maksimal 100 per pencarian). */
  async listEligibleStudents(classId: string, q: string, signal: AbortSignal): Promise<Siswa[]> {
    const res = await api.get<ApiEnvelope<{ items: Record<string, unknown>[] | null }>>(
      `/classes/${classId}/eligible-students`, { params: { q }, signal },
    );
    return (res.data.data.items ?? []).map((s) => ({
      id: String(s.id), userId: String(s.user_id), updatedAt: "",
      nama: String(s.name ?? ""), nisn: String(s.nisn ?? ""), email: "",
      kelasId: null, aktif: Boolean(s.is_active), siswaInti: false,
    }));
  },
  async listStudentsPage(params: { page: number; limit: number; q?: string; class_id?: number; unassigned?: boolean; status?: string }) {
    return listPage("/students", params, mappers.siswa);
  },
};
