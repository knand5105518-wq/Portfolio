import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const API_TARGET = process.env.VITE_PROXY_TARGET || "http://localhost:5000";

// The React plugin gives us Fast Refresh in dev; the proxy lets the frontend
// call the API as a same-origin "/api/..." path, so no URL is hardcoded and
// CORS never comes into play during development. "/uploads" is proxied too so
// the profile photo, project images and resume uploaded from the Admin
// Dashboard load straight from the backend.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": { target: API_TARGET, changeOrigin: true },
      "/uploads": { target: API_TARGET, changeOrigin: true },
    },
  },
  build: {
    outDir: "dist",
    sourcemap: false,
  },
});
