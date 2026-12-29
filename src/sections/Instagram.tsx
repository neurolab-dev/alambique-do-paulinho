import { CabecaSecao } from "@/components/ui/CabecaSecao";
import { Revelar } from "@/components/ui/Revelar";
import { Botao } from "@/components/ui/Botao";
import { IconeInstagram } from "@/components/ui/IconeInstagram";
import { CONTATO } from "@/data/contato";
import { fotosInstagram } from "@/data/instagram";
import { asset } from "@/lib/asset";

export function Instagram() {
  return (
    <section id="instagram" className="scroll-mt-e8 bg-fundo-alt py-e16">
      <div className="mx-auto max-w-conteudo px-e6">
        <Revelar>
          <CabecaSecao eyebrow="Siga o processo" titulo={CONTATO.instagram} tituloLongo>
            Bastidores da fazenda, novos lotes e sabores — antes de chegar aqui.
          </CabecaSecao>
        </Revelar>

        <ul className="grid grid-cols-2 gap-e2 sm:grid-cols-3 lg:grid-cols-6">
          {fotosInstagram.map((foto) => (
            <li key={foto.src}>
              <a
                href={CONTATO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group block aspect-square overflow-hidden rounded-md bg-carvao"
              >
                <img
                  src={asset(foto.src)}
                  alt={`${foto.alt} (abre o Instagram)`}
                  width={600}
                  height={600}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-media motion-safe:group-hover:scale-105"
                />
              </a>
            </li>
          ))}
        </ul>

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
