import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Nome do repositório no GitHub Pages. Se o site for publicado num domínio
// próprio (CNAME), troque para "/". Ver docs/pendencias.md — hospedagem
// ainda não confirmada definitivamente.
const REPO_NAME = "alambique-do-paulinho";

export default defineConfig(({ command }) => ({
  base: command === "build" ? `/${REPO_NAME}/` : "/",
  plugins: [react()],
  resolve: {
    alias: {
      "@": "/src",
    },
  },
}));
