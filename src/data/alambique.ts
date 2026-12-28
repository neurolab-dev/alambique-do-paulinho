// Seção do alambique: gira, se abre e se espalha em três peças conforme a
// rolagem (Alambique.tsx) e, em seguida, o esquema da destilação
// (EsquemaDestilacao.tsx).
//
// O giro usa 89 frames transparentes feitos a partir das fotos reais da
// miniatura de cobre (não é filmagem). As peças soltas são recortes das
// próprias fotos, em resolução maior que a do giro. Origem e scripts em
// prototipos/alambique-v2/ (fora do Git).

export type ChavePeca = "caldeira" | "capacete" | "alonga";

/** Quanto de rolagem a cena ocupa, em vh (sem contar a tela fixa). */
export const ROLAGEM_ALAMBIQUE = 560;

export const GIRO = { chave: "destilacao", frameCount: 89 };

/** Momentos da cena, em fração [0-1] da rolagem. */
export const TEMPO = {
  fimDoGiro: 0.3,
  explodiu: 0.43,
  fimDaExplosao: 0.53,
  caldeira: 0.58,
  capacete: 0.7,
  alonga: 0.82,
  montado: 0.94,
};

export type TextoCena = {
  id: string;
  eyebrow: string;
  titulo: string;
  corpo: string;
  entra: number;
  sai: number;
};

// TODO(placeholder): Paulinho confirmar os textos das peças e das etapas — ver docs/pendencias.md
export const textosCena: TextoCena[] = [
  {
    id: "abertura",
    eyebrow: "O alambique",
    titulo: "Onde a cana vira cachaça",
    corpo: "Feito de cobre. Role a página para ver o alambique girar e se abrir, peça por peça.",
    entra: 0,
    sai: 0.13,
  },
  {
    id: "partes",
    eyebrow: "O alambique",
    titulo: "Três peças, um só caminho",
    corpo: "O caldo ferve embaixo, o vapor sobe, esfria no cobre e sai como cachaça.",
    entra: 0.13,
    sai: 0.32,
  },
  {
    id: "caldeira",
    eyebrow: "Peça 1 de 3",
    titulo: "Caldeira",
    corpo:
      "Guarda o caldo de cana fermentado sobre o fogo. Com a fervura, parte do líquido vira vapor, rico em álcool, e sobe pelo pescoço.",
    entra: 0.565,
    sai: 0.65,
  },
  {
    id: "capacete",
    eyebrow: "Peça 2 de 3",
    titulo: "Capacete",
    corpo:
      "Recebe o vapor quente por dentro e a água fria por cima. A água tira o calor, o vapor esfria no cobre e volta a ser líquido.",
    entra: 0.69,
    sai: 0.77,
  },
  {
    id: "alonga",
    eyebrow: "Peça 3 de 3",
    titulo: "Alonga",
    corpo: "É a saída do capacete. Por ela escorre a cachaça recém-destilada, até ser recolhida.",
    entra: 0.81,
    sai: 0.88,
  },
  {
    id: "montado",
    eyebrow: "O alambique",
    titulo: "Tudo no lugar, é hora de destilar",
    corpo: "Veja a seguir o que acontece lá dentro, do fogo ao copo.",
    entra: 0.925,
    sai: 1,
  },
];

export const pecas: Array<{ chave: ChavePeca; nome: string; resumo: string }> = [
  { chave: "caldeira", nome: "Caldeira", resumo: "Ferve o caldo fermentado" },
  { chave: "alonga", nome: "Alonga", resumo: "Leva a cachaça para fora" },
  { chave: "capacete", nome: "Capacete", resumo: "Esfria o vapor" },
];

export const esquema = {
  eyebrow: "A destilação",
  titulo: "Do fogo ao copo, em cinco etapas",
  corpo: "Um corte no alambique para ver o que acontece por dentro.",
  alt: "Ilustração do alambique em corte: fogo sob a caldeira com caldo fermentado, vapor subindo, água fria caindo sobre o capacete e a cachaça saindo pela alonga para um copo.",
  // x e y em fração [0-1] da ilustração; o rótulo aparece junto com a etapa
  rotulos: [
    { texto: "Caldo fermentado", x: 0.6, y: 0.76, etapa: 0 },
    { texto: "Vapor", x: 0.65, y: 0.6, etapa: 1 },
    { texto: "Água fria", x: 0.86, y: 0.075, etapa: 2 },
    { texto: "Cachaça", x: 0.16, y: 0.783, etapa: 4 },
  ],
  // camera: celular, ponto e aproximação enquanto a etapa é explicada
  etapas: [
    {
      titulo: "Aquecimento",
      corpo: "O caldo fermentado é aquecido na caldeira até entrar em ebulição.",
      x: 0.835,
      y: 0.765,
      camera: { x: 0.65, y: 0.8, z: 1.5 },
    },
    {
      titulo: "Vaporização",
      corpo: "O calor transforma parte do líquido em vapor, rico em álcool.",
      x: 0.791,
      y: 0.597,
      camera: { x: 0.66, y: 0.6, z: 1.6 },
    },
    {
      titulo: "Resfriamento",
      corpo: "A água fria no capacete retira o calor do vapor.",
      x: 0.851,
      y: 0.235,
      camera: { x: 0.7, y: 0.2, z: 1.6 },
    },
    {
      titulo: "Condensação",
      corpo: "O vapor esfria no capacete e vira líquido.",
      x: 0.546,
      y: 0.226,
      camera: { x: 0.5, y: 0.34, z: 1.5 },
    },
    {
      titulo: "Saída",
      corpo: "O líquido destilado, a cachaça, é recolhido.",
      x: 0.172,
      y: 0.538,
      camera: { x: 0.2, y: 0.64, z: 1.6 },
    },
  ],
};

/** Quanto de rolagem o esquema ocupa, em vh (sem contar a tela fixa). */
export const ROLAGEM_ESQUEMA = 440;

/** Em que fração [0-1] da rolagem cada etapa começa, e quando tudo está ligado. */
export const TEMPO_ESQUEMA = { etapas: [0.06, 0.23, 0.4, 0.56, 0.72], completo: 0.89 };
