import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ROLAGEM_ESQUEMA, TEMPO_ESQUEMA, esquema } from "@/data/alambique";
import { asset } from "@/lib/asset";
import { criarCena, type Ligado } from "@/lib/cenaDestilacao";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useConexaoLenta } from "@/hooks/useConexaoLenta";
import { useDesktop } from "@/hooks/useDesktop";
import { Revelar } from "@/components/ui/Revelar";

gsap.registerPlugin(ScrollTrigger);

// Versão sem animação, desktop: ilustração no centro, cartões dos lados e uma linha de cada cartão
// até o ponto da ilustração. Medidas na grade do esquema (1536 x 1024), em que
// a ilustração ocupa de 280 a 1255.
const GRADE = { w: 1536, h: 1024, ilustracaoX: 280, ilustracaoW: 975 };
const LARGURA_CARTAO = 300;
const CARTOES = [
  { x: 1236, y: 730 },
  { x: 1236, y: 440 },
  { x: 1236, y: 150 },
  { x: 0, y: 150 },
  { x: 0, y: 440 },
];

const pct = (v: number, total: number) => `${(v / total) * 100}%`;

function Numero({ n }: { n: number }) {
  return (
    <span className="flex h-7 w-7 lg:h-8 lg:w-8 flex-none items-center justify-center rounded-full bg-verde-700 font-display text-base font-black text-palha-100 ring-2 ring-palha-100">
      {n}
    </span>
  );
}

function Ilustracao({ className = "" }: { className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <img
        src={asset("alambique/esquema.webp")}
        alt={esquema.alt}
        width={975}
        height={1024}
        loading="lazy"
        className="h-auto w-full mix-blend-multiply"
      />
      {esquema.rotulos.map((r) => (
        <span
          key={r.texto}
          aria-hidden="true"
          className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md bg-palha-100 px-e2 py-e1 text-xs font-semibold text-carvao lg:px-e3 lg:text-sm"
          style={{ left: `${r.x * 100}%`, top: `${r.y * 100}%` }}
        >
          {r.texto}
        </span>
      ))}
    </div>
  );
}

const limitar = (v: number) => Math.min(1, Math.max(0, v));
const suave = (t: number) => t * t * (3 - 2 * t);
const faixa = (p: number, a: number, b: number) => limitar((p - a) / (b - a));

const PROPORCAO = 975 / 1024;
// Desktop: de que lado da ilustração fica cada cartão e a que altura (fração).
const LADOS = [
  { direita: true, y: 0.68 },
  { direita: true, y: 0.37 },
  { direita: true, y: 0.06 },
  { direita: false, y: 0.06 },
  { direita: false, y: 0.4 },
];
const CARTAO = { min: 200, max: 300, vao: 32 };
const ACENDE = 0.055; // quanto de rolagem uma etapa leva para acender
const FADE = 0.014;
const INTEIRA = { x: 0.5, y: 0.5, z: 1 };

/**
 * Como funciona a destilação, contada pela rolagem: a ilustração começa
 * apagada e cada etapa acende a sua parte, com movimento (fogo, vapor, água,
 * gotas, cachaça) e a explicação. No desktop os cartões vão ficando dos lados;
 * no celular a câmera se aproxima e a explicação troca embaixo.
 * Fundo claro fixo, nos dois temas, porque a ilustração foi feita sobre branco.
 */
