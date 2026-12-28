// Desenho da cena animada do esquema da destilação (EsquemaDestilacao.tsx).
// A ilustração começa apagada, como um desenho; cada etapa acende a sua parte
// e liga o seu movimento. Pontos em % da ilustração (975 x 1024). As
// partículas dependem só do tempo, então nada precisa ser guardado entre quadros.

type Ponto = [x: number, y: number];

/** Quanto cada etapa está ligada, de 0 a 1. A sexta posição acende o resto. */
export type Ligado = [number, number, number, number, number, number];

const IMG = { w: 975, h: 1024 };

// A parte da ilustração que cada etapa acende.
const AREAS: Ponto[][][] = [
  [[[36, 66], [100, 60], [100, 100], [36, 100]]],
  [[[33, 68], [37, 54], [52, 44], [82, 44], [96, 54], [100, 68], [89, 71], [41, 71]]],
  [[[43, 10], [66, 10], [68, 0], [100, 0], [100, 12], [93, 20], [87, 27], [52, 27], [43, 20]]],
  [[[51, 25], [87, 25], [84, 47], [52, 47], [52, 33], [32, 51], [17, 47], [20, 34]]],
  [[[0, 60], [13, 47], [23, 44], [24, 56], [32, 62], [32, 100], [0, 100]]],
];

const CALDO: Ponto[] = [[40.5, 70.5], [88, 70.5], [86.5, 77], [83, 82], [77, 83.5], [49, 83], [44.5, 80], [42, 76]];
const CAMARA: Ponto[] = [[43, 69], [47, 60], [53, 54], [60, 49.5], [60.5, 47.5], [75, 47.5], [77, 50.5], [84, 56], [88, 69]];
const GOTAS_X = [57.5, 60.5, 64, 68.5, 72, 75, 81.5];

