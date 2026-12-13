// Coreografia da corrida e do nascer do sol, dirigida pela rolagem.
// Assinatura do site: a velocidade da rolagem é o acelerador (--thr): inclina o bico,
// engrossa a espuma no casco, o spray e o rastro na água.
import { criarMar } from './marGL';

const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIn = (t: number) => t * t * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const progresso = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  const total = r.height - innerHeight;
  return total > 0 ? clamp(-r.top / total) : 0;
};
const horizonte = (el: HTMLElement) => parseFloat(getComputedStyle(el).getPropertyValue('--hz')) / 100 || 0.63;

// ---------------------------------------------------------------- corrida
const corrida = document.querySelector<HTMLElement>('[data-corrida]');
const nascer = document.querySelector<HTMLElement>('[data-nascer]');

// pontos de espuma em frações da caixa do veículo, na orientação da imagem original.
// popa = de onde sai o jato; casco = linha d'água; proa = onde a água abre.
type Emissores = { popa: [number, number]; casco: [number, number][]; proa: [number, number] };
const JET: Emissores = { popa: [0.8, 0.8], casco: [[0.18, 0.84], [0.32, 0.9], [0.46, 0.92], [0.6, 0.9], [0.72, 0.86]], proa: [0.08, 0.78] };
const CASAL: Emissores = { popa: [0.96, 0.8], casco: [[0.1, 0.93], [0.28, 0.98], [0.48, 0.99], [0.68, 0.96], [0.86, 0.9]], proa: [0.03, 0.82] };
const LANCHA: Emissores = { popa: [0.04, 0.8], casco: [[0.12, 0.9], [0.3, 0.91], [0.5, 0.91], [0.66, 0.9], [0.8, 0.84], [0.9, 0.72]], proa: [0.95, 0.58] };

type Veiculo = { el: HTMLElement; alvo: HTMLElement; em: Emissores; espelho: boolean; dir: number; escala: number };

