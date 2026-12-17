// Céu e mar realistas em WebGL (um shader de tela cheia) com ciclo do dia:
// as cores do céu, do sol e da água chegam como uniforms e o JS interpola pela rolagem.

export type RGB = [number, number, number];
export interface ParamsMar {
  hz: number;     // altura do horizonte (0 topo, 1 base)
  sx: number;     // x do sol (0..1)
  sy: number;     // altura do sol acima do horizonte (fração da tela; negativo = abaixo)
  topo: RGB; meio: RGB; baixo: RGB;   // céu: zênite, meio, horizonte
  sol: RGB;       // cor da luz do sol (halo e reflexo)
  agua: RGB;      // cor do fundo do mar
  luz: number;    // força do brilho do sol (0 noite .. 1)
  nuvem: number;  // claridade das nuvens (0 escuras .. 1 brancas de dia)
  off: number;    // deslocamento do mar
}

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

const FRAG = `
precision highp float;
uniform vec2 R; uniform float T, HZ, SX, SY, LUZ, NUV, OFF;
uniform vec3 TOPO, MEIO, BAIXO, SOL, AGUA;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+1.), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for(int i = 0; i < 5; i++){ v += a*n(p); p = p*2.03 + vec2(1.7, 9.2); a *= .5; } return v; }
vec3 ceu(float y){
  vec3 c = mix(BAIXO, MEIO, smoothstep(0., .4, y));
  return mix(c, TOPO, smoothstep(.3, 1., y));
}
void main(){
  vec2 uv = gl_FragCoord.xy / R; uv.y = 1. - uv.y;
  float a = R.x / R.y;
  float sunY = HZ - SY;
  vec3 c;
  if (uv.y < HZ) {
    float y = (HZ - uv.y) / HZ;
    c = ceu(y);
    // estrelas quando escuro
    float est = step(.9975, h(floor(uv * R / 2.))) * (1. - LUZ) * smoothstep(.15, .6, y);
    c += vec3(est * .8);
    // nuvens em faixas
    float nv = fbm(vec2(uv.x*2.2 + T*.004, y*9.));
    float faixa = smoothstep(.5, .72, nv) * smoothstep(.95, .2, y) * smoothstep(0., .08, y);
    vec3 cn = mix(MEIO * .55, mix(SOL, vec3(1.), .55), NUV);
    cn = mix(cn, SOL * 1.1, smoothstep(.75, .5, nv) * .5 * (1. - y) * LUZ * (1. - NUV * .7));
    c = mix(c, cn, faixa * .7);
    // sol e halo
    vec2 d = vec2((uv.x - SX) * a, uv.y - sunY);
    float r = length(d);
    c += SOL * exp(-r * 4.5) * .5 * LUZ;
    c += mix(SOL, vec3(1.), .5) * exp(-r * 18.) * .6 * LUZ;
    float disco = smoothstep(.05, .045, r) * smoothstep(-.01, .01, HZ - uv.y);
    c = mix(c, mix(SOL, vec3(1., .97, .9), .6), disco * clamp(LUZ * 1.5, 0., 1.));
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
    vec3 fundo = AGUA * (.75 + .5 * f0);
    vec3 reflexo = ceu(clamp(.05 + nrm.y * .1 + perto * .35, 0., 1.));
    c = mix(fundo, reflexo, .25 + fres * .6);
    float gx = (uv.x - SX + nrm.x * .03 * (1. - perto)) * a;
    float larg = .015 + perto * .35;
    float caminho = exp(-gx*gx / (larg*larg)) * smoothstep(-.12, .05, SY);
    float brilho = smoothstep(.56, .78, fbm(w * vec2(2.4, 5.) + nrm * .4 + T * .25));
    c += mix(SOL, vec3(1.), .3) * caminho * (.2 + brilho * 1.8) * LUZ;
    c += SOL * exp(-dy * 260.) * .3 * LUZ;
    float crista = smoothstep(.74, .8, f0) * smoothstep(.15, .9, perto);
    c = mix(c, vec3(.92) * (.3 + .7 * NUV), crista * .3);
  }
  vec2 v = uv - .5;
  c *= 1. - dot(v, v) * .5;
  c += (h(gl_FragCoord.xy + T) - .5) * .015;
  gl_FragColor = vec4(max(c, 0.), 1.);
}`;

export function criarMar(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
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
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (k: string) => gl.getUniformLocation(prog, k);
  const U = Object.fromEntries(['R', 'T', 'HZ', 'SX', 'SY', 'LUZ', 'NUV', 'OFF', 'TOPO', 'MEIO', 'BAIXO', 'SOL', 'AGUA'].map((k) => [k, u(k)]));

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

  return (t: number, p: ParamsMar) => {
    ajusta();
    gl.uniform2f(U.R, canvas.width, canvas.height);
    gl.uniform1f(U.T, t);
    gl.uniform1f(U.HZ, p.hz); gl.uniform1f(U.SX, p.sx); gl.uniform1f(U.SY, p.sy);
    gl.uniform1f(U.LUZ, p.luz); gl.uniform1f(U.NUV, p.nuvem); gl.uniform1f(U.OFF, p.off);
    gl.uniform3fv(U.TOPO, p.topo); gl.uniform3fv(U.MEIO, p.meio); gl.uniform3fv(U.BAIXO, p.baixo);
    gl.uniform3fv(U.SOL, p.sol); gl.uniform3fv(U.AGUA, p.agua);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
