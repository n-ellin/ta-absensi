import { useMaster, KELAS_SAYA_ID, type Siswa } from "@/features/master-data/data/store";
import type { Position } from "../types/homeroom";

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

export function assignTeacher(classId: string, id: string | null) {
  const row = activeClass(classId);
  const { kelas, guru, upsert } = useMaster.getState();
  const teacher = guru.find(g => g.id === id);
  if (id && !teacher?.aktif) throw new Error("Akun staf tidak aktif.");
  if (teacher && kelas.some(k => k.id !== classId && k.tahun === row.tahun && k.waliKelas === teacher.nama))
    throw new Error("Akun ini sudah menjadi Wali Kelas di kelas lain.");
  upsert("kelas", { ...row, waliKelas: teacher?.nama ?? null });
}

export function invite(id: string) {
  activeClass(KELAS_SAYA_ID);
  const { siswa, upsert } = useMaster.getState();
  const student = siswa.find(s => s.id === id);
  if (!student?.aktif) throw new Error("Akun siswa tidak aktif.");
  if (student.kelasId) throw new Error("Siswa sudah tergabung di kelas lain.");
  upsert("siswa", { ...student, kelasId: KELAS_SAYA_ID, siswaInti: false, posisi: undefined });
}

export function assignOfficer(position: Position, id: string | null) {
  activeClass(KELAS_SAYA_ID);
  const { siswa } = useMaster.getState();
  const candidate = siswa.find(s => s.id === id);
  if (id && (!candidate?.aktif || candidate.kelasId !== KELAS_SAYA_ID))
    throw new Error("Siswa bukan anggota aktif kelas ini.");
  if (candidate?.siswaInti) throw new Error("Siswa sudah memegang posisi lain.");
  useMaster.setState({
    siswa: siswa.map(s => {
      if (s.kelasId !== KELAS_SAYA_ID) return s;
      if (s.id === id) return { ...s, siswaInti: true, posisi: position };
      if (positionOf(s) === position) return { ...s, siswaInti: false, posisi: undefined };
      return s;
    }),
  });
}
