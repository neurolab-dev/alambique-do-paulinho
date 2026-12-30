import { WHATSAPP_NUMERO } from "@/data/contato";
import { ANALYTICS_ID } from "@/data/medicao";

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

export type EscolhaCookies = "sim" | "nao";

const CHAVE_STORAGE = "alambique-cookies";
const EVENTO_REVER = "alambique:rever-cookies";
const CHAVE_DESLIGA = `ga-disable-${ANALYTICS_ID}`;

let carregado = false;

/** O Google exige o objeto `arguments`; um array comum é ignorado por ele. */
function gtag(..._args: unknown[]) {
  window.dataLayer = window.dataLayer ?? [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

function desligar(valor: boolean) {
  (window as unknown as Record<string, unknown>)[CHAVE_DESLIGA] = valor;
}

/** Testes neste computador não entram na contagem. */
function siteNoAr() {
  return import.meta.env.PROD && !["localhost", "127.0.0.1"].includes(window.location.hostname);
}

function ligarAnalytics() {
  if (!siteNoAr()) return;
  desligar(false);
  if (carregado) return;
  carregado = true;

  gtag("js", new Date());
  gtag("config", ANALYTICS_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_ID}`;
  document.head.appendChild(script);
}

function desligarAnalytics() {
  desligar(true);
  for (const cookie of document.cookie.split(";")) {
    const nome = cookie.split("=")[0].trim();
    if (!nome.startsWith("_ga")) continue;
    // O Google grava no domínio inteiro; sem o domain, o navegador não acha o cookie para apagar.
    document.cookie = `${nome}=; Max-Age=0; path=/`;
    document.cookie = `${nome}=; Max-Age=0; path=/; domain=${window.location.hostname}`;
  }
}

export function lerEscolha(): EscolhaCookies | null {
  const valor = window.localStorage.getItem(CHAVE_STORAGE);
  return valor === "sim" || valor === "nao" ? valor : null;
}

export function salvarEscolha(escolha: EscolhaCookies) {
  window.localStorage.setItem(CHAVE_STORAGE, escolha);
  if (escolha === "sim") ligarAnalytics();
  else desligarAnalytics();
}

export function reverEscolha() {
  window.dispatchEvent(new Event(EVENTO_REVER));
}

export function aoReverEscolha(acao: () => void) {
  window.addEventListener(EVENTO_REVER, acao);
  return () => window.removeEventListener(EVENTO_REVER, acao);
}

/**
 * Conta cada clique que abre o WhatsApp do Paulinho, com o trecho da página e
 * o produto. O link da NeuroLab no rodapé tem outro número e fica de fora.
 */
function contarCliqueWhatsapp(evento: MouseEvent) {
  if (!carregado || lerEscolha() !== "sim" || !(evento.target instanceof Element)) return;
  const link = evento.target.closest<HTMLAnchorElement>(`a[href*="wa.me/${WHATSAPP_NUMERO}"]`);
  if (!link) return;
  const trecho = link.closest("section, header, footer");
  gtag("event", "clique_whatsapp", {
    trecho: trecho?.id || trecho?.tagName.toLowerCase() || "pagina",
    produto: link.closest("article")?.querySelector("h3")?.textContent?.trim() || "geral",
  });
}

export function iniciarMedicao() {
  document.addEventListener("click", contarCliqueWhatsapp);
  if (lerEscolha() === "sim") ligarAnalytics();
}
