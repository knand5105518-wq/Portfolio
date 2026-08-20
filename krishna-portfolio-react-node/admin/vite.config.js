import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const API_TARGET =
  process.env.VITE_PROXY_TARGET || "http://localhost:5000";

export default defineConfig({
  plugins: [react()],

  // Admin is deployed as a separate Render Static Site
  base: "/",

  server: {
    port: 5174,

    proxy: {
      "/api": {
        target: API_TARGET,
        changeOrigin: true,
      },

      "/uploads": {
        target: API_TARGET,
        changeOrigin: true,
      },
    },
  },

  build: {
    outDir: "dist",
    sourcemap: false,
  },
});