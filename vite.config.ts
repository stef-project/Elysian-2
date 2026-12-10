import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    outDir: "dist",
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        afterSurgery: path.resolve(
          __dirname,
          "lymphatic-drainage-after-surgery/index.html"
        ),
        cavitation: path.resolve(
          __dirname,
          "cavitation-body-contouring-london/index.html"
        ),
        chelsea: path.resolve(__dirname, "chelsea/index.html"),
        prenatal: path.resolve(
          __dirname,
          "prenatal-postnatal-massage-london/index.html"
        ),
      },
    },
  },
});
