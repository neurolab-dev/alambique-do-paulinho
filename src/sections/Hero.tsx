import { Pilula } from "@/components/ui/Pilula";
import { Botao } from "@/components/ui/Botao";
import { linkWhatsapp, mensagensWhatsapp } from "@/lib/whatsapp";
import { asset } from "@/lib/asset";

/**
 * Abertura de marca, parada e sólida — a experiência de scroll fica para a
 * Jornada logo abaixo (ver sections/Jornada.tsx). Fundo sólido + grão,
 * sem vídeo: o mosaico anterior competia com o texto e não tinha o impacto
 * que a Jornada tem agora.
 */
export function Hero() {
  return (
    <section
      id="topo"
      className="relative flex min-h-screen flex-col justify-end overflow-hidden bg-palha-100 pt-[104px] lg:pt-[88px]"
    >
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(120% 90% at 15% 0%, rgba(184,115,51,.16), transparent 62%), radial-gradient(90% 70% at 100% 100%, rgba(184,115,51,.09), transparent 60%)",
        }}
      />
      <div className="textura-grao" />

      <div className="relative z-10 mx-auto grid w-full max-w-conteudo items-center gap-e8 px-e6 pb-e24 lg:gap-e12 lg:grid-cols-[3fr_2fr]">
        {/* Em celular e tablet a logo abre a página, menor e acima do título; no computador fica à direita. */}
        <div className="flex min-w-0 justify-center sm:justify-start lg:order-last lg:justify-end">
          <img
            src={asset("marca/logo.webp")}
            alt="Alambique do Paulinho"
            className="aspect-square w-[144px] rounded-full object-cover shadow-lg min-[390px]:w-[168px] sm:w-[240px] lg:w-full lg:max-w-[420px] lg:shadow-2xl"
          />
        </div>
        <div className="flex min-w-0 flex-col gap-e6">
          <h1 className="max-w-[17ch] text-2xl text-carvao min-[390px]:text-3xl">
            Cachaça de alambique, tradicionalmente produzida de forma artesanal
          </h1>
          <p className="max-w-[56ch] text-sm leading-relaxed text-carvao/80">
            Cultivo próprio de cana, sem defensivos. Culturas selecionadas ao longo de
            anos, para produzir a cachaça de mais alta qualidade! Destilada na Fazenda
            Cêrco — Correntina, Bahia, Brasil.
          </p>

          <div className="flex flex-nowrap gap-e1 overflow-x-auto">
            <Pilula>Cana própria</Pilula>
            <Pilula>Sem defensivos</Pilula>
            <Pilula>Alambique de cobre</Pilula>
          </div>

          <Botao
            variante="zap"
            href={linkWhatsapp(mensagensWhatsapp.geral())}
            className="mt-e4 w-fit"
          >
            Falar com o Paulinho
          </Botao>
        </div>

      </div>

      <div
        className="relative z-10 mx-auto flex w-full max-w-conteudo justify-end px-e6 pb-e8"
        aria-hidden="true"
      >
        <span className="flex flex-col items-center gap-e2 font-dado text-xs uppercase tracking-[0.14em] text-carvao/60">
          Role para ver o processo
          <svg width="14" height="20" viewBox="0 0 14 20" fill="none" className="animate-bounce">
            <path d="M7 1v16m0 0-5-5m5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </section>
  );
}
