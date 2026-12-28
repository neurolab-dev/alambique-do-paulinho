import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

type RevelarProps = {
  children: ReactNode;
  atraso?: number;
  className?: string;
};

/**
 * Sobe 24px e aparece ao entrar na tela, uma vez só — ver
 * marca/design-system/05-motion.md. Usado em toda seção e, com `atraso`
 * crescente, nos cartões de produto para o efeito de cascata.
 */
export function Revelar({ children, atraso = 0, className }: RevelarProps) {
  const reduzido = usePrefersReducedMotion();

  if (reduzido) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.42, delay: atraso / 1000, ease: [0.22, 0.61, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
