import { useState } from "react";

/**
 * true quando o visitante está em modo de economia de dados ou 2G. Avaliado uma
 * vez, na entrada: trocar entre as versões animada e parada no meio da visita
 * muda a altura das seções e faz a página pular.
 */
export function useConexaoLenta(): boolean {
  const [lenta] = useState(avaliar);
  return lenta;
}

let resposta: boolean | undefined; // a mesma para todas as seções

function avaliar(): boolean {
  if (resposta === undefined) {
    const conexao = (navigator as any).connection;
    resposta = Boolean(conexao?.saveData) || /2g/.test(conexao?.effectiveType ?? "");
  }
  return resposta;
}
