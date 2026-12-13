import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development the website (port 5173) talks to the server (port 3000) through this proxy.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://localhost:3000",
      "/uploads": "http://localhost:3000",
    },
  },
  preview: {
    proxy: {
      "/api": "http://localhost:3000",
      "/uploads": "http://localhost:3000",
    },
  },
});