if (corrida) {
  const palco = corrida.querySelector<HTMLElement>('.corrida__palco')!;
  const cenas = [...corrida.querySelectorAll<HTMLElement>('.cena')];
  const els = [...corrida.querySelectorAll<HTMLElement>('[data-veiculo]')];
  const veiculos: Veiculo[] = [
    { el: els[0], alvo: els[0].querySelector('img')!, em: JET, espelho: true, dir: 1, escala: 1 },
    { el: els[1], alvo: els[1].querySelector('img')!, em: CASAL, espelho: false, dir: -1, escala: 1.15 },
    { el: els[2], alvo: els[2].querySelector('svg')!, em: LANCHA, espelho: false, dir: 1, escala: 1.5 },
  ];
  const saidas = [...corrida.querySelectorAll<HTMLElement>('[data-saida]')];
  const canvas = corrida.querySelector<HTMLCanvasElement>('.corrida__spray')!;
  const ctx = canvas.getContext('2d')!;
  const desenhaMar = criarMar(corrida.querySelector<HTMLCanvasElement>('.corrida__gl')!);
  const infos = cenas.map((c) => [...c.querySelectorAll<HTMLElement>('[data-i]')]);

  // céu de cada cena: sol atrás do Pão de Açúcar, da Pedra da Gávea e no meio da baía
  const CEUS = [
    { sx: 0.6, sy: 0.07, warm: 1.05 },
    { sx: 0.8, sy: 0.04, warm: 0.92 },
    { sx: 0.46, sy: 0.015, warm: 0.78 },
  ];
  const ceuEm = (p: number) => {
    const a = easeInOut(seg(p, 0.24, 0.38)), b = easeInOut(seg(p, 0.54, 0.68));
    const k = (key: 'sx' | 'sy' | 'warm') => lerp(lerp(CEUS[0][key], CEUS[1][key], a), CEUS[2][key], b);
    return { sx: k('sx'), sy: k('sy'), warm: k('warm') };
  };

  if (reduzido) {
    veiculos.forEach((v, i) => cenas[i].appendChild(v.el));
    desenhaMar?.(0, { hz: horizonte(palco), ...CEUS[0], off: 0 });
  } else {
    const T = {
      info: [[-1, 0.27], [0.36, 0.57], [0.67, 2]],
      saida: [[-1, 0.31], [0.31, 0.61], [0.61, 2]],
    };

    // posição horizontal (vw) e "aceleração automática" de cada veículo
    const pose = (i: number, p: number): { x: number; auto: number } => {
      if (i === 0) {
        if (p < 0.22) return { x: lerp(-8, 4, easeInOut(seg(p, 0, 0.22))), auto: 0.35 };
        return { x: lerp(4, 135, easeIn(seg(p, 0.22, 0.34))), auto: 1 };
      }
      if (i === 1) {
        // vem da direita e sai pela esquerda
        if (p < 0.3) return { x: 140, auto: 0 };
        if (p < 0.41) return { x: lerp(120, 0, easeOut(seg(p, 0.3, 0.41))), auto: 1 };
        if (p < 0.52) return { x: lerp(0, -6, seg(p, 0.41, 0.52)), auto: 0.35 };
        return { x: lerp(-6, -135, easeIn(seg(p, 0.52, 0.64))), auto: 1 };
      }
      if (p < 0.6) return { x: -150, auto: 0 };
      if (p < 0.76) return { x: lerp(-130, 0, easeOut(seg(p, 0.6, 0.76))), auto: 0.7 };
      return { x: lerp(0, 5, seg(p, 0.76, 1)), auto: 0.25 };
    };

    // --- partículas: gota (spray com gravidade), espuma (colada no casco), rastro (fica na água)
    type Part = { x: number; y: number; vx: number; vy: number; r: number; vida: number; max: number; tipo: 0 | 1 | 2 };
    const parts: Part[] = [];
    let dpr = 1;
    const ajustaCanvas = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(palco.clientWidth * dpr);
      canvas.height = Math.round(palco.clientHeight * dpr);
    };
    ajustaCanvas();
    addEventListener('resize', ajustaCanvas);

    // mancha de espuma macia (em vez de bolinhas duras)
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 64;
    {
      const g = sprite.getContext('2d')!;
      const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      rg.addColorStop(0, 'rgba(255,246,236,1)');
      rg.addColorStop(0.45, 'rgba(250,236,222,.75)');
      rg.addColorStop(1, 'rgba(240,220,200,0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, 64, 64);
    }

    let ultimoY = scrollY, ultimoT = performance.now(), vel = 0, thr = 0, mar = 0;
    const t0 = performance.now();
    let visivel = true;
    new IntersectionObserver(([e]) => (visivel = e.isIntersecting)).observe(corrida);
    const movel = innerWidth < 760;

    const quadro = (agora: number) => {
      requestAnimationFrame(quadro);
      const dt = Math.min(64, agora - ultimoT);
      ultimoT = agora;
      if (!visivel) return;
      const f = dt / 16;
      const t = (agora - t0) / 1000;

      // acelerador: velocidade da rolagem suavizada
      const dy = Math.abs(scrollY - ultimoY);
      ultimoY = scrollY;
      vel = lerp(vel, dy / Math.max(dt, 1), 0.18);
      const p = progresso(corrida);

      // céu e mar
      mar += (0.004 + thr * 0.03) * f;
      desenhaMar?.(t, { hz: horizonte(palco), ...ceuEm(p), off: mar });

      // poses dos veículos
      let autoMax = 0;
      veiculos.forEach((v, i) => {
        const { x, auto } = pose(i, p);
        const emCena = x > -125 && x < 125;
        if (emCena) autoMax = Math.max(autoMax, auto);
        v.el.style.visibility = emCena ? 'visible' : 'hidden';
        const lancha = i === 2;
        const balanco = Math.sin(t * (lancha ? 1.5 : 2.6) + i) * (lancha ? 4 : 6) * (1 - thr * 0.5);
        const inclinacao = (lancha ? -0.8 - thr * 2 : -2 - thr * 7) * v.dir;
        v.el.style.transform = `translate3d(${x}vw, ${balanco - thr * 8}px, 0) rotate(${inclinacao + Math.sin(t * 2.1 + i) * 0.7}deg)`;
      });
      thr = lerp(thr, clamp(Math.max(vel / 2.2, autoMax * 0.85)), 0.12);
      palco.style.setProperty('--thr', thr.toFixed(3));

      // trocas de cenário: o rastro do jetski que sai abre a cena seguinte
      const w1 = p < 0.22 ? 0 : seg(pose(0, p).x, 4, 105);
      const w2 = p < 0.52 ? 0 : seg(-pose(1, p).x, 6, 105);
      // cada cena só aparece na sua faixa da tela, para os morros não se sobreporem
      cenas[0].style.clipPath = `inset(0 0 0 ${w1 * 100}%)`;
      cenas[1].style.clipPath = `inset(0 ${(1 - Math.min(w1, 1 - w2)) * 100}% 0 0)`;
      cenas[2].style.clipPath = `inset(0 0 0 ${(1 - w2) * 100}%)`;

      // profundidade: morros andam devagar, informações mais rápido
      const local = [seg(p, 0, 0.34), seg(p, 0.25, 0.64), seg(p, 0.55, 1)];
      cenas.forEach((c, i) => {
        const l = local[i];
        (c.querySelector('[data-l="morros"]') as HTMLElement).style.transform = `translate3d(${-l * 2.5}vw,0,0)`;
        (c.querySelector('[data-l="info"]') as HTMLElement).style.transform = `translate3d(${-l * 6}vw,0,0)`;
      });

      // informações gigantes atrás do veículo, com entrada escalonada
      infos.forEach((lista, i) => {
        const [a, b] = T.info[i];
        lista.forEach((el, k) => {
          const ent = a < 0 ? 1 : easeOut(seg(p, a + k * 0.012, a + 0.05 + k * 0.012));
          const sai = 1 - seg(p, b - 0.04, b);
          el.style.opacity = Math.min(ent, sai).toFixed(3);
          el.style.transform = `translate3d(0, ${(1 - ent) * 40}px, 0) scale(${0.92 + ent * 0.08})`;
        });
      });
      saidas.forEach((s, i) => s.classList.toggle('ativo', p >= T.saida[i][0] && p < T.saida[i][1]));

      // espuma: sai do casco de quem está em cena
      const base = palco.getBoundingClientRect();
      const tam = movel ? 0.65 : 1;
      veiculos.forEach((v) => {
        if (v.el.style.visibility === 'hidden') return;
        const r = v.alvo.getBoundingClientRect();
        if (r.right < base.left - 50 || r.left > base.right + 50) return;
        const ponto = ([fx, fy]: [number, number]) => ({
          x: r.left - base.left + (v.espelho ? 1 - fx : fx) * r.width,
          y: r.top - base.top + fy * r.height,
        });
        const atras = -v.dir; // o spray vai para trás do movimento
        const e = v.escala * tam;
        // 1) espuma colada no casco (sempre, engrossa com o acelerador)
        const nCasco = Math.round((5 + thr * 9) * f);
        for (let k = 0; k < nCasco; k++) {
          const a = v.em.casco[Math.floor(Math.random() * v.em.casco.length)];
          const s = ponto([a[0] + (Math.random() - 0.5) * 0.08, a[1]]);
          parts.push({ x: s.x, y: s.y + (Math.random() - 0.3) * 6 * e, vx: atras * (0.3 + Math.random() * 1.2) * (0.4 + thr),
            vy: -Math.random() * 0.8, r: (3 + Math.random() * 6) * e, vida: 0, max: 10 + Math.random() * 14, tipo: 1 });
        }
        // 2) proa abrindo a água
        const nProa = Math.round((1 + thr * 4) * f);
        for (let k = 0; k < nProa; k++) {
          const s = ponto(v.em.proa);
          parts.push({ x: s.x + (Math.random() - 0.5) * 10, y: s.y, vx: -atras * (0.5 + Math.random() * 2) * 0.5,
            vy: -(1 + Math.random() * 3.5) * (0.5 + thr), r: (1.5 + Math.random() * 3.5) * e, vida: 0, max: 18 + Math.random() * 18, tipo: 0 });
        }
        // 3) jato da popa (rabo de galo) e rastro que fica na água
        const nPopa = Math.round((1 + thr * 8) * f);
        for (let k = 0; k < nPopa; k++) {
          const s = ponto(v.em.popa);
          parts.push({ x: s.x, y: s.y, vx: atras * (2 + Math.random() * 5) * (0.5 + thr),
            vy: -(1 + Math.random() * 5) * (0.4 + thr), r: (1.5 + Math.random() * 4) * e, vida: 0, max: 22 + Math.random() * 26, tipo: 0 });
        }
        if (Math.random() < 0.6 * f) {
          const s = ponto(v.em.popa);
          parts.push({ x: s.x, y: s.y + 6 * e, vx: atras * 0.3, vy: 0, r: (8 + Math.random() * 10) * e, vida: 0, max: 90 + Math.random() * 60, tipo: 2 });
        }
      });

      if (canvas.width !== Math.round(palco.clientWidth * dpr) || canvas.height !== Math.round(palco.clientHeight * dpr)) ajustaCanvas();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let g = parts.length - 1; g >= 0; g--) {
        const d = parts[g];
        d.vida += f;
        if (d.vida > d.max) { parts.splice(g, 1); continue; }
        const a = 1 - d.vida / d.max;
        d.x += d.vx * f; d.y += d.vy * f;
        if (d.tipo === 0) d.vy += 0.26 * f;
        if (d.tipo === 2) { d.vx *= 0.97; d.r += 0.25 * f; }
        let rw: number, rh: number, al: number;
        if (d.tipo === 2) { rw = d.r * 2.6; rh = d.r * 0.45; al = a * 0.3; }
        else if (d.tipo === 1) { rw = d.r * 2.2; rh = d.r * 1.0; al = a * 0.7; }
        else { rw = rh = d.r * (0.8 + a * 0.6); al = a * 0.85; }
        ctx.globalAlpha = al;
        ctx.drawImage(sprite, d.x - rw, d.y - rh, rw * 2, rh * 2);
      }
      ctx.globalAlpha = 1;
      if (parts.length > 1400) parts.splice(0, parts.length - 1400);
    };
    requestAnimationFrame(quadro);
  }
}

