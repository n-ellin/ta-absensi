import { useEffect, useRef, useState } from "react";
import { useAuthStore } from "@/core/store/authStore";
import { refreshSession } from "@/core/api/refreshSession";
import type { BootstrapStatus } from "../interface/hooks";

export const SESSION_EXPIRED_STORAGE_KEY = "e-absensi-session-expired";

// Single-flight: StrictMode/dev remount tidak boleh memicu refresh ganda,
// dan proteksi terhadap race beberapa komponen memakai hook ini.
let bootstrapPromise: Promise<void> | null = null;

function runBootstrap(): Promise<void> {
  if (bootstrapPromise) return bootstrapPromise;

  bootstrapPromise = (async () => {
    const { refreshToken } = useAuthStore.getState();
    if (!refreshToken) return;

    const { status } = await refreshSession();
    // Jaringan mati atau server terganggu tidak mengakhiri sesi.
    if (status === "rejected") {
      sessionStorage.setItem(SESSION_EXPIRED_STORAGE_KEY, "1");
      useAuthStore.getState().logout();
    }
  })();

  return bootstrapPromise;
}

// useSessionBootstrap memvalidasi sesi tersimpan ke server SEBELUM app render.
export function useSessionBootstrap(): BootstrapStatus {
  const [status, setStatus] = useState<BootstrapStatus>("checking");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    void runBootstrap().then(() => setStatus("ready"));
  }, []);

  return status;
}
