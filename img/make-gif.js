// Pixlad anestesisjukskÃ¶terska med endotrakealtub och sugkateter â€“ varm solnedgÃ¥ng.
// 64Ã—64 logiska pixlar, skalas Ã—8 (General Intelligence: fyrkantiga pixlar pÃ¥ 8px-rutnÃ¤t).
const { GIFEncoder } = require('gifenc');
const fs = require('fs');

const N = 64, S = +(process.env.S || 8), FR = 32, DELAY = 120;
const PAL = {
  sky1: '#d9643f', sky2: '#e8834e', sky3: '#f2a35e', sky4: '#f7c27a', sky5: '#fbdca4', sky6: '#fdebc6',
  sun: '#fff3cf', sunE: '#ffd98a',
  cloud: '#fff1dd', cloudS: '#f4c49e',
  hill: '#c0603a', hillD: '#8f3f26', hillL: '#d87a48',
  ol: '#3b2219',
  skin: '#f2c49d', skinS: '#d9976b', blush: '#ee8a74',
  hair: '#6b3a1f', hairL: '#8c5230',
  cap: '#e0604c', capD: '#ffd37a', capS: '#b8463a',
  scrub: '#b9653f', scrubS: '#93492c', scrubL: '#cf7b52',
  badge: '#fff6e8', badgeA: '#f0a04b',
  steth: '#5e3b2d', stethM: '#e9e2d6',
  tube: '#fbf3e6', tubeS: '#d8c6b1', cuff: '#fde0b0', conn: '#e9e4da', glint: '#ffffff',
  cath: '#f6eadb', cathS: '#d9c3aa', cathC: '#f08a3c', cathCS: '#c86a26',
  eye: '#3b2219', mouth: '#a8473a',
};
const names = Object.keys(PAL);
const idx = Object.fromEntries(names.map((n, i) => [n, i + 1])); // 0 = transparent marker
const palette = [[0, 0, 0], ...names.map(n => { const h = PAL[n]; return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); })];

function layer() { return new Uint8Array(N * N); }
function px(L, x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < N && y < N) L[y * N + x] = idx[c]; }
function rect(L, x0, y0, x1, y1, c) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(L, x, y, c); }
function ell(L, cx, cy, rx, ry, c, test) { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (d <= 1 && (!test || test(x, y))) px(L, x, y, c); } }
function line(L, x0, y0, x1, y1, c, w = 1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(L, x + a - (w >> 1), y + b - (w >> 1), c); } }
function outline(L) { const o = layer(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (L[y * N + x]) continue; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < N && Y < N && L[Y * N + X]) { o[y * N + x] = idx.ol; break; } } } for (let i = 0; i < N * N; i++) if (o[i]) L[i] = o[i]; }
function over(dst, src) { for (let i = 0; i < N * N; i++) if (src[i]) dst[i] = src[i]; }

function background(f) {
  const B = layer();
  const bands = [[0, 'sky1'], [9, 'sky2'], [18, 'sky3'], [28, 'sky4'], [37, 'sky5'], [45, 'sky6']];
  for (let y = 0; y < N; y++) {
    let k = 0; for (let i = 0; i < bands.length; i++) if (y >= bands[i][0]) k = i;
    for (let x = 0; x < N; x++) {
      let c = bands[k][1];
      // rutad Ã¶vergÃ¥ng mellan banden
      if (k < bands.length - 1 && y === bands[k + 1][0] - 1 && (x + y) % 2 === 0) c = bands[k + 1][1];
      px(B, x, y, c);
    }
  }
  // sol
  ell(B, 48, 44, 7, 7, 'sunE'); ell(B, 48, 44, 6, 6, 'sun');
  // moln som driver 1 px per bildruta (sÃ¶mlÃ¶s loop Ã¶ver 64 px)
  const clouds = [[4, 8, 11], [36, 15, 8], [18, 27, 6]];
  for (const [cx0, cy, w] of clouds) {
    for (const off of [0, -N]) {
      const cx = ((cx0 + 2 * f) % N) + off;
      rect(B, cx, cy, cx + w, cy + 1, 'cloud');
      rect(B, cx + 2, cy - 1, cx + w - 3, cy - 1, 'cloud');
      rect(B, cx + 3, cy - 2, cx + Math.floor(w / 2) + 1, cy - 2, 'cloud');
      rect(B, cx + 1, cy + 2, cx + w - 1, cy + 2, 'cloudS');
    }
  }
  // stegade kullar
  for (let x = 0; x < N; x++) {
    const h1 = 50 + Math.round(2 * Math.sin(x / 7) + Math.sin(x / 3.1));
    for (let y = h1; y < N; y++) px(B, x, y, y === h1 ? 'hillL' : 'hill');
    const h2 = 57 + Math.round(1.5 * Math.sin(x / 5 + 2));
    for (let y = h2; y < N; y++) px(B, x, y, 'hillD');
  }
  return B;
}

