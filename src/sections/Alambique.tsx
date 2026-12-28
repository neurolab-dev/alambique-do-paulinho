import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  GIRO,
  ROLAGEM_ALAMBIQUE,
  TEMPO,
  pecas,
  textosCena,
  type ChavePeca,
} from "@/data/alambique";
import { asset } from "@/lib/asset";
import { caminhoFrame, frameDisponivel, imagemPronta, precarregar } from "@/lib/frames";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useConexaoLenta } from "@/hooks/useConexaoLenta";
import { useDesktop } from "@/hooks/useDesktop";
import { Revelar } from "@/components/ui/Revelar";

gsap.registerPlugin(ScrollTrigger);

/**
 * Estado de uma peça na tela: centro em px, escala da foto, giro em graus e
 * achatamento vertical (só para casar com o vídeo; sem isso, 1).
 */
type Estado = { x: number; y: number; k: number; r: number; a?: number };
type Chave = [momento: number, estado: Estado];

const FRAME = { w: 636, h: 693, eixo: 380 }; // eixo: centro do alambique montado

// Onde cada peça está no último frame do giro (centro e escala da foto em
// relação a ele) e onde ela se encaixa no alambique montado (em px da foto,
// a partir do centro do conjunto). Medido em prototipos/alambique-v2.
const NO_FRAME: Record<ChavePeca, Required<Estado>> = {
  caldeira: { x: 406.1, y: 491.8, k: 0.457, a: 0.945, r: -2.7 },
  capacete: { x: 414.6, y: 117, k: 0.4526, a: 0.984, r: -2.1 },
  alonga: { x: 116.5, y: 201.7, k: 0.4705, a: 0.957, r: -3.5 },
};
const ENCAIXE: Record<ChavePeca, { x: number; y: number }> = {
  caldeira: { x: 64, y: 191 },
  capacete: { x: 113, y: -376 },
  alonga: { x: -327, y: -313 },
};
const TAMANHO: Record<ChavePeca, { w: number; h: number }> = {
  caldeira: { w: 989, h: 866 },
  capacete: { w: 544, h: 488 },
  alonga: { w: 466, h: 281 },
};
// Ponto da etiqueta em relação ao centro da peça, em frações do tamanho dela.
const ETIQUETA: Record<ChavePeca, { x: number; y: number }> = {
  caldeira: { x: 0, y: 0.33 },
  capacete: { x: -0.04, y: 0.6 },
  alonga: { x: 0.24, y: 0.44 },
};
const CONJUNTO = { w: 1118, h: 1241 };
const ORDEM: ChavePeca[] = ["caldeira", "alonga", "capacete"]; // de trás para a frente
const AMPLIACAO_MAX = 1.2; // acima disso a foto da peça perde nitidez

const TROCA = 0.015; // do último frame do giro para as peças em alta
const FADE = 0.013;

const limitar = (v: number) => Math.min(1, Math.max(0, v));
const suave = (t: number) => t * t * (3 - 2 * t);
/** Dispara rápido, passa um pouco do ponto e assenta. */
const estouro = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
const faixa = (p: number, a: number, b: number) => limitar((p - a) / (b - a));

