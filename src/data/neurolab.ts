/** Crédito "Desenvolvido por" no rodapé: abre o WhatsApp da NeuroLab. */
const mensagem = "Olá! Vi o site do Alambique do Paulinho e quero falar com a NeuroLab.";

export const CREDITO = {
  prefixo: "Desenvolvido por",
  nome: "NeuroLab",
  convite: "Clique para entrar em contato",
  url: `https://wa.me/5538991810452?text=${encodeURIComponent(mensagem)}`,
};
