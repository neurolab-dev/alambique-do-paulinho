import { useEffect, useState } from "react";
import { Botao } from "@/components/ui/Botao";
import { AVISO_COOKIES } from "@/data/medicao";
import { aoReverEscolha, lerEscolha, salvarEscolha, type EscolhaCookies } from "@/lib/medicao";

/** Pede permissão antes de ligar o Analytics (LGPD). Aparece só depois da confirmação de idade. */
export function AvisoCookies({ liberado }: { liberado: boolean }) {
  const [aberto, setAberto] = useState(() => lerEscolha() === null);

  useEffect(() => aoReverEscolha(() => setAberto(true)), []);

  if (!liberado || !aberto) return null;

  function escolher(escolha: EscolhaCookies) {
    salvarEscolha(escolha);
    setAberto(false);
  }

  return (
    <section
      aria-label={AVISO_COOKIES.rotulo}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-carvao/20 bg-palha-100 text-carvao"
    >
      <div className="mx-auto flex max-w-conteudo flex-col gap-e3 px-e6 py-e4 sm:flex-row sm:items-center sm:justify-between sm:gap-e6">
        <p className="text-sm">{AVISO_COOKIES.texto}</p>
        <div className="flex flex-none gap-e3">
          <Botao
            variante="fantasma"
            onClick={() => escolher("nao")}
            className="flex-1 !border-carvao/40 !text-carvao sm:flex-none"
          >
            {AVISO_COOKIES.recusar}
          </Botao>
          <Botao variante="cobre" onClick={() => escolher("sim")} className="flex-1 sm:flex-none">
            {AVISO_COOKIES.aceitar}
          </Botao>
        </div>
      </div>
    </section>
  );
}
