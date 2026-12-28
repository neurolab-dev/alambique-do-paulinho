// Extrai frames webp dos vídeos do processo para o mosaico de scroll do
// CinematicHero (skill video-to-website, adaptada para dentro do React).
// Roda só localmente (precisa de ffmpeg) — os frames resultantes são
// commitados em site/public/frames/, não gerados no CI do GitHub Pages.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const raiz = resolve(__dirname, "..", "..");
const videosDir = resolve(raiz, "midia/videos/originais");
const outDir = resolve(__dirname, "..", "public/frames");

// Caminho direto do ffmpeg instalado via winget nesta máquina — evita
// depender do PATH persistente (que exige reiniciar o shell após instalar).
const FFMPEG_CANDIDATOS = [
  "ffmpeg",
  resolve(
    process.env.LOCALAPPDATA ?? "",
    "Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0-full_build/bin/ffmpeg.exe"
  ),
];

function encontrarFfmpeg() {
  for (const candidato of FFMPEG_CANDIDATOS) {
    try {
      execFileSync(candidato, ["-version"], { stdio: "ignore" });
      return candidato;
    } catch {
      // tenta o próximo
    }
  }
  throw new Error("ffmpeg não encontrado. Instale com: winget install Gyan.FFmpeg");
}

const ffmpeg = encontrarFfmpeg();

// ~8fps é de sobra para scrubbing controlado por scroll (o usuário nunca
// rola tão rápido quanto 30fps de vídeo real) — o orçamento total fica
// nos 150-300 frames recomendados pela skill, mesmo somando os 3 vídeos.
// Largura limitada a 480px: o canvas nunca exibe isso em tela cheia (é
// conteúdo vertical dentro de uma composição landscape), então não há
// ganho visual em manter a resolução nativa de 576px.
// "destilacao" não entra aqui: não existe vídeo real de destilação (o antigo
// destilacao.mp4 era, na verdade, rapadura sendo cozida — renomeado para
// rapadura.mp4 em 2026-08-15). O trecho "destilação" da Jornada usa só 2
// fotos reais do alambique de cobre (site/public/frames/destilacao/), geradas
// manualmente a partir de midia/fotos/processo/{alambique-cobre-01,destilacao-01}.jpg
// — não regenerar essa pasta rodando este script.
const VIDEOS = [
  { nome: "moenda", fps: 8 },
  { nome: "resfriamento", fps: 8 },
  // corte-cana.mp4 tem 11s, mas só ~1.7s aproveitáveis antes da câmera
  // virar pro céu (ver docs/shot-list.md) — por isso o trim. Preenche o
  // beat 01 da Jornada (corte da cana), que antes era só texto sem vídeo.
  { nome: "corte-cana", fps: 8, trim: 1.7 },
];
const LARGURA_MAX = 540;
const QUALIDADE = 76;

if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

// Filtro opcional por nome via argv — útil pra regenerar só um vídeo sem
// mexer nas pastas dos outros (ex.: quando o dev server está com watch
// aberto e trava rmSync nas pastas que não mudaram).
const filtro = process.argv.slice(2);
const videosAlvo = filtro.length ? VIDEOS.filter((v) => filtro.includes(v.nome)) : VIDEOS;

for (const { nome, fps, trim } of videosAlvo) {
  const src = resolve(videosDir, `${nome}.mp4`);
  const dest = resolve(outDir, nome);
  if (!existsSync(src)) {
    console.warn(`AVISO: ${src} não encontrado, pulando.`);
    continue;
  }
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });

  console.log(`Extraindo ${nome} @ ${fps}fps, largura ${LARGURA_MAX}px${trim ? `, trim ${trim}s` : ""}...`);
  const args = ["-y", "-i", src];
  if (trim) args.push("-t", String(trim));
  args.push(
    "-vf", `fps=${fps},scale=${LARGURA_MAX}:-1`,
    "-c:v", "libwebp",
    "-quality", String(QUALIDADE),
    resolve(dest, "frame_%04d.webp"),
  );
  execFileSync(ffmpeg, args, { stdio: "inherit" });

  const n = readdirSync(dest).length;
  console.log(`  -> ${n} frames em public/frames/${nome}/`);
}

console.log("\nExtração concluída.");