const limitar = (v: number) => Math.min(1, Math.max(0, v));
const resto = (v: number) => v - Math.floor(v);
/** Número fixo entre 0 e 1 para cada partícula. */
const sorte = (i: number, k: number) => resto(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
const curva = (a: Ponto, c: Ponto, b: Ponto, t: number): Ponto => {
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
};

function tela(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

/** Bolinha de luz que se desfaz nas bordas; base do fogo e do vapor. */
function bolaDeLuz(cor: string) {
  const [c, x] = tela(64, 64);
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, cor);
  g.addColorStop(1, "transparent");
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return c;
}

export function criarCena(img: HTMLImageElement, cor: (token: string) => string) {
  const palha = cor("--palha-100");
  const { w: W, h: H } = IMG;

  // Ilustração sobre o fundo da página (o branco dela vira a cor do fundo).
  const [colorida, cx] = tela(W, H);
  cx.fillStyle = palha;
  cx.fillRect(0, 0, W, H);
  cx.globalCompositeOperation = "multiply";
  cx.drawImage(img, 0, 0, W, H);

  // Versão apagada: sem cor e desbotada para o fundo.
  const [apagada, ax] = tela(W, H);
  ax.drawImage(colorida, 0, 0);
  ax.globalCompositeOperation = "color";
  ax.fillStyle = palha;
  ax.fillRect(0, 0, W, H);
  ax.globalCompositeOperation = "source-over";
  ax.globalAlpha = 0.62;
  ax.fillRect(0, 0, W, H);

  // Uma camada colorida por etapa, com borda suave: a máscara é desenhada
  // pequena e ampliada (o filtro de desfoque do canvas não existe no Safari).
  const camadas = AREAS.map((poligonos) => {
    const [mini, mx] = tela(40, 42);
    mx.scale(0.4, 0.42);
    for (const p of poligonos) {
      mx.beginPath();
      p.forEach(([x, y]) => mx.lineTo(x, y));
      mx.fill();
    }
    // só o pedaço usado, para não redesenhar a tela toda a cada quadro
    const xs = poligonos.flat().map((q) => q[0]);
    const ys = poligonos.flat().map((q) => q[1]);
    const x0 = Math.max(0, Math.min(...xs) - 4);
    const y0 = Math.max(0, Math.min(...ys) - 4);
    const x1 = Math.min(100, Math.max(...xs) + 4);
    const y1 = Math.min(100, Math.max(...ys) + 4);
    const [c, x] = tela(Math.round(((x1 - x0) * W) / 100), Math.round(((y1 - y0) * H) / 100));
    x.translate((-x0 * W) / 100, (-y0 * H) / 100);
    x.imageSmoothingQuality = "high";
    x.drawImage(mini, 0, 0, W, H);
    x.globalCompositeOperation = "source-in";
    x.drawImage(colorida, 0, 0);
    return { c, x0, y0, w: x1 - x0, h: y1 - y0 };
  });

  const luz = {
    brasa: bolaDeLuz(cor("--cobre-500")),
    chama: bolaDeLuz(cor("--garapa-400")),
    vapor: bolaDeLuz(palha),
  };
  const corBolha = cor("--garapa-200");
  const corBolhaCopo = cor("--verde-300");
  const corBrilho = palha;

  return function desenhar(ctx: CanvasRenderingContext2D, caixa: { x: number; y: number; w: number }, on: Ligado, t: number) {
    const u = caixa.w / 100; // 1% da largura
    const v = (caixa.w * H) / W / 100; // 1% da altura
    ctx.save();
    ctx.translate(caixa.x, caixa.y);

    const imagem = (c: CanvasImageSource, alfa: number, x0 = 0, y0 = 0, w = 100, h = 100) => {
      if (alfa <= 0) return;
      ctx.globalAlpha = alfa;
      ctx.drawImage(c, x0 * u, y0 * v, w * u, h * v);
    };
    if (on[5] < 1) imagem(apagada, 1);
    if (on[5] < 1) camadas.forEach((k, i) => imagem(k.c, on[i], k.x0, k.y0, k.w, k.h));
    imagem(colorida, on[5]);

    const recortar = (p: Ponto[]) => {
      ctx.beginPath();
      p.forEach(([x, y]) => ctx.lineTo(x * u, y * v));
      ctx.clip();
    };
    const mancha = (c: CanvasImageSource, x: number, y: number, rx: number, ry: number, alfa: number) => {
      ctx.globalAlpha = limitar(alfa);
      ctx.drawImage(c, (x - rx) * u, y * v - ry * u, 2 * rx * u, 2 * ry * u);
    };
    /** Reflexos correndo por um fio de água. */
    const correnteza = (a: Ponto, c: Ponto, b: Ponto, largura: number, alfa: number) => {
      ctx.strokeStyle = corBrilho;
      ctx.lineCap = "round";
      for (let i = 0; i < 9; i++) {
        const s = resto(t * 1.5 + i / 9 + sorte(i, 1) * 0.1);
        const lado = (sorte(i, 2) - 0.5) * largura;
        ctx.globalAlpha = alfa * Math.sin(Math.PI * s);
        ctx.lineWidth = (0.25 + sorte(i, 3) * 0.35) * u;
        ctx.beginPath();
        for (let k = 0; k <= 4; k++) {
          const [x, y] = curva(a, c, b, Math.min(1, s + k * 0.035));
          ctx.lineTo((x + lado) * u, y * v);
        }
        ctx.stroke();
      }
    };
    const ondas = (x: number, y: number, rx: number, ry: number, alfa: number) => {
      ctx.strokeStyle = corBrilho;
      for (let i = 0; i < 3; i++) {
        const s = resto(t * 0.75 + i / 3);
        ctx.globalAlpha = alfa * (1 - s);
        ctx.lineWidth = 0.3 * u;
        ctx.beginPath();
        ctx.ellipse(x * u, y * v, Math.max(0.1, rx * s) * u, Math.max(0.1, ry * s) * v, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    // 1. fogo e fervura
    if (on[0] > 0) {
      ctx.save();
      recortar([[45.5, 85.5], [83, 85.5], [83, 97.5], [45.5, 97.5]]);
      ctx.globalCompositeOperation = "lighter";
      const pulsa = 0.75 + 0.15 * Math.sin(t * 9) + 0.1 * Math.sin(t * 14.3);
      mancha(luz.brasa, 65, 93, 22, 9, 0.4 * pulsa * on[0]);
      for (let i = 0; i < 26; i++) {
        const s = resto(t * (0.7 + sorte(i, 1) * 0.7) + sorte(i, 2));
        const x = 50 + sorte(i, 3) * 30 + Math.sin(t * 5 + i) * 0.7;
        const r = (1.5 + sorte(i, 4) * 1.5) * (1 - s * 0.6);
        mancha(i % 3 ? luz.chama : luz.brasa, x, 95.5 - s * 9, r, r * 2.1, 0.5 * Math.sin(Math.PI * s) * on[0]);
      }
      ctx.restore();

      ctx.save();
      recortar(CALDO);
      ctx.strokeStyle = corBolha;
      for (let i = 0; i < 34; i++) {
        const s = resto(t * (0.22 + sorte(i, 5) * 0.3) + sorte(i, 6));
        const r = (0.35 + sorte(i, 7) * 0.75) * (0.6 + 0.4 * s);
        const x = 45 + sorte(i, 8) * 40 + Math.sin(t * 2 + i * 1.7) * 0.6;
        const y = 83.5 - s * 13;
        ctx.globalAlpha = 0.9 * on[0] * Math.min(1, s * 6, (1 - s) * 8);
        ctx.lineWidth = 0.18 * u;
        ctx.beginPath();
        ctx.arc(x * u, y * v, r * u, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = corBrilho;
        ctx.beginPath();
        ctx.arc((x - r * 0.35) * u, y * v - r * 0.35 * u, r * 0.22 * u, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 2. vapor subindo do caldo para o pescoço
    if (on[1] > 0) {
      ctx.save();
      recortar(CAMARA);
      for (let i = 0; i < 24; i++) {
        const s = resto(t * (0.13 + sorte(i, 9) * 0.1) + sorte(i, 10));
        const base = 46 + sorte(i, 11) * 40;
        const x = base + (67.5 - base) * s * s * 0.85 + Math.sin(t * 0.9 + i) * 1.3;
        const r = 3.5 + s * 4.5;
        mancha(luz.vapor, x, 70 - s * 24, r, r, 0.42 * Math.sin(Math.PI * s) * on[1]);
      }
      ctx.restore();
    }

    // 3. água fria caindo no capacete e escorrendo por fora
    if (on[2] > 0) {
      correnteza([74.6, 7.5], [72.4, 11], [71, 20.5], 1.9, 0.95 * on[2]);
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(68 * u, 20 * v, 16.5 * u, 2.1 * v, 0, 0, Math.PI * 2);
      ctx.clip();
      ondas(71, 20.5, 14, 2.4, 0.9 * on[2]);
      ctx.restore();
      ctx.fillStyle = corBrilho;
      GOTAS_X.forEach((x, i) => {
        for (let k = 0; k < 2; k++) {
          const s = resto(t * (0.32 + sorte(i, 12) * 0.2) + sorte(i, 13) + k / 2);
          ctx.globalAlpha = 0.9 * on[2] * Math.min(1, s * 6, (1 - s) * 6);
          ctx.beginPath();
          ctx.ellipse(x * u, (27 + s * s * 18) * v, 0.28 * u, (0.45 + s * 0.6) * u, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    // 4. dentro do capacete o vapor vira gotas, que correm pela alonga
    if (on[3] > 0) {
      ctx.save();
      recortar([[54, 29], [81.5, 29], [81, 46], [54, 46]]);
      for (let i = 0; i < 14; i++) {
        const s = resto(t * (0.16 + sorte(i, 14) * 0.1) + sorte(i, 15));
        const x = 60 + sorte(i, 16) * 15 + Math.sin(t + i) * 1.2;
        mancha(luz.vapor, x, 47 - s * 16, 3.6, 3.6, 0.5 * Math.sin(Math.PI * s) * on[3]);
      }
      ctx.restore();
      ctx.fillStyle = corBrilho;
      for (let i = 0; i < 11; i++) {
        // gotas de tamanhos e ritmos diferentes, que aceleram na descida
        const s = resto(t * (0.17 + sorte(i, 21) * 0.12) + sorte(i, 22)) ** 1.35;
        const [x, y0] = curva([56, 28.6], [44, 32.4], [21.8, 45.2], s);
        const y = y0 + (sorte(i, 23) - 0.5) * 1.8 * (1 - s * 0.6);
        const g = 0.5 + sorte(i, 24) * 0.7;
        const alfa = on[3] * Math.min(1, s * 8, (1 - s) * 10);
        mancha(luz.vapor, x, y, 2 * g, 1.6 * g, 0.5 * alfa);
        ctx.globalAlpha = 0.85 * alfa;
        ctx.beginPath();
        ctx.ellipse(x * u, y * v, (0.6 + s * 0.7) * g * u, 0.32 * g * u, -0.52, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 5. cachaça caindo no copo
    if (on[4] > 0) {
      correnteza([20.6, 46], [17, 54], [16, 72], 1.1, 0.95 * on[4]);
      ondas(15.8, 72.6, 7.6, 1.5, 0.95 * on[4]);
      for (let i = 0; i < 9; i++) {
        const s = resto(t * (0.35 + sorte(i, 17) * 0.3) + sorte(i, 18));
        ctx.globalAlpha = 0.8 * on[4] * (1 - s);
        ctx.lineWidth = 0.15 * u;
        ctx.strokeStyle = corBolhaCopo;
        ctx.beginPath();
        ctx.arc((15.8 + (sorte(i, 19) - 0.5) * 9) * u, (80 - s * 6.5) * v, (0.25 + sorte(i, 20) * 0.35) * u, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  };
}
