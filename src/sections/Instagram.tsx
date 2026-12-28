import { CabecaSecao } from "@/components/ui/CabecaSecao";
import { Revelar } from "@/components/ui/Revelar";
import { Botao } from "@/components/ui/Botao";
import { IconeInstagram } from "@/components/ui/IconeInstagram";
import { CONTATO } from "@/data/contato";

// TODO(placeholder): sem integração com a API do Instagram nesta fase —
// grid decorativo até termos posts reais para puxar ou embutir.
const POSICOES = Array.from({ length: 6 });

export function Instagram() {
  return (
    <section className="scroll-mt-e8 bg-fundo-alt py-e16">
      <div className="mx-auto max-w-conteudo px-e6">
        <Revelar>
          <CabecaSecao eyebrow="Siga o processo" titulo={CONTATO.instagram}>
            Bastidores da fazenda, novos lotes e sabores — antes de chegar aqui.
          </CabecaSecao>
        </Revelar>

        <div className="grid grid-cols-2 gap-e2 sm:grid-cols-3 lg:grid-cols-6">
          {POSICOES.map((_, indice) => (
            <div
              key={indice}
              className="relative aspect-square overflow-hidden rounded-md bg-carvao"
            >
              <div className="textura-grao" />
            </div>
          ))}
        </div>

        <Revelar>
          <Botao variante="fantasma" href={CONTATO.instagramUrl} className="mt-e8">
            <IconeInstagram className="h-4 w-4 flex-none" />
            Ver no Instagram
          </Botao>
        </Revelar>
      </div>
    </section>
  );
}
