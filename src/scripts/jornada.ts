// A jornada: a rolagem é o relógio do dia. Cada trecho é uma fase do sol e um passeio.
// O céu, o mar, a luz dos morros, os veículos, a espuma e o HUD seguem a hora.
import { criarMundo, type RGB, type Luz, type Veiculo } from './pixelmundo';
import jetUrl from '../assets/pixel/jet.png?url';
import lanchaUrl from '../assets/pixel/lancha.png?url';

const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIn = (t: number) => t * t * t;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mixA = (a: number[], b: number[], t: number) => a.map((v, i) => lerp(v, b[i], t));
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB;

// rolagem → hora do dia
const HORAS: [number, number][] = [[0, 4.8], [0.08, 5.0], [0.29, 6.7], [0.31, 8.0], [0.53, 11.0], [0.55, 12.0], [0.75, 15.2], [0.77, 16.8], [1, 18.75]];
const horaEm = (p: number) => {
  for (let i = 1; i < HORAS.length; i++) if (p <= HORAS[i][0]) return lerp(HORAS[i - 1][1], HORAS[i][1], seg(p, HORAS[i - 1][0], HORAS[i][0]));
  return HORAS[HORAS.length - 1][1];
};

// luz de cada hora: céu, sol, água, nuvens e a cor dos morros e prédios
const K: [number, Luz][] = [
  [4.8, { topo: [.01, .012, .022], meio: [.025, .025, .04], baixo: [.06, .04, .05], sol: [1, .4, .2], agua: [.005, .01, .02], luz: 0, nuvem: 0,
    rochaA: hex('#120b0c'), rochaB: hex('#060405'), longe: hex('#0e0c12'), predio: hex('#0b0708'), janelas: 1, borda: 0 }],
  [5.8, { topo: [.03, .04, .1], meio: [.32, .1, .1], baixo: [.95, .42, .22], sol: [1, .5, .2], agua: [.02, .03, .05], luz: .7, nuvem: .15,
    rochaA: hex('#1c0d0c'), rochaB: hex('#080405'), longe: hex('#3a1a1a'), predio: hex('#120909'), janelas: .9, borda: .8 }],
  [6.6, { topo: [.14, .24, .44], meio: [.62, .46, .44], baixo: [1, .7, .45], sol: [1, .66, .36], agua: [.03, .08, .12], luz: 1, nuvem: .5,
    rochaA: hex('#4a3a34'), rochaB: hex('#1e1a16'), longe: hex('#8a6a6a'), predio: hex('#6a5650'), janelas: .3, borda: .6 }],
  [9, { topo: [.12, .36, .72], meio: [.44, .64, .88], baixo: [.8, .88, .95], sol: [1, .95, .85], agua: [.02, .18, .24], luz: .9, nuvem: 1,
    rochaA: hex('#7c7a72'), rochaB: hex('#35502f'), longe: hex('#8aa0b4'), predio: hex('#d8d3ca'), janelas: 0, borda: 0 }],
  [13, { topo: [.09, .33, .74], meio: [.4, .65, .92], baixo: [.78, .88, .97], sol: [1, 1, .95], agua: [.02, .21, .28], luz: .85, nuvem: 1,
    rochaA: hex('#86837a'), rochaB: hex('#38552f'), longe: hex('#93a8bb'), predio: hex('#e2ddd4'), janelas: 0, borda: 0 }],
  [16.4, { topo: [.13, .3, .6], meio: [.55, .6, .72], baixo: [1, .8, .6], sol: [1, .76, .46], agua: [.03, .14, .18], luz: .95, nuvem: .8,
    rochaA: hex('#7a6656'), rochaB: hex('#2e3a26'), longe: hex('#a08a80'), predio: hex('#cdb6a2'), janelas: 0, borda: .2 }],
  [17.8, { topo: [.07, .05, .08], meio: [.6, .15, .08], baixo: [1, .45, .12], sol: [1, .45, .12], agua: [.03, .05, .07], luz: 1, nuvem: .3,
    rochaA: hex('#2c1410'), rochaB: hex('#0c0506'), longe: hex('#5a2418'), predio: hex('#1e0d0b'), janelas: .5, borda: .9 }],
  [18.75, { topo: [.015, .015, .03], meio: [.12, .035, .035], baixo: [.4, .1, .05], sol: [.9, .3, .1], agua: [.01, .015, .025], luz: .35, nuvem: .1,
    rochaA: hex('#100809'), rochaB: hex('#050304'), longe: hex('#1a0c0c'), predio: hex('#0b0607'), janelas: 1, borda: .3 }],
];
const luzEm = (h: number): Luz => {
  let i = 1;
  while (i < K.length - 1 && h > K[i][0]) i++;
  const [h0, a] = K[i - 1], [h1, b] = K[i];
  const t = ease(seg(h, h0, h1));
  const o: Record<string, unknown> = {};
  for (const k of Object.keys(a) as (keyof Luz)[]) {
    const va = a[k], vb = b[k];
    o[k] = Array.isArray(va) ? mixA(va, vb as number[], t) : lerp(va as number, vb as number, t);
  }
  return o as Luz;
};
const periodoEm = (h: number) => (h < 5.85 ? 'Madrugada' : h < 7.2 ? 'Nascer do sol' : h < 11.5 ? 'Manhã' : h < 16 ? 'Dia' : h < 18.2 ? 'Pôr do sol' : 'Anoitecer');
const relogio = (h: number) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;

