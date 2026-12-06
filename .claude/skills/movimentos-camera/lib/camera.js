// camera.js: os movimentos de câmera do vídeo de referência (short 9:16 de história animada).
// Medidos quadro a quadro (ORB + RANSAC) no vídeo original; ver ../referencia/medicoes.md.
//
// Tudo é função pura do tempo (segundos): o mesmo t sempre dá o mesmo enquadramento.
//
//   import * as Cam from './camera.js';
//   const T = Cam.recuoRevelacao(t, { ini: 0, dur: 1.7 });        // -> {s, x, y, rot}
//   Cam.aplicar(ctx, Cam.somar(T, Cam.holdVivo(t)), W, H);         // depois desenhe a cena
//
// Transformação: s = zoom (1 = quadro inteiro), x/y = deslocamento da imagem em px (no quadro de
// saída), rot = graus, fx/fy = ponto focal do zoom (0..1). Desenhe a arte com folga (overscan)
// de pelo menos 15% para que bordas nunca apareçam nos recuos e chicotes.

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const prog = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;

// ------------------------------------------------------------------ perfis de velocidade
// A referência não usa easings de template: cada movimento tem um perfil de velocidade medido.
// A posição é a integral normalizada da velocidade (tabela de 256 pontos, calculada uma vez).
export const PERFIS = {
  // recuo de revelação: arranca no pico em ~0.1 do tempo e desacelera longo (exponencial)
  revelacao: (x) => (1 - Math.exp(-x / 0.06)) * Math.exp(-x / 0.3),
  // crash zoom: sino assimétrico, pico em ~40% (acelera 0.3 s, freia 0.45 s)
  crash: (x) => x ** 2 * (1 - x) ** 3,
  // empurra acelerando até o corte (o corte cai no pico de velocidade)
  acelera: (x) => Math.exp(x / 0.2),
  // aproximação lenta que vai ganhando velocidade
  creep: (x) => Math.exp(x / 0.45),
  // chicote: sino estreito e simétrico, corte no meio
  chicote: (x) => Math.sin(Math.PI * x) ** 4,
  // chega rápido e assenta (entrada depois de um corte em movimento)
  assenta: (x) => Math.exp(-x / 0.25),
  // recuo final, suave nos dois lados
  suave: (x) => Math.sin(Math.PI * x) ** 2,
  linear: () => 1,
};
const TAB = {};
export function curva(perfil, x) {
  if (!TAB[perfil]) {
    const v = PERFIS[perfil], n = 256, acc = [0];
    for (let i = 1; i <= n; i++) acc.push(acc[i - 1] + v((i - 0.5) / n));
    TAB[perfil] = acc.map((a) => a / acc[n]);
  }
  const tab = TAB[perfil], f = clamp(x) * 256, i = Math.floor(f);
  return i >= 256 ? 1 : lerp(tab[i], tab[i + 1], f - i);
}

// ------------------------------------------------------------------ movimento genérico
// zoom em espaço log (velocidade de dolly constante), pan e rotação seguindo o mesmo perfil.
export function mov(t, { ini = 0, dur = 1, perfil = 'suave', zoom = [1, 1], pan = [[0, 0], [0, 0]], rot = [0, 0], foco = [0.5, 0.5] } = {}) {
  const p = curva(perfil, prog(t, ini, ini + dur));
  return {
    s: zoom[0] * (zoom[1] / zoom[0]) ** p,
    x: lerp(pan[0][0], pan[1][0], p), y: lerp(pan[0][1], pan[1][1], p),
    rot: lerp(rot[0], rot[1], p), fx: foco[0], fy: foco[1],
  };
}
export const NEUTRO = { s: 1, x: 0, y: 0, rot: 0, fx: 0.5, fy: 0.5 };
export function somar(...ts) {   // compõe: zooms multiplicam, deslocamentos e rotações somam
  return ts.reduce((a, b) => ({ s: a.s * b.s, x: a.x + b.x, y: a.y + b.y, rot: a.rot + b.rot, fx: b.fx ?? a.fx, fy: b.fy ?? a.fy }), { ...NEUTRO });
}

// ------------------------------------------------------------------ ruído (determinístico)
function hash(i, seed) { let a = (i * 374761393 + seed * 668265263) | 0; a = Math.imul(a ^ (a >>> 13), 1274126177); return ((a ^ (a >>> 16)) >>> 0) / 4294967296; }
export function ruido(x, seed = 1) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(hash(i, seed), hash(i + 1, seed), u) * 2 - 1;
}

