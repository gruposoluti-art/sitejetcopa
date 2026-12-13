// Coreografia da corrida e do nascer do sol, dirigida pela rolagem.
// Assinatura do site: a velocidade da rolagem é o acelerador (--thr): inclina o bico,
// aumenta a espuma do casco, o spray e as linhas de velocidade.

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

// ---------------------------------------------------------------- corrida
const corrida = document.querySelector<HTMLElement>('[data-corrida]');
const nascer = document.querySelector<HTMLElement>('[data-nascer]');

type Veiculo = { el: HTMLElement; svg: SVGSVGElement; emis: [number, number][]; tamanho: number };

if (corrida) {
  const palco = corrida.querySelector<HTMLElement>('.corrida__palco')!;
  const cenas = [...corrida.querySelectorAll<HTMLElement>('.cena')];
  const veiculos: Veiculo[] = [...corrida.querySelectorAll<HTMLElement>('[data-veiculo]')].map((el, i) => ({
    el,
    svg: el.querySelector('svg')!,
    emis: i < 2 ? [[64, 222], [200, 248], [330, 262], [470, 254], [560, 220]] : [[40, 296], [250, 322], [500, 330], [760, 312], [880, 250]],
    tamanho: i < 2 ? 1 : 1.5,
  }));
  const saidas = [...corrida.querySelectorAll<HTMLElement>('[data-saida]')];
  const ondas = [...corrida.querySelectorAll<HTMLElement>('.cena__ondas--perto')];
  const ondasLonge = [...corrida.querySelectorAll<HTMLElement>('.cena__ondas--longe')];
  const frente = corrida.querySelector<HTMLElement>('.corrida__frente')!;
  const canvas = corrida.querySelector<HTMLCanvasElement>('.corrida__spray')!;
  const ctx = canvas.getContext('2d')!;
  const infos = cenas.map((c) => [...c.querySelectorAll<HTMLElement>('[data-i]')]);

  if (reduzido) {
    // estático: cada veículo dentro da sua cena, informações visíveis
    veiculos.forEach((v, i) => cenas[i].appendChild(v.el));
  } else {
    // janelas de tempo (p de 0 a 1 ao longo do ato fixo)
    const T = {
      info: [[-1, 0.27], [0.36, 0.57], [0.67, 2]],
      saida: [[-1, 0.31], [0.31, 0.61], [0.61, 2]],
    };

    // posição horizontal (vw) e "aceleração automática" de cada veículo
    const pose = (i: number, p: number): { x: number; auto: number } => {
      if (i === 0) {
        if (p < 0.22) return { x: lerp(-6, 6, easeInOut(seg(p, 0, 0.22))), auto: 0.25 };
        return { x: lerp(6, 135, easeIn(seg(p, 0.22, 0.34))), auto: seg(p, 0.22, 0.34) > 0 ? 1 : 0.3 };
      }
      if (i === 1) {
        if (p < 0.3) return { x: -140, auto: 0 };
        if (p < 0.41) return { x: lerp(-120, 0, easeOut(seg(p, 0.3, 0.41))), auto: 1 };
        if (p < 0.52) return { x: lerp(0, 7, seg(p, 0.41, 0.52)), auto: 0.25 };
        return { x: lerp(7, 135, easeIn(seg(p, 0.52, 0.64))), auto: 1 };
      }
      if (p < 0.6) return { x: -150, auto: 0 };
      if (p < 0.76) return { x: lerp(-130, 0, easeOut(seg(p, 0.6, 0.76))), auto: 0.7 };
      return { x: lerp(0, 5, seg(p, 0.76, 1)), auto: 0.2 };
    };

    // --- partículas de espuma
    type Gota = { x: number; y: number; vx: number; vy: number; r: number; vida: number; max: number };
    const gotas: Gota[] = [];
    let dpr = 1;
    const ajustaCanvas = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(palco.clientWidth * dpr);
      canvas.height = Math.round(palco.clientHeight * dpr);
    };
    ajustaCanvas();
    addEventListener('resize', ajustaCanvas);
    const pt = veiculos[0].svg.createSVGPoint();
    const paraTela = (svg: SVGSVGElement, x: number, y: number) => {
      const m = svg.getScreenCTM();
      if (!m) return null;
      pt.x = x; pt.y = y;
      const r = pt.matrixTransform(m);
      const base = palco.getBoundingClientRect();
      return { x: r.x - base.left, y: r.y - base.top };
    };

    let ultimoY = scrollY, ultimoT = performance.now(), vel = 0, thr = 0, mar = 0, t0 = performance.now();
    let visivel = true;
    new IntersectionObserver(([e]) => (visivel = e.isIntersecting)).observe(corrida);

    const quadro = (agora: number) => {
      requestAnimationFrame(quadro);
      const dt = Math.min(64, agora - ultimoT);
      ultimoT = agora;
      if (!visivel) return;

      // acelerador: velocidade da rolagem suavizada
      const dy = Math.abs(scrollY - ultimoY);
      ultimoY = scrollY;
      vel = lerp(vel, dy / Math.max(dt, 1), 0.18);
      const p = progresso(corrida);

      // poses dos veículos
      let autoMax = 0;
      veiculos.forEach((v, i) => {
        const { x, auto } = pose(i, p);
        const emCena = x > -120 && x < 125;
        if (emCena) autoMax = Math.max(autoMax, auto);
        v.el.style.visibility = emCena ? 'visible' : 'hidden';
        const t = (agora - t0) / 1000;
        const balanco = Math.sin(t * (i === 2 ? 1.6 : 2.4) + i) * (i === 2 ? 5 : 7) * (1 - thr * 0.5);
        const inclinacao = i === 2 ? -1 - thr * 2.5 : -2 - thr * 8;
        v.el.style.transform = `translate3d(${x}vw, ${balanco - thr * 10}px, 0) rotate(${inclinacao + Math.sin(t * 2) * 0.8}deg)`;
      });
      thr = lerp(thr, clamp(Math.max(vel / 2.2, autoMax * 0.85)), 0.12);
      palco.style.setProperty('--thr', thr.toFixed(3));

      // trocas de cenário: o rastro do veículo abre a cena seguinte
      // a borda do wipe segue o rastro do jetski que está saindo
      const w1 = p < 0.22 ? 0 : seg(pose(0, p).x, 6, 105);
      const w2 = p < 0.52 ? 0 : seg(pose(1, p).x, 7, 105);
      cenas[1].style.clipPath = `inset(0 ${(1 - w1) * 100}% 0 0)`;
      cenas[2].style.clipPath = `inset(0 ${(1 - w2) * 100}% 0 0)`;

      // profundidade: cada camada anda numa velocidade
      const local = [seg(p, 0, 0.34), seg(p, 0.25, 0.64), seg(p, 0.55, 1)];
      cenas.forEach((c, i) => {
        const l = local[i];
        (c.querySelector('[data-l="ceu"]') as HTMLElement).style.transform = `translate3d(${-l * 1.5}vw,0,0)`;
        (c.querySelector('[data-l="morros"]') as HTMLElement).style.transform = `translate3d(${-l * 3}vw,0,0)`;
        (c.querySelector('[data-l="info"]') as HTMLElement).style.transform = `translate3d(${-l * 7}vw,0,0)`;
      });

      // informações gigantes atrás do veículo, com entrada escalonada
      infos.forEach((lista, i) => {
        const [a, b] = T.info[i];
        lista.forEach((el, k) => {
          const ent = a < 0 ? 1 : easeOut(seg(p, a + k * 0.012, a + 0.05 + k * 0.012));
          const sai = 1 - seg(p, b - 0.04, b);
          const o = Math.min(ent, sai);
          el.style.opacity = o.toFixed(3);
          el.style.transform = `translate3d(0, ${(1 - ent) * 40}px, 0) scale(${0.92 + ent * 0.08})`;
        });
      });
      saidas.forEach((s, i) => s.classList.toggle('ativo', p >= T.saida[i][0] && p < T.saida[i][1]));

      // mar andando (mais rápido com o acelerador)
      mar += (0.5 + thr * 5) * (dt / 16);
      const xPerto = -(mar % 560), xLonge = -((mar * 0.35) % 300), xFrente = -((mar * 1.4) % 420);
      ondas.forEach((o) => (o.style.backgroundPositionX = `${xPerto}px`));
      ondasLonge.forEach((o) => (o.style.backgroundPositionX = `${xLonge}px`));
      frente.style.backgroundPositionX = `${xFrente}px, 0`;

      // spray de espuma saindo do casco
      veiculos.forEach((v, i) => {
        if (v.el.style.visibility === 'hidden') return;
        const n = Math.round((i === 2 ? 1 : 1.5) + thr * (i === 2 ? 4 : 7));
        for (let k = 0; k < n; k++) {
          const e = v.emis[Math.floor(Math.random() * v.emis.length)];
          const s = paraTela(v.svg, e[0] + (Math.random() - 0.5) * 30, e[1]);
          if (!s) continue;
          const popa = e === v.emis[0];
          gotas.push({
            x: s.x, y: s.y,
            vx: -(1.5 + Math.random() * 4) * (popa ? 1.6 : 0.8) * (0.6 + thr),
            vy: -(1 + Math.random() * (popa ? 6 : 4)) * (0.6 + thr * 0.8),
            r: (2 + Math.random() * 5) * v.tamanho * (innerWidth < 760 ? 0.7 : 1),
            vida: 0, max: 26 + Math.random() * 30,
          });
        }
      });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let g = gotas.length - 1; g >= 0; g--) {
        const d = gotas[g];
        d.vida += dt / 16;
        if (d.vida > d.max) { gotas.splice(g, 1); continue; }
        d.x += d.vx * (dt / 16); d.y += d.vy * (dt / 16); d.vy += 0.28 * (dt / 16);
        const a = 1 - d.vida / d.max;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r * (0.6 + a * 0.6), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(252,244,218,${(a * 0.9).toFixed(3)})`;
        ctx.fill();
      }
      if (gotas.length > 900) gotas.splice(0, gotas.length - 900);
    };
    requestAnimationFrame(quadro);
  }
}

// ---------------------------------------------------------------- nascer do sol
if (nascer) {
  const q = (n: string) => nascer.querySelector<HTMLElement>(`[data-n="${n}"]`)!;
  const dia = q('dia'), sol = q('sol'), reflexo = q('reflexo'), selo = q('selo'), titulo = q('titulo'),
    desc = q('desc'), chips = q('chips'), cta = q('cta'), arte = q('arte');

  const pinta = (p: number) => {
    // silêncio autoral até ~0.15: tela escura quase parada
    const nasce = easeInOut(seg(p, 0.12, 0.62));
    dia.style.opacity = nasce.toFixed(3);
    sol.style.transform = `translateY(${lerp(62, -8, nasce)}%)`;
    reflexo.style.opacity = (nasce * 0.85).toFixed(3);
    const tTit = easeOut(seg(p, 0.08, 0.26));
    titulo.style.opacity = tTit.toFixed(3);
    titulo.style.transform = `translateY(${(1 - tTit) * 30}px)`;
    const tSelo = seg(p, 0.42, 0.5);
    selo.style.opacity = tSelo > 0 ? '1' : '0';
    selo.style.transform = `rotate(-12deg) scale(${lerp(2.6, 1, easeOut(tSelo))})`;
    [desc, chips, cta].forEach((el, k) => {
      const t = easeOut(seg(p, 0.5 + k * 0.05, 0.6 + k * 0.05));
      el.style.opacity = t.toFixed(3);
      el.style.transform = `translateY(${(1 - t) * 24}px)`;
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
