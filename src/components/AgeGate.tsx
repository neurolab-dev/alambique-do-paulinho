import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Logo } from "@/components/ui/Logo";
import { Botao } from "@/components/ui/Botao";

const CHAVE_STORAGE = "alambique-idade-confirmada";

/**
 * Confirmação de 18+ na primeira visita — exigência da Lei 9.294/96 para
 * publicidade de bebida alcoólica. Não remover nem simplificar sem decisão
 * explícita do cliente (ver CLAUDE.md, seção "Obrigações legais").
 */
export function AgeGate({ aoLiberar }: { aoLiberar: () => void }) {
  const [aberto, setAberto] = useState(false);
  const [pronto, setPronto] = useState(false);
  const dialogoRef = useRef<HTMLDivElement>(null);
  const elementoAnteriorFoco = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const confirmado = window.localStorage.getItem(CHAVE_STORAGE) === "sim";
    setAberto(!confirmado);
    if (confirmado) aoLiberar();
    setPronto(true);
  }, []);

  useEffect(() => {
    if (!aberto) return;
    elementoAnteriorFoco.current = document.activeElement as HTMLElement | null;
    dialogoRef.current?.focus();
    document.body.style.overflow = "hidden";

    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !dialogoRef.current) return;
      const focaveis = dialogoRef.current.querySelectorAll<HTMLElement>(
        'button, a[href]'
      );
      if (focaveis.length === 0) return;
      const primeiro = focaveis[0];
      const ultimo = focaveis[focaveis.length - 1];
      if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primeiro.focus();
      }
    };
    document.addEventListener("keydown", aoTeclar);
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = "";
    };
  }, [aberto]);

  function confirmar() {
    window.localStorage.setItem(CHAVE_STORAGE, "sim");
    setAberto(false);
    aoLiberar();
    elementoAnteriorFoco.current?.focus();
  }

  function sair() {
    window.location.href = "https://www.google.com";
  }

  if (!pronto) return null;

  return (
    <AnimatePresence>
      {aberto && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-carvao/80 px-e4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            ref={dialogoRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="age-gate-titulo"
            tabIndex={-1}
            className="w-full max-w-sm rounded-lg border border-carvao/10 bg-palha-100 p-e8 text-center outline-none"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.35, ease: [0.22, 0.61, 0.36, 1] }}
          >
            <Logo size={76} className="mx-auto mb-e6" />
            <h2 id="age-gate-titulo" className="text-xl text-carvao">
              Este site apresenta bebida alcoólica
            </h2>
            <p className="mt-e4 text-sm text-carvao/70">
              Você tem 18 anos ou mais?
            </p>
            <div className="mt-e8 flex flex-col gap-e3">
              <Botao variante="cobre" onClick={confirmar} className="w-full">
                Sim, sou maior de idade
              </Botao>
              <Botao variante="fantasma" onClick={sair} className="w-full !border-carvao/20 !text-carvao">
                Sair
              </Botao>
            </div>
            <p className="mt-e6 font-dado text-xs uppercase tracking-[0.1em] text-cobre-700">
              Beba com moderação
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
