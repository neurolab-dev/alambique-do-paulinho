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
   * Uma foto por cachaça (rótulo); açúcar e rapadura têm 2 fotos cada —
   * mais chegando do cliente, ver docs/pendencias.md. `null` num item = ainda
   * não existe essa foto (placeholder "vago").
   */
  imagens: (string | null)[];
  /** "rotulo" (padrão) recorta oval como um rótulo; "foto" mostra a imagem inteira, sem recorte de rótulo. */
  imagemTipo?: "rotulo" | "foto";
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
    // TODO(placeholder): 2 fotos de produto acabado, aguardando o cliente — ver docs/shot-list.md
    imagens: [null, null],
    imagemTipo: "foto",
  },
  {
    slug: "rapadura",
    nome: "Rapadura",
    tipo: "Rapadura",
    categoria: "outro",
    notaSabor: null,
    // TODO(placeholder): 2ª foto de produto acabado, aguardando o cliente — ver docs/shot-list.md
    imagens: ["midia/fotos/processo/rapadura-formas-01.jpg", null],
    imagemTipo: "foto",
  },
];
