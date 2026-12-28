import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { jornada, rolagemTotal, trechos } from "@/data/jornada";
import { caminhoFrame, frameDisponivel, precarregar } from "@/lib/frames";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useConexaoLenta } from "@/hooks/useConexaoLenta";
import { useDesktop } from "@/hooks/useDesktop";
import { Revelar } from "@/components/ui/Revelar";

gsap.registerPlugin(ScrollTrigger);

const TOTAL_VH = rolagemTotal + 100; // + a tela que fica fixa
const COR_FUNDO = "#145134"; // verde-700 — mais claro que o verde-900 original, menos pesado
const LARGURA_COLUNA = 0.46; // fração da largura do canvas ocupada pela imagem
// Celular: fração da altura da tela até onde vai a foto; o texto começa logo abaixo.
const alturaFoto = (ch: number) => (ch >= 740 ? 0.58 : 0.52);

/**
 * A jornada cinematográfica: canvas fixo na tela faz o scrub dos frames dos
 * três vídeos do processo conforme o scroll, com o texto de cada trecho
 * entrando e saindo. Técnica adaptada da skill "video-to-website" (GSAP +
 * ScrollTrigger + Lenis + canvas), mantendo o resto do site em React normal.
 * Ver marca/design-system/05-motion.md e docs/pendencias.md.
 */
