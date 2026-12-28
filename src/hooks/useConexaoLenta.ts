import { useEffect, useState } from "react";

/** true quando o visitante está em modo de economia de dados ou 2G. */
export function useConexaoLenta(): boolean {
  const [lenta, setLenta] = useState(false);
  useEffect(() => {
    const conexao = (navigator as any).connection;
    if (!conexao) return;
    const avaliar = () =>
      setLenta(Boolean(conexao.saveData) || /2g/.test(conexao.effectiveType ?? ""));
    avaliar();
    conexao.addEventListener?.("change", avaliar);
    return () => conexao.removeEventListener?.("change", avaliar);
  }, []);
  return lenta;
}