// ------------------------------------------------------------------ os movimentos da referência
// Valores "2D" = magnitudes seguras para uma imagem parada. A referência é vídeo gerado em 3D,
// com recuos de até 7x; esses números brutos estão em ../referencia/medicoes.md.

// 1. HOLD VIVO: nunca fica 100% parado. Flutuação de mão: ±0.4% zoom, ±6 px, ±0.4°, ~0.6 Hz.
export function holdVivo(t, { amp = 1, seed = 7 } = {}) {
  return { s: 1 + 0.004 * amp * ruido(t * 0.6, seed), x: 4 * amp * ruido(t * 0.5, seed + 1),
    y: 6 * amp * ruido(t * 0.7, seed + 2), rot: 0.4 * amp * ruido(t * 0.55, seed + 3) };
}

// 2. RECUO DE REVELAÇÃO (0:01.7 da referência): arranca rápido, freia longo; leve subida (tilt).
//    Revela o cenário/escala depois de um plano fechado. 1.7 s.
export const recuoRevelacao = (t, { ini = 0, dur = 1.7, de = 1.7, para = 1, subida = -120, foco = [0.5, 0.45] } = {}) =>
  mov(t, { ini, dur, perfil: 'revelacao', zoom: [de, para], pan: [[0, 0], [0, subida]], foco });

// 3. APROXIMAÇÃO LENTA (0:03.5): creep que ganha velocidade, prepara o corte seguinte. 2.7 s.
export const aproximacaoLenta = (t, { ini = 0, dur = 2.7, de = 1, para = 1.25, foco = [0.5, 0.45] } = {}) =>
  mov(t, { ini, dur, perfil: 'creep', zoom: [de, para], foco });

// 4. EMPURRA ATÉ O CORTE (0:07.3): acelera exponencialmente para dentro do rosto; corte no pico.
//    O plano seguinte entra JÁ em movimento (use entradaAssentando). 1.2 s.
export const empurraAteCorte = (t, { ini = 0, dur = 1.2, de = 1, para = 2.2, foco = [0.5, 0.4] } = {}) =>
  mov(t, { ini, dur, perfil: 'acelera', zoom: [de, para], foco });

// 5. ENTRADA ASSENTANDO (0:06.6 e 0:08.5): o plano novo continua o movimento do anterior e freia.
//    sentido 'empurra' = começa menor e cresce até 1; 'recua' = começa maior e abre até 1.
export function entradaAssentando(t, { ini = 0, dur = 1.8, sentido = 'recua', intensidade = 1.6, diagonal = [140, 160], foco = [0.5, 0.45] } = {}) {
  const z = sentido === 'recua' ? [intensidade, 1] : [1 / intensidade ** 0.5, 1];
  return mov(t, { ini, dur, perfil: 'assenta', zoom: z, pan: [[-diagonal[0], -diagonal[1]], [0, 0]], foco });
}

// 6. CRASH ZOOM (0:11.4): de um plano aberto direto para um rosto, sem corte. 0.78 s,
//    sino assimétrico. Desloca o foco até o alvo. Depois dele, plano TRAVADO (contraste).
export const crashZoom = (t, { ini = 0, dur = 0.78, para = 2.6, alvo = [0.5, 0.35] } = {}) =>
  mov(t, { ini, dur, perfil: 'crash', zoom: [1, para], foco: alvo });

// 7. CHICOTE (0:14.2): pan lateral rapidíssimo com corte no pico. 0.55 s no total.
//    Retorna qual plano desenhar ('a' antes do corte, 'b' depois) e o deslocamento.
//    Pico ~20% da largura por quadro: use desfoque de movimento (blurHorizontal).
export function chicote(t, { ini = 0, dur = 0.55, W = 1080, dist = 0.55, dir = 1 } = {}) {
  const p = curva('chicote', prog(t, ini, ini + dur)), d = dist * W * 2 * dir;
  const plano = p < 0.5 ? 'a' : 'b';
  const x = plano === 'a' ? d * p : d * (p - 1);
  const vel = PERFIS.chicote(prog(t, ini, ini + dur));           // 0..1, para dosar o blur
  return { plano, T: { ...NEUTRO, x, y: x * 0.2 }, blur: vel * 0.06 * W };
}

