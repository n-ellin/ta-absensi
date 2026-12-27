import { PRD_REVISI } from "@/core/prdRevisi";
import { useToast } from "@/components/ui/Toast";
import { isAxiosError } from "axios";
import { useEffect } from "react";
import { create } from "zustand";
import { useAuthStore } from "@/core/store/authStore";
import {
  AKUN_GURU, KELAS_SAYA_ID,
  masterGuru as guru, masterKelas as kelas, masterMapel as mapel, masterSiswa as siswa, masterTahun as tahun,
} from "@/core/dummyData";
import type { Role } from "@/core/session";
import { getServerMessage } from "@/features/auth/utils/authError";
import { masterDataService } from "../services/masterDataService";

export interface Mapel { updatedAt?: string; id: string; kode: string; nama: string; aktif: boolean; dipakai: boolean }
export interface Kelas { waliUserId?: string; yearId?: number; tahunAktif?: boolean; updatedAt?: string; id: string; nama: string; tingkat: number; tahun: string; waliKelas: string | null; aktif: boolean }
export interface Siswa { userId?: string; id: string; nama: string; nisn: string; kelasId: string | null; aktif: boolean; email: string; siswaInti: boolean; posisi?: import("@/features/homeroom/types/homeroom").Position; updatedAt: string }
export interface Guru { userId?: string; updatedAt?: string; id: string; nama: string; nip: string; email: string; mapelIds: string[]; aktif: boolean }
export interface AkunGuru { id: string; nama: string; email: string }
export interface TahunAjaran { updatedAt?: string; id: string; nama: string; semester: string; mulai: string; mulaiSemester2?: string; selesai: string; alasan?: string; aktif: boolean; terkait: boolean }

/** Peran yang boleh membaca GET /academic-years; peran lain ditolak 403. */
export const YEAR_ROLES: Role[] = ["admin", "waka_kurikulum"];

interface MasterStore {
  mapel: Mapel[]; kelas: Kelas[]; siswa: Siswa[]; guru: Guru[]; tahun: TahunAjaran[];
  candidates: AkunGuru[]; taughtIds: string[];
  loading: boolean;
  error: string | null;
  /** Data yang gagal dimuat pada fetchAll terakhir. */
  failed: Source[];
  /** Koleksi yang terakhir ditolak server karena data sudah berubah (03-04). */
  stale: Collection | null;
  clearStale: () => void;
  loadedForToken: string | null;
  fetchAll: (token: string | null) => Promise<void>;
  upsert: <K extends Collection>(key: K, item: MasterStore[K][number]) => void;
  /** `onError` menerima sebab penolakan server; tanpa itu tampil sebagai toast. */
  save: <K extends Collection>(key: K, item: MasterStore[K][number], onError?: (message: string) => void) => Promise<boolean>;
  /** `onInUse`: data masih dipakai, jadi halaman bisa menawarkan jalan lain. */
  remove: (key: Collection, id: string, onInUse?: () => void) => Promise<boolean>;
  /** Ambil satu data terbaru dari server; data yang sudah dihapus (404) ikut hilang dari daftar. */
  refresh: (key: Collection, id: string) => Promise<void>;
}
export type Collection = "mapel" | "kelas" | "siswa" | "guru" | "tahun";
export type Source = Collection | "candidates" | "taughtIds";

const paths = {mapel: "/subjects", kelas: "/classes", tahun: "/academic-years", guru: "/teachers", siswa: "/students"};
const showToast = (message: string) => useToast.getState().show(message, "danger");
function mutationError(err: unknown, report = showToast) {
  report(getServerMessage(err, "Gagal menyimpan perubahan"));
  return false;
}

