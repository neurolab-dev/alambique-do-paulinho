import { CabecaSecao } from "@/components/ui/CabecaSecao";
import { CartaoProduto } from "@/components/CartaoProduto";
import { Revelar } from "@/components/ui/Revelar";
import { informacaoCachacas, produtos } from "@/data/produtos";

export function Produtos() {
  const cachacas = produtos.filter((p) => p.categoria === "cachaca");
  const outros = produtos.filter((p) => p.categoria === "outro");

  return (
    <section id="produtos" className="scroll-mt-e8 py-e16">
      <div className="mx-auto max-w-conteudo px-e6">
        <Revelar>
          <CabecaSecao eyebrow="Produtos" titulo="Direto do alambique">
            Cachaças artesanais com ou sem envelhecimento, açúcar orgânico sem conservantes
            e rapadura — tudo produzido na fazenda, de forma artesanal. Mais sabores estão
            a caminho.
          </CabecaSecao>
        </Revelar>

        <div className="grid grid-cols-2 gap-e4 sm:grid-cols-4">
          {cachacas.map((produto, indice) => (
            <Revelar key={produto.slug} atraso={indice * 80}>
              <CartaoProduto produto={produto} />
            </Revelar>
          ))}
        </div>

        <p className="mx-auto mt-e6 max-w-prose text-center text-sm text-texto-suave">
          {informacaoCachacas}
        </p>

        <div className="mt-e8 grid grid-cols-1 gap-e4 sm:grid-cols-2">
          {outros.map((produto, indice) => (
            <Revelar key={produto.slug} atraso={indice * 80}>
              <CartaoProduto produto={produto} />
            </Revelar>
          ))}
        </div>
      </div>
    </section>
  );
}