export function Jornada() {
  const reduzido = usePrefersReducedMotion();
  const conexaoLenta = useConexaoLenta();
  const desktop = useDesktop();
  const modoEstatico = reduzido || conexaoLenta;

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRefs = useRef<Array<HTMLDivElement | null>>([]);
  const framesRef = useRef<Record<string, HTMLImageElement[]>>({});
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    if (modoEstatico) return;

    for (const beat of jornada) {
      framesRef.current[beat.chave] = precarregar(beat.chave, beat.frameCount);
    }
    setPronto(true);
  }, [modoEstatico]);

  useEffect(() => {
    if (modoEstatico || !pronto) return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function redimensionar() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = canvas!.clientWidth * dpr;
      canvas!.height = canvas!.clientHeight * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const alto = canvas!.clientHeight;
      container!.style.setProperty("--inicio-texto", `${alto * alturaFoto(alto)}px`);
    }
    redimensionar();
    window.addEventListener("resize", redimensionar);

    function desenharFrame(img: HTMLImageElement | undefined, foco: number) {
      const cw = canvas!.clientWidth;
      const ch = canvas!.clientHeight;
      ctx!.fillStyle = COR_FUNDO;
      ctx!.fillRect(0, 0, cw, ch);
      if (!img) return;

      // Celular e tablet: a foto preenche a parte de cima, abaixo do menu, e
      // some no verde antes de chegar ao texto — nunca fica atrás dele.
      if (!desktop) {
        const topo = document.querySelector("header")?.offsetHeight ?? 0;
        const base = ch * alturaFoto(ch);
        const boxH = base - topo;
        const escala = Math.max(cw / img.naturalWidth, boxH / img.naturalHeight);
        const recorteW = cw / escala;
        const recorteH = boxH / escala;
        ctx!.drawImage(
          img,
          (img.naturalWidth - recorteW) / 2,
          (img.naturalHeight - recorteH) * foco,
          recorteW,
          recorteH,
          0,
          topo,
          cw,
          boxH
        );
        const passagem = ctx!.createLinearGradient(0, base - boxH * 0.2, 0, base);
        passagem.addColorStop(0, "rgba(20,81,52,0)");
        passagem.addColorStop(1, COR_FUNDO);
        ctx!.fillStyle = passagem;
        ctx!.fillRect(0, base - boxH * 0.2, cw, boxH * 0.2 + 1);
        return;
      }

      const boxW = cw * LARGURA_COLUNA;
      const escala = Math.min(boxW / img.naturalWidth, ch / img.naturalHeight) * 0.94;
      const w = img.naturalWidth * escala;
      const h = img.naturalHeight * escala;
      const x = (boxW - w) / 2;
      const y = (ch - h) / 2;
      ctx!.drawImage(img, x, y, w, h);
    }

    // Largura do fade, dentro dos limites [entra, sai] do próprio trecho —
    // nunca ultrapassa pro lado do vizinho. Um crossfade de verdade (os dois
    // textos com opacidade > 0 ao mesmo tempo) sempre fica ilegível quando os
    // blocos têm tamanhos e alturas diferentes, porque as linhas de um se
    // cruzam com as do outro. Por isso aqui é sequencial: o texto que está
    // saindo encolhe até 0 exatamente na fronteira, e só depois o próximo
    // cresce a partir de 0 — nunca os dois visíveis ao mesmo tempo.
    const FADE = 6 / rolagemTotal; // 6vh de rolagem

    function opacidadeDoTrecho(b: { entra: number; sai: number }, p: number, ehPrimeiro: boolean, ehUltimo: boolean) {
      if (p < b.entra || p > b.sai) return 0;
      const inicioPlaneau = ehPrimeiro ? b.entra : Math.min(b.entra + FADE, (b.entra + b.sai) / 2);
      const fimPlaneau = ehUltimo ? b.sai : Math.max(b.sai - FADE, (b.entra + b.sai) / 2);

      if (p >= inicioPlaneau && p <= fimPlaneau) return 1;
      if (p < inicioPlaneau) return (p - b.entra) / (inicioPlaneau - b.entra);
      return (b.sai - p) / (b.sai - fimPlaneau);
    }

    function aoAtualizar(self: ScrollTrigger) {
      const p = self.progress;
      const trecho = trechos.find((x) => p <= x.sai) ?? trechos[trechos.length - 1];
      const { beat } = trecho;
      const localT = (p - trecho.entra) / (trecho.sai - trecho.entra);
      const img = frameDisponivel(framesRef.current[beat.chave] ?? [], Math.min(beat.frameCount - 1, Math.max(0, Math.floor(localT * beat.frameCount))));
      desenharFrame(img, beat.foco);

      trechos.forEach((b, i) => {
        const el = textRefs.current[i];
        if (!el) return;
        const opacidade = Math.max(
          0,
          Math.min(1, opacidadeDoTrecho(b, p, i === 0, i === trechos.length - 1))
        );
        el.style.opacity = String(opacidade);
        el.style.transform = `translateY(${(1 - opacidade) * 16}px)`;
      });
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenis.on("scroll", ScrollTrigger.update);
    const aoTick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(aoTick);
    gsap.ticker.lagSmoothing(0);

    const trigger = ScrollTrigger.create({
      trigger: container,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: aoAtualizar,
    });
    aoAtualizar(trigger);

    return () => {
      window.removeEventListener("resize", redimensionar);
      trigger.kill();
      gsap.ticker.remove(aoTick);
      lenis.destroy();
    };
  }, [modoEstatico, pronto, desktop]);

  if (modoEstatico) {
    return <JornadaEstatica />;
  }

  return (
    <section id="processo" ref={containerRef} className="relative bg-verde-700" style={{ height: `${TOTAL_VH}vh` }}>
      <div className="sticky top-0 h-screen overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
        <div className="textura-grao" />
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{ background: "linear-gradient(180deg, rgba(20,81,52,.55) 0%, transparent 18%, transparent 82%, rgba(20,81,52,.65) 100%)" }}
        />

        {trechos.map(({ beat }, i) => {
          // Todo trecho fica alinhado à direita no desktop — inclusive a intro,
          // que antes ficava centralizada e colidia visualmente com o texto do
          // trecho seguinte durante o crossfade (ambos ocupavam o centro da tela
          // ao mesmo tempo). Só empilha centralizado no mobile.
          const centralizado = !desktop;
          const direita = !centralizado;
          return (
            <div
              key={beat.chave}
              ref={(el) => {
                textRefs.current[i] = el;
              }}
              className="pointer-events-none absolute inset-0 flex px-e6 md:px-e16 lg:items-center"
              style={{ opacity: 0, paddingTop: desktop ? undefined : "var(--inicio-texto)" }}
            >
              <div
                className={
                  centralizado
                    ? "mx-auto flex max-w-[62ch] flex-col items-center gap-e3 pt-e3 text-center"
                    : direita
                      ? "ml-auto flex max-w-[38vw] flex-col items-end gap-e4 text-right"
                      : "mr-auto flex max-w-[38vw] flex-col items-start gap-e4 text-left"
                }
              >
                <span className="font-dado text-xs uppercase tracking-[0.18em] text-garapa-200 lg:text-cobre-300">
                  {beat.numero} / {beat.eyebrow}
                </span>
                <h2 className="text-2xl text-palha-100 md:text-3xl">{beat.titulo}</h2>
                <p className="max-w-[46ch] text-base text-palha-200 md:text-lg">{beat.corpo}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Sem canvas, sem scroll-jacking — para prefers-reduced-motion e conexão lenta. */
function JornadaEstatica() {
  return (
    <section id="processo" className="bg-verde-700 py-e16">
      <div className="mx-auto flex max-w-conteudo flex-col gap-e16 px-e6">
        {jornada.map((beat) => (
          <Revelar key={beat.numero}>
            <div className="grid grid-cols-1 items-center gap-e6 md:grid-cols-2">
              <div className="md:order-2">
                <span className="font-dado text-xs uppercase tracking-[0.18em] text-cobre-300">
                  {beat.numero} / {beat.eyebrow}
                </span>
                <h2 className="mt-e3 text-3xl text-palha-100">{beat.titulo}</h2>
                <p className="mt-e3 max-w-[46ch] text-lg text-palha-200">{beat.corpo}</p>
              </div>
              <img
                src={caminhoFrame(beat.chave, 0)}
                alt=""
                className="aspect-[9/16] w-full max-w-xs justify-self-center rounded-md object-cover"
              />
            </div>
          </Revelar>
        ))}
      </div>
    </section>
  );
}