export const useMaster = create<MasterStore>((set, get) => ({
  mapel, kelas, siswa, guru, tahun,
  candidates: AKUN_GURU, taughtIds: [],
  loading: false,
  error: null,
  failed: [],
  stale: null,
  clearStale: () => set({ stale: null }),
  loadedForToken: null,
  fetchAll: async (token) => {
    const demo = !token || token.startsWith("dummy-token-");
    if (demo) {
      set({
        mapel, kelas, siswa, guru, tahun,
        candidates: AKUN_GURU,
        loading: false,
        error: null,
        failed: [],
        stale: null,
        loadedForToken: token,
      });
      return;
    }
    if (get().loading && get().loadedForToken === token) return;
    // Muat ulang pada sesi yang sama mempertahankan data lama supaya form tidak berkedip "tidak ditemukan".
    const cleared = get().loadedForToken === token ? {} : { mapel: [], kelas: [], siswa: [], guru: [], tahun: [], candidates: [] };
    set({ loading: true, error: null, failed: [], loadedForToken: token, ...cleared });
    const roles = useAuthStore.getState().user?.roles ?? [];
    const classes = masterDataService.listClasses();
    // Siswa hanya menerima kelasnya sendiri dari GET /classes.
    const students = roles.some((r) => r === "siswa" || r === "siswa_inti")
      ? classes.then(([own]) => (own ? masterDataService.listMembers(own.id) : []))
      : masterDataService.listStudents();
    const canReadYears = roles.some((r) => YEAR_ROLES.includes(r as Role));
    const [ayRes, subRes, clsRes, tchRes, candRes, stuRes, scheduleRes] = await Promise.allSettled([
      canReadYears ? masterDataService.listAcademicYears() : Promise.resolve([]),
      masterDataService.listSubjects(),
      classes,
      masterDataService.listTeachers(),
      masterDataService.listTeacherCandidates(),
      students,
      roles.includes("guru_mapel") ? masterDataService.taughtClasses() : Promise.resolve([]),
    ]);
    if (useAuthStore.getState().token !== token) return;
    const results: Record<Source, PromiseSettledResult<unknown>> = {
      tahun: ayRes, mapel: subRes, kelas: clsRes, guru: tchRes, siswa: stuRes,
      candidates: candRes, taughtIds: scheduleRes,
    };
    const failed = (Object.keys(results) as Source[]).filter((key) => results[key].status === "rejected");
    set({
      failed,
      taughtIds: scheduleRes.status === "fulfilled" ? scheduleRes.value : [],
      tahun: ayRes.status === "fulfilled" ? ayRes.value : get().tahun,
      mapel: subRes.status === "fulfilled" ? subRes.value : get().mapel,
      kelas: clsRes.status === "fulfilled" ? clsRes.value : get().kelas,
      guru: tchRes.status === "fulfilled" ? tchRes.value : get().guru,
      candidates: candRes.status === "fulfilled" ? candRes.value : get().candidates,
      siswa: stuRes.status === "fulfilled" ? stuRes.value : get().siswa,
      loading: false,
      stale: null,
      error: [...(canReadYears ? [ayRes] : []), subRes, clsRes, tchRes, stuRes].every((r) => r.status === "rejected")
        ? "Gagal memuat master data"
        : null,
      loadedForToken: token,
    });
  },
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
  save: async (key, item, onError) => {
    const token = useAuthStore.getState().token;
    if (!token || token.startsWith("dummy-token-")) { get().upsert(key,item); return true; }
    const previous = get()[key].find(row => row.id === item.id);
    const version = previous?.updatedAt;
    let body: object;
    if ("kode" in item) body = {code: item.kode, name: item.nama, is_active: item.aktif};
    else if ("semester" in item) body = {name: item.nama, semester: Number(item.semester.slice(-1)), start_date: item.mulai, end_date: item.selesai || null, clear_end_date: !item.selesai, is_active: item.aktif,
      ...(PRD_REVISI && { semester_2_start_date: item.mulaiSemester2 || null, correction_reason: item.alasan })};
    else if ("tingkat" in item) body = {name: item.nama, grade_level: item.tingkat, academic_year_id: item.yearId ?? Number(get().tahun.find(t => t.aktif)?.id), is_active: item.aktif};
    else if ("nip" in item) body = {user_id: previous ? undefined : Number(item.userId), nip: item.nip, subject_ids: item.mapelIds.map(Number)};
    else body = {name: item.nama, nisn: item.nisn, class_id: item.kelasId ? Number(item.kelasId) : null, unassign_class: !item.kelasId};
    try {
      await masterDataService.save(paths[key], previous?.id, {...body, updated_at: version});
      await get().fetchAll(token);
      return true;
    } catch (err) {
      // Data diubah pihak lain: form menampilkan banner, bukan toast (03-04).
      if (isAxiosError(err) && err.response?.data?.code === "STALE_DATA") {
        set({ stale: key });
        return false;
      }
      return mutationError(err, onError);
    }
  },
  remove: async (key, id, onInUse) => {
    const token = useAuthStore.getState().token;
    if (token && !token.startsWith("dummy-token-")) {
      try { await masterDataService.remove(paths[key], id); } catch (err) {
        if (onInUse && isAxiosError(err) && err.response?.data?.code?.endsWith("_IN_USE")) { onInUse(); return false; }
        return mutationError(err);
      }
    }
    set((s) => ({ [key]: (s[key] as { id: string }[]).filter((x) => x.id !== id) }) as Partial<MasterStore>);
    return true;
  },
  refresh: async (key, id) => {
    const token = useAuthStore.getState().token;
    if (get().loadedForToken !== token) void get().fetchAll(token);
    // Tunggu daftar selesai dimuat supaya tidak menimpa detail yang lebih baru.
    if (get().loading) await new Promise<void>((resolve) => {
      const stop = useMaster.subscribe((s) => { if (!s.loading) { stop(); resolve(); } });
    });
    try {
      get().upsert(key, await masterDataService.detail(key, paths[key], id));
    } catch (err) {
      if (!isAxiosError(err) || err.response?.status !== 404) throw err;
      set((s) => ({ [key]: (s[key] as { id: string }[]).filter((x) => x.id !== id) }) as Partial<MasterStore>);
    }
  },
}));

