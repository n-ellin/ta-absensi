import { isAxiosError } from "axios";
import api from "@/core/api/api";
import { useAuthStore } from "@/core/store/authStore";
import { currentClassId, useMaster, type Siswa } from "@/features/master-data/data/store";
import type { Position } from "../types/homeroom";

function isDemo() {
  const token = useAuthStore.getState().token;
  return !token || token.startsWith("dummy-token-");
}

const slugs: Record<Position, string> = {
  "Ketua Kelas": "ketua_kelas",
  "Wakil Ketua Kelas": "wakil_ketua",
  "Sekretaris 1": "sekretaris_1",
  "Sekretaris 2": "sekretaris_2",
};

/** Tampilkan pesan dari server, bukan pesan teknis axios. */
async function send(request: Promise<unknown>) {
  try {
    await request;
  } catch (e) {
    throw new Error((isAxiosError(e) && e.response?.data?.message) || "Gagal menyimpan perubahan.");
  }
}

export function positionOf(student: Siswa) {
  return student.siswaInti ? student.posisi : undefined;
}

function activeClass(id: string) {
  const { kelas, tahun } = useMaster.getState();
  const row = kelas.find(k => k.id === id);
  // Wali kelas tidak punya izin GET /academic-years: tahun kosong, status tahun divalidasi server.
  if (!row?.aktif || (tahun.length > 0 && !tahun.some(t => t.aktif && t.nama === row.tahun)))
    throw new Error("Kelas atau tahun ajaran tidak aktif.");
  return row;
}

export async function assignTeacher(classId: string, id: string | null) {
  const row = activeClass(classId);
  const { kelas, guru, upsert } = useMaster.getState();
  const teacher = guru.find(g => g.id === id || g.userId === id);
  if (id && !teacher?.aktif) throw new Error("Akun staf tidak aktif.");
  if (teacher && kelas.some(k => k.id !== classId && k.tahun === row.tahun && k.waliKelas === teacher.nama))
    throw new Error("Akun ini sudah menjadi Wali Kelas di kelas lain.");
  const waliUserId = id ? (teacher?.userId ?? id) : null;
  if (!isDemo()) {
    await send(api.patch(`/classes/${classId}/wali-kelas`, {
      wali_kelas_user_id: waliUserId ? (Number.isNaN(Number(waliUserId)) ? waliUserId : Number(waliUserId)) : null,
      updated_at: row.updatedAt,
    }));
    // Ambil ulang agar updated_at kelas tidak basi pada penugasan berikutnya.
    await useMaster.getState().fetchAll(useAuthStore.getState().token);
    return;
  }
  upsert("kelas", {
    ...row,
    waliKelas: teacher?.nama ?? null,
    waliUserId: waliUserId ?? undefined,
  });
}

export interface HomeroomRow { id: string; nama: string; waliKelas: string | null; aktif: boolean; size: number; count: number }

/** Semua kelas pada satu tahun ajaran beserta jumlah anggota dan Siswa Inti (dihitung server). */
export async function fetchHomerooms(yearId: number, signal: AbortSignal): Promise<HomeroomRow[]> {
  const res = await api.get<{ data: { items: {
    class_id: number; class_name: string; is_active: boolean;
    wali_kelas: { name: string } | null; student_count: number; siswa_inti_count: number;
  }[] | null } }>("/classes/wali-kelas", { params: { academic_year_id: yearId }, signal });
  return (res.data.data.items ?? []).map(c => ({
    id: String(c.class_id), nama: c.class_name, waliKelas: c.wali_kelas?.name ?? null,
    aktif: c.is_active, size: c.student_count, count: c.siswa_inti_count,
  }));
}

function defaultClassId() {
  return currentClassId(useMaster.getState());
}

export async function invite(student: Siswa, classId: string = defaultClassId()) {
  activeClass(classId);
  const { upsert } = useMaster.getState();
  if (!student.aktif) throw new Error("Akun siswa ini berstatus nonaktif dan tidak dapat diundang ke kelas");
  if (student.kelasId) throw new Error("Siswa sudah tergabung di kelas lain.");
  if (!isDemo()) {
    await send(api.post(`/classes/${classId}/members`, { student_id: Number(student.id) }));
  }
  upsert("siswa", { ...student, kelasId: classId, siswaInti: false, posisi: undefined });
}

export async function assignOfficer(position: Position, id: string | null, classId: string = defaultClassId()) {
  activeClass(classId);
  const { siswa } = useMaster.getState();
  const candidate = siswa.find(s => s.id === id);
  if (id && (!candidate?.aktif || candidate.kelasId !== classId))
    throw new Error("Siswa bukan anggota aktif kelas ini.");
  if (candidate?.siswaInti) throw new Error("Siswa sudah memegang posisi lain.");
  if (!isDemo()) {
    const path = `/classes/${classId}/siswa-inti/${slugs[position]}`;
    await send(id ? api.put(path, { student_id: Number(id) }) : api.delete(path));
  }
  useMaster.setState({
    siswa: siswa.map(s => {
      if (s.kelasId !== classId) return s;
      if (s.id === id) return { ...s, siswaInti: true, posisi: position };
      if (positionOf(s) === position) return { ...s, siswaInti: false, posisi: undefined };
      return s;
    }),
  });
}
