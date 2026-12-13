// Céu de entardecer e mar realista em WebGL (um único shader de tela cheia).
// Usado na corrida (jetski/lancha) e no nascer do sol. Sem WebGL, o CSS de fundo fica no lugar.

export interface ParamsMar {
  hz: number;    // altura do horizonte (0 = topo, 1 = base)
  sx: number;    // x do sol (0..1)
  sy: number;    // altura do sol acima do horizonte (fração da tela, negativo = abaixo)
  warm: number;  // intensidade da luz quente (0 = noite, 1 = entardecer, 1.4 = sol nascido)
  off: number;   // deslocamento do mar (anda com a velocidade)
}

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

const FRAG = `
precision highp float;
uniform vec2 R; uniform float T, HZ, SX, SY, WARM, OFF;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+1.), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for(int i = 0; i < 5; i++){ v += a*n(p); p = p*2.03 + vec2(1.7, 9.2); a *= .5; } return v; }

vec3 ceu(float y){ // y: 0 no horizonte, 1 no topo
  vec3 topo = vec3(.028, .010, .012);
  vec3 meio = vec3(.20, .030, .025) * (.45 + .55*min(WARM, 1.2));
  vec3 baixo = mix(vec3(.16, .04, .03), vec3(.92, .34, .09), clamp(WARM, 0., 1.4) / 1.2);
  vec3 c = mix(baixo, meio, smoothstep(0., .38, y));
  return mix(c, topo, smoothstep(.32, 1., y));
}

void main(){
  vec2 uv = gl_FragCoord.xy / R; uv.y = 1. - uv.y;
  float a = R.x / R.y;
  float sunY = HZ - SY;
  vec3 c;
  if (uv.y < HZ) {
    float y = (HZ - uv.y) / HZ;
    c = ceu(y);
    // nuvens em faixas, iluminadas por baixo
    float nv = fbm(vec2(uv.x*2.2 + T*.004, y*11.));
    float faixa = smoothstep(.52, .72, nv) * smoothstep(.95, .25, y) * smoothstep(0., .08, y);
    vec3 nuvem = mix(vec3(.06, .015, .015), vec3(.95, .42, .14) * WARM, smoothstep(.75, .52, nv) * .55 * (1. - y));
    c = mix(c, nuvem, faixa * .75);
    // sol e halo
    vec2 d = vec2((uv.x - SX) * a, uv.y - sunY);
    float r = length(d);
    c += vec3(1., .45, .14) * exp(-r * 4.5) * .55 * WARM;
    c += vec3(1., .72, .38) * exp(-r * 18.) * .55 * WARM;
    float disco = smoothstep(.052, .047, r);
    c = mix(c, vec3(1., .86, .58), disco * smoothstep(-.01, .01, HZ - uv.y));
  } else {
    float dy = uv.y - HZ;
    float prof = 1. - HZ;
    float z = .06 / (dy + .0025);
    vec2 w = vec2((uv.x - .5) * a * z * 1.6, z * 3. + OFF);
    float e = .06;
    float f0 = fbm(w * vec2(1., 2.2));
    float fx = fbm((w + vec2(e, 0.)) * vec2(1., 2.2));
    float fz = fbm((w + vec2(0., e)) * vec2(1., 2.2));
    vec2 nrm = vec2(f0 - fx, f0 - fz) / e;
    float perto = dy / prof;
    float fres = pow(1. - perto, 4.);
    vec3 fundo = vec3(.010, .030, .034) + vec3(.02, .05, .05) * f0;
    vec3 reflexo = ceu(clamp(.04 + nrm.y * .08 + perto * .3, 0., 1.));
    c = mix(fundo, reflexo, .35 + fres * .6);
    // caminho de luz do sol na água
    float gx = (uv.x - SX + nrm.x * .03 * (1. - perto)) * a;
    float larg = .015 + perto * .35;
    float caminho = exp(-gx*gx / (larg*larg)) * smoothstep(-.12, .05, SY);
    float brilho = smoothstep(.56, .78, fbm(w * vec2(2.4, 5.) + nrm * .4 + T * .25));
    c += vec3(1., .62, .26) * caminho * (.25 + brilho * 1.9) * WARM;
    // linha do horizonte levemente brilhante
    c += vec3(.9, .35, .1) * exp(-dy * 260.) * .35 * WARM;
    // cristas de espuma perto da câmera
    float crista = smoothstep(.74, .8, f0) * smoothstep(.15, .9, perto);
    c = mix(c, vec3(.75, .62, .55) * (.35 + .4 * WARM), crista * .35);
  }
  // vinheta e grão
  vec2 v = uv - .5;
  c *= 1. - dot(v, v) * .65;
  c += (h(gl_FragCoord.xy + T) - .5) * .018;
  gl_FragColor = vec4(pow(max(c, 0.), vec3(.95)), 1.);
}`;

export function criarMar(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false });
  if (!gl) return null;
  const sh = (t: number, src: string) => {
    const s = gl.createShader(t)!; gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (k: string) => gl.getUniformLocation(prog, k);
  const U = { R: u('R'), T: u('T'), HZ: u('HZ'), SX: u('SX'), SY: u('SY'), WARM: u('WARM'), OFF: u('OFF') };

  // resolução reduzida: o shader é suave e isso poupa a GPU do celular
  let ultimo = '';
  const ajusta = () => {
    const chave = `${canvas.clientWidth}x${canvas.clientHeight}`;
    if (chave === ultimo) return;
    ultimo = chave;
    const esc = Math.min(devicePixelRatio || 1, 1.5) * (innerWidth < 760 ? 0.6 : 0.75);
    canvas.width = Math.max(2, Math.round(canvas.clientWidth * esc));
    canvas.height = Math.max(2, Math.round(canvas.clientHeight * esc));
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  ajusta();
  addEventListener('resize', ajusta);

  return (t: number, p: ParamsMar) => {
    ajusta();
    gl.uniform2f(U.R, canvas.width, canvas.height);
    gl.uniform1f(U.T, t);
    gl.uniform1f(U.HZ, p.hz);
    gl.uniform1f(U.SX, p.sx);
    gl.uniform1f(U.SY, p.sy);
    gl.uniform1f(U.WARM, p.warm);
    gl.uniform1f(U.OFF, p.off);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
