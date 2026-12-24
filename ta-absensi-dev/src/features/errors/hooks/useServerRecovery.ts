import { useEffect, useState } from "react";

const RETURN_KEY = "error:returnTo";
const POLL_MS = 3_000;
const TIMEOUT_MS = 4_000;

// Endpoint status backend: GET /api/status (di luar prefix /api/v1)
const STATUS_URL = import.meta.env.VITE_API_URL.replace(/\/v1\/?$/, "/status");

export function useServerRecovery(enabled: boolean) {
  const [armed] = useState(
    () => enabled && !!sessionStorage.getItem(RETURN_KEY),
  );

  useEffect(() => {
    if (!armed) return;

    let stopped = false;

    const check = async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
      try {
        const res = await fetch(STATUS_URL, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (stopped || !res.ok) return;
        const returnTo = sessionStorage.getItem(RETURN_KEY);
        sessionStorage.removeItem(RETURN_KEY);
        window.location.replace(returnTo ?? "/");
      } catch {
        // Server masih mati → coba lagi pada interval berikutnya.
      } finally {
        clearTimeout(timer);
      }
    };

    void check();
    const id = setInterval(() => void check(), POLL_MS);

    return () => {
      stopped = true;
      clearInterval(id);
    };
  }, [armed]);

  return armed;
}