// janelas dos cartões de cada fase
const FASES: [number, number][] = [[0.08, 0.3], [0.31, 0.535], [0.55, 0.755], [0.77, 1.01]];

// cada veículo entra pela esquerda, fica no meio da fase e sai pela direita (x em px internos)
const passa = (p: number, a: number, b: number, c: number, d: number, W: number) => {
  if (p < a || p > d) return { x: 0, vis: false, k: 0, auto: 0 };
  const k = seg(p, lerp(a, b, 0.5), b) * (1 - seg(p, c, lerp(c, d, 0.35)));
  if (p < b) return { x: lerp(-W, -4, easeOut(seg(p, a, b))), vis: true, k, auto: 1 };
  if (p < c) return { x: lerp(-2, 2, seg(p, b, c)), vis: true, k, auto: 0.5 };
  return { x: lerp(4, W, easeIn(seg(p, c, d))), vis: true, k, auto: 1 };
};

const raiz = document.querySelector<HTMLElement>('[data-jornada]');
if (raiz) {
  const mundo = raiz.querySelector<HTMLElement>('.mundo')!;
  const tela = raiz.querySelector<HTMLCanvasElement>('.mundo__pixel')!;
  const M = criarMundo(tela, jetUrl, lanchaUrl);
  const titulo = raiz.querySelector<HTMLElement>('[data-titulo]')!;
  const cartoes = [...raiz.querySelectorAll<HTMLElement>('[data-fase]')];
  const hud = raiz.querySelector<HTMLElement>('[data-hud]')!;
  const hHora = hud.querySelector<HTMLElement>('[data-hora]')!;
  const hPer = hud.querySelector<HTMLElement>('[data-periodo]')!;
  const hSol = hud.querySelector<HTMLElement>('[data-sol]')!;
  const marcas = [...hud.querySelectorAll<HTMLElement>('[data-marca]')];
  const movel = () => innerWidth < 760;

  // texto das missões aparece letra por letra, como caixa de diálogo
  const digitar = cartoes.map((c) => {
    const alvo = c.querySelector<HTMLElement>('[data-digitar]');
    const cheio = alvo?.textContent ?? '';
    let n = cheio.length, ativo = false;
    return {
      entrar() { if (ativo || !alvo || reduzido) return; ativo = true; n = 0; },
      sair() { ativo = false; },
      passo() { if (!alvo || !ativo || n >= cheio.length) return; n = Math.min(cheio.length, n + 2); alvo.textContent = cheio.slice(0, n); alvo.dataset.cursor = n < cheio.length ? '1' : '0'; },
    };
  });

  const progresso = () => {
    const r = raiz.getBoundingClientRect();
    const total = r.height - innerHeight;
    return total > 0 ? clamp(-r.top / total) : 0;
  };

  let visivel = true;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(raiz);
  let ultimoT = performance.now(), ultimoY = scrollY, vel = 0, thr = 0, cam = 0;
  const t0 = ultimoT;
  const veic: Veiculo[] = [
    { tipo: 'sup', x: 0, y: 0, vira: 1, thr: 0, vis: false },
    { tipo: 'jet', x: 0, y: 0, vira: 1, thr: 0, vis: false },
    { tipo: 'tow', x: 0, y: 0, vira: 1, thr: 0, vis: false },
    { tipo: 'lancha', x: 0, y: 0, vira: 1, thr: 0, vis: false },
  ];

  const quadro = (agora: number) => {
    requestAnimationFrame(quadro);
    const dt = Math.min(64, agora - ultimoT);
    ultimoT = agora;
    if (!visivel) return;
    const t = reduzido ? 0 : (agora - t0) / 1000;
    const dy = Math.abs(scrollY - ultimoY);
    ultimoY = scrollY;
    vel = lerp(vel, dy / Math.max(dt, 1), 0.18);
    const p = progresso();
    const h = horaEm(p);
    const L = luzEm(h);
    const { W, P } = M.tamanho();

    // sol: arco do leste (esquerda) ao oeste (direita)
    const dia = (h - 5.9) / (18.3 - 5.9);
    const sx = lerp(0.12, 0.9, clamp((h - 4.8) / 13.9));
    const sy = Math.sin(Math.PI * clamp(dia, -0.08, 1.08)) * 0.5;

    // a orla anda sozinha, mais rápido quando a pessoa rola (o acelerador)
    const auto = Math.max(...veic.map((v) => (v.vis ? v.thr : 0)), 0.2);
    thr = lerp(thr, clamp(Math.max(vel / 2.2, auto * 0.8)), 0.1);
    if (!reduzido) cam += (dt / 1000) * (8 + thr * 40);

    // área livre à direita do cartão (no computador) ou o centro (no celular)
    let cx = W / 2;
    if (!movel()) {
      const c0 = cartoes[0];
      const borda = c0.offsetLeft + c0.offsetWidth + 16;
      cx = ((borda + mundo.clientWidth) / 2) / P;
    }
    const lim = movel() ? W * 0.22 : (mundo.clientWidth - (cx * P)) / P * 0.45;

    // veículos
    const s = veic[0];
    s.vis = p > 0.04 && p < 0.33;
    s.x = lerp(-W * 0.4, 0, easeOut(seg(p, 0.04, 0.12))) + easeIn(seg(p, 0.27, 0.33)) * W * 0.8 + Math.sin(t * 0.25) * 3;
    s.y = 0; s.thr = 0.1;
    const curvas = (v: Veiculo, r: ReturnType<typeof passa>, w: number, fase: number) => {
      v.vis = r.vis;
      if (!r.vis) return;
      const a = t * w + fase;
      const vai = Math.cos(a);
      v.vira = r.k > 0.5 ? (vai >= 0 ? 1 : -1) : 1;
      v.x = r.x + Math.sin(a) * lim * r.k;
      v.y = Math.round(-Math.max(0, -vai) * 6 * r.k + Math.max(0, vai) * 2 * r.k);
      v.thr = r.auto;
    };
    curvas(veic[1], passa(p, 0.3, 0.36, 0.5, 0.56, W), 0.7, 0);
    curvas(veic[2], passa(p, 0.545, 0.6, 0.71, 0.77, W), 0.55, 1.5);
    const l = veic[3];
    l.vis = p > 0.75;
    l.x = lerp(-W, 0, easeOut(seg(p, 0.75, 0.84))) + seg(p, 0.84, 1) * 6;
    l.y = 2; l.thr = p < 0.84 ? 0.8 : 0.2;

    M.desenhar({ t, p, h, L, cam, sx, sy, veic, cx });

    // título
    const tt = 1 - seg(p, 0.025, 0.07);
    titulo.style.opacity = tt.toFixed(3);
    titulo.style.visibility = tt > 0 ? 'visible' : 'hidden';

    // cartões das fases
    cartoes.forEach((c, i) => {
      const [a, b] = FASES[i];
      const ent = seg(p, a, a + 0.02), sai = 1 - seg(p, b - 0.02, b);
      const o = Math.min(ent, sai);
      c.style.visibility = o > 0.01 ? 'visible' : 'hidden';
      c.style.opacity = o > 0.5 ? '1' : o > 0.01 ? '0.5' : '0';
      c.style.transform = `translate3d(0, ${o > 0.5 ? 0 : 8}px, 0)`;
      if (o > 0.5) digitar[i].entrar(); else digitar[i].sair();
      digitar[i].passo();
    });

    // HUD
    hHora.textContent = relogio(h);
    hPer.textContent = periodoEm(h);
    hSol.style.left = `${(clamp((h - 4.8) / 13.95) * 100).toFixed(2)}%`;
    const faseAtual = FASES.findIndex(([a, b]) => p >= a - 0.02 && p < b);
    marcas.forEach((m, i) => { m.classList.toggle('ativa', i === faseAtual); m.classList.toggle('feita', i < faseAtual || (faseAtual < 0 && p > 0.5)); });
    hud.style.opacity = seg(p, 0.05, 0.08) * (1 - seg(p, 0.995, 1)) > 0.5 ? '1' : '0';
  };
  requestAnimationFrame(quadro);
}