function montarRoteiro(cw: number, ch: number, topo: number, desktop: boolean) {
  // centro e caixa da peça em destaque; no celular o texto fica embaixo
  const foco = desktop
    ? { x: cw * 0.32, y: (ch + topo) / 2, w: cw * 0.48, h: (ch - topo) * 0.8 }
    : { x: cw * 0.5, y: (topo + ch * 0.55) / 2, w: cw * 0.86, h: (ch * 0.55 - topo) * 0.9 };

  const escalaFrame = Math.min((foco.w * 1.12) / FRAME.w, (foco.h * 1.08) / FRAME.h);
  const origemFrame = {
    x: desktop ? foco.x - FRAME.eixo * escalaFrame : foco.x - (FRAME.w / 2) * escalaFrame,
    y: foco.y - (FRAME.h / 2) * escalaFrame,
  };
  const escalaMontado = Math.min(foco.w / CONJUNTO.w, foco.h / CONJUNTO.h);

  const altura = ch - topo;
  const espalhado: Record<ChavePeca, Estado> = desktop
    ? {
        caldeira: { x: cw * 0.49, y: topo + altura * 0.7, k: Math.min((altura * 0.56) / 866, (cw * 0.4) / 989), r: -5 },
        capacete: { x: cw * 0.77, y: topo + altura * 0.27, k: Math.min((altura * 0.46) / 488, (cw * 0.3) / 544), r: 11 },
        alonga: { x: cw * 0.18, y: topo + altura * 0.3, k: Math.min((altura * 0.4) / 281, (cw * 0.28) / 466), r: -13 },
      }
    : {
        caldeira: { x: cw * 0.5, y: topo + altura * 0.7, k: Math.min((altura * 0.36) / 866, (cw * 0.8) / 989), r: -5 },
        capacete: { x: cw * 0.71, y: topo + altura * 0.2, k: Math.min((altura * 0.27) / 488, (cw * 0.52) / 544), r: 10 },
        alonga: { x: cw * 0.27, y: topo + altura * 0.36, k: Math.min((altura * 0.2) / 281, (cw * 0.48) / 466), r: -12 },
      };

  const emFoco = (c: ChavePeca): Estado => ({
    x: foco.x,
    y: foco.y,
    k: Math.min(foco.w / TAMANHO[c].w, foco.h / TAMANHO[c].h, AMPLIACAO_MAX),
    r: 0,
  });
  // fora da tela, cada uma para um lado, dando lugar à peça em destaque
  const fora: Record<ChavePeca, Estado> = {
    caldeira: { ...emFoco("caldeira"), y: ch + TAMANHO.caldeira.h * emFoco("caldeira").k },
    capacete: { ...emFoco("capacete"), y: -TAMANHO.capacete.h * emFoco("capacete").k, r: 14 },
    alonga: { ...emFoco("alonga"), x: -TAMANHO.alonga.w * emFoco("alonga").k, r: -16 },
  };
  const noFrame = (c: ChavePeca): Estado => ({
    x: origemFrame.x + NO_FRAME[c].x * escalaFrame,
    y: origemFrame.y + NO_FRAME[c].y * escalaFrame,
    k: NO_FRAME[c].k * escalaFrame,
    r: NO_FRAME[c].r,
    a: NO_FRAME[c].a,
  });
  const montado = (c: ChavePeca): Estado => ({
    x: foco.x + ENCAIXE[c].x * escalaMontado,
    y: foco.y + ENCAIXE[c].y * escalaMontado,
    k: escalaMontado,
    r: 0,
  });

  const T = TEMPO;
  const inicio = (c: ChavePeca): Chave[] => [
    [T.fimDoGiro + TROCA, noFrame(c)],
    [T.explodiu, espalhado[c]],
    [T.fimDaExplosao, espalhado[c]],
  ];
  const chaves: Record<ChavePeca, Chave[]> = {
    caldeira: [
      ...inicio("caldeira"),
      [T.caldeira, emFoco("caldeira")],
      [T.capacete - 0.05, emFoco("caldeira")],
      [T.capacete, fora.caldeira],
      [T.montado - 0.06, fora.caldeira],
      [T.montado, montado("caldeira")],
    ],
    capacete: [
      ...inicio("capacete"),
      [T.caldeira, fora.capacete],
      [T.capacete - 0.05, fora.capacete],
      [T.capacete, emFoco("capacete")],
      [T.alonga - 0.05, emFoco("capacete")],
      [T.alonga, fora.capacete],
      [T.montado - 0.06, fora.capacete],
      [T.montado, montado("capacete")],
    ],
    alonga: [
      ...inicio("alonga"),
      [T.caldeira, fora.alonga],
      [T.alonga - 0.05, fora.alonga],
      [T.alonga, emFoco("alonga")],
      [T.montado - 0.06, emFoco("alonga")],
      [T.montado, montado("alonga")],
    ],
  };
  return { chaves, origemFrame, escalaFrame, foco };
}

function estadoEm(chaves: Chave[], p: number): Estado {
  if (p <= chaves[0][0]) return chaves[0][1];
  for (let i = 1; i < chaves.length; i++) {
    const [t0, a] = chaves[i - 1];
    const [t1, b] = chaves[i];
    if (p <= t1) {
      const t = (p - t0) / (t1 - t0);
      const e = i === 1 ? estouro(t) : suave(t);
      const m = (u: number, v: number) => u + (v - u) * e;
      return { x: m(a.x, b.x), y: m(a.y, b.y), k: m(a.k, b.k), r: m(a.r, b.r), a: m(a.a ?? 1, b.a ?? 1) };
    }
  }
  return chaves[chaves.length - 1][1];
}

// Fagulhas de cobre da explosão: direções fixas, para a cena ser sempre igual
// na ida e na volta da rolagem.
const FAGULHAS = Array.from({ length: 46 }, (_, i) => ({
  angulo: i * 2.39996,
  alcance: 0.35 + ((i * 37) % 100) / 130,
  raio: 1 + ((i * 53) % 100) / 45,
}));

/**
 * O alambique em destaque: gira conforme a rolagem (frames), se abre e, com as
 * peças trocadas pelas fotos em alta, explode pela tela. Depois cada peça vem
 * para a frente com a sua explicação e o conjunto se monta de novo.
 * A rolagem suave (Lenis) é criada em Jornada.tsx e vale para a página toda.
 */
