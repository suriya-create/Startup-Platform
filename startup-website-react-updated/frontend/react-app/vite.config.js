import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command }) => ({
  // Only the production build needs the GitHub Pages project-site subpath.
  // "npm run dev" keeps serving from root so localhost:5173 works unchanged.
  base: command === "build" ? "/Startup-Platform/" : "/",
  plugins: [react()],
  server: {
    port: 5173,
  },
}));
