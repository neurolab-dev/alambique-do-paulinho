import { Botao } from "@/components/ui/Botao";
import type { Produto } from "@/data/produtos";
import { linkWhatsapp, mensagensWhatsapp } from "@/lib/whatsapp";
import { asset } from "@/lib/asset";

function FotoOuVago({
  src,
  alt,
  inicial,
  foto,
}: {
  src: string | null;
  alt: string;
  inicial: string;
  foto: boolean;
}) {
  if (!src) {
    return (
      <div className="grid h-full place-items-center bg-fundo-alt text-center font-display text-2xl italic text-acento/70">
        {inicial}
      </div>
    );
  }
  return (
    <img
      src={asset(src)}
      alt={alt}
      className={
        foto
          ? "h-full w-full object-cover"
          : "h-full w-full rounded-oval object-contain p-e4 shadow-lg"
      }
    />
  );
}

export function CartaoProduto({ produto }: { produto: Produto }) {
  const foto = produto.imagemTipo === "foto";
  const galeria = produto.imagens.length > 1;
  const vago = produto.imagens.every((img) => img === null);

  return (
    <article
      className={`flex h-full flex-col overflow-hidden rounded-md border transition-all duration-media ease-marca ${
        vago
          ? "border-dashed border-borda-forte bg-transparent"
          : "border-borda bg-superficie hover:-translate-y-1 hover:border-anel hover:shadow-lg"
      }`}
    >
      <div
        className={`relative aspect-[4/3.4] overflow-hidden ${
          galeria ? "grid grid-cols-2 gap-px bg-borda" : vago ? "border-b border-dashed border-borda-forte bg-fundo-alt" : "bg-carvao"
        }`}
      >
        {galeria ? (
          produto.imagens.map((img, indice) => (
            <FotoOuVago
              key={indice}
              src={img}
              alt={`${produto.tipo} ${produto.nome}, produzida na Fazenda Cêrco — foto ${indice + 1}`}
              inicial={produto.nome.charAt(0)}
              foto={foto}
            />
          ))
        ) : (
          <FotoOuVago
            src={produto.imagens[0]}
            alt={foto ? (produto.imagemAlt ?? `${produto.nome} da Fazenda Cêrco`) : `Rótulo da ${produto.tipo} ${produto.nome}`}
            inicial={produto.nome.charAt(0)}
            foto={foto}
          />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-e2 p-e4 pb-e6">
        <span className="font-dado text-xs uppercase tracking-[0.16em] text-acento">
          {produto.tipo}
        </span>
        <h3 className="text-lg text-texto min-[400px]:text-xl sm:text-lg lg:text-xl">{produto.nome}</h3>
        <p className="flex-1 text-sm text-texto-suave">
          {produto.descricao ?? "Fale com a gente para saber mais sobre este produto."}
        </p>

        <Botao
          variante="zap"
          href={linkWhatsapp(mensagensWhatsapp.produto(produto.nome))}
          className="mt-e3 w-full"
        >
          Pedir no WhatsApp
        </Botao>
      </div>
    </article>
  );
}
