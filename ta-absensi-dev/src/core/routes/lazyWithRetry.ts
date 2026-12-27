import { lazy } from "react";

const lazyWithRetry = (importFn: () => Promise<any>) =>
  lazy(() =>
    importFn().catch((err: Error) => {
      const isChunkError =
        err?.message?.includes("Failed to fetch") ||
        err?.message?.includes("Loading chunk") ||
        err?.message?.includes("dynamically imported module");

      // Jeda 10 detik mencegah muat ulang berulang bila berkasnya memang rusak.
      if (isChunkError && Date.now() - Number(sessionStorage.getItem("chunk_reloaded")) > 10_000) {
        sessionStorage.setItem("chunk_reloaded", String(Date.now()));
        window.location.reload();
        return new Promise<never>(() => {}); // tetap di tampilan memuat, bukan 500 sekejap
      }

      throw err;
    }),
  );

export default lazyWithRetry;
