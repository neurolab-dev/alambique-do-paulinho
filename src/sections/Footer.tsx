import { Logo } from "@/components/ui/Logo";
import { CONTATO } from "@/data/contato";
import { asset } from "@/lib/asset";

/**
 * Avisos legais (Lei 9.294/96) fixos abaixo. Não remover nem simplificar
 * sem decisão explícita do cliente — ver CLAUDE.md.
 */
export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-palha-200 py-e12 text-carvao">
      <div className="textura-grao" />
      <div className="relative mx-auto max-w-conteudo px-e6">
        <div className="flex items-center gap-e3">
          <Logo size={48} />
          <span className="font-display text-lg italic">Alambique do Paulinho</span>
        </div>

        <p className="mt-e4 text-sm leading-loose text-carvao/80">
          {CONTATO.endereco} · {CONTATO.cidade}
          <br />
          Fabricado por {CONTATO.produtor} · {CONTATO.telefoneExibicao} ·{" "}
          {CONTATO.instagram}
        </p>

        <div className="mt-e8 flex flex-wrap items-center justify-between gap-e4 border-t border-carvao/10 pt-e4">
          {/* separador: traço entre as linhas no celular, ponto na mesma linha a partir de sm */}
          <div className="flex flex-col items-start gap-e2 font-dado text-xs uppercase tracking-[0.1em] text-cobre-700 sm:flex-row sm:items-center">
            <span>Beba com moderação</span>
            <span aria-hidden="true" className="h-px w-e8 bg-cobre-700 sm:hidden" />
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span>Venda proibida a menores de 18 anos</span>
          </div>

          <div className="flex items-center gap-e2">
            <span className="font-dado text-xs uppercase tracking-[0.1em] text-carvao/50">
              Desenvolvido por
            </span>
            <img
              src={asset("marca/logo-neurolab.png")}
              alt="NeuroLab"
              className="h-e6 w-auto"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
