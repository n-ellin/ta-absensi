import { useEffect, useState } from "react";

const RETURN_KEY = "error:returnTo";
const TIMEOUT_MS = 4_000;

// Endpoint status backend: GET /api/status (di luar prefix /api/v1)
const STATUS_URL = import.meta.env.VITE_API_URL.replace(/\/v1\/?$/, "/status");

function isManualReload(): boolean {
  const nav = performance.getEntriesByType("navigation")[0] as
    | PerformanceNavigationTiming
    | undefined;
  return nav?.type === "reload";
}

export function useServerRecovery(enabled: boolean) {
  const [checking, setChecking] = useState(
    () => enabled && !!sessionStorage.getItem(RETURN_KEY) && isManualReload(),
  );

  useEffect(() => {
    if (!checking) return;

    let stopped = false;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    const check = async () => {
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
        // Server masih mati → tunggu reload manual berikutnya.
      } finally {
        clearTimeout(timer);
        if (!stopped) setChecking(false);
      }
    };

    void check();

    return () => {
      stopped = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, [checking]);

  return checking;
}
