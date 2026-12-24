import { create } from "zustand";
import { persist } from "zustand/middleware";
import { hasDummy } from "../dummyFlags";
import type { AuthState } from "../interface/authState";

const STORAGE_KEY = "e-absensi-auth"; // key di localStorage

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      refreshToken: null,
      expiresAt: null,
      isAuthenticated: false,

      setAuth: (user, token, refreshToken, expiresIn) => {
        set({
          user,
          token,
          refreshToken,
          expiresAt: expiresIn ? Date.now() + expiresIn * 1000 : null,
          isAuthenticated: true,
        });
      },

      logout: () => {
        set({
          user: null,
          token: null,
          refreshToken: null,
          expiresAt: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        expiresAt: state.expiresAt,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);

// Login akun contoh yang tersimpan tidak berlaku lagi setelah folder dummy dihapus.
if (!hasDummy && useAuthStore.getState().token?.startsWith("dummy-token-")) useAuthStore.getState().logout();

// Satu browser = satu akun: masuk, keluar, atau ganti akun di tab lain langsung berlaku di tab ini.
// Token baru untuk akun yang sama tidak disalin di sini supaya isian form tidak hilang; refreshSession mengambilnya saat perlu.
window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY) return;
  const before = useAuthStore.getState().user?.id;
  const after = JSON.parse(event.newValue ?? "null")?.state?.user?.id;
  if (before === after) return;
  if (!after) useAuthStore.getState().logout();
  else if (before) window.location.replace("/dashboard");
  else void useAuthStore.persist.rehydrate();
});