// ---------------------------------------------------------------- nascer do sol
if (nascer) {
  const q = (n: string) => nascer.querySelector<HTMLElement>(`[data-n="${n}"]`)!;
  const palco = nascer.querySelector<HTMLElement>('.nascer__palco')!;
  const selo = q('selo'), titulo = q('titulo'), desc = q('desc'), chips = q('chips'), cta = q('cta'), arte = q('arte');
  const desenhaMar = criarMar(nascer.querySelector<HTMLCanvasElement>('.nascer__gl')!);
  const t0 = performance.now();

  const pinta = (p: number) => {
    // silêncio autoral até ~0.12: madrugada quase parada
    const nasce = easeInOut(seg(p, 0.12, 0.62));
    desenhaMar?.((performance.now() - t0) / 1000, {
      hz: horizonte(palco), sx: innerWidth < 900 ? 0.6 : 0.56,
      sy: lerp(-0.09, 0.13, nasce), warm: lerp(0.12, 1.3, nasce), off: (performance.now() - t0) / 1000 * 0.012,
    });
    palco.style.setProperty('--dia', nasce.toFixed(3));
    const tTit = easeOut(seg(p, 0.08, 0.26));
    titulo.style.opacity = tTit.toFixed(3);
    titulo.style.transform = `translateY(${(1 - tTit) * 30}px)`;
    const tSelo = seg(p, 0.42, 0.5);
    selo.style.opacity = tSelo > 0 ? '1' : '0';
    selo.style.transform = `rotate(-12deg) scale(${lerp(2.6, 1, easeOut(tSelo))})`;
    [desc, chips, cta].forEach((el, k) => {
      const tt = easeOut(seg(p, 0.5 + k * 0.05, 0.6 + k * 0.05));
      el.style.opacity = tt.toFixed(3);
      el.style.transform = `translateY(${(1 - tt) * 24}px)`;
    });
    const tArte = easeOut(seg(p, 0.4, 0.74));
    arte.style.clipPath = `circle(${(tArte * 80).toFixed(1)}% at 50% 62%)`;
  };

  if (reduzido) pinta(1);
  else {
    let vis = true;
    new IntersectionObserver(([e]) => (vis = e.isIntersecting)).observe(nascer);
    const loop = () => { requestAnimationFrame(loop); if (vis) pinta(progresso(nascer)); };
    pinta(progresso(nascer));
    requestAnimationFrame(loop);
  }
}
