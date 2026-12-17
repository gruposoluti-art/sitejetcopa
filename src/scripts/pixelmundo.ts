// Mundo em pixel art, desenhado por código quadro a quadro numa tela pequena e ampliada sem suavização.
// Tudo é original: orla do Rio (Pão de Açúcar, Dois Irmãos, Pedra da Gávea, Urca), calçadão de ondas,
// quiosques, coqueiros, prédios com janelas, mar em faixas. As cores vêm da hora do dia (jornada.ts).

export type RGB = [number, number, number];
export type Luz = { topo: RGB; meio: RGB; baixo: RGB; sol: RGB; agua: RGB; luz: number; nuvem: number;
  rochaA: RGB; rochaB: RGB; longe: RGB; predio: RGB; janelas: number; borda: number };

export type Cena = {
  t: number;          // segundos
  p: number;          // progresso da jornada 0..1
  h: number;          // hora do dia
  L: Luz;
  cam: number;        // quanto a orla já andou (px internos)
  sx: number; sy: number; // sol: 0..1 na largura, altura 0..0.5
  veic: Veiculo[];
  cx: number;         // centro horizontal da área livre (px internos)
};
export type Veiculo = { tipo: 'sup' | 'jet' | 'tow' | 'lancha'; x: number; y: number; vira: number; thr: number; vis: boolean };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const mul = (a: RGB, k: number): RGB => [a[0] * k, a[1] * k, a[2] * k];
// cor → inteiro ABGR, com a paleta "achatada" em degraus como num console antigo
const pk = (c: RGB) => {
  const q = (v: number) => Math.min(255, Math.round(clamp(v) * 31) * 8.226) | 0;
  return (255 << 24) | (q(c[2]) << 16) | (q(c[1]) << 8) | q(c[0]);
};
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const bayer = (x: number, y: number) => BAYER[(y & 3) * 4 + (x & 3)];

const BRANCO: RGB = [1, 1, 1];
const AREIA: RGB = [0.93, 0.8, 0.58];
const VERMELHO: RGB = [0.75, 0, 0.01];

// fonte 3x5 para os letreiros
const F: Record<string, string> = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', H: '101101111101101',
  I: '111010010010111', J: '001001001101010', L: '100100100100111', M: '101111111101101', O: '010101101101010', P: '110101110100100',
  R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', Z: '111001010100111', '2': '110001010100111',
  '4': '101101111001001', K: '101110100110101', V: '101101101101010', N: '110101101101101', G: '011100101101011', F: '111100110100100',
};
const PLACAS = ['JETCOPA', 'HOTEL', 'BAR', 'SUCOS', 'ACAI', 'PIZZA', '24H', 'SURF', 'MATE', 'JETCOPA'];

// os quatro lugares do dia, em sequência: a câmera dos morros passa por eles com a rolagem
// cada forma: [centro em larguras de tela, meia-largura, altura (fração do céu), tipo]
type Forma = [number, number, number, 'domo' | 'pico' | 'bloco' | 'morro'];
const MORROS: Forma[] = [
  // 1 Copacabana ao nascer: Leme e Pão de Açúcar ao longe
  [0.15, 0.09, 0.36, 'domo'], [0.32, 0.16, 0.16, 'morro'], [0.9, 0.2, 0.18, 'morro'],
  // 2 Copacabana e Ipanema: Dois Irmãos
  [1.75, 0.13, 0.42, 'pico'], [1.95, 0.12, 0.47, 'pico'], [2.25, 0.3, 0.2, 'morro'],
  // 3 Barra: Pedra Bonita e Pedra da Gávea
  [2.95, 0.22, 0.38, 'morro'], [3.35, 0.2, 0.55, 'bloco'], [3.8, 0.3, 0.18, 'morro'],
  // 4 Urca e Glória: Pão de Açúcar de perto, Morro da Urca e Corcovado
  [4.7, 0.3, 0.24, 'morro'], [5.05, 0.16, 0.34, 'morro'], [5.35, 0.12, 0.62, 'domo'], [4.35, 0.1, 0.56, 'pico'],
];
const CRISTO = 4.35;
// densidade da orla em cada lugar: [prédios, altura máx., calçadão de ondas]
const LUGARES = [[0.85, 1, 1], [0.9, 1.1, 1], [0.35, 1.7, 0], [0.3, 0.55, 0]];

const alturaMorro = (u: number) => {
  let h = 0;
  for (const [c, w, a, k] of MORROS) {
    const d = (u - c) / w;
    if (d <= -1 || d >= 1) continue;
    let v: number;
    if (k === 'domo') v = Math.sqrt(1 - d * d) ** 0.6;
    else if (k === 'pico') v = (1 - Math.abs(d)) ** 1.3;
    else if (k === 'bloco') v = Math.min(1, (1 - Math.abs(d)) * 2.4) ** 0.8 * (1 - Math.max(0, d) * 0.15);
    else v = (Math.cos(d * Math.PI) + 1) / 2;
    v += (hash(Math.floor(u * 260)) - 0.5) * 0.02;
    h = Math.max(h, v * a);
  }
  return h;
};

