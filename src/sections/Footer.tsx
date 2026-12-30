import { Logo } from "@/components/ui/Logo";
import { CONTATO } from "@/data/contato";
import { AVISO_COOKIES } from "@/data/medicao";
import { CREDITO } from "@/data/neurolab";
import { asset } from "@/lib/asset";
import { reverEscolha } from "@/lib/medicao";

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

          <a
            href={CREDITO.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col items-start gap-e1 py-e1 md:items-end"
          >
            <span className="flex items-center gap-e2">
              <span className="font-dado text-xs uppercase tracking-[0.1em] text-carvao/70">
                {CREDITO.prefixo}
              </span>
              <img src={asset("marca/logo-neurolab.png")} alt={CREDITO.nome} className="h-e6 w-auto" />
            </span>
            <span className="text-xs text-carvao/80 underline underline-offset-4 transition-colors group-hover:text-cobre-700">
              {CREDITO.convite}
            </span>
          </a>
        </div>

        <button
          type="button"
          onClick={reverEscolha}
          className="mt-e4 py-e1 text-xs text-carvao/80 underline underline-offset-4 transition-colors hover:text-cobre-700"
        >
          {AVISO_COOKIES.rever}
        </button>
      </div>
    </footer>
  );
}
