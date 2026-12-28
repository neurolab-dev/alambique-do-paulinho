import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import type { Config } from "tailwindcss";

// Única fonte da verdade: marca/design-system/tokens/tokens.json.
// Lido da cópia que "npm run midia:sync" traz para src/styles/, porque marca/
// não vai para o repositório (o build do GitHub Pages não a enxerga).
// Nunca duplicar um valor de cor/tipografia/espaçamento aqui — só ler.
const __dirname = dirname(fileURLToPath(import.meta.url));
const tokensPath = resolve(__dirname, "./src/styles/tokens.json");
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const tokens: any = JSON.parse(readFileSync(tokensPath, "utf-8"));

const primitivo = tokens.cor.primitivo;

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "media",
  theme: {
    screens: {
      sm: tokens.ponto_de_quebra.sm,
      md: tokens.ponto_de_quebra.md,
      lg: tokens.ponto_de_quebra.lg,
      xl: tokens.ponto_de_quebra.xl,
    },
    extend: {
      colors: {
        // primitivos — não mudam entre temas, valor literal direto do token
        verde: primitivo.verde,
        terra: primitivo.terra,
        cobre: primitivo.cobre,
        garapa: primitivo.garapa,
        palha: primitivo.palha,
        carvao: primitivo.carvao,
        whatsapp: primitivo.whatsapp,
        // semânticos — sempre via CSS var, para trocar sozinhos com o tema
        fundo: "var(--fundo)",
        "fundo-alt": "var(--fundo-alt)",
        "fundo-inverso": "var(--fundo-inverso)",
        superficie: "var(--superficie)",
        texto: "var(--texto)",
        "texto-suave": "var(--texto-suave)",
        "texto-inverso": "var(--texto-inverso)",
        borda: "var(--borda)",
        "borda-forte": "var(--borda-forte)",
        marca: "var(--marca)",
        "marca-forte": "var(--marca-forte)",
        acento: "var(--acento)",
        "acento-brilho": "var(--acento-brilho)",
        anel: "var(--anel)",
      },
      fontFamily: {
        display: tokens.tipografia.fonte.display.split(", "),
        corpo: tokens.tipografia.fonte.corpo.split(", "),
        dado: tokens.tipografia.fonte.dado.split(", "),
      },
      fontSize: tokens.tipografia.escala,
      spacing: Object.fromEntries(
        Object.entries(tokens.espaco as Record<string, string>).map(
          ([k, v]): [string, string] => [`e${k}`, v]
        )
      ),
      borderRadius: {
        sm: tokens.raio.sm,
        md: tokens.raio.md,
        lg: tokens.raio.lg,
        oval: tokens.raio.oval,
      },
      maxWidth: {
        conteudo: tokens.largura.conteudo,
      },
      transitionTimingFunction: {
        marca: tokens.motion.curva,
      },
      transitionDuration: {
        rapida: tokens.motion.duracao.rapida.replace("ms", ""),
        media: tokens.motion.duracao.media.replace("ms", ""),
        lenta: tokens.motion.duracao.lenta.replace("ms", ""),
      },
    },
  },
  plugins: [],
} satisfies Config;