export function criarMundo(canvas: HTMLCanvasElement, jetSrc: string, lanchaSrc: string) {
  const ctx = canvas.getContext('2d')!;
  let W = 0, H = 0, P = 1, img: ImageData, buf: Uint32Array;
  const jet = new Image(); jet.src = jetSrc;
  const lancha = new Image(); lancha.src = lanchaSrc;
  const tinta = document.createElement('canvas');
  const tctx = tinta.getContext('2d')!;
  type Gota = { x: number; y: number; vx: number; vy: number; vida: number; max: number; tipo: 0 | 1; s: number };
  const gotas: Gota[] = [];

  const medir = () => {
    const vw = canvas.parentElement!.clientWidth, vh = canvas.parentElement!.clientHeight;
    P = Math.max(2, Math.min(Math.floor(vh / 128), Math.floor(vw / (vw < 760 ? 125 : 150))));
    W = Math.ceil(vw / P); H = Math.ceil(vh / P);
    canvas.width = W; canvas.height = H;
    canvas.style.width = `${W * P}px`; canvas.style.height = `${H * P}px`;
    img = ctx.createImageData(W, H); buf = new Uint32Array(img.data.buffer);
  };
  // zoom dos personagens: cada pixel lógico vira um bloco zS×zS, a partir da âncora (zA, zB) na linha d'água
  let zA = 0, zB = 0, zS = 1;
  const zx = (x: number) => Math.round(zA + (x - zA) * zS), zy = (y: number) => Math.round(zB + (y - zB) * zS);
  const zoom = (a: number, b: number, s: number) => { zA = a; zB = b; zS = s; };
  const px1 = (x: number, y: number, c: number) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = c; };
  const px = (x: number, y: number, c: number) => {
    if (zS === 1) { px1(x, y, c); return; }
    const X = zx(x | 0), Y = zy(y | 0);
    for (let j = 0; j < zS; j++) for (let i = 0; i < zS; i++) px1(X + i, Y + j, c);
  };
  const gota = (g: Omit<Gota, 'x' | 'y' | 's'> & { x: number; y: number }) => {
    gotas.push({ ...g, x: zA + (g.x - zA) * zS, y: zB + (g.y - zB) * zS, vx: g.vx * zS, vy: g.vy * zS, s: zS });
  };
  const ret = (x: number, y: number, w: number, h: number, c: number) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
  const linha = (x0: number, y0: number, x1: number, y1: number, c: number) => {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (let n = 0; n < 400; n++) { px(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  };
  const texto = (s: string, x: number, y: number, c: number) => {
    for (const ch of s) { const g = F[ch]; if (g) for (let i = 0; i < 15; i++) if (g[i] === '1') px(x + (i % 3), y + ((i / 3) | 0), c); x += 4; }
  };
  // faixas de cor com pontilhado entre elas (céu e mar)
  const faixas = (y0: number, y1: number, cor: (t: number) => RGB, n: number) => {
    const alt = Math.max(1, y1 - y0);
    const cores: number[] = [];
    for (let b = 0; b <= n; b++) cores.push(pk(cor(b / n)));
    for (let y = y0; y < y1; y++) {
      const f = ((y - y0) / alt) * n, b = Math.floor(f), fr = f - b;
      const ca = cores[Math.min(n, b)], cb = cores[Math.min(n, b + 1)];
      const o = y * W;
      for (let x = 0; x < W; x++) buf[o + x] = fr > bayer(x, y) ? cb : ca;
    }
  };

  // ---------- pessoas em pixel ----------
  const PELES: RGB[] = [[0.93, 0.74, 0.6], [0.78, 0.55, 0.4], [0.55, 0.36, 0.25], [0.86, 0.64, 0.48]];
  const ROUPAS: RGB[] = [[0.85, 0.1, 0.12], [0.1, 0.1, 0.12], [0.96, 0.96, 0.96], [0.1, 0.5, 0.75], [0.95, 0.55, 0.1], [0.9, 0.3, 0.6]];
  const CABELOS: RGB[] = [[0.12, 0.07, 0.05], [0.35, 0.2, 0.08], [0.8, 0.62, 0.3]];
  // tronco para cima, dançando: braços sobem e descem, a cabeça balança
  const dancarino = (x: number, cintura: number, i: number, t: number, k: number) => {
    const pele = pk(mul(PELES[i % 4], k)), roupa = pk(mul(ROUPAS[i % 6], k)), cab = pk(mul(CABELOS[i % 3], k));
    const fr = Math.floor(t * 4 + i * 1.3) % 4;
    const cb = fr === 1 || fr === 3 ? 1 : 0;
    px(x, cintura - 1, roupa); px(x + 1, cintura - 1, roupa);
    px(x, cintura - 2, i % 2 ? roupa : pele); px(x + 1, cintura - 2, i % 2 ? roupa : pele);
    px(x + cb - 0, cintura - 3, pele); px(x + 1 + cb - 0, cintura - 3, pele);
    px(x + cb, cintura - 4, cab); px(x + 1 + cb, cintura - 4, cab);
    if (fr === 0 || fr === 2) { px(x - 1, cintura - 3, pele); px(x - 1, cintura - 4, pele); px(x + 2, cintura - 3, pele); px(x + 2, cintura - 4, pele); px(x - 1, cintura - 5, pele); px(x + 2, cintura - 5, pele); }
    else if (fr === 1) { px(x - 1, cintura - 2, pele); px(x - 2, cintura - 3, pele); px(x + 2, cintura - 3, pele); px(x + 3, cintura - 4, pele); }
    else { px(x - 1, cintura - 3, pele); px(x - 2, cintura - 4, pele); px(x + 2, cintura - 2, pele); px(x + 3, cintura - 3, pele); }
  };
  // remadora de stand up: 4 quadros de remada
  const remadora = (x: number, y: number, t: number, k: number, L: Luz) => {
    const pele = pk(mul(PELES[1], k)), top = pk(mul([0.08, 0.08, 0.1], k)), cab = pk(mul(CABELOS[0], k));
    const prancha = pk(mul([0.9, 0.92, 0.95], k)), borda = pk(mul([0.12, 0.2, 0.35], k)), remo = pk(mul([0.15, 0.12, 0.1], k));
    // prancha
    for (let i = 0; i < 26; i++) px(x - 13 + i, y, prancha);
    for (let i = 1; i < 25; i++) px(x - 13 + i, y + 1, borda);
    px(x + 13, y - 1, prancha);
    const c = (t / 1.4) % 1;
    const inc = c < 0.5 ? Math.round(Math.sin((c / 0.5) * Math.PI) * 1) : 0;
    // pernas, short, tronco, cabeça
    for (let j = 1; j <= 5; j++) { px(x - 1, y - j, pele); px(x + 1, y - j, pele); }
    px(x - 1, y - 6, top); px(x, y - 6, top); px(x + 1, y - 6, top);
    for (let j = 7; j <= 9; j++) { px(x - 1 + inc, y - j, pele); px(x + inc, y - j, j === 8 ? top : pele); }
    px(x + inc, y - 10, pele); px(x + 1 + inc, y - 10, pele); px(x + inc, y - 11, pele); px(x + 1 + inc, y - 11, pele);
    px(x - 1 + inc, y - 11, cab); px(x + inc, y - 12, cab); px(x + 1 + inc, y - 12, cab); px(x - 1 + inc, y - 12, cab); px(x - 2 + inc, y - 11, cab);
    // remo: puxada (dentro d'água, de frente para trás) e volta (fora d'água)
    let topoX: number, topoY: number, paX: number, paY: number;
    if (c < 0.55) { const s = c / 0.55; paX = x + Math.round(lerp(8, -5, s)); paY = y + 1; topoX = x + 3 + inc + Math.round(lerp(1, -1, s)); topoY = y - 13; }
    else { const s = (c - 0.55) / 0.45; paX = x + Math.round(lerp(-5, 8, s)); paY = y - 3 - Math.round(Math.sin(s * Math.PI) * 2); topoX = x + 3 + inc; topoY = y - 13; }
    linha(topoX, topoY, paX, paY, remo);
    px(topoX - 1, topoY, remo);
    px(paX, paY, remo); px(paX, paY - 1, remo); px(paX + 1, paY, remo);
    // braços até o remo
    linha(x + inc, y - 8, Math.round(lerp(topoX, paX, 0.15)), Math.round(lerp(topoY, paY, 0.15)), pele);
    linha(x + inc, y - 7, Math.round(lerp(topoX, paX, 0.42)), Math.round(lerp(topoY, paY, 0.42)), pele);
    if (c < 0.12) for (let n = 0; n < 2; n++) gota({ x: paX + (Math.random() - 0.5) * 3, y: paY - 1, vx: -0.3 - Math.random() * 0.6, vy: -0.6 - Math.random() * 0.8, vida: 0, max: 14 + Math.random() * 8, tipo: 0 });
    void L;
  };
  // wakeboarder inclinado para trás, prancha nos pés
  const wakeboarder = (x: number, y: number, t: number, k: number, dir: number) => {
    const pele = pk(mul(PELES[0], k)), colete = pk(mul(VERMELHO, k * 1.1)), short = pk(mul([0.08, 0.08, 0.1], k)), cab = pk(mul(CABELOS[1], k));
    const prancha = pk(mul([0.15, 0.15, 0.18], k)), detalhe = pk(mul([0.9, 0.2, 0.2], k));
    const carve = Math.round(Math.sin(t * 2.2) * 1.4);
    const d = dir;
    for (let i = -5; i <= 5; i++) px(x + i * d, y + (i * carve > 2 ? 1 : 0), i === 0 ? detalhe : prancha);
    // pernas dobradas, corpo inclinado para trás (oposto ao sentido do jetski)
    px(x - 2 * d, y - 1, pele); px(x + 2 * d, y - 1, pele); px(x - 2 * d, y - 2, pele); px(x + 1 * d, y - 2, pele);
    px(x - 1 * d, y - 3, short); px(x, y - 3, short); px(x - 1 * d, y - 4, short); px(x - 2 * d, y - 4, short);
    for (let j = 5; j <= 7; j++) { px(x - 2 * d - (j > 6 ? d : 0), y - j, colete); px(x - 1 * d - (j > 6 ? d : 0), y - j, colete); }
    px(x - 3 * d, y - 8, pele); px(x - 2 * d, y - 8, pele); px(x - 3 * d, y - 9, cab); px(x - 2 * d, y - 9, cab);
    return { maoX: x + 1 * d, maoY: y - 6 };
  };

  // sprites com a luz da hora (escurece à noite e esquenta no pôr do sol)
  const tingido = (im: HTMLImageElement, k: number, quente: RGB, q: number, flip: boolean) => {
    tinta.width = im.width; tinta.height = im.height;
    tctx.globalCompositeOperation = 'source-over'; tctx.globalAlpha = 1;
    tctx.clearRect(0, 0, im.width, im.height);
    tctx.save(); if (flip) { tctx.translate(im.width, 0); tctx.scale(-1, 1); } tctx.drawImage(im, 0, 0); tctx.restore();
    tctx.globalCompositeOperation = 'source-atop';
    if (q > 0.01) { tctx.globalAlpha = q; tctx.fillStyle = `rgb(${quente.map((v) => Math.round(v * 255)).join(',')})`; tctx.fillRect(0, 0, im.width, im.height); }
    if (k < 0.99) { tctx.globalAlpha = 1 - k; tctx.fillStyle = '#05060c'; tctx.fillRect(0, 0, im.width, im.height); }
    return tinta;
  };

  const desenhar = (c: Cena) => {
    const vw = canvas.parentElement!.clientWidth, vh = canvas.parentElement!.clientHeight;
    if (Math.ceil(vw / P) !== W || Math.ceil(vh / P) !== H || !img) medir();
    const { L, t } = c;
    const noite = clamp(1 - L.luz * 1.4);
    const hz = Math.round(H * (W < 140 ? 0.5 : 0.56));     // linha da areia
    const solX = Math.round(c.sx * W), solY = Math.round(hz * (c.sy >= 0 ? 0.4 - c.sy * 0.56 : 0.4 - c.sy * 6));
    const R = Math.max(4, Math.round(H / 34));
    const RS = Math.max(6, Math.round(H / 20));

    // céu
    faixas(0, hz, (u) => (u < 0.55 ? mix(L.topo, L.meio, u / 0.55) : mix(L.meio, L.baixo, (u - 0.55) / 0.45)), 16);
    // estrelas
    if (noite > 0.05) for (let i = 0; i < W * 0.6; i++) {
      const x = Math.floor(hash(i) * W), y = Math.floor(hash(i + 99) * hz * 0.75);
      const b = noite * (0.5 + 0.5 * Math.sin(t * (1 + hash(i + 7) * 3) + i));
      if (b > 0.45) px(x, y, pk(mix(L.topo, BRANCO, b)));
    }
    // lua na madrugada
    if (c.h < 5.7 || c.h > 18.6) {
      const mx = Math.round(W * 0.82), my = Math.round(hz * 0.22), r = R - 1, k = clamp(c.h < 12 ? (5.7 - c.h) * 1.5 : (c.h - 18.6) * 4);
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) px(mx + x, my + y, pk(mix(L.topo, x + y < -1 ? [0.95, 0.95, 1] : [0.75, 0.8, 0.9], k)));
    }
    // sol: disco grande com miolo claro, halo pontilhado em dois anéis e raios que pulsam
    {
      const halo = RS * 3.4, aceso = clamp(0.55 + L.borda * 0.45 + L.luz * 0.2);
      const fundo = (yy: number) => mix(L.meio, L.baixo, yy / hz);
      for (let y = -Math.ceil(halo); y <= halo; y++) for (let x = -Math.ceil(halo); x <= halo; x++) {
        const yy = solY + y, xx = solX + x; if (yy >= hz || yy < 0 || xx < 0 || xx >= W) continue;
        const d = Math.sqrt(x * x + y * y);
        if (d <= RS) {
          const m = d < RS * 0.45 ? 0.85 : d < RS * 0.75 ? 0.55 : 0.25;
          buf[yy * W + xx] = pk(mix(mix(L.sol, [1, 0.86, 0.35], 0.35), BRANCO, m));
        } else if (d < RS * 1.6) {
          if ((1 - (d - RS) / (RS * 0.6)) * aceso > bayer(xx, yy) * 0.8) buf[yy * W + xx] = pk(mix(fundo(yy), mix(L.sol, BRANCO, 0.4), 0.75));
        } else if (d < halo) {
          if ((1 - (d - RS * 1.6) / (halo - RS * 1.6)) * aceso * 0.8 > bayer(xx, yy) + 0.2) buf[yy * W + xx] = pk(mix(fundo(yy), L.sol, 0.5));
        }
      }
      // raios em cruz e diagonais, pulsando
      const pulso = 0.5 + 0.5 * Math.sin(t * 2.2), corR = pk(mix(L.sol, BRANCO, 0.55));
      for (let r = 0; r < 8; r++) {
        const ang = (r / 8) * Math.PI * 2 + t * 0.15, ini = RS * 1.25, fim = RS * (1.9 + (r % 2 ? 0.35 : 0.8) * pulso);
        for (let d = ini; d < fim; d += 1) {
          const xx = Math.round(solX + Math.cos(ang) * d), yy = Math.round(solY + Math.sin(ang) * d);
          if (yy < hz && aceso > 0.4) px(xx, yy, corR);
        }
      }
    }
    // nuvens em blocos
    const corN = mix(mix(L.meio, BRANCO, 0.55 * L.nuvem), L.sol, L.borda * 0.35), sombraN = mix(corN, L.topo, 0.35);
    const nN = pk(corN), nS = pk(sombraN), nB = pk(mix(corN, L.sol, 0.5));
    for (let i = 0; i < 7; i++) {
      const larg = 16 + hash(i * 3) * 26;
      const cx = ((hash(i) * (W + 80) - t * (1.2 + hash(i + 5) * 1.4) - c.cam * 0.03) % (W + 80) + W + 80) % (W + 80) - 40;
      const cy = 6 + hash(i + 11) * hz * 0.45;
      for (let b = 0; b < 4; b++) {
        const bx = cx + (b - 1.5) * larg * 0.28, by = cy - (b % 2) * 3, r = larg * (0.18 + hash(i * 7 + b) * 0.12);
        for (let y = -r; y <= r * 0.6; y++) for (let x = -r; x <= r; x++) {
          if (x * x + y * y > r * r) continue;
          const xx = Math.round(bx + x), yy = Math.round(by + y);
          if (yy < 0 || yy >= hz - 6 || xx < 0 || xx >= W) continue;
          buf[yy * W + xx] = y > r * 0.25 ? nS : y < -r * 0.6 && L.borda > 0.3 ? nB : nN;
        }
      }
    }

    // morros: a câmera passa pelos quatro lugares conforme a rolagem
    const u0 = c.cam * 0.002 + lerp(0, 4.6, c.p);
    const ceu = hz - 4;
    const longeK = pk(mix(L.longe, L.baixo, 0.35)), rochaL = pk(L.rochaA), rochaS = pk(L.rochaB), verde = pk(mix(L.rochaB, [0.12, 0.3, 0.12], L.luz * 0.6));
    const borda = pk(mix(L.rochaA, L.sol, 0.6));
    for (let x = 0; x < W; x++) {
      const u = u0 + x / W;
      // serra ao longe
      const hl = Math.round((0.1 + 0.05 * Math.sin(u * 7) + 0.03 * Math.sin(u * 23)) * ceu);
      for (let y = ceu - hl; y < ceu; y++) px(x, y, longeK);
      const h = Math.round(alturaMorro(u) * ceu);
      if (h <= 0) continue;
      const hE = alturaMorro(u - 1 / W) * ceu, hD = alturaMorro(u + 1 / W) * ceu;
      const luzLado = (solX - x) * (hD - hE) > 0;
      for (let y = ceu - h; y < ceu; y++) {
        const prof = y - (ceu - h);
        let cor = luzLado ? rochaL : rochaS;
        if (prof > 2 && hash(x * 13 + y * 7) < 0.35 + prof / ceu) cor = verde;
        if (prof === 0 && L.borda > 0.2 && luzLado) cor = borda;
        px(x, y, cor);
      }
      // Cristo Redentor
      if (Math.abs(u - CRISTO) < 0.5 / W) { const tp = ceu - h; const k = pk(mix([0.85, 0.85, 0.8], L.rochaB, noite * 0.6)); px(x, tp - 1, k); px(x, tp - 2, k); px(x, tp - 3, k); px(x - 1, tp - 3, k); px(x + 1, tp - 3, k); }
    }

    // a orla: prédios, coqueiros, quiosques, postes, calçadão
    const lugar = Math.min(3, Math.max(0, Math.floor(u0 + 0.5)));
    const [dens, altM, ondas] = LUGARES[lugar];
    const camM = c.cam * 0.5;
    const base = hz - 4;
    const slot = 14;
    const k0 = Math.floor(camM / slot) - 2;
    for (let k = k0; k < k0 + W / slot + 4; k++) {
      if (hash(k * 1.7) > dens) continue;
      const bx = Math.round(k * slot - camM);
      const bw = 9 + Math.floor(hash(k + 3) * 7);
      const bh = Math.round((10 + hash(k + 8) * 26) * altM * (H / 190));
      const tom = mix(L.predio, [hash(k) * 0.4 + 0.6, 0.85, hash(k + 1) * 0.3 + 0.7], 0.12);
      const cP = pk(tom), cE = pk(mul(tom, 0.72)), cJ = pk(mix([1, 0.82, 0.45], L.sol, 0.2)), cV = pk(mix(mul(tom, 0.5), L.meio, 0.35));
      for (let y = base - bh; y < base; y++) for (let x = 0; x < bw; x++) {
        const xx = bx + x;
        let cor = x === bw - 1 || x === bw - 2 ? cE : cP;
        if (x > 0 && x < bw - 2 && y > base - bh + 1 && y < base - 2 && (x % 2 === 1) && ((y - base) % 3 !== 0)) {
          const ac = hash(k * 31 + x * 7 + Math.floor(y / 3) * 13) < L.janelas * 0.75;
          cor = ac ? cJ : cV;
        }
        px(xx, y, cor);
      }
      ret(bx - 1, base - bh - 1, bw + 1, 1, cE);
      if (hash(k + 21) < 0.3) ret(bx + 2, base - bh - 3, 3, 2, cE);
      // placa de néon no alto do prédio (a cada tantos prédios, uma da JETCOPA)
      if (hash(k + 40) < 0.4 && bh > 12) {
        const pal = k % 9 === 0 ? 'JETCOPA' : PLACAS[Math.floor(hash(k + 41) * PLACAS.length)];
        const larg = pal.length * 4 - 1;
        const lx = bx + Math.floor((bw - larg) / 2), ly = base - bh - 9;
        const neon = pal === 'JETCOPA' ? ([1, 0.12, 0.15] as RGB) : ([[1, 0.3, 0.6], [0.3, 0.9, 1], [1, 0.85, 0.3]] as RGB[])[Math.floor(hash(k + 42) * 3)];
        const aceso = noite > 0.2 ? (Math.sin(t * 3 + k) > -0.9 ? 1 : 0.35) : 0.5;
        const fundoP = pk(mix([0.06, 0.04, 0.08], L.predio, 0.25));
        px(lx + 1, ly + 7, cE); px(lx + larg - 2, ly + 7, cE); px(lx + 1, ly + 8, cE); px(lx + larg - 2, ly + 8, cE);
        ret(lx - 2, ly - 2, larg + 4, 9, fundoP);
        ret(lx - 2, ly - 2, larg + 4, 1, pk(mul(neon, 0.6 + aceso * 0.4)));
        ret(lx - 2, ly + 6, larg + 4, 1, pk(mul(neon, 0.6 + aceso * 0.4)));
        texto(pal, lx, ly, pk(mix(mul(neon, 0.55), mix(neon, BRANCO, 0.35), aceso)));
      }
    }
    // calçadão (ondas pretas e brancas em Copacabana), postes, coqueiros e quiosques
    const camC = c.cam * 0.62;
    const calc1 = pk(mix(BRANCO, L.predio, 0.35)), calc2 = pk(mix([0.08, 0.08, 0.08], L.rochaB, 0.4));
    for (let x = 0; x < W; x++) {
      const xw = x + camC;
      for (let j = 0; j < 4; j++) {
        const y = base + j;
        let cor = calc1;
        if (ondas) { const o = Math.round(1.5 + Math.sin(xw * 0.55) * 1.5); cor = j === o ? calc2 : calc1; }
        else if (j === 3) cor = calc2;
        px(x, y, cor);
      }
    }
    const tronco = pk(mix([0.42, 0.28, 0.16], L.rochaB, 0.4)), folha = pk(mix([0.15, 0.5, 0.2], L.rochaB, 0.55)), folhaC = pk(mix([0.35, 0.7, 0.25], L.rochaB, 0.5));
    const kC = Math.floor(camC / 11) - 2;
    for (let k = kC; k < kC + W / 11 + 4; k++) {
      const bx = Math.round(k * 11 - camC);
      const r = hash(k * 2.3);
      if (r < 0.3) { // coqueiro
        const alt = 12 + Math.floor(hash(k + 4) * 7);
        const curva = hash(k + 9) < 0.5 ? 1 : -1;
        for (let j = 0; j < alt; j++) px(bx + Math.round(Math.sin((j / alt) * 1.6) * 2 * curva), base - j, tronco);
        const tx = bx + 2 * curva, ty = base - alt;
        const vento = Math.round(Math.sin(t * 1.5 + k) * 0.7);
        for (const [dx, dy] of [[-1, 0], [-2, 0], [-3, 1], [-4, 2], [-5, 3], [1, 0], [2, 0], [3, 1], [4, 2], [5, 3], [0, -1], [-1, -2], [1, -2], [-2, -1], [2, -1], [-3, 0], [3, 0]])
          px(tx + dx + (Math.abs(dx) > 3 ? vento : 0), ty + dy, Math.abs(dx) < 2 && dy < 0 ? folhaC : folha);
        px(tx, ty + 1, tronco);
      } else if (r < 0.42 && ondas) { // quiosque
        const tetoA = pk(mix(VERMELHO, L.rochaB, 0.3)), tetoB = pk(mix(BRANCO, L.predio, 0.3)), parede = pk(mix([0.95, 0.9, 0.8], L.predio, 0.4));
        for (let i = -4; i <= 4; i++) { px(bx + i, base - 6, i % 2 ? tetoA : tetoB); px(bx + i, base - 5, i % 2 ? tetoB : tetoA); }
        ret(bx - 3, base - 4, 7, 4, parede);
        ret(bx - 2, base - 3, 2, 1, pk(noite > 0.3 ? [1, 0.8, 0.4] : mix([0.2, 0.2, 0.25], L.meio, 0.3)));
        ret(bx + 1, base - 3, 2, 1, pk(noite > 0.3 ? [1, 0.8, 0.4] : mix([0.2, 0.2, 0.25], L.meio, 0.3)));
      } else if (r < 0.55) { // poste
        const poste = pk(mix([0.3, 0.3, 0.32], L.rochaB, 0.3));
        for (let j = 0; j < 9; j++) px(bx, base - j, poste);
        px(bx + 1, base - 9, poste);
        px(bx + 2, base - 9, pk(noite > 0.25 ? [1, 0.9, 0.6] : mix([0.6, 0.6, 0.6], L.meio, 0.3)));
        if (noite > 0.25) { px(bx + 2, base - 8, pk(mix(L.predio, [1, 0.85, 0.5], 0.6 * noite))); px(bx + 1, base - 8, pk(mix(L.predio, [1, 0.85, 0.5], 0.4 * noite))); }
      }
    }
    // areia e espuma da beira
    const areia = pk(mix(AREIA, L.predio, 0.5 + noite * 0.3)), areiaS = pk(mul(mix(AREIA, L.predio, 0.5 + noite * 0.3), 0.85));
    for (let y = hz; y < hz + 4; y++) for (let x = 0; x < W; x++) px(x, y, (x + y) % 5 === 0 ? areiaS : areia);
    // mar em faixas
    const mar0 = hz + 4;
    faixas(mar0, H, (u) => mix(mix(L.agua, L.baixo, 0.35), mul(L.agua, 0.75), u), 10);
    const espuma = pk(mix(BRANCO, L.agua, 0.25 + noite * 0.5));
    for (let x = 0; x < W; x++) { const o = Math.sin((x + c.cam * 0.62) * 0.3 + t * 2); if (o > 0) px(x, mar0, espuma); }
    // marolas e o brilho do sol na água
    const crista = pk(mix(mix(L.agua, BRANCO, 0.35), L.sol, 0.25));
    const brilho = pk(mix(L.sol, BRANCO, 0.5));
    const fundo = H - mar0;
    for (let i = 0; i < W * fundo * 0.012; i++) {
      const prof = hash(i + 0.5);
      const y = mar0 + 2 + Math.floor(prof * prof * (fundo - 3));
      const vel = 0.62 + prof * 0.9;
      const x = Math.floor(((hash(i * 3.1) * W * 2 - c.cam * vel - t * 3 * vel) % W + W) % W);
      const len = 2 + Math.floor(prof * 5);
      const perto = Math.abs(x - solX) < 3 + prof * W * 0.08;
      const sol = perto && L.luz > 0.2 && Math.sin(t * 4 + i) > -0.2;
      for (let j = 0; j < len; j++) px(x + j, y, sol ? brilho : crista);
    }

    // ---------- veículos ----------
    ctx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = false;
    // as pessoas são desenhadas no buffer; os sprites (jetski e lancha) por cima com drawImage
    const k = clamp(0.35 + L.luz * 0.75, 0, 1);
    const quente = L.sol, q = L.borda * 0.22;
    const marY = mar0 + Math.round((H - mar0) * (W < 140 ? 0.62 : 0.7));
    // no celular os personagens ganham escala 2 (pixel mais visível); no computador o pixel do mundo já é grande
    // e só a remadora dobra. A lancha fica sempre em escala 1.
    const escala = (tipo: Veiculo['tipo']) => (tipo === 'lancha' ? 1 : tipo === 'sup' || W < 140 ? 2 : 1);
    const cabo = W < 140 ? 18 : 24;   // corda do tow, em pixels lógicos
    let precisaPut = false;
    for (const v of c.veic) {
      if (!v.vis) continue;
      const x = Math.round(c.cx + v.x), y = Math.round(marY + v.y);
      zoom(x, y, escala(v.tipo));
      if (v.tipo === 'sup') { precisaPut = true; rastro(x - 13, y + 1, -1, 0.2); }
      if (v.tipo === 'jet' || v.tipo === 'tow') {
        const flip = v.vira < 0, d = flip ? -1 : 1;
        const jx = v.tipo === 'tow' ? x + Math.round((cabo + 8) / 2) * d : x;
        const bob = Math.round(Math.sin(t * 9) * 0.6 * (0.5 + v.thr));
        if (jet.complete && jet.naturalWidth) ctx.drawImage(tingido(jet, k, quente, q, flip), zx(jx - (jet.width >> 1)), zy(y - jet.height + 4 + bob), jet.width * zS, jet.height * zS);
        const popaX = jx - d * ((jet.width >> 1) - 3);
        rastro(popaX, y + 2, -d, 0.6 + v.thr);
        jorro(jx + d * ((jet.width >> 1) - 4), y + 1, d, v.thr);
        if (v.tipo === 'tow') { precisaPut = true; rastro(popaX - d * (cabo + 5), y + 1, -d, 0.8); }
      }
      if (v.tipo === 'lancha' && lancha.complete && lancha.naturalWidth) {
        const lx = x - (lancha.width >> 1), ly = y - lancha.height + 6 + Math.round(Math.sin(t * 1.5) * 0.6);
        ctx.drawImage(tingido(lancha, k, quente, q, false), zx(lx), zy(ly), lancha.width * zS, lancha.height * zS);
        lanchaEm = [lx, ly, x, y];
        rastro(lx + 2, y + 2, -1, 0.5 + v.thr);
        jorro(lx + lancha.width - 4, y, 1, 0.2 + v.thr * 0.5);
      }
    }
    zoom(0, 0, 1);
    // pessoas da lancha e cordas: segunda passada no buffer, desenhada por cima
    if (lanchaEm || precisaPut) {
      const top = ctx.getImageData(0, 0, W, H); const tb = new Uint32Array(top.data.buffer);
      const salvaBuf = buf; buf = tb;
      const cordaC = pk(mix([0.95, 0.9, 0.6], L.agua, 0.2 + noite * 0.4));
      for (const v of c.veic) {
        if (!v.vis) continue;
        const x = Math.round(c.cx + v.x), y = Math.round(marY + v.y);
        zoom(x, y, escala(v.tipo));
        if (v.tipo === 'sup') remadora(x, y, t, k, L);
        if (v.tipo === 'tow') {
          const d = v.vira < 0 ? -1 : 1, jx = x + Math.round((cabo + 8) / 2) * d, popaX = jx - d * ((jet.width >> 1) - 3);
          const wy = y + Math.round(Math.sin(t * 2.2) * 1);
          // o surfista é desenhado no dobro da escala do jetski, para ficar do tamanho do piloto
          const ancX = zx(popaX - d * cabo), ancY = zy(wy), e = zS;
          const pX = zx(popaX), pY = zy(y - 6);
          zoom(ancX, ancY, e * 2);
          const m = wakeboarder(ancX, ancY, t, k, d);
          const mX = zx(m.maoX), mY = zy(m.maoY);
          zoom(0, 0, 1);
          for (let o = 0; o < e; o++) linha(mX, mY + o, pX, pY + o, cordaC);
        }
      }
      if (lanchaEm) {
        const [lx, ly, ax, ay] = lanchaEm;
        zoom(ax, ay, 1);
        const sx = lancha.width / 134;
        const fly = [35.9, 42.2, 49.5, 54.6, 59, 63.8], proa = [98.2, 103.4, 108.1, 112.9];
        fly.forEach((p, i) => dancarino(lx + Math.round(p * sx), ly + 14, i, t, k));
        proa.forEach((p, i) => dancarino(lx + Math.round(p * sx), ly + 23, i + 6, t, k));
      }
      zoom(0, 0, 1);
      // gotas de espuma
      const gC = pk(mix(BRANCO, L.agua, 0.15 + noite * 0.45)), gR = pk(mix(BRANCO, L.agua, 0.45 + noite * 0.3));
      for (let i = gotas.length - 1; i >= 0; i--) {
        const g = gotas[i];
        g.vida++; if (g.vida > g.max) { gotas.splice(i, 1); continue; }
        g.x += g.vx; g.y += g.vy; if (g.tipo === 0) g.vy += 0.12;
        const cor = g.tipo === 1 && g.vida > g.max * 0.5 ? gR : gC;
        for (let j = 0; j < g.s; j++) for (let i = 0; i < g.s; i++) px1(g.x + i, g.y + j, cor);
        if (g.tipo === 1 && g.vida < g.max * 0.6) for (let j = 0; j < g.s; j++) for (let i = 0; i < g.s; i++) px1(g.x + g.s + i, g.y + j, gR);
      }
      if (gotas.length > 600) gotas.splice(0, gotas.length - 600);
      buf = salvaBuf;
      ctx.putImageData(top, 0, 0);
    }
    lanchaEm = null;
  };
  let lanchaEm: [number, number, number, number] | null = null;
  const rastro = (x: number, y: number, dir: number, forca: number) => {
    if (Math.random() < 0.5 * forca) gota({ x: x + Math.random() * 2, y: y + Math.round(Math.random()), vx: dir * (0.2 + Math.random() * 0.5) - 0.6, vy: 0, vida: 0, max: 30 + Math.random() * 40, tipo: 1 });
  };
  const jorro = (x: number, y: number, dir: number, thr: number) => {
    for (let n = 0; n < Math.round(1 + thr * 3); n++) gota({ x, y, vx: dir * (0.2 + Math.random() * 0.6) - 0.5, vy: -(0.4 + Math.random() * (0.8 + thr * 1.4)), vida: 0, max: 10 + Math.random() * 12, tipo: 0 });
  };

  medir();
  return { desenhar, medir, tamanho: () => ({ W, H, P }) };
}
