import { isAxiosError } from "axios";
import api from "@/core/api/api";
import { useAuthStore } from "@/core/store/authStore";
import type { Role } from "@/core/dummy/session";
import { accountService } from "@/features/accounts/services/accountService";
import { currentClassId, useMaster, type Siswa } from "@/features/master-data/data/store";
import type { Candidate, Position } from "../types/homeroom";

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

const STAFF_ROLES: Role[] = ["admin", "waka_kurikulum", "waka_kesiswaan", "guru_mapel", "wali_kelas"];

const MESSAGES: Record<string, string> = {
  USER_ALREADY_WALI_KELAS_ELSEWHERE: "Akun ini sudah menjadi Wali Kelas di kelas aktif lain",
  USER_INACTIVE: "Akun yang dipilih sudah nonaktif atau bukan akun staf. Pilih akun staf aktif lain lalu simpan kembali.",
  INVALID_WALI_KELAS_CANDIDATE: "Akun yang dipilih sudah nonaktif atau bukan akun staf. Pilih akun staf aktif lain lalu simpan kembali.",
  CLASS_INACTIVE: "Kelas tahun ajaran nonaktif bersifat hanya-baca",
  STALE_DATA: "Data kelas baru saja diubah pihak lain dan sudah dimuat ulang. Silakan ulangi.",
  STUDENT_ALREADY_HAS_CLASS: "Siswa ini baru saja bergabung ke kelas lain",
  POSITION_ALREADY_HELD_BY_OTHER: "Siswa ini sudah memegang posisi lain di kelas Anda",
  SISWA_INTI_POSITION_TAKEN: "Posisi ini baru saja ditempati siswa lain",
  STUDENT_NOT_CLASS_MEMBER: "Siswa ini bukan anggota aktif kelas Anda",
};
const OUTDATED = ["CLASS_INACTIVE", "STALE_DATA", "POSITION_ALREADY_HELD_BY_OTHER", "SISWA_INTI_POSITION_TAKEN", "SISWA_INTI_SLOT_EMPTY", "STUDENT_NOT_CLASS_MEMBER", "STUDENT_INACTIVE"];

export class HomeroomError extends Error {
  /** Data di layar sudah basi, jadi mengulang dengan pilihan yang sama percuma. */
  readonly outdated: boolean;
  constructor(message: string, outdated = false) {
    super(message);
    this.outdated = outdated;
  }
}

/** Tampilkan pesan per sebab atau pesan dari server, bukan pesan teknis axios. */
async function send(request: Promise<unknown>, messages: Record<string, string> = {}) {
  try {
    await request;
  } catch (e) {
    const data = isAxiosError(e) ? e.response?.data : undefined;
    throw new HomeroomError(messages[data?.code] ?? MESSAGES[data?.code] ?? data?.message ?? "Gagal menyimpan perubahan. Periksa koneksi Anda lalu coba lagi.", OUTDATED.includes(data?.code));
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

export function reloadMaster() {
  return useMaster.getState().fetchAll(useAuthStore.getState().token);
}

/** Akun staf aktif yang cocok dengan kata kunci; id-nya ID akun, bukan ID profil guru. */
export async function searchStaff(q: string): Promise<Candidate[]> {
  if (isDemo()) return useMaster.getState().guru
    .filter(g => g.aktif && `${g.nama} ${g.email}`.toLowerCase().includes(q.toLowerCase()))
    .map(g => ({ id: g.id, nama: g.nama, detail: g.email }));
  const { items } = await accountService.list({ q, role: STAFF_ROLES, status: "active", limit: 20 });
  return items.map(u => ({ id: u.id, nama: u.name, detail: u.email }));
}

export async function assignTeacher(classId: string, staff: Candidate | null) {
  const row = activeClass(classId);
  const { kelas, upsert } = useMaster.getState();
  const other = staff && kelas.find(k => k.id !== classId && k.aktif
    && (isDemo() ? k.waliKelas === staff.nama : k.waliUserId === staff.id));
  if (other) throw new HomeroomError("Akun ini sudah menjadi Wali Kelas di kelas aktif " + other.nama);
  if (!isDemo()) {
    await send(api.patch(`/classes/${classId}/wali-kelas`, {
      wali_kelas_user_id: staff ? Number(staff.id) : null,
      updated_at: row.updatedAt,
    }));
    // Ambil ulang agar updated_at kelas tidak basi pada penugasan berikutnya.
    await reloadMaster();
    return;
  }
  upsert("kelas", { ...row, waliKelas: staff?.nama ?? null, waliUserId: staff?.id });
}

export interface HomeroomRow { id: string; nama: string; waliKelas: string | null; wali?: Candidate; aktif: boolean; size: number; count: number }

/** Semua kelas pada satu tahun ajaran beserta jumlah anggota dan Siswa Inti (dihitung server). */
export async function fetchHomerooms(yearId: number, signal: AbortSignal): Promise<HomeroomRow[]> {
  const res = await api.get<{ data: { items: {
    class_id: number; class_name: string; is_active: boolean;
    wali_kelas: { id: number; name: string; email: string } | null; student_count: number; siswa_inti_count: number;
  }[] | null } }>("/classes/wali-kelas", { params: { academic_year_id: yearId }, signal });
  return (res.data.data.items ?? []).map(c => ({
    id: String(c.class_id), nama: c.class_name, waliKelas: c.wali_kelas?.name ?? null,
    wali: c.wali_kelas ? { id: String(c.wali_kelas.id), nama: c.wali_kelas.name, detail: c.wali_kelas.email } : undefined,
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
    await send(api.post(`/classes/${classId}/members`, { student_id: Number(student.id) }), {
      STUDENT_INACTIVE: "Akun siswa ini berstatus nonaktif dan tidak dapat diundang ke kelas",
    });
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
