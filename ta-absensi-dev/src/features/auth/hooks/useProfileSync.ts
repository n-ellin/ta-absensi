import { useEffect } from "react";
import { useAuthStore } from "@/core/store/authStore";
import { AuthServices } from "../services/authService";

/** Samakan nama, foto, dan peran dengan server saat aplikasi dibuka atau tab kembali aktif. */
export function useProfileSync() {
  useEffect(() => {
    const sync = async () => {
      const { token } = useAuthStore.getState();
      if (document.hidden || !token || token.startsWith("dummy-token-")) return;
      try {
        const { data } = await AuthServices.me();
        // Pakai token terbaru dari tab lain supaya tidak tertimpa token lama.
        await useAuthStore.persist.rehydrate();
        const { user } = useAuthStore.getState();
        if (data && user?.id === data.id && JSON.stringify(user) !== JSON.stringify(data))
          useAuthStore.setState({ user: data });
      } catch {
        // Profil lama tetap dipakai; sesi yang dicabut sudah ditangani interceptor.
      }
    };
    void sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
}
