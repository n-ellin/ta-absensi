import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    allowedHosts: ["b4952a19215376.app.lhr.life"],
    // Host asli harus diteruskan (changeOrigin false), kalau tidak CORS backend menolak login dari HP.
    proxy: {
      "/api": { target: "http://localhost:8080", changeOrigin: false },
      "/uploads": { target: "http://localhost:8080", changeOrigin: false },
    },
  },
});