// 8. TRANCO (0:15.1): impacto de 1 quadro (a 24 fps) no grito/pancada: gira -5° a -8° e desloca
//    ~120 px, volta no quadro seguinte. Use 2-3 trancos em 0.5 s. tempos = [t1, t2, ...].
export function tranco(t, tempos, { rot = -6, desloc = [120, 60], fps = 24 } = {}) {
  for (const [i, t0] of tempos.entries()) {
    if (t >= t0 && t < t0 + 1 / fps) {
      const k = i % 2 ? -0.6 : 1;
      return { s: 1.03, x: desloc[0] * k, y: desloc[1], rot: rot * k };
    }
  }
  return { ...NEUTRO };
}

// 9. ZOOM-OUT PELO CORTE (0:16.1): o plano A recua rápido (0.15 s), corta, e o B entra já
//    recuando de 1.35x até 1 (0.18 s). Ritmo de "piada", para frases de 2 palavras.
export function zoomOutCorte(t, { corte = 0, saida = 0.15, entrada = 0.2, forca = 1.3 } = {}) {
  if (t < corte) return { plano: 'a', T: mov(t, { ini: corte - saida, dur: saida, perfil: 'acelera', zoom: [1, 1 / forca] }) };
  return { plano: 'b', T: mov(t, { ini: corte, dur: entrada, perfil: 'assenta', zoom: [forca, 1] }) };
}

// 10. PAN NERVOSO (0:17.4): deslocamento lateral curto (0.3 s, ~150 px) com tremida.
export function panNervoso(t, { ini = 0, dur = 0.3, dist = -150 } = {}) {
  const m = mov(t, { ini, dur, perfil: 'linear', pan: [[0, 0], [dist, 0]] });
  const on = t >= ini && t <= ini + dur ? 1 : 0;
  return { ...m, y: m.y + on * 6 * ruido(t * 30, 5), rot: on * 0.5 * ruido(t * 25, 9) };
}

// 11. RECUO + TILT (0:17.9): abre e desce ao mesmo tempo (revela mãos/objeto). 0.8 s.
export const recuoTilt = (t, { ini = 0, dur = 0.8, de = 1.5, para = 1, tilt = -260, rot = 2 } = {}) =>
  mov(t, { ini, dur, perfil: 'revelacao', zoom: [de, para], pan: [[0, -tilt * 0.3], [0, 0]], rot: [rot, 0] });

// 12. TILT PARA BAIXO + EMPURRA (0:18.7 → 0:20.3): desce até o detalhe e então aproxima. 1.7 s.
export function tiltEmpurra(t, { ini = 0, tilt = -420, durTilt = 0.85, durPush = 0.8, push = 1.6, foco = [0.5, 0.6] } = {}) {
  const a = mov(t, { ini, dur: durTilt, perfil: 'suave', pan: [[0, 0], [0, tilt]] });
  const b = mov(t, { ini: ini + durTilt, dur: durPush, perfil: 'creep', zoom: [1, push], foco });
  return somar(a, b);
}

// 13. RECUO FINAL (0:21.4): abre devagar no último plano, suave nos dois lados. ~1 s.
export const recuoFinal = (t, { ini = 0, dur = 0.95, de = 1.3, para = 1 } = {}) =>
  mov(t, { ini, dur, perfil: 'suave', zoom: [de, para] });

// ------------------------------------------------------------------ cadência
// A referência é animada a 24 qps (no MP4 de 30 qps, 1 quadro em cada 5 se repete).
// Para o mesmo "peso", amostre o tempo na grade de 24 e exporte a 24 ou 30.
export const cadencia = (t, fps = 24) => Math.floor(t * fps + 1e-6) / fps;

// ------------------------------------------------------------------ aplicar no canvas 2D
export function aplicar(ctx, T, W, H) {
  const fx = (T.fx ?? 0.5) * W, fy = (T.fy ?? 0.5) * H;
  ctx.translate(T.x, T.y);
  ctx.translate(fx, fy); ctx.rotate(((T.rot || 0) * Math.PI) / 180); ctx.scale(T.s, T.s); ctx.translate(-fx, -fy);
}
// Desfoque de movimento horizontal barato para o chicote (px). Use ctx.filter onde houver.
export function blurHorizontal(ctx, canvasOrigem, px) {
  if (px < 1) { ctx.drawImage(canvasOrigem, 0, 0); return; }
  const n = 8;
  for (let i = 0; i < n; i++) { ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(canvasOrigem, (i / (n - 1) - 0.5) * px, 0); }
  ctx.globalAlpha = 1;
}