export function useMasterSync() {
  const token = useAuthStore((s) => s.token);
  const loadedForToken = useMaster((s) => s.loadedForToken);
  const fetchAll = useMaster((s) => s.fetchAll);
  useEffect(() => {
    if (loadedForToken !== token) {
      void fetchAll(token);
    }
  }, [token, loadedForToken, fetchAll]);
}

/** Tahun ajaran aktif dari server; kosong selama dimuat, gagal, atau belum ada. */
export function useActiveYear() {
  useMasterSync();
  const token = useAuthStore((s) => s.token);
  return useMaster((s) => (s.loadedForToken === token && !s.failed.includes("tahun") ? s.tahun.find((t) => t.aktif) : undefined));
}

/** Penolakan STALE_DATA untuk form `key`; hilang setelah data dimuat ulang atau form ditinggalkan. */
export function useStale(key: Collection) {
  const clearStale = useMaster((s) => s.clearStale);
  useEffect(() => clearStale, [clearStale]);
  return useMaster((s) => s.stale === key);
}

export const newId = (p: string) => `${p}${Date.now().toString(36)}${Math.floor(Math.random() * 99)}`;
export const kelasNama = (list: Kelas[], id: string | null) => list.find((k) => k.id === id)?.nama ?? "Tanpa Kelas";

export function currentClassId(state: Pick<MasterStore, "kelas" | "siswa">) {
  const {user,token} = useAuthStore.getState();
  if (!token || token.startsWith("dummy-token-")) return KELAS_SAYA_ID;
  const userId = String(user?.id);
  return state.kelas.find(k => k.aktif && k.waliUserId === userId)?.id ??
    state.siswa.find(s => s.userId === userId)?.kelasId ?? "";
}
