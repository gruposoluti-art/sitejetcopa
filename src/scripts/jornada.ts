// A jornada: a rolagem é o relógio do dia. Cada trecho é uma fase do sol e um passeio.
// O céu, o mar, a luz dos morros, os veículos, a espuma e o HUD seguem a hora.
import { criarMar, type RGB } from './marGL';

const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIn = (t: number) => t * t * t;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mixA = (a: number[], b: number[], t: number) => a.map((v, i) => lerp(v, b[i], t));
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB;
const css = (c: number[]) => `rgb(${c.map((v) => Math.round(clamp(v) * 255)).join(' ')})`;

// rolagem → hora do dia
const HORAS: [number, number][] = [[0, 4.8], [0.08, 5.0], [0.29, 6.7], [0.31, 8.0], [0.53, 11.0], [0.55, 12.0], [0.75, 15.2], [0.77, 16.8], [1, 18.75]];
const horaEm = (p: number) => {
  for (let i = 1; i < HORAS.length; i++) if (p <= HORAS[i][0]) return lerp(HORAS[i - 1][1], HORAS[i][1], seg(p, HORAS[i - 1][0], HORAS[i][0]));
  return HORAS[HORAS.length - 1][1];
};

// luz de cada hora: céu, sol, água, nuvens e a cor dos morros e prédios
type Luz = { topo: RGB; meio: RGB; baixo: RGB; sol: RGB; agua: RGB; luz: number; nuvem: number;
  rochaA: RGB; rochaB: RGB; longe: RGB; predio: RGB; janelas: number; borda: number };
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

// pontos de espuma em frações da caixa do veículo, na orientação da imagem original
type Em = { popa: [number, number]; casco: [number, number][]; proa: [number, number] };
// figuras geradas, todas viradas para a direita (proa à direita, popa à esquerda)
const SUP: Em = { popa: [0.03, 0.93], casco: [[0.15, 0.97], [0.4, 0.98], [0.65, 0.97], [0.85, 0.95]], proa: [0.97, 0.92] };
const JET: Em = { popa: [0.04, 0.8], casco: [[0.12, 0.86], [0.3, 0.92], [0.5, 0.95], [0.7, 0.92], [0.85, 0.86]], proa: [0.95, 0.78] };
// reboque: prancha do wake à esquerda (0–39%), jetski puxando à direita (56–100%)
const TOW: Em = { popa: [0.6, 0.85], casco: [[0.06, 0.97], [0.2, 0.98], [0.33, 0.96], [0.62, 0.9], [0.75, 0.94], [0.9, 0.9]], proa: [0.97, 0.8] };
const LANCHA: Em = { popa: [0.02, 0.92], casco: [[0.1, 0.97], [0.3, 0.98], [0.5, 0.98], [0.7, 0.96], [0.85, 0.92]], proa: [0.96, 0.84] };

