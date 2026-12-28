import { Revelar } from "@/components/ui/Revelar";
import { Botao } from "@/components/ui/Botao";
import { linkWhatsapp, mensagensWhatsapp } from "@/lib/whatsapp";

export function CtaFinal() {
  return (
    <section id="contato" className="scroll-mt-e8 bg-palha-100 py-e16 text-center">
      <div className="mx-auto max-w-conteudo px-e6">
        <Revelar>
          <h2 className="mx-auto max-w-[16ch] text-3xl text-carvao">
            Quer provar? Chama no WhatsApp.
          </h2>
          <Botao
            variante="zap"
            href={linkWhatsapp(mensagensWhatsapp.geral())}
            className="mx-auto mt-e8 w-fit"
          >
            Falar com o Paulinho
          </Botao>
        </Revelar>
      </div>
    </section>
  );
}
