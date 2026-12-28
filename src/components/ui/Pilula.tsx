/**
 * Pílula de credibilidade — usada na fita de selos sobre o hero. O hero tem
 * fundo claro fixo (palha-100), independente do tema do visitante, então esta
 * pílula usa cor fixa para superfície clara em vez de tokens semânticos
 * (que trocariam com o tema claro/escuro do site e ficariam ilegíveis aqui).
 */
export function Pilula({ children }: { children: string }) {
  return (
    <span className="inline-flex flex-none items-center gap-e1 whitespace-nowrap rounded-full border border-carvao/15 px-e3 py-e1 font-dado text-xs uppercase tracking-[0.12em] text-carvao/70">
      <span className="h-[10px] w-[8px] flex-none rounded-oval bg-cobre-500" aria-hidden="true" />
      {children}
    </span>
  );
}
