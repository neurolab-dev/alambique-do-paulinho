import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { CabecaSecao } from "@/components/ui/CabecaSecao";
import { Revelar } from "@/components/ui/Revelar";
import { ContadorAnos } from "@/components/ui/ContadorAnos";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { CONTATO } from "@/data/contato";
import { asset } from "@/lib/asset";

export function Origem() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduzido = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  const deslocamento = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  return (
    <section id="origem" className="scroll-mt-e8 py-e16">
      <div className="mx-auto grid max-w-conteudo grid-cols-1 items-center gap-e12 px-e6 lg:grid-cols-2">
        <Revelar>
          <div>
            <CabecaSecao eyebrow="Origem" titulo="Fazenda Cêrco, Correntina — Bahia">
              {CONTATO.endereco}, {CONTATO.cidade}.
            </CabecaSecao>

            <p className="text-texto-suave">
              {/* TODO(placeholder): história real desde 1950, aguardando o cliente — ver docs/pendencias.md */}
              A história completa da família no alambique ainda está sendo reunida
              com o Paulinho. O que já sabemos: a fazenda produz cachaça, açúcar
              orgânico e rapadura no mesmo lugar desde 1950, com cana própria e
              sem defensivos agrícolas.
            </p>

            <div className="mt-e8 flex items-baseline gap-e2">
              <span className="font-display text-4xl italic text-acento">
                <ContadorAnos desde={CONTATO.desde} />
              </span>
              <span className="font-dado text-sm uppercase tracking-[0.1em] text-texto-suave">
                anos de tradição
              </span>
            </div>
          </div>
        </Revelar>

        <Revelar>
          <div ref={containerRef} className="relative aspect-[4/5] overflow-hidden rounded-lg">
            <motion.img
              src={asset("midia/fotos/pessoas/paulinho-retrato-bois-01.jpg")}
              alt="Paulinho Sodré na Fazenda Cêrco, entre os bois"
              className="h-[112%] w-full object-cover"
              style={{ y: reduzido ? "0%" : deslocamento }}
            />
          </div>
        </Revelar>
      </div>
    </section>
  );
}
