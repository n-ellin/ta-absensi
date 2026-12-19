import { create } from "zustand";

// Data DUMMY Epic 3 (tanpa API). Perubahan hanya bertahan selama sesi browser.
export interface Mapel { id: string; kode: string; nama: string; aktif: boolean; dipakai: boolean }
export interface Kelas { id: string; nama: string; tingkat: number; tahun: string; waliKelas: string | null; aktif: boolean }
export interface Siswa { id: string; nama: string; nisn: string; kelasId: string | null; aktif: boolean; email: string; siswaInti: boolean; posisi?: import("@/features/homeroom/types/homeroom").Position; updatedAt: string }
export interface Guru { id: string; nama: string; nip: string; email: string; mapelIds: string[]; aktif: boolean }
export interface AkunGuru { id: string; nama: string; email: string }
export interface TahunAjaran { id: string; nama: string; semester: string; mulai: string; selesai: string; aktif: boolean; terkait: boolean }

export const TAHUN_AKTIF = "2026/2027";
export const KELAS_SAYA_ID = "k1"; // kelas dummy untuk wali kelas / siswa
export const GURU_MAPEL_SAYA = ["m4", "m2"]; // mapel dummy guru mapel login
export const KELAS_DIAJAR_SAYA = ["k7", "k1", "k3"];

const mapel: Mapel[] = [
  ["MTK-10", "Matematika", true, true], ["BIN-10", "Bahasa Indonesia", true, false],
  ["BJAWA-10", "Bahasa Jawa", true, false], ["ING-10", "Bahasa Inggris", true, false],
  ["PAI-10", "Pendidikan Agama Islam", true, false], ["PRO-RPL", "Produktif RPL", true, false],
  ["PRO-DKV", "Produktif DKV", true, false], ["SBK-10", "Seni Budaya", false, false],
].map(([kode, nama, aktif, dipakai], i) => ({ id: `m${i + 1}`, kode, nama, aktif, dipakai }) as Mapel);

const kelas: Kelas[] = [
  ["XI RPL 1", 11, "Rina Kusumawati, S.Pd.", true], ["XII RPL 2", 12, "Budi Santoso, S.Kom", true],
  ["XII RPL 1", 12, "Siti Nurhaliza, S.I.Kom", true], ["XII RPL 3", 12, "Taufik Hidayat, S.T", true],
  ["XII TKJ 1", 12, null, true], ["XII TKJ 2", 12, "Dedi Kurniawan, S.Pd", false],
  ["X RPL 1", 10, "Muhammad Rizky, S.Kom", true], ["X BC 1", 10, "Gita Permatasari, S.I.Kom", true],
  ["X MT 1", 10, "Hendra Setiawan, S.T", true], ["XII TAV 1", 12, "Joko Susilo, S.T", true],
  ["XII DKV 1", 12, "Eka Pratiwi, S.Sn", true], ["X TKJ 1", 10, "Muhammad Rizky, S.Kom", true],
].map(([nama, tingkat, waliKelas, aktif], i) => ({ id: `k${i + 1}`, nama, tingkat, tahun: TAHUN_AKTIF, waliKelas, aktif }) as Kelas);

const FIRST = ["Ahmad", "Bayu", "Citra", "Dewi", "Eko", "Fajar", "Gita", "Hana", "Ilham", "Jessica", "Kevin", "Lina", "Maya", "Nanda", "Omar"];
const LAST = ["Fauzi", "Setiawan", "Dewi", "Sanjaya", "Tan", "Maulana", "Savitri", "Ramadhan", "Wulandari", "Pratama", "Lestari", "Hidayat"];
const siswa: Siswa[] = Array.from({ length: 120 }, (_, i) => ({
  id: `s${i + 1}`,
  nama: `${FIRST[i % FIRST.length]} ${LAST[(i * 7 + Math.floor(i / 15)) % LAST.length]}`,
  nisn: String(98123401 + i).padStart(10, "0"),
  kelasId: i < 33 ? "k1" : i >= 117 ? null : `k${2 + ((i - 33) % 11)}`,
  aktif: i % 11 !== 2,
  email: `siswa${i + 1}@sekolah.sch.id`,
  siswaInti: i === 1 || i === 3,
  posisi: i === 1 ? "Ketua Kelas" : i === 3 ? "Sekretaris 1" : undefined,
  updatedAt: "14 Jan 2025, 10:24 WIB oleh Bu Sari",
}));

