// Server FE untuk HP (uji.ps1 -HP): HTTPS (syarat kamera) dan proxy ke backend uji.
import { defineConfig, mergeConfig } from "vite";
import { readFileSync } from "node:fs";
import base from "../../vite.config.js";

const file = (name) => readFileSync(new URL(name, import.meta.url));
const target = "http://127.0.0.1:8081";

export default defineConfig(
  mergeConfig(base, {
    cacheDir: "node_modules/.vite-uji",
    server: {
      port: 5174,
      strictPort: true,
      https: { key: file("./key.pem"), cert: file("./cert.pem") },
      proxy: { "/api": { target }, "/uploads": { target } },
    },
  }),
);
