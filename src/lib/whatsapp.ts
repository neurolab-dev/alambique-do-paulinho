import { WHATSAPP_NUMERO } from "@/data/contato";

/**
 * Monta um link wa.me com mensagem pré-preenchida. Mensagens diferentes por
 * origem (produto específico / CTA geral / header) dão rastreabilidade de
 * qual seção da página converteu — mesmo sem analytics instalado ainda.
 */
export function linkWhatsapp(mensagem: string): string {
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`;
}

export const mensagensWhatsapp = {
  geral: () =>
    "Olá! Vi o site do Alambique do Paulinho e quero saber mais.",
  produto: (nomeProduto: string) =>
    `Olá! Vi o site do Alambique do Paulinho e tenho interesse neste produto: ${nomeProduto}.`,
  revenda: () =>
    "Olá! Sou lojista/bar e quero saber sobre revenda dos produtos do Alambique do Paulinho.",
};
