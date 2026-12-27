import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/Toast";
import { useAuthStore } from "@/core/store/authStore";
import { AuthServices } from "../services/authService";

export function useLogout() {
  const navigate = useNavigate();
  const token = useAuthStore((s) => s.token);
  const clearAuth = useAuthStore((s) => s.logout);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const finish = () => {
    clearAuth();
    navigate("/login", { replace: true });
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      // Tab lain mungkin sudah memperbarui token.
      await useAuthStore.persist.rehydrate();
      const { refreshToken } = useAuthStore.getState();
      if (token && refreshToken) {
        await AuthServices.logout({ refresh_token: refreshToken });
      }
    } catch {
      // Token mungkin sudah tidak valid — sesi lokal tetap dibersihkan
    } finally {
      finish();
    }
  };

  const handleLogoutAll = async () => {
    setIsLoggingOut(true);
    try {
      if (token && !token.startsWith("dummy-token-")) await AuthServices.logoutAll();
      finish();
    } catch {
      // Tetap masuk: perangkat lain belum keluar, jadi pengguna harus tahu dan bisa mencoba lagi.
      useToast.getState().show("Gagal keluar dari semua perangkat. Periksa koneksi Anda, lalu coba lagi.", "danger");
      setIsLoggingOut(false);
    }
  };

  return { handleLogout, handleLogoutAll, isLoggingOut };
}
