import { useEffect, useState } from "react";

/** true acima do breakpoint lg (1024px) — usado para decidir o que baixar/montar. */
export function useDesktop(): boolean {
  const [desktop, setDesktop] = useState(() =>
    typeof window === "undefined" ? true : window.matchMedia("(min-width: 1024px)").matches
  );
  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const ouvir = (e: MediaQueryListEvent) => setDesktop(e.matches);
    media.addEventListener("change", ouvir);
    return () => media.removeEventListener("change", ouvir);
  }, []);
  return desktop;
}
