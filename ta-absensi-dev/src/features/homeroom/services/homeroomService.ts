import api from "@/core/api/api";
import { useAuthStore } from "@/core/store/authStore";
import { useMaster, KELAS_SAYA_ID, type Siswa } from "@/features/master-data/data/store";
import type { Position } from "../types/homeroom";

function isDemo() {
  const token = useAuthStore.getState().token;
  return !token || token.startsWith("dummy-token-");
}

export function positionOf(student: Siswa) {
  return student.siswaInti ? student.posisi : undefined;
}

function activeClass(id: string) {
  const { kelas, tahun } = useMaster.getState();
  const row = kelas.find(k => k.id === id);
  if (!row?.aktif || !tahun.some(t => t.aktif && t.nama === row.tahun))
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
    await api.patch(`/classes/${classId}/wali-kelas`, {
      wali_kelas_user_id: waliUserId ? (Number.isNaN(Number(waliUserId)) ? waliUserId : Number(waliUserId)) : null,
      updated_at: row.updatedAt,
    });
  }
  upsert("kelas", {
    ...row,
    waliKelas: teacher?.nama ?? null,
    waliUserId: waliUserId ?? undefined,
  });
}

export async function invite(id: string, classId: string = KELAS_SAYA_ID) {
  activeClass(classId);
  const { siswa, upsert } = useMaster.getState();
  const student = siswa.find(s => s.id === id);
  if (!student?.aktif) throw new Error("Akun siswa ini berstatus nonaktif dan tidak dapat diundang ke kelas");
  if (student.kelasId) throw new Error("Siswa sudah tergabung di kelas lain.");
  if (!isDemo()) {
    await api.post(`/classes/${classId}/members`, {
      student_id: Number.isNaN(Number(id)) ? id : Number(id),
    });
  }
  upsert("siswa", { ...student, kelasId: classId, siswaInti: false, posisi: undefined });
}

export async function assignOfficer(position: Position, id: string | null, classId: string = KELAS_SAYA_ID) {
  activeClass(classId);
  const { siswa } = useMaster.getState();
  const candidate = siswa.find(s => s.id === id);
  if (id && (!candidate?.aktif || candidate.kelasId !== classId))
    throw new Error("Siswa bukan anggota aktif kelas ini.");
  if (candidate?.siswaInti) throw new Error("Siswa sudah memegang posisi lain.");
  if (!isDemo()) {
    const posSlug = encodeURIComponent(position);
    if (id) {
      await api.put(`/classes/${classId}/siswa-inti/${posSlug}`, {
        student_id: Number.isNaN(Number(id)) ? id : Number(id),
      });
    } else {
      await api.delete(`/classes/${classId}/siswa-inti/${posSlug}`);
    }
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
