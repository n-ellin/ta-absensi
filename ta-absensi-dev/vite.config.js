import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { readFileSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";

export default defineConfig(async ({ command }) => {
  const plugins = [react(), tailwindcss()];
  let https;
  if (command === "serve" && process.env.NO_HTTPS !== "true") {
    const packageName = "@vitejs/plugin-basic-ssl";
    try {
      const { default: basicSsl } = await import(packageName);
      plugins.push(basicSsl());
    } catch (error) {
      if (error.code !== "ERR_MODULE_NOT_FOUND") throw error;
      // Sertifikat lokal sementara ketika registry npm tidak dapat diakses.
      https = {
        key: readFileSync("node_modules/.local-https/key.pem"),
        cert: readFileSync("node_modules/.local-https/cert.pem"),
      };
    }
  }
  return {
    plugins,
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    server: {
      host: true,
      https,
      allowedHosts: ["b4952a19215376.app.lhr.life"],
    },
  };
});
