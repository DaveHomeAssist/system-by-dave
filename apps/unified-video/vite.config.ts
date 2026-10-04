import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  root: resolve(__dirname),
  base: "/video/",
  plugins: [react()],
  build: {
    outDir: resolve(__dirname, "../../video"),
    emptyOutDir: true,
    rollupOptions: {
      output: {
        entryFileNames: "assets/unified-video.js",
        chunkFileNames: "assets/unified-video-[name].js",
        assetFileNames: (asset) => asset.name?.endsWith(".css") ? "assets/unified-video.css" : "assets/[name][extname]",
      },
    },
  },
});