const guru: Guru[] = [
  ["Ahmad Fauzan, S.Pd.", "198705152010011001", ["m1", "m6"]], ["Budi Santoso, S.Pd.", "198903202012012002", ["m6"]],
  ["Siti Nurhaliza, S.Pd.", "198606102009031003", ["m1"]], ["Rina Kurniawati, S.Pd.", "199002152015022004", ["m5"]],
  ["Dwi Prasetyo, S.Pd.", "198812052011011005", ["m5"]], ["Eko Wahyudi, S.Pd.", "198709112013041006", ["m5"]],
  ["Nur Aisyah, S.Pd.", "199104252016032007", ["m4"]], ["Andi Setiawan, S.Pd.", "198805182010021008", ["m4"]],
  ["Ratna Puspitasari, S.Pd.", "199203102017012009", ["m3"]], ["Fitri Handayani, S.Pd.", "198910222014042010", ["m2"]],
  ["Rina Marlina, S.Pd.", "199005052014012011", ["m4", "m2"]],
].map(([nama, nip, mapelIds], i) => ({ id: `g${i + 1}`, nama, nip, mapelIds, aktif: true, email: `guru${i + 1}@sekolah.sch.id` }) as Guru);

export const AKUN_GURU: AkunGuru[] = [
  { id: "a1", nama: "Gilang Ramadhan", email: "gilang.ramadhan@sekolah.sch.id" },
  { id: "a2", nama: "Hesti Anggraini", email: "hesti.anggraini@sekolah.sch.id" },
];

const tahun: TahunAjaran[] = [
  { id: "t1", nama: "2026/2027", semester: "Semester 1", mulai: "2026-07-13", selesai: "2027-06-19", aktif: true, terkait: true },
  { id: "t2", nama: "2025/2026", semester: "Semester 2", mulai: "2025-07-14", selesai: "2026-06-20", aktif: false, terkait: true },
  { id: "t3", nama: "2024/2025", semester: "Semester 1", mulai: "2024-07-15", selesai: "2025-06-21", aktif: false, terkait: false },
  { id: "t4", nama: "2027/2028", semester: "Semester 2", mulai: "2027-07-12", selesai: "2028-06-17", aktif: false, terkait: false },
];

interface MasterStore {
  mapel: Mapel[]; kelas: Kelas[]; siswa: Siswa[]; guru: Guru[]; tahun: TahunAjaran[];
  upsert: <K extends Collection>(key: K, item: MasterStore[K][number]) => void;
  remove: (key: Collection, id: string) => void;
}
type Collection = "mapel" | "kelas" | "siswa" | "guru" | "tahun";

export const useMaster = create<MasterStore>((set) => ({
  mapel, kelas, siswa, guru, tahun,
  upsert: (key, item) =>
    set((s) => {
      const list = s[key] as { id: string }[];
      const next = list.some((x) => x.id === item.id)
        ? list.map((x) => (x.id === item.id ? item : x))
        : [...list, item];
      // hanya satu tahun ajaran aktif
      if (key === "tahun" && (item as TahunAjaran).aktif)
        return { tahun: (next as TahunAjaran[]).map((t) => (t.id === item.id ? t : { ...t, aktif: false })) };
      return { [key]: next } as Partial<MasterStore>;
    }),
  remove: (key, id) =>
    set((s) => ({ [key]: (s[key] as { id: string }[]).filter((x) => x.id !== id) }) as Partial<MasterStore>),
}));

export const newId = (p: string) => `${p}${Date.now().toString(36)}${Math.floor(Math.random() * 99)}`;
export const kelasNama = (list: Kelas[], id: string | null) => list.find((k) => k.id === id)?.nama ?? "Tanpa Kelas";