export function Alambique() {
  const reduzido = usePrefersReducedMotion();
  const conexaoLenta = useConexaoLenta();
  const desktop = useDesktop();
  const modoEstatico = reduzido || conexaoLenta;

  const secaoRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const brilhoRef = useRef<HTMLDivElement>(null);
  const textosRef = useRef<Array<HTMLDivElement | null>>([]);
  const etiquetasRef = useRef<Partial<Record<ChavePeca, HTMLDivElement | null>>>({});

  useEffect(() => {
    if (modoEstatico) return;
    const secao = secaoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!secao || !canvas || !ctx) return;

    const estilo = getComputedStyle(document.documentElement);
    const coresFagulha = ["--garapa-200", "--cobre-300", "--garapa-400"].map((v) =>
      estilo.getPropertyValue(v).trim()
    );

    // As imagens só começam a baixar quando a seção está chegando.
    let frames: HTMLImageElement[] = [];
    const fotos: Partial<Record<ChavePeca, HTMLImageElement>> = {};
    const observador = new IntersectionObserver(
      (entradas) => {
        if (!entradas.some((e) => e.isIntersecting)) return;
        observador.disconnect();
        for (const c of ORDEM) {
          const img = new Image();
          img.src = asset(`alambique/${c}.webp`);
          fotos[c] = img;
        }
        frames = precarregar(GIRO.chave, GIRO.frameCount);
      },
      { rootMargin: "250% 0px" }
    );
    observador.observe(secao);

    let cw = 0;
    let ch = 0;
    let roteiro = montarRoteiro(1, 1, 0, desktop);
    function redimensionar() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = canvas!.clientWidth;
      ch = canvas!.clientHeight;
      canvas!.width = cw * dpr;
      canvas!.height = ch * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.imageSmoothingQuality = "high";
      const topo = document.querySelector("header")?.offsetHeight ?? 0;
      roteiro = montarRoteiro(cw, ch, topo, desktop);
    }
    redimensionar();
    window.addEventListener("resize", redimensionar);

    function desenhar(p: number, tempo: number) {
      ctx!.clearRect(0, 0, cw, ch);
      const { chaves, origemFrame, escalaFrame, foco } = roteiro;
      const explosao = faixa(p, TEMPO.fimDoGiro + TROCA, TEMPO.explodiu);
      const solto = Math.min(explosao, 1 - faixa(p, TEMPO.fimDaExplosao, TEMPO.caldeira));

      const brilho = brilhoRef.current;
      if (brilho) {
        brilho.style.opacity = String(0.45 + 0.55 * solto);
        brilho.style.transform = `translate(-50%, -50%) scale(${0.8 + 0.9 * solto})`;
        brilho.style.left = `${foco.x + (cw / 2 - foco.x) * solto}px`;
        brilho.style.top = `${foco.y + (ch / 2 - foco.y) * solto}px`;
      }

      if (explosao > 0 && explosao < 1) {
        const alcance = Math.hypot(cw, ch) * 0.6;
        const d = 1 - (1 - explosao) ** 3;
        FAGULHAS.forEach((f, i) => {
          ctx!.globalAlpha = Math.sin(Math.PI * explosao) * 0.8;
          ctx!.fillStyle = coresFagulha[i % coresFagulha.length];
          ctx!.beginPath();
          ctx!.arc(
            foco.x + Math.cos(f.angulo) * alcance * f.alcance * d,
            foco.y + Math.sin(f.angulo) * alcance * f.alcance * d,
            f.raio,
            0,
            Math.PI * 2
          );
          ctx!.fill();
        });
        ctx!.globalAlpha = 1;
      }

      const fotosProntas = ORDEM.every((c) => imagemPronta(fotos[c]));
      const troca = fotosProntas ? faixa(p, TEMPO.fimDoGiro, TEMPO.fimDoGiro + TROCA) : 0;

      if (troca < 1) {
        const giro = faixa(p, 0, TEMPO.fimDoGiro);
        const img = frameDisponivel(frames, Math.round(giro * (GIRO.frameCount - 1)));
        if (img) {
          ctx!.drawImage(img, origemFrame.x, origemFrame.y, FRAME.w * escalaFrame, FRAME.h * escalaFrame);
        }
      }

      ORDEM.forEach((c, i) => {
        const e = estadoEm(chaves[c], p);
        // flutuação leve enquanto as peças estão soltas na tela
        const y = e.y + Math.sin(tempo * 1.3 + i * 2.1) * 7 * solto;
        const { w, h } = TAMANHO[c];
        if (troca > 0) {
          ctx!.save();
          ctx!.globalAlpha = troca;
          ctx!.translate(e.x, y);
          ctx!.rotate((e.r * Math.PI) / 180);
          ctx!.scale(1, e.a ?? 1);
          ctx!.drawImage(fotos[c]!, (-w * e.k) / 2, (-h * e.k) / 2, w * e.k, h * e.k);
          ctx!.restore();
        }

        const etiqueta = etiquetasRef.current[c];
        if (etiqueta) {
          const visivel =
            faixa(p, TEMPO.explodiu - 0.035, TEMPO.explodiu) *
            (1 - faixa(p, TEMPO.fimDaExplosao, TEMPO.fimDaExplosao + 0.015));
          etiqueta.style.opacity = String(visivel);
          etiqueta.style.left = `${e.x + ETIQUETA[c].x * w * e.k}px`;
          etiqueta.style.top = `${y + ETIQUETA[c].y * h * e.k}px`;
        }
      });
    }

    function atualizarTextos(p: number) {
      textosCena.forEach((t, i) => {
        const el = textosRef.current[i];
        if (!el) return;
        const entrou = t.entra === 0 ? 1 : faixa(p, t.entra, t.entra + FADE);
        const saiu = t.sai === 1 ? 0 : faixa(p, t.sai - FADE, t.sai);
        const o = p >= t.entra && p <= t.sai ? entrou * (1 - saiu) : 0;
        el.style.opacity = String(o);
        el.style.transform = `translateY(${(1 - o) * 16}px)`;
      });
    }

    const trigger = ScrollTrigger.create({ trigger: secao, start: "top top", end: "bottom bottom" });

    // Só desenha com a seção na tela.
    const aoTick = (tempo: number) => {
      const r = secao.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      desenhar(trigger.progress, tempo);
      atualizarTextos(trigger.progress);
    };
    gsap.ticker.add(aoTick);

    return () => {
      gsap.ticker.remove(aoTick);
      window.removeEventListener("resize", redimensionar);
      observador.disconnect();
      trigger.kill();
    };
  }, [modoEstatico, desktop]);

  if (modoEstatico) return <AlambiqueEstatico />;

  return (
    <section
      id="alambique"
      ref={secaoRef}
      className="relative bg-verde-900"
      style={{ height: `${ROLAGEM_ALAMBIQUE + 100}vh` }}
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <div
          ref={brilhoRef}
          className="brilho-cobre absolute aspect-square w-[90vmin]"
          aria-hidden="true"
        />
        <div className="textura-grao" />
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />

        {pecas.map((peca) => (
          <div
            key={peca.chave}
            ref={(el) => {
              etiquetasRef.current[peca.chave] = el;
            }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg bg-palha-100 px-e4 py-e2 text-center shadow-lg"
            style={{ opacity: 0 }}
            aria-hidden="true"
          >
            <span className="block font-display text-lg font-black italic text-verde-900">{peca.nome}</span>
            <span className="hidden text-terra-600 md:block md:text-xs lg:text-sm">{peca.resumo}</span>
          </div>
        ))}

        {textosCena.map((t, i) => (
          <div
            key={t.id}
            ref={(el) => {
              textosRef.current[i] = el;
            }}
            className="pointer-events-none absolute inset-0 flex items-start px-e6 pt-[57vh] lg:items-center lg:px-e16 lg:pt-0"
            style={{ opacity: 0 }}
          >
            <div className="mx-auto flex max-w-[62ch] flex-col items-center gap-e4 text-center lg:ml-auto lg:mr-0 lg:max-w-[36vw] lg:items-start lg:text-left">
              <span className="font-dado text-xs uppercase tracking-[0.18em] text-cobre-300">{t.eyebrow}</span>
              <h2 className="text-3xl text-palha-100">{t.titulo}</h2>
              <p className="max-w-[46ch] text-lg text-palha-200">{t.corpo}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Sem animação: o alambique já aberto e a explicação de cada peça. */
function AlambiqueEstatico() {
  const [abertura] = textosCena;
  return (
    <section id="alambique" className="bg-verde-900 py-e16">
      <Revelar className="mx-auto grid max-w-conteudo grid-cols-1 items-center gap-e8 px-e6 md:grid-cols-2">
        <img
          src={caminhoFrame(GIRO.chave, GIRO.frameCount - 1)}
          alt="Alambique de cobre separado em caldeira, capacete e alonga"
          className="w-full max-w-md justify-self-center"
        />
        <div>
          <span className="font-dado text-xs uppercase tracking-[0.18em] text-cobre-300">{abertura.eyebrow}</span>
          <h2 className="mt-e3 text-3xl text-palha-100">{abertura.titulo}</h2>
          <dl className="mt-e6 flex max-w-[46ch] flex-col gap-e4">
            {textosCena
              .filter((t) => pecas.some((p) => p.chave === t.id))
              .map((t) => (
                <div key={t.id}>
                  <dt className="font-semibold text-cobre-300">{t.titulo}</dt>
                  <dd className="mt-e1 text-palha-200">{t.corpo}</dd>
                </div>
              ))}
          </dl>
        </div>
      </Revelar>
    </section>
  );
}
