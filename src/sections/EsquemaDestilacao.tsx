import { esquema } from "@/data/alambique";
import { asset } from "@/lib/asset";
import { Revelar } from "@/components/ui/Revelar";

// Desktop: ilustração no centro, cartões dos lados e uma linha de cada cartão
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

/**
 * Como funciona a destilação: o alambique em corte com as cinco etapas.
 * Fundo claro fixo, nos dois temas, porque a ilustração foi feita sobre branco.
 */
export function EsquemaDestilacao() {
  return (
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