const raiz = document.querySelector<HTMLElement>('[data-jornada]');
if (raiz) {
  const mundo = raiz.querySelector<HTMLElement>('.mundo')!;
  const desenha = criarMar(raiz.querySelector<HTMLCanvasElement>('.mundo__gl')!);
  const pano = raiz.querySelector<HTMLElement>('.panorama')!;
  const titulo = raiz.querySelector<HTMLElement>('[data-titulo]')!;
  const cartoes = [...raiz.querySelectorAll<HTMLElement>('[data-fase]')];
  const hud = raiz.querySelector<HTMLElement>('[data-hud]')!;
  const hHora = hud.querySelector<HTMLElement>('[data-hora]')!;
  const hPer = hud.querySelector<HTMLElement>('[data-periodo]')!;
  const hSol = hud.querySelector<HTMLElement>('[data-sol]')!;
  const marcas = [...hud.querySelectorAll<HTMLElement>('[data-marca]')];
  const V = (k: string) => raiz.querySelector<HTMLElement>(`[data-v="${k}"]`)!;
  const veic = [
    { el: V('sup'), alvo: V('sup').querySelector<HTMLElement>('.veiculo__img')!, em: SUP, esc: 0.6, lancha: false, fx: 1 },
    { el: V('jet'), alvo: V('jet').querySelector<HTMLElement>('.veiculo__img')!, em: JET, esc: 1, lancha: false, fx: 1 },
    { el: V('tow'), alvo: V('tow').querySelector<HTMLElement>('.veiculo__img')!, em: TOW, esc: 1, lancha: false, fx: 1 },
    { el: V('lancha'), alvo: V('lancha').querySelector<HTMLElement>('.veiculo__img')!, em: LANCHA, esc: 1.5, lancha: true, fx: 1 },
  ];
  // remada do SUP: ciclo de ~1,4 s; a pá entra na água no começo de cada ciclo
  const REMADA = 1.4;
  const PA: [number, number] = [0.43, 0.97];
  let ultimaRemada = -1;

  // x em vw e "acelerador automático" de cada veículo ao longo da rolagem
  // k = quanto o veículo está "livre" no meio da fase para fazer curvas sozinho (0 entrando/saindo, 1 no meio)
  const passa = (p: number, a: number, b: number, c: number, d: number) => {
    if (p < a || p > d) return { x: 0, auto: 0, vis: false, k: 0 };
    const k = seg(p, lerp(a, b, 0.5), b) * (1 - seg(p, c, lerp(c, d, 0.35)));
    if (p < b) return { x: lerp(-125, -4, easeOut(seg(p, a, b))), auto: 1, vis: true, k };
    if (p < c) return { x: lerp(-2, 2, seg(p, b, c)), auto: 0.6, vis: true, k };
    return { x: lerp(4, 135, easeIn(seg(p, c, d))), auto: 1, vis: true, k };
  };
  const pose = (i: number, p: number): { x: number; auto: number; vis: boolean; k?: number } => {
    if (i === 0) { // SUP: deriva devagar durante a madrugada e sai quando o dia clareia
      if (p < 0.04 || p > 0.33) return { x: 0, auto: 0, vis: false };
      return { x: lerp(-30, 4, seg(p, 0.04, 0.27)) + easeIn(seg(p, 0.27, 0.33)) * 90, auto: 0.15, vis: true };
    }
    if (i === 1) return passa(p, 0.3, 0.36, 0.5, 0.56); // jetski pela manhã
    if (i === 2) return passa(p, 0.545, 0.6, 0.71, 0.77); // tow-in e wake ao meio-dia
    if (p < 0.75) return { x: 0, auto: 0, vis: false }; // lancha ao pôr do sol
    return { x: lerp(-130, 0, easeOut(seg(p, 0.75, 0.84))) + seg(p, 0.84, 1) * 5, auto: p < 0.84 ? 0.8 : 0.25, vis: true };
  };

  const progresso = () => {
    const r = raiz.getBoundingClientRect();
    const total = r.height - innerHeight;
    return total > 0 ? clamp(-r.top / total) : 0;
  };

  // espuma
  const canvas = raiz.querySelector<HTMLCanvasElement>('.mundo__spray')!;
  const ctx = canvas.getContext('2d')!;
  type Part = { x: number; y: number; vx: number; vy: number; r: number; vida: number; max: number; tipo: 0 | 1 | 2 };
  const parts: Part[] = [];
  let dpr = 1;
  const ajusta = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(mundo.clientWidth * dpr);
    canvas.height = Math.round(mundo.clientHeight * dpr);
  };
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 64;
  {
    const g = sprite.getContext('2d')!;
    const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, 'rgba(255,255,255,1)');
    rg.addColorStop(0.45, 'rgba(250,250,250,.75)');
    rg.addColorStop(1, 'rgba(240,240,240,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 64);
  }

  let ultimoY = scrollY, ultimoT = performance.now(), vel = 0, thr = 0, mar = 0;
  const t0 = performance.now();
  let visivel = true;
  new IntersectionObserver(([e]) => (visivel = e.isIntersecting)).observe(raiz);
  const movel = () => innerWidth < 760;

  const quadro = (agora: number) => {
    requestAnimationFrame(quadro);
    const dt = Math.min(64, agora - ultimoT);
    ultimoT = agora;
    if (!visivel) return;
    const f = dt / 16;
    const t = reduzido ? 0 : (agora - t0) / 1000;
    const dy = Math.abs(scrollY - ultimoY);
    ultimoY = scrollY;
    vel = lerp(vel, dy / Math.max(dt, 1), 0.18);
    const p = progresso();
    const h = horaEm(p);
    const L = luzEm(h);

    // sol: arco do leste (esquerda) ao oeste (direita)
    const dia = (h - 5.9) / (18.3 - 5.9);
    const sx = lerp(0.12, 0.9, clamp((h - 4.8) / 13.9));
    const sy = Math.sin(Math.PI * clamp(dia, -0.08, 1.08)) * (movel() ? 0.42 : 0.5);
    const hz = parseFloat(getComputedStyle(mundo).getPropertyValue('--hz')) / 100 || 0.64;
    mar += (0.004 + thr * 0.03) * (reduzido ? 0 : f);
    desenha?.(t, { hz, sx, sy, topo: L.topo, meio: L.meio, baixo: L.baixo, sol: L.sol, agua: L.agua, luz: L.luz, nuvem: L.nuvem, off: mar });

    // cores do panorama e posição (o mundo anda de leste a oeste com o dia)
    const ms = mundo.style;
    ms.setProperty('--pn-rocha-a', css(L.rochaA));
    ms.setProperty('--pn-rocha-b', css(L.rochaB));
    ms.setProperty('--pn-longe', css(L.longe));
    ms.setProperty('--pn-longe-claro', css(mixA(L.longe, [1, 1, 1], 0.25)));
    ms.setProperty('--pn-predio', css(L.predio));
    ms.setProperty('--pn-nevoa', css(L.baixo));
    ms.setProperty('--pn-luzes', L.janelas.toFixed(2));
    ms.setProperty('--pn-borda', `rgb(${L.sol.map((v) => Math.round(v * 255)).join(' ')} / ${(L.borda * 0.7).toFixed(2)})`);
    ms.setProperty('--claro', (L.nuvem * L.luz).toFixed(2));
    ms.setProperty('--luzv', clamp(L.luz).toFixed(3));
    const sobra = pano.scrollWidth - mundo.clientWidth;
    pano.style.transform = `translate3d(${-p * Math.max(0, sobra)}px,0,0)`;

    // título
    const tt = 1 - seg(p, 0.025, 0.07);
    titulo.style.opacity = tt.toFixed(3);
    titulo.style.visibility = tt > 0 ? 'visible' : 'hidden';
    titulo.style.transform = `translateY(${(1 - tt) * -30}px)`;

    // cartões das fases
    cartoes.forEach((c, i) => {
      const [a, b] = FASES[i];
      const ent = easeOut(seg(p, a, a + 0.03)), sai = 1 - seg(p, b - 0.025, b);
      const o = Math.min(ent, sai);
      c.style.opacity = o.toFixed(3);
      c.style.visibility = o > 0.01 ? 'visible' : 'hidden';
      c.style.transform = `translate3d(${(1 - ent) * -40}px, 0, 0)`;
    });

    // HUD
    hHora.textContent = relogio(h);
    hPer.textContent = periodoEm(h);
    hSol.style.left = `${(clamp((h - 4.8) / 13.95) * 100).toFixed(2)}%`;
    const faseAtual = FASES.findIndex(([a, b]) => p >= a - 0.02 && p < b);
    marcas.forEach((m, i) => { m.classList.toggle('ativa', i === faseAtual); m.classList.toggle('feita', i < faseAtual || (faseAtual < 0 && p > 0.5)); });
    hud.style.opacity = (seg(p, 0.05, 0.08) * (1 - seg(p, 0.995, 1))).toFixed(3);

    // veículos
    let autoMax = 0;
    veic.forEach((v, i) => {
      const { x, auto, vis, k = 0 } = pose(i, p);
      v.el.style.visibility = vis ? 'visible' : 'hidden';
      if (!vis) return;
      autoMax = Math.max(autoMax, auto);
      const bal = Math.sin(t * (v.lancha ? 1.5 : 2.5) + i) * (v.lancha ? 4 : i === 0 ? 3 : 6) * (1 - thr * 0.5);
      let dx = 0, dy = 0, esc = 1, fx = 1, inc: number;
      if (i === 0) {
        // remada: avança um pouco a cada puxada e inclina para a frente
        const c = (t / REMADA) % 1;
        dx = (movel() ? 0.6 : 0.9) * Math.sin(c * Math.PI);
        inc = Math.sin(t * 1.3) * 1.2 + (c < 0.45 ? Math.sin((c / 0.45) * Math.PI) * 2.2 : 0);
      } else if (i === 1 || i === 2) {
        // acelera e faz curvas: vai e volta num oval, inclinando e virando de lado
        const w = i === 1 ? 0.75 : 0.6, a = t * w + i * 1.7;
        const vira = Math.tanh(Math.cos(a) * 5);
        fx = lerp(1, vira, k);
        dx = Math.sin(a) * (movel() ? 5 : 6) * k;
        dy = -Math.cos(a) * (movel() ? 14 : 26) * k;
        esc = 1 + 0.12 * Math.cos(a) * k;
        inc = -(2 + thr * 7) - Math.sin(a) * 4 * k; // o espelho vem depois da rotação, então o sinal não muda
      } else inc = -0.8 - thr * 2;
      v.fx = fx;
      v.el.style.transform = `translate3d(${x + dx}vw, ${bal + dy - (i === 0 ? 0 : thr * 8)}px, 0) rotate(${inc}deg) scale(${(esc * fx).toFixed(3)}, ${esc.toFixed(3)})`;
    });
    thr = lerp(thr, clamp(Math.max(vel / 2.2, autoMax * 0.85)), 0.12);
    mundo.style.setProperty('--thr', thr.toFixed(3));

    if (reduzido) return;
    // espuma no casco, na proa, no jato da popa e o rastro
    if (canvas.width !== Math.round(mundo.clientWidth * dpr) || canvas.height !== Math.round(mundo.clientHeight * dpr)) ajusta();
    const base = mundo.getBoundingClientRect();
    const tam = movel() ? 0.65 : 1;
    veic.forEach((v, i) => {
      if (v.el.style.visibility === 'hidden') return;
      const r = v.alvo.getBoundingClientRect();
      if (r.right < base.left - 50 || r.left > base.right + 50) return;
      const pt = ([fx, fy]: [number, number]) => ({ x: r.left - base.left + (v.fx < 0 ? 1 - fx : fx) * r.width, y: r.top - base.top + fy * r.height });
      const atras = v.fx < 0 ? 1 : -1, e = v.esc * tam, calmo = i === 0;
      const nCasco = Math.round((calmo ? 1 : 5 + thr * 9) * f);
      for (let k = 0; k < nCasco; k++) {
        const a = v.em.casco[Math.floor(Math.random() * v.em.casco.length)];
        const s = pt([a[0] + (Math.random() - 0.5) * 0.08, a[1]]);
        parts.push({ x: s.x, y: s.y + (Math.random() - 0.3) * 6 * e, vx: atras * (0.3 + Math.random() * 1.2) * (calmo ? 0.3 : 0.4 + thr),
          vy: -Math.random() * 0.6, r: (3 + Math.random() * 6) * e, vida: 0, max: 10 + Math.random() * 14, tipo: 1 });
      }
      if (!calmo) {
        for (let k = 0; k < Math.round((1 + thr * 4) * f); k++) {
          const s = pt(v.em.proa);
          parts.push({ x: s.x + (Math.random() - 0.5) * 10, y: s.y, vx: -atras * (0.5 + Math.random() * 2) * 0.5,
            vy: -(1 + Math.random() * 3.5) * (0.5 + thr), r: (1.5 + Math.random() * 3.5) * e, vida: 0, max: 18 + Math.random() * 18, tipo: 0 });
        }
        for (let k = 0; k < Math.round((1 + thr * 8) * f); k++) {
          const s = pt(v.em.popa);
          parts.push({ x: s.x, y: s.y, vx: atras * (2 + Math.random() * 5) * (0.5 + thr),
            vy: -(1 + Math.random() * 5) * (0.4 + thr), r: (1.5 + Math.random() * 4) * e, vida: 0, max: 22 + Math.random() * 26, tipo: 0 });
        }
      }
      if (calmo) {
        const c = Math.floor(t / REMADA);
        if (c !== ultimaRemada) {
          ultimaRemada = c;
          const s = pt(PA);
          for (let k = 0; k < 14; k++) parts.push({ x: s.x + (Math.random() - 0.5) * 12 * e, y: s.y, vx: (-0.5 - Math.random() * 1.6) * e,
            vy: -(0.6 + Math.random() * 2.4) * e, r: (1.2 + Math.random() * 2.6) * e, vida: 0, max: 16 + Math.random() * 14, tipo: 0 });
          parts.push({ x: s.x, y: s.y + 4 * e, vx: -0.4, vy: 0, r: (10 + Math.random() * 6) * e, vida: 0, max: 110, tipo: 2 });
        }
      }
      if (Math.random() < (calmo ? 0.15 : 0.6) * f) {
        const s = pt(v.em.popa);
        parts.push({ x: s.x, y: s.y + 6 * e, vx: atras * 0.3, vy: 0, r: (8 + Math.random() * 10) * e, vida: 0, max: 90 + Math.random() * 60, tipo: 2 });
      }
    });
    const brilhoEspuma = 0.35 + 0.65 * clamp(L.luz);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let g = parts.length - 1; g >= 0; g--) {
      const q = parts[g];
      q.vida += f;
      if (q.vida > q.max) { parts.splice(g, 1); continue; }
      const a = 1 - q.vida / q.max;
      q.x += q.vx * f; q.y += q.vy * f;
      if (q.tipo === 0) q.vy += 0.26 * f;
      if (q.tipo === 2) { q.vx *= 0.97; q.r += 0.25 * f; }
      let rw: number, rh: number, al: number;
      if (q.tipo === 2) { rw = q.r * 2.6; rh = q.r * 0.45; al = a * 0.3; }
      else if (q.tipo === 1) { rw = q.r * 2.2; rh = q.r; al = a * 0.7; }
      else { rw = rh = q.r * (0.8 + a * 0.6); al = a * 0.85; }
      ctx.globalAlpha = al * brilhoEspuma;
      ctx.drawImage(sprite, q.x - rw, q.y - rh, rw * 2, rh * 2);
    }
    ctx.globalAlpha = 1;
    if (parts.length > 1400) parts.splice(0, parts.length - 1400);
  };
  requestAnimationFrame(quadro);
}
