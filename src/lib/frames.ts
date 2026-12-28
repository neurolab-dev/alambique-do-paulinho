import { asset } from "@/lib/asset";

// Sequências de imagens desenhadas em canvas conforme a rolagem
// (usado por Jornada.tsx e Alambique.tsx).

export function caminhoFrame(chave: string, indice: number) {
  const n = String(indice + 1).padStart(4, "0");
  return asset(`frames/${chave}/frame_${n}.webp`);
}

/**
 * Baixa a sequência em passadas (1 a cada 16, depois 8, 4...): com poucas
 * imagens já dá para mostrar o movimento inteiro, e o resto vai refinando.
 */
export function precarregar(chave: string, total: number): HTMLImageElement[] {
  const imgs: HTMLImageElement[] = new Array(total);
  for (let passo = 16; passo >= 1; passo /= 2) {
    for (let i = 0; i < total; i += passo) {
      if (imgs[i]) continue;
      const img = new Image();
      if (passo === 16) img.setAttribute("fetchpriority", "high");
      img.src = caminhoFrame(chave, i);
      imgs[i] = img;
    }
  }
  return imgs;
}

export const imagemPronta = (img?: HTMLImageElement) =>
  Boolean(img && img.complete && img.naturalWidth > 0);

/** O frame pedido ou, enquanto ele baixa, o mais próximo já carregado. */
export function frameDisponivel(imgs: HTMLImageElement[], idx: number): HTMLImageElement | undefined {
  for (let d = 0; d < imgs.length; d++) {
    if (imagemPronta(imgs[idx - d])) return imgs[idx - d];
    if (imagemPronta(imgs[idx + d])) return imgs[idx + d];
  }
  return undefined;
}
