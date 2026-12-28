import { CabecaSecao } from "@/components/ui/CabecaSecao";
import { Revelar } from "@/components/ui/Revelar";
import { Botao } from "@/components/ui/Botao";
import { CONTATO } from "@/data/contato";
import { asset } from "@/lib/asset";

/**
 * A região, não só a fazenda — Correntina atrai quem visita as 7 Ilhas, e a
 * Fazenda Cêrco fica bem ali. Fotos de boi e carro de boi entram aqui pra dar
 * senso de lugar enquanto não chegam as fotos das 7 Ilhas e o vídeo de drone
 * que o cliente vai mandar (TODO(placeholder) abaixo).
 */
export function Lugar() {
  return (
    <section id="lugar" className="scroll-mt-e8 bg-fundo-alt py-e16">
      <div className="mx-auto max-w-conteudo px-e6">
        <Revelar>
          <CabecaSecao eyebrow="Onde fica" titulo="Fazenda Cêrco, perto das 7 Ilhas">
            {CONTATO.endereco}, {CONTATO.cidade} — a mesma região que atrai quem visita
            as 7 Ilhas é onde a cachaça é feita, sem pressa, do jeito de sempre.
          </CabecaSecao>
        </Revelar>

        <div className="grid grid-cols-1 gap-e6 lg:grid-cols-[1.1fr_0.9fr]">
          <Revelar>
            <div className="overflow-hidden rounded-lg border border-borda">
              <iframe
                title="Localização da Fazenda Cêrco no Google Maps"
                src={`https://www.google.com/maps?q=${CONTATO.mapaLat},${CONTATO.mapaLng}&z=13&output=embed`}
                className="h-[320px] w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <Botao variante="fantasma" href={CONTATO.mapaUrl} className="mt-e4 w-fit">
              Ver no Google Maps
            </Botao>
          </Revelar>

          <Revelar atraso={80}>
            <div className="grid grid-cols-2 gap-e3">
              <img
                src={asset("midia/fotos/processo/carro-de-boi-cana-01.jpg")}
                alt="Carro de boi trazendo cana da lavoura até a moenda, na Fazenda Cêrco"
                className="h-[320px] w-full rounded-md object-cover"
              />
              <img
                src={asset("midia/fotos/lugar/carroca-antiga-01.jpg")}
                alt="Carroça de boi da fazenda, parada perto d'água"
                className="h-[320px] w-full rounded-md object-cover"
              />
            </div>
            {/* TODO(placeholder): fotos das 7 Ilhas e vídeo de drone da região, aguardando o cliente — ver docs/pendencias.md */}
          </Revelar>
        </div>
      </div>
    </section>
  );
}
