import { useEffect, useState } from "react";

/**
 * Fonte única de verdade para "o usuário pediu menos movimento". Todo
 * componente com animação (mosaico do hero, revelações no scroll, timeline,
 * contador) consome este hook em vez de checar `prefers-reduced-motion`
 * separadamente — ver marca/design-system/05-motion.md.
 */
export function usePrefersReducedMotion(): boolean {
  const [reduzido, setReduzido] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ouvir = (e: MediaQueryListEvent) => setReduzido(e.matches);
    media.addEventListener("change", ouvir);
    return () => media.removeEventListener("change", ouvir);
  }, []);

  return reduzido;
}
