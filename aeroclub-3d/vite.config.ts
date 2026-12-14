import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  build: {
    target: "es2022",
    outDir: "dist",
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
  },
  server: { host: "0.0.0.0", port: 5174 },
  preview: { host: "0.0.0.0", port: 4174 },
});
