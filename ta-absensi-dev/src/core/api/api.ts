import axios, { type AxiosError } from "axios";
import { useAuthStore } from "@/core/store/authStore";
import router from "@/core/routes";
import { REFRESH_MARGIN_MS, refreshSession } from "./refreshSession";
import type { ApiResponse } from "@/features/auth/interface/auth";
import type { RequestConfig } from "@/core/interface/api";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// ---- Request: selalu lampirkan Bearer token ----
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function redirectTo(path: string, state?: Record<string, unknown>) {
  if (window.location.pathname !== path) {
    void router.navigate(path, state ? { state } : undefined);
  }
}

// Halaman Beranda, Manajemen Akun, Manajemen Wali Kelas, Data Master, Jadwal, Absensi Siswa, Kehadiran Guru, Rekap, Migrasi, dan Log Aktivitas menampilkan state gagal + "Coba Lagi" sendiri untuk pembacaan data.
const INLINE_ERROR_PAGES = /^\/(dashboard|manajemen-akun|manajemen-wali-kelas|data-master|kelas|kelas-saya|kelas-diajar|mata-pelajaran|mapel-saya|jadwal|jadwal-mengajar|jadwal-kelas|kegiatan-sekolah|attendance|absensi-siswa|absensi-kelas|peringatan-alpha|permission-letters|unggah-surat|tinjau-izin|izin-sakit|riwayat-absensi|my-attendance|leave-requests|kehadiran-guru|kehadiran|generate-qr|kelola-jurnal|rekap-jurnal|jurnal-mengajar|rekap-terpadu|rekap|rekap-kelas|migrasi|migrasi-tahun-ajaran|riwayat-migrasi|log-aktivitas)(\/|$)/;
// Simpan/hapus dari halaman kelas, jadwal, absensi siswa, dan kehadiran guru menampilkan pesan gagal di tempatnya, supaya isian pengguna tidak hilang.
const INLINE_WRITE_PAGES = /^\/(manajemen-wali-kelas|kelas|kelas-saya|jadwal|kegiatan-sekolah|attendance|absensi-siswa|absensi-kelas|permission-letters|unggah-surat|tinjau-izin|izin-sakit|leave-requests|kehadiran-guru|kehadiran|generate-qr|kelola-jurnal|rekap-jurnal|jurnal-mengajar|rekap-terpadu|rekap|rekap-kelas|migrasi|migrasi-tahun-ajaran)(\/|$)/;
const INLINE_WRITE_URLS = /^\/(classes|schedules|schedule-templates|school-holidays|school-activities|activity-attendances|attendances|leave-requests|permission-letters|teacher-attendance|journals|reports|academic-year-migration)(\/|$)/;

// ---- Response: refresh / logout / error page ----
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiResponse<unknown>>) => {
    if (axios.isCancel(error)) return Promise.reject(error);
    const original = error.config as RequestConfig | undefined;
    const status = error.response?.status;
    const code = error.response?.data?.code;

    // Access token kedaluwarsa → refresh sekali lalu ulangi request asli
    if (
      status === 401 &&
      code === "AUTH_TOKEN_EXPIRED" &&
      original &&
      !original._retry
    ) {
      original._retry = true;

      const result = await refreshSession();
      if (result.status === "ok") {
        original.headers.Authorization = `Bearer ${result.token}`;
        return api(original);
      }
      // Jaringan atau server terganggu: sesi tetap disimpan, halaman menampilkan galatnya.
      if (result.status === "unavailable") return Promise.reject(error);

      // Refresh ditolak → paksa login ulang
      const wasAuthenticated = useAuthStore.getState().isAuthenticated;
      useAuthStore.getState().logout();
      redirectTo("/login", wasAuthenticated ? { sessionExpired: true } : undefined);
      return Promise.reject(error);
    }

    // Sesi dicabut / token tidak sah → paksa login ulang
    if (
      status === 401 &&
      (code === "AUTH_SESSION_REVOKED" || code === "AUTH_UNAUTHORIZED")
    ) {
      const wasAuthenticated = useAuthStore.getState().isAuthenticated;
      useAuthStore.getState().logout();
      redirectTo("/login", wasAuthenticated ? { sessionExpired: true } : undefined);
      return Promise.reject(error);
    }

    // Server mati / gangguan jaringan / 5xx → halaman error
    // Permintaan latar belakang tidak boleh melempar pengguna keluar dari halaman yang sedang dibuka.
    const isBackground = original?.method === "get" && /^\/(notifications|auth\/me$|reports\/export\/\d+$)/.test(original.url ?? "");
    const showsInlineError =
      original?.method === "get"
        ? INLINE_ERROR_PAGES.test(window.location.pathname)
        : INLINE_WRITE_PAGES.test(window.location.pathname) && INLINE_WRITE_URLS.test(original?.url ?? "");
    if (
      !isBackground &&
      !showsInlineError &&
      (!error.response || (status ?? 0) >= 500)
    ) {
      // Gagal koneksi (server mati) → simpan halaman terakhir agar bisa
      // dikembalikan otomatis oleh ErrorPage setelah server hidup lagi.
      const currentPath = window.location.pathname + window.location.search;
      if (!error.response && !currentPath.startsWith("/error/")) {
        sessionStorage.setItem("error:returnTo", currentPath);
      }
      redirectTo(status === 503 ? "/error/503" : "/error/500");
    }

    return Promise.reject(error);
  },
);


// ---- Refresh proaktif: jadwalkan refresh 60 detik sebelum access token habis ----
// Interceptor 401 di atas tetap menjadi fallback bila jadwal ini meleset.
let refreshTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleProactiveRefresh() {
  if (refreshTimer) {
    clearTimeout(refreshTimer);
    refreshTimer = null;
  }

  const { token, refreshToken, expiresAt } = useAuthStore.getState();
  if (!token || !refreshToken || !expiresAt) return;

  const delay = Math.max(expiresAt - Date.now() - REFRESH_MARGIN_MS, 0);
  refreshTimer = setTimeout(async () => {
    const result = await refreshSession();
    // Token ditolak (sesi kedaluwarsa/dicabut) → paksa login ulang
    if (result.status === "rejected") {
      const wasAuthenticated = useAuthStore.getState().isAuthenticated;
      useAuthStore.getState().logout();
      redirectTo("/login", wasAuthenticated ? { sessionExpired: true } : undefined);
    }
  }, delay);
}

// Jadwalkan ulang tiap access token / expiresAt berubah (login, refresh, logout)
useAuthStore.subscribe((state, prev) => {
  if (state.token !== prev.token || state.expiresAt !== prev.expiresAt) {
    scheduleProactiveRefresh();
  }
});
scheduleProactiveRefresh(); // saat modul dimuat (store sudah ter-hydrate dari localStorage)

export default api;