export function EsquemaDestilacao() {
  const reduzido = usePrefersReducedMotion();
  const conexaoLenta = useConexaoLenta();
  const desktop = useDesktop();
  const modoEstatico = reduzido || conexaoLenta;

  const secaoRef = useRef<HTMLElement>(null);
  const palcoRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const cartoesRef = useRef<Array<HTMLLIElement | null>>([]);
  const numerosRef = useRef<Array<HTMLSpanElement | null>>([]);
  const rotulosRef = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    if (modoEstatico) return;
    const secao = secaoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!secao || !canvas || !ctx) return;

    const estilo = getComputedStyle(document.documentElement);
    const cor = (token: string) => estilo.getPropertyValue(token).trim();
    const corLinha = cor("--verde-700");
    const corFundo = cor("--palha-100");

    let cena: ReturnType<typeof criarCena> | null = null;
    const observador = new IntersectionObserver(
      (entradas) => {
        if (!entradas.some((e) => e.isIntersecting)) return;
        observador.disconnect();
        const img = new Image();
        img.onload = () => {
          cena = criarCena(img, cor);
        };
        img.fetchPriority = "high"; // passa na frente dos frames das outras cenas
        img.src = asset("alambique/esquema.webp");
      },
      { rootMargin: "200% 0px" }
    );
    observador.observe(secao);

    let cw = 0;
    let ch = 0;
    let base = { x: 0, y: 0, w: 0, h: 0 }; // ilustração inteira no palco
    let cartaoW = 0;
    function redimensionar() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = canvas!.clientWidth;
      ch = canvas!.clientHeight;
      canvas!.width = cw * dpr;
      canvas!.height = ch * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.imageSmoothingQuality = "high";
      const larguraMax = desktop ? cw - 2 * (CARTAO.min + 2 * CARTAO.vao) : cw * 0.94;
      const w = Math.min(ch * PROPORCAO, larguraMax);
      const h = w / PROPORCAO;
      base = { x: (cw - w) / 2, y: (ch - h) / 2, w, h };
      cartaoW = Math.min(CARTAO.max, base.x - 2 * CARTAO.vao);
      cartoesRef.current.forEach((el, i) => {
        if (!el) return;
        const { direita, y } = LADOS[i];
        el.style.width = desktop ? `${cartaoW}px` : "";
        el.style.left = desktop ? `${direita ? base.x + base.w + CARTAO.vao : base.x - CARTAO.vao - cartaoW}px` : "";
        el.style.top = desktop ? `${palcoRef.current!.offsetTop + base.y + y * base.h}px` : "";
      });
    }
    redimensionar();
    window.addEventListener("resize", redimensionar);

    const { etapas: inicios, completo } = TEMPO_ESQUEMA;

    /** Recorte da ilustração neste momento da rolagem. */
    function camera(p: number) {
      if (desktop) return base;
      let de: typeof INTEIRA = INTEIRA;
      let v = { ...INTEIRA };
      const paradas = [...esquema.etapas.map((e, i) => ({ em: inicios[i], alvo: e.camera })), { em: completo, alvo: INTEIRA }];
      for (const { em, alvo } of paradas) {
        const t = suave(faixa(p, em - 0.03, em + 0.04));
        v = { x: de.x + (alvo.x - de.x) * t, y: de.y + (alvo.y - de.y) * t, z: de.z + (alvo.z - de.z) * t };
        if (t < 1) break;
        de = alvo;
      }
      const w = base.w * v.z;
      const h = base.h * v.z;
      // a ilustração nunca descola da borda do palco quando é maior que ele
      const encaixar = (pos: number, tam: number, total: number) =>
        tam <= total ? (total - tam) / 2 : Math.min(0, Math.max(total - tam, pos));
      return { x: encaixar(cw / 2 - v.x * w, w, cw), y: encaixar(ch / 2 - v.y * h, h, ch), w, h };
    }

    function atualizar(p: number, tempo: number) {
      const caixa = camera(p);
      const on = [...inicios, completo].map((em) => suave(faixa(p, em, em + ACENDE))) as Ligado;
      ctx!.globalAlpha = 1;
      ctx!.fillStyle = corFundo;
      ctx!.fillRect(0, 0, cw, ch);
      cena?.(ctx!, caixa, on, tempo);

      const atual = inicios.reduce((n, em, i) => (p >= em ? i : n), -1);
      const intro = introRef.current;
      if (intro) intro.style.opacity = String(desktop ? 1 : 1 - faixa(p, inicios[0] - FADE, inicios[0]));

      esquema.etapas.forEach((e, i) => {
        const px = caixa.x + e.x * caixa.w;
        const py = caixa.y + e.y * caixa.h;
        const cartao = cartoesRef.current[i];
        const fim = inicios[i + 1] ?? 2;
        const traco = suave(faixa(p, inicios[i], inicios[i] + ACENDE * 0.7));

        if (desktop && traco > 0) {
          // linha do cartão até o ponto, que se desenha com a rolagem
          const { direita, y } = LADOS[i];
          const s = direita ? 1 : -1;
          const x0 = direita ? caixa.x + caixa.w + CARTAO.vao : caixa.x - CARTAO.vao;
          const y0 = caixa.y + y * caixa.h + 36;
          const dobra = x0 - s * 24;
          const t1 = limitar(traco * 4);
          const t2 = limitar((traco - 0.25) / 0.75);
          ctx!.globalAlpha = 1;
          ctx!.strokeStyle = corLinha;
          ctx!.lineWidth = 2;
          ctx!.lineJoin = "round";
          ctx!.beginPath();
          ctx!.moveTo(x0, y0);
          ctx!.lineTo(x0 + (dobra - x0) * t1, y0);
          if (t2 > 0) ctx!.lineTo(dobra + (px - dobra) * t2, y0 + (py - y0) * t2);
          ctx!.stroke();
        }

        const numero = numerosRef.current[i];
        if (numero) {
          const pulso = i === atual ? 1 + 0.12 * Math.sin(tempo * 4) : 0.85;
          numero.style.opacity = String(desktop ? faixa(traco, 0.9, 1) : traco);
          numero.style.transform = `translate(${px}px, ${py}px) translate(-50%, -50%) scale(${pulso})`;
        }
        if (cartao) {
          const o = desktop ? traco : faixa(p, inicios[i], inicios[i] + FADE) * (1 - faixa(p, fim - FADE, fim));
          cartao.style.opacity = String(o);
          cartao.style.transform = desktop
            ? `translateX(${(1 - o) * (LADOS[i].direita ? 32 : -32)}px)`
            : `translateY(${(1 - o) * 16}px)`;
          cartao.dataset.ativo = String(i === atual && p < completo);
        }
      });

      esquema.rotulos.forEach((r, i) => {
        const el = rotulosRef.current[i];
        if (!el) return;
        const x = caixa.x + r.x * caixa.w;
        const y = caixa.y + r.y * caixa.h;
        const meia = el.offsetWidth / 2 + 4;
        // no celular, só os rótulos que cabem inteiros no palco
        const cabe = x > meia - 8 && x < cw - meia + 8 && y > 12 && y < ch - 12;
        el.style.opacity = String(cabe ? faixa(on[r.etapa], 0.5, 1) : 0);
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      });
    }

    const trigger = ScrollTrigger.create({ trigger: secao, start: "top top", end: "bottom bottom" });
    const aoTick = (tempo: number) => {
      const r = secao.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      atualizar(trigger.progress, tempo);
    };
    gsap.ticker.add(aoTick);

    return () => {
      gsap.ticker.remove(aoTick);
      window.removeEventListener("resize", redimensionar);
      observador.disconnect();
      trigger.kill();
    };
  }, [modoEstatico, desktop]);

  if (modoEstatico) return <EsquemaEstatico />;

  return (
    <section
      id="destilacao"
      ref={secaoRef}
      className="relative bg-palha-100"
      style={{ height: `${ROLAGEM_ESQUEMA + 100}vh` }}
    >
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden pb-e4 pt-[96px] lg:pb-e6">
        <div className="px-e6 text-center">
          <span className="font-dado text-xs uppercase tracking-[0.18em] text-cobre-700">{esquema.eyebrow}</span>
          <h2 className="mt-e1 text-xl text-carvao lg:text-2xl">{esquema.titulo}</h2>
        </div>

        <div ref={palcoRef} className="relative mt-e3 min-h-0 flex-1 overflow-hidden lg:overflow-visible">
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" role="img" aria-label={esquema.alt} />
          {esquema.rotulos.map((r, i) => (
            <span
              key={r.texto}
              ref={(el) => {
                rotulosRef.current[i] = el;
              }}
              aria-hidden="true"
              className="absolute left-0 top-0 whitespace-nowrap rounded-md bg-palha-100 px-e2 py-e1 text-xs font-semibold text-carvao shadow-sm lg:text-sm"
              style={{ opacity: 0 }}
            >
              {r.texto}
            </span>
          ))}
          {esquema.etapas.map((e, i) => (
            <span
              key={e.titulo}
              ref={(el) => {
                numerosRef.current[i] = el;
              }}
              aria-hidden="true"
              className="absolute left-0 top-0"
              style={{ opacity: 0 }}
            >
              <Numero n={i + 1} />
            </span>
          ))}
        </div>

        {/* desktop: cartões posicionados dos lados da ilustração; celular: um por vez, embaixo */}
        <div className="relative h-[132px] flex-none px-e6 lg:static lg:h-0 lg:px-0">
          <p
            ref={introRef}
            className="absolute inset-x-0 top-0 mx-auto max-w-[46ch] px-e6 pt-e4 text-center text-terra-800 lg:hidden"
          >
            {esquema.corpo}
          </p>
          <ol className="lg:absolute lg:inset-0">
            {esquema.etapas.map((e, i) => (
              <li
                key={e.titulo}
                ref={(el) => {
                  cartoesRef.current[i] = el;
                }}
                data-ativo="false"
                className="group absolute inset-x-0 top-0 px-e6 pt-e3 lg:inset-x-auto lg:p-0"
                style={{ opacity: 0 }}
              >
                <div className="mx-auto max-w-md rounded-lg border border-palha-300 bg-palha-100 p-e4 shadow-md transition-colors duration-media group-data-[ativo=true]:border-cobre-500">
                  <div className="flex items-center gap-e3">
                    <Numero n={i + 1} />
                    <h3 className="text-base text-verde-700">{e.titulo}</h3>
                  </div>
                  <p className="mt-e2 text-sm text-terra-800">{e.corpo}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** Sem animação: o esquema completo, com os cinco cartões. */
function EsquemaEstatico() {  return (
    <section id="destilacao" className="bg-palha-100 py-e16">
      <div className="mx-auto max-w-conteudo px-e6">
        <Revelar className="mx-auto mb-e12 max-w-[62ch] text-center">
          <span className="font-dado text-xs uppercase tracking-[0.18em] text-cobre-700">{esquema.eyebrow}</span>
          <h2 className="mt-e3 text-2xl text-carvao">{esquema.titulo}</h2>
          <p className="mt-e4 text-terra-800">{esquema.corpo}</p>
        </Revelar>

        {/* desktop */}
        <div className="relative hidden lg:block" style={{ aspectRatio: `${GRADE.w} / ${GRADE.h}` }}>
          <div
            className="absolute inset-y-0"
            style={{ left: pct(GRADE.ilustracaoX, GRADE.w), width: pct(GRADE.ilustracaoW, GRADE.w) }}
          >
            <Ilustracao />
          </div>
          <svg
            viewBox={`0 0 ${GRADE.w} ${GRADE.h}`}
            className="absolute inset-0 h-full w-full text-verde-700"
            aria-hidden="true"
          >
            {esquema.etapas.map((e, i) => {
              const c = CARTOES[i];
              const daDireita = c.x > 0;
              const x0 = daDireita ? c.x : LARGURA_CARTAO;
              const y0 = c.y + 50;
              const x1 = GRADE.ilustracaoX + e.x * GRADE.ilustracaoW;
              const y1 = e.y * GRADE.h;
              const dobra = x0 + (daDireita ? -1 : 1) * 40;
              return (
                <g key={e.titulo}>
                  <polyline
                    points={`${x0},${y0} ${dobra},${y0} ${x1},${y1}`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={4}
                  />
                  <circle cx={x1} cy={y1} r={11} fill="currentColor" className="stroke-palha-100" strokeWidth={4} />
                </g>
              );
            })}
          </svg>
          <ol>
            {esquema.etapas.map((e, i) => (
              <li
                key={e.titulo}
                className="absolute"
                style={{
                  left: pct(CARTOES[i].x, GRADE.w),
                  top: pct(CARTOES[i].y, GRADE.h),
                  width: pct(LARGURA_CARTAO, GRADE.w),
                }}
              >
                <Revelar atraso={i * 140}>
                  <div className="rounded-lg border border-palha-300 bg-palha-100 p-e4 shadow-md">
                    <div className="flex items-center gap-e3">
                      <Numero n={i + 1} />
                      <h3 className="text-base text-verde-700">{e.titulo}</h3>
                    </div>
                    <p className="mt-e3 text-sm text-terra-800">{e.corpo}</p>
                  </div>
                </Revelar>
              </li>
            ))}
          </ol>
        </div>

        {/* celular e tablet: números na ilustração e lista embaixo */}
        <div className="lg:hidden">
          <div className="relative mx-auto max-w-md">
            <Ilustracao />
            {esquema.etapas.map((e, i) => (
              <span
                key={e.titulo}
                aria-hidden="true"
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${e.x * 100}%`, top: `${e.y * 100}%` }}
              >
                <Numero n={i + 1} />
              </span>
            ))}
          </div>
          <ol className="mx-auto mt-e8 flex max-w-md flex-col gap-e6">
            {esquema.etapas.map((e, i) => (
              <li key={e.titulo}>
                <Revelar className="flex gap-e4">
                  <Numero n={i + 1} />
                  <div>
                    <h3 className="text-lg text-verde-700">{e.titulo}</h3>
                    <p className="mt-e2 text-terra-800">{e.corpo}</p>
                  </div>
                </Revelar>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
