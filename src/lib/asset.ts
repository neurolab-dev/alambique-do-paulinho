/**
 * Resolve um caminho de arquivo estático (servido de public/) contra o
 * base path do build. Necessário porque o GitHub Pages serve o site em
 * /alambique-do-paulinho/, não na raiz — uma string como "/midia/x.mp4"
 * hardcoded ficaria quebrada em produção. Usar sempre em vez de caminho
 * absoluto direto para qualquer arquivo em public/.
 */
export function asset(caminho: string): string {
  const base = import.meta.env.BASE_URL; // termina com "/"
  return base + caminho.replace(/^\//, "");
}
