// A jornada cinematográfica do hero — substitui o antigo mosaico estático
// de 3 vídeos e a seção Processo separada (ver docs/pendencias.md e
// marca/design-system/05-motion.md).
// Frames de corte-cana/moenda/resfriamento extraídos por
// site/scripts/extract-frames.mjs a partir de midia/videos/originais/*.mp4
// — ordem segue o processo: corte da cana → moenda → bica e repouso
// (resfriamento). A destilação tem seção própria: ver data/alambique.ts.
// Layout fixo em desktop: frames sempre à esquerda, texto sempre à direita
// (ver Jornada.tsx) — não alterna mais lado a cada trecho.

export type BeatVideo = {
  chave: "corte-cana" | "moenda" | "resfriamento";
  numero: string;
  eyebrow: string;
  titulo: string;
  corpo: string;
  frameCount: number;
  /** celular: parte da foto que aparece no recorte, de 0 (topo) a 1 (base) */
  foco: number;
  /** quanto de rolagem o trecho ocupa, em vh */
  rolagem: number;
};

export const jornada: BeatVideo[] = [
  {
    chave: "corte-cana",
    numero: "01",
    eyebrow: "Culturas próprias de cana",
    titulo: "Do corte à fermentação, tudo artesanal",
    corpo:
      "Plantada e colhida na Fazenda Cêrco, sem defensivos agrícolas. A garapa fermenta em dornas abertas, sem aditivos — antes de qualquer coisa acontecer no alambique.",
    // só ~1.7s de filmagem aproveitável (câmera vira pro céu depois) — ver
    // docs/shot-list.md. Por isso menos frames que moenda/resfriamento.
    frameCount: 14,
    foco: 0.4,
    rolagem: 28,
  },
  {
    chave: "moenda",
    numero: "02",
    eyebrow: "Moenda",
    titulo: "A cana é moída na hora",
    corpo: "Extraindo o caldo — a garapa — no mesmo dia do corte.",
    frameCount: 79,
    foco: 0.6,
    rolagem: 118,
  },
  {
    chave: "resfriamento",
    numero: "03",
    eyebrow: "Bica e repouso",
    titulo: "Filtrada e posta para descansar",
    corpo: "Antes do envase, a cachaça sai pela bica e esfria em repouso.",
    frameCount: 96,
    foco: 0.15,
    rolagem: 127,
  },
];

/** Rolagem total da jornada, em vh (sem contar a tela fixa). */
export const rolagemTotal = jornada.reduce((soma, b) => soma + b.rolagem, 0);

let acumulado = 0;
/** Trechos com o progresso global [0-1] em que cada um começa e termina. */
export const trechos = jornada.map((beat) => {
  const entra = acumulado / rolagemTotal;
  acumulado += beat.rolagem;
  return { beat, entra, sai: acumulado / rolagemTotal };
});
