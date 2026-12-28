import { useEffect, useRef, useState } from "react";
import { useInView, animate, motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const DURACAO = 1.4;

/**
 * Conta de zero até "anos de tradição", com um traço embaixo do número que
 * desenha em sincronia com a contagem — calculado a partir do ano de
 * fundação, nunca precisa ser atualizado manualmente. Repete a cada vez que o
 * número volta à tela. Ver marca/design-system/05-motion.md.
 */
export function ContadorAnos({ desde }: { desde: number }) {
  const anos = new Date().getFullYear() - desde;
  const ref = useRef<HTMLSpanElement>(null);
  // Margem só na vertical: com "-80px" nos quatro lados, o "0" (estreito e
  // encostado à esquerda no celular) nunca entrava em vista e a conta não começava.
  const entrou = useInView(ref, { margin: "-80px 0px" });
  const naTela = useInView(ref);
  const reduzido = usePrefersReducedMotion();
  const [contando, setContando] = useState(false);
  const [valor, setValor] = useState(0);

  // Começa quando entra de fato; só zera fora da tela, para ninguém ver o número cair.
  useEffect(() => {
    if (entrou) setContando(true);
    else if (!naTela) setContando(false);
  }, [entrou, naTela]);

  useEffect(() => {
    if (reduzido) return;
    if (!contando) {
      setValor(0);
      return;
    }
    const controles = animate(0, anos, {
      duration: DURACAO,
      ease: [0.22, 0.61, 0.36, 1],
      onUpdate: (v) => setValor(Math.round(v)),
    });
    return () => controles.stop();
  }, [contando, anos, reduzido]);

  return (
    <span ref={ref} className="relative inline-block">
      <span className="tabular-nums">{reduzido ? anos : valor}</span>
      {!reduzido && (
        <motion.span
          className="absolute -bottom-1 left-0 h-[3px] rounded-full bg-cobre-500"
          initial={{ width: 0 }}
          animate={{ width: contando ? "100%" : 0 }}
          transition={{ duration: contando ? DURACAO : 0, ease: [0.22, 0.61, 0.36, 1] }}
        />
      )}
    </span>
  );
}
