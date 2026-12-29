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
  /** Só fatos confirmados. null = ainda sem descrição; o cartão convida a perguntar no WhatsApp. */
  descricao: string | null;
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

/** Vale para todas as cachaças; aparece uma vez só, logo abaixo da fileira. */
export const informacaoCachacas =
  "Todas as cachaças são feitas sem açúcar, sem conservantes e sem aromatizantes industrializados. Vendidas em garrafa de 1 litro; para volumes maiores, fale com a gente.";

export const produtos: Produto[] = [
  {
    slug: "bananinha",
    nome: "Bananinha",
    tipo: "Cachaça de alambique",
    categoria: "cachaca",
    descricao:
      "Destilada junto com a fruta: a banana vai para a caldeira com a garapa fermentada da cana-de-açúcar. Tem aroma marcante e notas de banana, sem ser doce.",
    imagens: ["marca/rotulo-bananinha.jpg"],
  },
  {
    slug: "brejeira",
    nome: "Brejeira",
    tipo: "Cachaça de alambique",
    categoria: "cachaca",
    descricao:
      "A cachaça tradicional da casa: só a garapa fermentada da cana-de-açúcar, destilada sem adição de mais nada.",
    imagens: ["marca/rotulo-brejeira.jpg"],
  },
  {
    slug: "umburana",
    nome: "Umburana",
    tipo: "Cachaça de alambique",
    categoria: "cachaca",
    // TODO(placeholder): tempo de envelhecimento, aguardando o produtor
    descricao: "Depois de destilada, é envelhecida em barril de umburana.",
    imagens: ["marca/rotulo-umburana.jpg"],
  },
  {
    slug: "capim-santo",
    nome: "Capim Santo",
    tipo: "Cachaça de alambique",
    categoria: "cachaca",
    descricao:
      "Destilada junto com a planta: o capim-santo vai para a caldeira com a garapa fermentada da cana-de-açúcar e deixa seu aroma e suas notas na cachaça.",
    imagens: ["marca/rotulo-capim-santo.jpg"],
  },
  {
    slug: "acucar-organico",
    nome: "Açúcar orgânico",
    tipo: "Açúcar",
    categoria: "outro",
    descricao:
      "Feito da garapa da cana, fervida no tacho por várias horas até chegar ao ponto. Depois vai para o cocho, onde o mel escorre e se separa do açúcar cristalizado, que seca ao sol antes de ser ensacado. Vendido por quilo.",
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
    // TODO(placeholder): tamanho e peso, aguardando o produtor
    descricao: "Rapadura pura, feita 100% de cana-de-açúcar.",
    // TODO(placeholder): foto do produto acabado, aguardando o cliente — ver docs/shot-list.md
    imagens: ["midia/fotos/processo/rapadura-formas-01.jpg"],
    imagemTipo: "foto",
    imagemAlt: "Rapadura nas formas de madeira, na Fazenda Cêrco",
  },
];
