// Catálogo de produtos. Fonte da verdade em texto: docs/copy.md.
// Acrescentar uma cachaça nova (o Paulinho tem mais sabores previstos) é
// acrescentar um objeto com categoria "cachaca" aqui — nunca mexer em JSX
// ou layout.
export type Produto = {
  slug: string;
  nome: string;
  tipo: string;
  /** "cachaca" fica na fileira de 4 lado a lado; "outro" (açúcar, rapadura) ganha cartão com galeria de fotos. */
  categoria: "cachaca" | "outro";
  /** null = nota de sabor ainda não confirmada pelo produtor (placeholder). */
  notaSabor: string | null;
  /**
   * Uma foto ocupa o cartão todo; duas dividem o cartão ao meio. Só fotos que
   * existem: quadro vazio parece defeito para quem visita.
   */
  imagens: (string | null)[];
  /** "rotulo" (padrão) recorta oval como um rótulo; "foto" mostra a imagem inteira, sem recorte de rótulo. */
  imagemTipo?: "rotulo" | "foto";
  /** Descrição da foto para leitores de tela e buscadores. */
  imagemAlt?: string;
};

export const produtos: Produto[] = [
  {
    slug: "bananinha",
    nome: "Bananinha",
    tipo: "Cachaça de alambique",
    categoria: "cachaca",
    notaSabor: null, // TODO(placeholder): nota de sabor, aguardando o produtor
    imagens: ["marca/rotulo-bananinha.jpg"],
  },
  {
    slug: "brejeira",
    nome: "Brejeira",
    tipo: "Cachaça de alambique",
    categoria: "cachaca",
    notaSabor: null, // TODO(placeholder): nota de sabor, aguardando o produtor
    imagens: ["marca/rotulo-brejeira.jpg"],
  },
  {
    slug: "umburana",
    nome: "Umburana",
    tipo: "Cachaça de alambique",
    categoria: "cachaca",
    notaSabor: null, // TODO(placeholder): nota de sabor, aguardando o produtor
    imagens: ["marca/rotulo-umburana.jpg"],
  },
  {
    slug: "capim-santo",
    nome: "Capim Santo",
    tipo: "Cachaça de alambique",
    categoria: "cachaca",
    notaSabor: null, // TODO(placeholder): nota de sabor, aguardando o produtor
    imagens: ["marca/rotulo-capim-santo.jpg"],
  },
  {
    slug: "acucar-organico",
    nome: "Açúcar orgânico",
    tipo: "Açúcar",
    categoria: "outro",
    notaSabor: null,
    // TODO(placeholder): foto do produto acabado, aguardando o cliente — ver docs/shot-list.md
    imagens: ["midia/fotos/produtos/acucar-secagem.webp"],
    imagemTipo: "foto",
    imagemAlt: "Açúcar secando ao sol na Fazenda Cêrco, espalhado à mão",
  },
  {
    slug: "rapadura",
    nome: "Rapadura",
    tipo: "Rapadura",
    categoria: "outro",
    notaSabor: null,
    // TODO(placeholder): foto do produto acabado, aguardando o cliente — ver docs/shot-list.md
    imagens: ["midia/fotos/processo/rapadura-formas-01.jpg"],
    imagemTipo: "foto",
    imagemAlt: "Rapadura nas formas de madeira, na Fazenda Cêrco",
  },
];
