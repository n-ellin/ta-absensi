import axios from "axios";
import { useAuthStore } from "@/core/store/authStore";
import type { ApiResponse, AuthData } from "@/features/auth/interface/auth";

/** "rejected" = token ditolak server; "unavailable" = jaringan atau server terganggu, sesi tetap disimpan. */
export type RefreshResult =
  | { status: "ok"; token: string }
  | { status: "rejected" }
  | { status: "unavailable" };

/** Sisa umur access token saat refresh proaktif dijalankan. */
export const REFRESH_MARGIN_MS = 60_000;

/** Token yang sudah diperbarui tab lain, dibaca dari localStorage. */
async function adoptFromOtherTab(before: string | null): Promise<string | null> {
  await useAuthStore.persist.rehydrate();
  const { token, expiresAt } = useAuthStore.getState();
  const fresh = !expiresAt || expiresAt > Date.now() + REFRESH_MARGIN_MS;
  return token && token !== before && fresh ? token : null;
}

async function rotate(before: string | null): Promise<RefreshResult> {
  const adopted = await adoptFromOtherTab(before);
  if (adopted) return { status: "ok", token: adopted };

  const { token: current, refreshToken } = useAuthStore.getState();
  if (!refreshToken) return { status: "rejected" };

  try {
    const { data } = await axios.post<ApiResponse<AuthData>>(
      `${import.meta.env.VITE_API_URL}/auth/refresh`,
      { refresh_token: refreshToken },
      { timeout: 15_000 },
    );
    if (!data.success || !data.data) return { status: "unavailable" };
    const { user, access_token, refresh_token, expires_in } = data.data;
    useAuthStore.getState().setAuth(user, access_token, refresh_token, expires_in);
    return { status: "ok", token: access_token };
  } catch (error) {
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    if (status !== 400 && status !== 401 && status !== 403) return { status: "unavailable" };
    // Tanpa Web Locks (HTTP biasa di HP), tab lain bisa mendahului.
    const late = await adoptFromOtherTab(current);
    return late ? { status: "ok", token: late } : { status: "rejected" };
  }
}

let inFlight: Promise<RefreshResult> | null = null;

/** Perbarui token sesi. Satu permintaan per tab, dan antar tab bergiliran lewat Web Locks. */
export function refreshSession(): Promise<RefreshResult> {
  if (!inFlight) {
    const before = useAuthStore.getState().token;
    const run = async (): Promise<RefreshResult> =>
      navigator.locks
        ? await navigator.locks.request("e-absensi-refresh", () => rotate(before))
        : rotate(before);
    inFlight = run().finally(() => {
      inFlight = null;
    });
  }
  return inFlight;
}