function character(f) {
  const C = layer();
  const sway = Math.sin(2 * Math.PI * f / 16);
  const bob = (f % 32) < 16 ? 0 : 0; // stilla kropp â€“ rÃ¶relsen bor i verktygen
  // ---- bÃ¥l (scrubs) ----
  for (let y = 33; y < N; y++) { const w = 10 + Math.min(3, Math.floor((y - 33) / 6)); rect(C, 32 - w, y, 31 + w, y, 'scrub'); }
  rect(C, 22, 33, 23, 63, 'scrubS'); rect(C, 40, 33, 41, 63, 'scrubS');
  // v-ringning
  for (let y = 33; y <= 37; y++) { const h = 37 - y; rect(C, 31 - Math.floor(h / 2) - 1, y, 32 + Math.floor(h / 2), y, 'skin'); }
  line(C, 29, 33, 31, 38, 'scrubL'); line(C, 34, 33, 32, 38, 'scrubL');
  // brÃ¶stficka med namnbricka
  rect(C, 34, 41, 38, 45, 'scrubS'); rect(C, 35, 40, 37, 43, 'badge'); rect(C, 35, 40, 37, 40, 'badgeA');
  // stetoskop runt halsen
  line(C, 27, 33, 26, 41, 'steth'); line(C, 36, 33, 37, 39, 'steth');
  ell(C, 26, 43, 1.6, 1.6, 'stethM'); px(C, 26, 43, 'steth');
  // ---- hals och huvud ----
  rect(C, 29, 29, 34, 33, 'skinS');
  ell(C, 31.5, 23, 7, 7.2, 'skin');
  rect(C, 24, 22, 24, 24, 'skin'); rect(C, 39, 22, 39, 24, 'skin'); // Ã¶ron
  // hÃ¥r under mÃ¶ssan
  rect(C, 25, 18, 38, 19, 'hair'); rect(C, 24, 19, 25, 25, 'hair'); rect(C, 38, 19, 39, 25, 'hair');
  rect(C, 27, 20, 29, 20, 'hairL'); rect(C, 34, 20, 36, 20, 'hair');
  // mÃ¶nstrad operationsmÃ¶ssa
  ell(C, 31.5, 17, 8.5, 6, 'cap', (x, y) => y <= 18);
  rect(C, 23, 18, 40, 19, 'capS');
  for (let y = 12; y <= 17; y += 2) for (let x = 24 + (y % 4 === 0 ? 1 : 0); x <= 39; x += 3) if (C[y * N + x] === idx.cap) px(C, x, y, 'capD');
  px(C, 41, 19, 'capS'); px(C, 42, 20, 'capS'); // knytband
  // ansikte
  const blink = (f === 20 || f === 21);
  if (blink) { rect(C, 28, 24, 29, 24, 'eye'); rect(C, 34, 24, 35, 24, 'eye'); }
  else { rect(C, 28, 23, 29, 24, 'eye'); rect(C, 34, 23, 35, 24, 'eye'); px(C, 28, 23, 'glint'); px(C, 34, 23, 'glint'); }
  px(C, 26, 26, 'blush'); px(C, 27, 26, 'blush'); px(C, 36, 26, 'blush'); px(C, 37, 26, 'blush');
  px(C, 30, 27, 'mouth'); rect(C, 31, 28, 32, 28, 'mouth'); px(C, 33, 27, 'mouth');

  // ---- vÃ¤nster arm (bildens vÃ¤nster): lyft, hÃ¥ller tuben ----
  line(C, 21, 35, 18, 40, 'scrub', 3);       // Ã¤rm
  line(C, 18, 41, 15, 34, 'skin', 3);        // underarm upp
  line(C, 19, 41, 16, 35, 'skinS');
  // ---- hÃ¶ger arm: hÃ¥ller sugkatetern ----
  line(C, 42, 35, 46, 41, 'scrub', 3);
  line(C, 46, 42, 49, 46, 'skin', 3);

  // ---- endotrakealtub (Magill-bÃ¶j) ----
  const T = layer();
  const tubeX = y => 14 - Math.round(((y - 14) / 30) ** 2 * 4); // bÃ¶jer Ã¥t vÃ¤nster mot spetsen
  rect(T, 12, 8, 15, 10, 'conn'); rect(T, 13, 11, 14, 12, 'conn'); // 15 mm-koppling
  for (let y = 13; y <= 45; y++) { const x = tubeX(y); px(T, x - 1, y, 'tube'); px(T, x, y, 'tube'); px(T, x, y, y % 3 ? 'tube' : 'tubeS'); }
  for (let y = 13; y <= 45; y++) px(T, tubeX(y), y, 'tubeS'); // rÃ¶ntgentÃ¤t linje
  for (let y = 13; y <= 45; y++) px(T, tubeX(y) - 1, y, 'tube');
  ell(T, tubeX(40) - 0.5, 40, 2.4, 3, 'cuff'); // kuff
  for (let y = 38; y <= 42; y++) { px(T, tubeX(y) - 1, y, 'tube'); px(T, tubeX(y), y, 'tubeS'); }
  px(T, tubeX(46) - 1, 46, 'tube'); // avfasad spets
  // pilotslang och pilotballong
  line(T, 12, 22, 10, 25, 'tubeS'); ell(T, 9.5, 27.5, 1.2, 1.6, 'cuff');
  // glimt som vandrar lÃ¤ngs tuben var 16:e ruta
  const g = f % 16; if (g < 10) { const y = 14 + g * 3; px(T, tubeX(y) - 1, y, 'glint'); }

  // ---- sugkateter: koppling ovanfÃ¶r handen, slang som gungar ----
  const K = layer();
  rect(K, 48, 41, 50, 43, 'cathC'); px(K, 50, 41, 'cathCS'); rect(K, 49, 39, 49, 40, 'cathC'); // kopplingen med tumventil
  let prev = null;
  for (let y = 47; y <= 62; y++) {
    const t = (y - 47) / 15;
    const x = 50 + sway * 5 * t * t + Math.sin(t * 9 + f / 2.5) * 1.2 * t;
    const p = [Math.round(x), y];
    if (prev) line(K, prev[0], prev[1], p[0], p[1], 'cath');
    prev = p;
  }
  px(K, prev[0], prev[1] + 1, 'cathS'); // spetsen

  over(C, T); over(C, K);
  // hÃ¤nder Ã¶ver verktygen sÃ¥ att de "greppar"
  rect(C, 14, 31, 16, 34, 'skin'); px(C, 13, 32, 'skin'); px(C, 16, 34, 'skinS');
  rect(C, 48, 44, 51, 47, 'skin'); px(C, 51, 47, 'skinS');
  outline(C);
  return C;
}

const enc = GIFEncoder();
for (let f = 0; f < FR; f++) {
  const L = background(f); over(L, character(f));
  const big = new Uint8Array(N * S * N * S);
  for (let y = 0; y < N * S; y++) for (let x = 0; x < N * S; x++) big[y * N * S + x] = L[Math.floor(y / S) * N + Math.floor(x / S)];
  enc.writeFrame(big, N * S, N * S, { palette, delay: DELAY, repeat: 0 });
}
enc.finish();
if (process.argv[3]) { const one = GIFEncoder(); for (const f of process.argv[3].split(",").map(Number)) { const e = GIFEncoder(); const L = background(f); over(L, character(f)); const big = new Uint8Array(N*S*N*S); for (let y=0;y<N*S;y++) for (let x=0;x<N*S;x++) big[y*N*S+x]=L[Math.floor(y/S)*N+Math.floor(x/S)]; e.writeFrame(big, N*S, N*S, { palette }); e.finish(); fs.writeFileSync(process.argv[2] + ".f" + f + ".gif", e.bytes()); } }
const out = process.argv[2];
fs.writeFileSync(out, enc.bytes());
console.log('ok', out, enc.bytes().length, 'bytes');

