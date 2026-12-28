// Sincroniza mídia da biblioteca-mestre (midia/, marca/) para site/public/,
// copiando SÓ o que a landing page realmente usa. midia/ e marca/ continuam
// sendo a fonte da verdade — nunca editar os arquivos dentro de public/.
//
// Sem ffmpeg instalado nesta máquina: vídeos e fotos são copiados como estão
// (já são pequenos o bastante para web). Se ffmpeg for instalado depois,
// este script é o lugar certo para acrescentar compressão/WebM.
import { copyFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const raiz = resolve(__dirname, "..", ".."); // pasta do cliente
const site = resolve(__dirname, "..");

// O repositório Git deste projeto cobre só site/ — midia/ e marca/ vivem um
// nível acima, fora do controle de versão. Num checkout "solto" (CI do
// GitHub Pages, ou alguém clonando só o repositório site/), essa pasta
// simplesmente não existe: nesse caso os arquivos em public/ e
// src/styles/tokens.css já foram sincronizados e commitados antes do push,
// então não há nada a fazer aqui — sair sem erro.
if (!existsSync(resolve(raiz, "midia")) || !existsSync(resolve(raiz, "marca"))) {
  console.log(
    "midia:sync — pasta do cliente (midia/, marca/) não encontrada; usando os arquivos já sincronizados em public/."
  );
  process.exit(0);
}

const arquivos = [
  // fotos de processo usadas na timeline
  ["midia/fotos/processo/moenda-bagaco-01.jpg", "public/midia/fotos/processo/moenda-bagaco-01.jpg"],
  ["midia/fotos/processo/dorna-fermentacao-01.jpg", "public/midia/fotos/processo/dorna-fermentacao-01.jpg"],
  ["midia/fotos/processo/alambique-cobre-01.jpg", "public/midia/fotos/processo/alambique-cobre-01.jpg"],
  ["midia/fotos/processo/destilacao-01.jpg", "public/midia/fotos/processo/destilacao-01.jpg"],
  ["midia/fotos/processo/resfriamento-01.jpg", "public/midia/fotos/processo/resfriamento-01.jpg"],
  ["midia/fotos/processo/bica-filtragem-01.jpg", "public/midia/fotos/processo/bica-filtragem-01.jpg"],
  // foto de produto (rapadura) — recategorizada em 2026-08-15, era rotulada
  // "destilacao" por engano (ver comentário em src/data/jornada.ts)
  ["midia/fotos/processo/rapadura-formas-01.jpg", "public/midia/fotos/processo/rapadura-formas-01.jpg"],
  // açúcar secando ao sol — recorte da foto enviada pelo Tiago em 2026-12-28 (Instagram)
  ["midia/fotos/produtos/acucar-secagem.webp", "public/midia/fotos/produtos/acucar-secagem.webp"],
  // fotos de boi/carro de boi usadas na seção Lugar
  ["midia/fotos/processo/carro-de-boi-cana-01.jpg", "public/midia/fotos/processo/carro-de-boi-cana-01.jpg"],
  ["midia/fotos/lugar/carroca-antiga-01.jpg", "public/midia/fotos/lugar/carroca-antiga-01.jpg"],
  // pessoas
  ["midia/fotos/pessoas/paulinho-moenda-01.jpg", "public/midia/fotos/pessoas/paulinho-moenda-01.jpg"],
  ["midia/fotos/pessoas/paulinho-retrato-bois-01.jpg", "public/midia/fotos/pessoas/paulinho-retrato-bois-01.jpg"],
  // seção Instagram — cortes quadrados leves (600 px) das fotos da fazenda
  ...["cana-cortada", "moenda", "caldo", "dorna", "tacho", "rapadura"].map((n) => [
    `midia/fotos/instagram/${n}.webp`,
    `public/midia/fotos/instagram/${n}.webp`,
  ]),
  // vídeos do hero (posters usam as fotos de processo acima) — "destilacao"
  // não sincroniza mais vídeo, só as 2 fotos já extraídas em public/frames/
  ["midia/videos/originais/moenda.mp4", "public/midia/videos/moenda.mp4"],
  ["midia/videos/originais/resfriamento.mp4", "public/midia/videos/resfriamento.mp4"],
  // rótulos, usados como arte nos cartões de produto até termos foto de garrafa
  ["marca/rotulos/rotulo-bananinha.jpg", "public/marca/rotulo-bananinha.jpg"],
  ["marca/rotulos/rotulo-brejeira.jpg", "public/marca/rotulo-brejeira.jpg"],
  ["marca/rotulos/rotulo-umburana.jpg", "public/marca/rotulo-umburana.jpg"],
  ["marca/rotulos/rotulo-capim-santo.jpg", "public/marca/rotulo-capim-santo.jpg"],
  // logo aprovada em 2026-12-28 (versões geradas por marca/logo/final/gerar_versoes.py)
  ["marca/logo/final/logo.webp", "public/marca/logo.webp"],
  ["marca/logo/final/logo-pequena.webp", "public/marca/logo-pequena.webp"],
  ["marca/logo/final/compartilhar.jpg", "public/compartilhar.jpg"],
  ["marca/logo/final/favicon.png", "public/favicon.png"],
  ["marca/logo/final/apple-touch-icon.png", "public/apple-touch-icon.png"],
  // logo da NeuroLab, usada só no crédito "Desenvolvido por" no rodapé
  ["marca/logo/neurolab/logo-neurolab.png", "public/marca/logo-neurolab.png"],
  // tokens do design system — fonte da verdade fica em marca/design-system/
  ["marca/design-system/tokens/tokens.css", "src/styles/tokens.css"],
  ["marca/design-system/tokens/tokens.json", "src/styles/tokens.json"],
];

let ok = 0;
let faltou = [];

for (const [origemRel, destinoRel] of arquivos) {
  const origem = resolve(raiz, origemRel);
  const destino = resolve(site, destinoRel);
  if (!existsSync(origem)) {
    faltou.push(origemRel);
    continue;
  }
  mkdirSync(dirname(destino), { recursive: true });
  copyFileSync(origem, destino);
  ok++;
}

console.log(`midia:sync — ${ok}/${arquivos.length} arquivos sincronizados`);
if (faltou.length) {
  console.warn("Não encontrados (verifique midia/ e marca/):");
  for (const f of faltou) console.warn(`  - ${f}`);
  process.exitCode = 1;
}
