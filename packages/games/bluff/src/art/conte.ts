// @ts-nocheck
/**
 * Style A, « conte onirique » : chaque carte assemble un ciel (heure, astre, nuages), un
 * décor (mer, dunes, collines, neige…), un élément principal qui raconte quelque chose
 * (baleine volante, escalier vers la lune, pêcheur d'étoiles…) et de petits détails vivants.
 * Le tout est peint (bords irréguliers, grain), sans contour façon autocollant.
 */
import { f, rng, bt, smooth, wave, lerpHex, stars, star4, card, pick } from './kit';

/* ───────────── Palettes (heures du rêve) ───────────── */
const T = [
  { n: 'nuit', sky: ['#0d1233', '#2a2c66', '#5b4b8a'], far: '#3a3570', mid: '#2a2655', near: '#1b1838', light: '#fff3d3', warm: '#ffcf7a', ink: '#120f26', mist: '#8f86c9', dark: 1, cel: 'moon' },
  { n: 'crepuscule', sky: ['#2b1d4e', '#b44b6e', '#f6a46b'], far: '#8a4a72', mid: '#5e3563', near: '#3a2147', light: '#ffe2b0', warm: '#ffd27a', ink: '#24122e', mist: '#f2b3a3', dark: 1, cel: 'sun' },
  { n: 'aube', sky: ['#7f9cc9', '#f2c6b4', '#fde6c4'], far: '#c79aa8', mid: '#9a7394', near: '#5f4a6e', light: '#fff6e0', warm: '#ffb36b', ink: '#3a2a46', mist: '#fff1e6', dark: 0, cel: 'sun' },
  { n: 'jour', sky: ['#5aa9e6', '#9fd3f0', '#e6f4fa'], far: '#8cc0a8', mid: '#5f9e7c', near: '#3f7457', light: '#fff8d6', warm: '#ffcf5a', ink: '#2c3e50', mist: '#ffffff', dark: 0, cel: 'sun' },
  { n: 'aurore', sky: ['#04121f', '#0b2e3b', '#1e5a5e'], far: '#1d4450', mid: '#123440', near: '#0a1f2a', light: '#e0fff4', warm: '#ffd98a', ink: '#06141c', mist: '#7de2c3', dark: 1, cel: 'crescent', aurora: 1 },
  { n: 'orage', sky: ['#15131f', '#3a3150', '#6e5f8a'], far: '#4a4166', mid: '#2f2945', near: '#1a1628', light: '#d9d3ff', warm: '#ffe08a', ink: '#0e0c16', mist: '#a89fd0', dark: 1, cel: 'none', storm: 1 },
  { n: 'brume', sky: ['#8e9aaa', '#c9ced6', '#eceef1'], far: '#a7afba', mid: '#7f8896', near: '#59606c', light: '#ffffff', warm: '#ffcf8a', ink: '#3a3f48', mist: '#ffffff', dark: 0, cel: 'sun' },
  { n: 'automne', sky: ['#3b1f2b', '#a4513b', '#f2b66d'], far: '#b5653f', mid: '#7e3a2c', near: '#4a2220', light: '#ffe7b0', warm: '#ffd27a', ink: '#2a1214', mist: '#f5c08a', dark: 1, cel: 'sun' },
  { n: 'rose', sky: ['#1a1030', '#4b2a5e', '#c26a8a'], far: '#6a3f6e', mid: '#46285a', near: '#2a1838', light: '#ffe9f0', warm: '#ffc0d0', ink: '#170c22', mist: '#e8a7c0', dark: 1, cel: 'twomoons' },
  { n: 'menthe', sky: ['#0f2e35', '#2f6f6a', '#a8dcc0'], far: '#4f8f80', mid: '#2f6458', near: '#1b3f3a', light: '#f4fff0', warm: '#ffe08a', ink: '#0c2226', mist: '#d2f2e0', dark: 1, cel: 'planet' },
  { n: 'dore', sky: ['#3a2a14', '#b5802e', '#f6d68a'], far: '#c99a4a', mid: '#8a6230', near: '#4a321a', light: '#fff6d8', warm: '#fff0b0', ink: '#2a1a0c', mist: '#fbe3a6', dark: 0, cel: 'sun' },
  { n: 'glace', sky: ['#0b1f3a', '#3e6ea0', '#bfe0f5'], far: '#9cc4e0', mid: '#6f9cc4', near: '#3d6a96', light: '#ffffff', warm: '#ffe9a8', ink: '#0e2036', mist: '#e6f4ff', dark: 1, cel: 'moon' },
];

/* ───────────── Petits éléments réutilisables ───────────── */
const fig = (x, y, k, col, opts = {}) => {
  // silhouette humaine (pieds en x, y), k = échelle ; opts.child, opts.lantern, opts.arm
  const h = opts.child ? 0.75 : 1;
  let s = `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k * h)})" fill="${col}"><circle cy="-15" r="2.8"/><path d="M-3.2 -12 Q0 -13.5 3.2 -12 L3.8 -3 L2.2 -3 L2 0 H0.5 L0 -3 L-0.5 0 H-2 L-2.2 -3 L-3.8 -3 Z"/>`;
  if (opts.dress) s += `<path d="M-3 -9 L-5 -2 H5 L3 -9 Z"/>`;
  if (opts.arm) s += `<path d="M2.6 -11 L${opts.arm[0]} ${opts.arm[1]}" stroke="${col}" stroke-width="1.3" stroke-linecap="round"/>`;
  s += `</g>`;
  if (opts.lantern) s += `<circle cx="${f(x + 5 * k)}" cy="${f(y - 8 * k)}" r="${f(2.2 * k)}" fill="#ffd98a" filter="url(#${opts.p}glow)"/>`;
  return s;
};
const birds = (x, y, n, col, sc = 1, r = rng(n * 13 + x)) => `<g stroke="${col}" stroke-width="${f(0.9 * sc)}" fill="none" opacity=".75" stroke-linecap="round">${Array.from({ length: n }, (_, i) => { const bx = x + i * 8 * sc + bt(r, -3, 3), by = y + Math.sin(i * 1.7) * 5 * sc + bt(r, -2, 2), w = 3 * sc * bt(r, 0.7, 1.2); return `<path d="M${f(bx - w)} ${f(by)} q${f(w / 2)} ${f(-w / 2)} ${f(w)} 0 q${f(w / 2)} ${f(-w / 2)} ${f(w)} 0"/>`; }).join('')}</g>`;
const glowDot = (p, x, y, rr, col) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="${col}" filter="url(#${p}glow)"/>`;
const cloud = (x, y, w, col, op = 1) => `<path d="M${f(x - w)} ${f(y)} Q${f(x - w - 2)} ${f(y - w * 0.35)} ${f(x - w * 0.55)} ${f(y - w * 0.38)} Q${f(x - w * 0.45)} ${f(y - w * 0.8)} ${f(x - w * 0.05)} ${f(y - w * 0.62)} Q${f(x + w * 0.3)} ${f(y - w * 0.95)} ${f(x + w * 0.6)} ${f(y - w * 0.45)} Q${f(x + w + 4)} ${f(y - w * 0.42)} ${f(x + w)} ${f(y)} Z" fill="${col}" opacity="${op}"/>`;
const crescent = (x, y, rr, col) => `<path d="M${f(x)} ${f(y - rr)} A${rr} ${rr} 0 1 0 ${f(x + rr * 0.72)} ${f(y + rr * 0.7)} A${f(rr * 0.8)} ${f(rr * 0.8)} 0 1 1 ${f(x)} ${f(y - rr)} Z" fill="${col}"/>`;
const house = (x, y, w, h, wall, roof, lit) => `<rect x="${f(x)}" y="${f(y - h)}" width="${f(w)}" height="${f(h)}" fill="${wall}"/><path d="M${f(x - 1.5)} ${f(y - h)} L${f(x + w / 2)} ${f(y - h - w * 0.6)} L${f(x + w + 1.5)} ${f(y - h)} Z" fill="${roof}"/><rect x="${f(x + w * 0.3)}" y="${f(y - h * 0.65)}" width="${f(w * 0.22)}" height="${f(h * 0.3)}" fill="${lit}"/>`;
const pineTree = (x, y, h, col) => { const w = h * 0.36; let d = ''; for (let t = 0; t < 3; t++) { const yy = y - t * h * 0.27, ww = w * (1 - t * 0.25); d += `M${f(x - ww)} ${f(yy)} L${f(x)} ${f(yy - h * 0.5)} L${f(x + ww)} ${f(yy)} Z `; } return `<path d="${d}" fill="${col}"/>`; };
const roundTree = (x, y, h, col, col2) => `<path d="M${f(x)} ${f(y)} V${f(y - h * 0.5)}" stroke="${col}" stroke-width="${f(h * 0.1)}"/><circle cx="${f(x)}" cy="${f(y - h * 0.62)}" r="${f(h * 0.32)}" fill="${col}"/><circle cx="${f(x - h * 0.12)}" cy="${f(y - h * 0.7)}" r="${f(h * 0.16)}" fill="${col2}" opacity=".5"/>`;

/* ───────────── Ciel ───────────── */
function sky(c) {
  const { p, r, P } = c;
  let s = `<defs><linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sky[0]}"/><stop offset=".55" stop-color="${P.sky[1]}"/><stop offset="1" stop-color="${P.sky[2]}"/></linearGradient>
  <radialGradient id="${p}halo"><stop offset="0" stop-color="${P.light}" stop-opacity=".6"/><stop offset="1" stop-color="${P.light}" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect width="200" height="280" fill="url(#${p}sky)"/>`;
  if (P.dark) s += stars(r, 50, 170, P.light, 0.7);
  if (P.aurora) s += `<g filter="url(#${p}b6)" opacity=".5"><path d="${smooth([[-10, 70], [50, 40], [110, 76], [210, 46]])}" stroke="#5ef2b0" stroke-width="16" fill="none"/><path d="${smooth([[-10, 96], [70, 60], [140, 96], [210, 70]])}" stroke="#a78bfa" stroke-width="10" fill="none"/></g>`;
  const [cx, cy] = c.cel;
  const k = c.celK;
  if (P.cel === 'moon') s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(48 * k)}" fill="url(#${p}halo)"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(15 * k)}" fill="${P.light}" filter="url(#${p}glow)"/><circle cx="${f(cx - 4 * k)}" cy="${f(cy - 3 * k)}" r="${f(3 * k)}" fill="#000" opacity=".08"/><circle cx="${f(cx + 5 * k)}" cy="${f(cy + 4 * k)}" r="${f(2.2 * k)}" fill="#000" opacity=".08"/>`;
  if (P.cel === 'sun') s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(70 * k)}" fill="url(#${p}halo)"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(22 * k)}" fill="${P.light}" opacity=".95" filter="url(#${p}glow)"/>`;
  if (P.cel === 'crescent') s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(40 * k)}" fill="url(#${p}halo)"/><g filter="url(#${p}glow)">${crescent(cx, cy, 14 * k, P.light)}</g>`;
  if (P.cel === 'twomoons') s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(44 * k)}" fill="url(#${p}halo)"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(16 * k)}" fill="${P.light}" filter="url(#${p}glow)"/><circle cx="${f(cx + 30 * k)}" cy="${f(cy + 16 * k)}" r="${f(6 * k)}" fill="${P.mist}"/>`;
  if (P.cel === 'planet') s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(44 * k)}" fill="url(#${p}halo)"/><path d="M${f(cx - 30 * k)} ${f(cy)} A${f(30 * k)} ${f(8 * k)} -15 0 0 ${f(cx + 30 * k)} ${f(cy)}" stroke="${P.mist}" stroke-width="${f(2.4 * k)}" fill="none" transform="rotate(-15 ${f(cx)} ${f(cy)})"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(17 * k)}" fill="${P.light}"/><path d="M${f(cx - 17 * k)} ${f(cy + 3 * k)} Q${f(cx)} ${f(cy + 8 * k)} ${f(cx + 17 * k)} ${f(cy + 1 * k)}" stroke="${P.mist}" stroke-width="2" fill="none" opacity=".6"/><path d="M${f(cx - 30 * k)} ${f(cy)} A${f(30 * k)} ${f(8 * k)} 0 0 0 ${f(cx + 30 * k)} ${f(cy)}" stroke="${P.mist}" stroke-width="${f(2.4 * k)}" fill="none" transform="rotate(-15 ${f(cx)} ${f(cy)})"/>`;
  // nuages doux
  const nc = P.dark ? 4 : 7;
  s += `<g filter="url(#${p}b6)">${Array.from({ length: nc }, () => `<ellipse cx="${f(bt(r, -10, 210))}" cy="${f(bt(r, 60, 190))}" rx="${f(bt(r, 20, 45))}" ry="${f(bt(r, 5, 11))}" fill="${P.mist}" opacity="${f(bt(r, 0.25, P.dark ? 0.45 : 0.75))}"/>`).join('')}</g>`;
  if (!P.dark && r() < 0.7) s += `<g filter="url(#${p}paint)">${cloud(bt(r, 20, 70), bt(r, 50, 90), bt(r, 14, 22), '#ffffff', 0.85)}${cloud(bt(r, 130, 185), bt(r, 30, 70), bt(r, 10, 18), '#ffffff', 0.8)}</g>`;
  if (P.storm) s += `<path d="M${f(bt(r, 30, 170))} 0 l-8 40 l9 -2 l-12 46 l20 -54 l-9 2 l8 -32 Z" fill="#f2ecff" filter="url(#${p}glow)" opacity=".9"/>`;
  return s;
}

/* ───────────── Décors ───────────── */
function ridgeD(base, amp, s0, k, step = 12) { const pts = []; for (let x = -10; x <= 214; x += step) pts.push([x, base + wave(x, s0, k) * amp]); return pts; }
const fillUnder = (pts, col, extra = '') => `<path d="${smooth(pts)} L214 290 L-10 290 Z" fill="${col}" ${extra}/>`;
const SET = {
  mer(c) {
    const { p, r, P } = c, h = bt(r, 188, 206);
    let s = `<defs><linearGradient id="${p}sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lerpHex(P.far, P.sky[2], 0.3)}"/><stop offset="1" stop-color="${P.near}"/></linearGradient></defs><rect y="${f(h)}" width="200" height="${f(290 - h)}" fill="url(#${p}sea)"/><path d="M0 ${f(h)} H200" stroke="${P.light}" stroke-width="1" opacity=".5"/>`;
    if (P.cel !== 'none') s += Array.from({ length: 12 }, (_, i) => `<path d="M${f(c.cel[0] - bt(r, 4, 14))} ${f(h + 5 + i * 6)} h${f(bt(r, 8, 24))}" stroke="${P.light}" stroke-width="1.3" opacity="${f(0.6 - i * 0.04)}" stroke-linecap="round"/>`).join('');
    s += Array.from({ length: 18 }, () => { const x = bt(r, 0, 200), y = bt(r, h + 8, 278); return `<path d="M${f(x)} ${f(y)} q3 -2 6 0" stroke="${P.mist}" stroke-width=".8" fill="none" opacity=".45"/>`; }).join('');
    if (r() < 0.5) s += `<path d="M${f(bt(r, 150, 175))} ${f(h + 4)} q8 -14 18 -10 q10 -4 16 14 Z" fill="${P.near}" filter="url(#${p}paint)"/>`;
    return { s, gy: () => h, water: h };
  },
  dunes(c) {
    const { p, r, P } = c;
    const cols = [P.far, lerpHex(P.far, P.mid, 0.5), P.mid, P.near];
    let s = '', last;
    cols.forEach((col, i) => { last = ridgeD(176 + i * 24, 14 - i * 2, c.seed + i * 1.7, 1 + i * 0.2); s += fillUnder(last, col); });
    const front = last;
    return { s, gy: (x) => { const i = Math.max(0, Math.min(front.length - 1, Math.round((x + 10) / 12))); return front[i][1]; } };
  },
  collines(c) {
    const { p, r, P } = c;
    let s = '', last;
    [P.far, P.mid, P.near].forEach((col, i) => {
      last = ridgeD(170 + i * 30, 16, c.seed * 0.7 + i * 2.3, 0.7 + i * 0.15);
      s += fillUnder(last, col);
      for (let k = 0; k < 5 + i * 3; k++) { const x = bt(r, -5, 205), j = Math.max(0, Math.min(last.length - 1, Math.round((x + 10) / 12))); s += r() < 0.5 ? pineTree(x, last[j][1] + 2, 10 + i * 6, col) : roundTree(x, last[j][1] + 2, 9 + i * 6, col, P.light); }
    });
    const front = last;
    return { s, gy: (x) => front[Math.max(0, Math.min(front.length - 1, Math.round((x + 10) / 12)))][1] };
  },
  neige(c) {
    const { p, r, P } = c;
    const snow = [lerpHex(P.mist, '#ffffff', 0.3), lerpHex(P.mist, '#ffffff', 0.55), '#f3f6fb'];
    let s = '', last;
    snow.forEach((col, i) => {
      last = ridgeD(178 + i * 28, 14, c.seed + i * 3.1, 0.8);
      s += fillUnder(last, lerpHex(col, P.sky[1], 0.25 - i * 0.08));
      for (let k = 0; k < 4 + i * 2; k++) { const x = bt(r, -5, 205), j = Math.max(0, Math.min(last.length - 1, Math.round((x + 10) / 12))); s += pineTree(x, last[j][1] + 2, 12 + i * 7, lerpHex(P.near, '#1d3b35', 0.4)); }
    });
    const front = last;
    c.after = (c.after || '') + Array.from({ length: 45 }, () => `<circle cx="${f(r() * 200)}" cy="${f(r() * 280)}" r="${f(0.6 + r() * 1.2)}" fill="#fff" opacity="${f(0.4 + r() * 0.5)}"/>`).join('');
    return { s, gy: (x) => front[Math.max(0, Math.min(front.length - 1, Math.round((x + 10) / 12)))][1] };
  },
  prairie(c) {
    const { p, r, P } = c;
    const g = (x) => lerpHex(P.mid, '#5f9e5c', x);
    let s = '', last;
    [lerpHex(P.far, '#8cc08a', 0.25), g(0.3), g(0.4)].forEach((col, i) => { last = ridgeD(184 + i * 26, 10, c.seed + i * 2, 0.6); s += fillUnder(last, col); });
    const front = last;
    const FL = ['#ff7aa2', '#ffd166', '#ffffff', '#c77dff', '#ff9f43'];
    c.after = (c.after || '') + Array.from({ length: 50 }, () => { const x = bt(r, 0, 200), y = bt(r, 214, 280); return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(bt(r, 0.8, 2))}" fill="${pick(r, FL)}"/>`; }).join('') + Array.from({ length: 16 }, () => { const x = bt(r, 0, 200), y = bt(r, 250, 282); return `<path d="M${f(x)} ${f(y)} q-2 -8 -4 -12 M${f(x)} ${f(y)} q1 -9 1 -14 M${f(x)} ${f(y)} q3 -7 6 -10" stroke="${lerpHex(P.near, '#244a2a', 0.3)}" stroke-width="1.1" fill="none"/>`; }).join('');
    return { s, gy: (x) => front[Math.max(0, Math.min(front.length - 1, Math.round((x + 10) / 12)))][1] };
  },
  nuages(c) {
    const { p, r, P } = c;
    let s = `<g filter="url(#${p}b2)">`;
    for (let i = 0; i < 3; i++) { const y = 206 + i * 22; for (let k = 0; k < 7; k++) s += cloud(-20 + k * 36 + bt(r, -8, 8), y + bt(r, -5, 5), bt(r, 20, 28), lerpHex(P.mist, P.sky[i === 0 ? 1 : 2], 0.2 + i * 0.1), 0.92); }
    s += `</g><rect y="250" width="200" height="40" fill="${lerpHex(P.mist, P.sky[2], 0.3)}" opacity=".85"/>`;
    return { s, gy: () => 212, float: 1 };
  },
  toits(c) {
    const { p, r, P } = c;
    let s = `<g filter="url(#${p}paint)">`;
    for (let row = 0; row < 2; row++) {
      let x = -6, col = row ? P.near : P.mid;
      const base = 236 + row * 22;
      while (x < 206) { const w = bt(r, 18, 30), h = bt(r, 14, 30); s += `<rect x="${f(x)}" y="${f(base - h)}" width="${f(w)}" height="${f(h + 40)}" fill="${col}"/><path d="M${f(x - 2)} ${f(base - h)} L${f(x + w / 2)} ${f(base - h - w * 0.45)} L${f(x + w + 2)} ${f(base - h)} Z" fill="${lerpHex(col, '#000000', 0.15)}"/>`; if (r() < 0.6) s += `<rect x="${f(x + w * 0.7)}" y="${f(base - h - w * 0.45)}" width="3" height="${f(w * 0.3)}" fill="${col}"/>`; for (let k = 0; k < 3; k++) if (r() < 0.5) s += `<rect x="${f(x + 3 + k * (w - 8) / 3)}" y="${f(base - h + 5)}" width="3" height="4" fill="${P.warm}" opacity=".9"/>`; x += w + 1; }
    }
    s += `</g>`;
    return { s, gy: () => 214, float: 1 };
  },
  montagnes(c) {
    const { p, r, P } = c;
    let s = '';
    [[P.far, 120, 0.35], [P.mid, 146, 0.18]].forEach(([col, top, snow], li) => {
      const peaks = [];
      let x = -30 + bt(r, 0, 20);
      while (x < 230) { peaks.push([x, bt(r, top, top + 45)]); x += bt(r, 40, 70); }
      let d = `M-20 210`;
      peaks.forEach(([px, py], k) => { const w = bt(r, 26, 40); d += ` L${f(px - w)} ${f(206 - bt(r, 0, 10))} L${f(px - 4)} ${f(py + 3)} L${f(px)} ${f(py)} L${f(px + 5)} ${f(py + 4)} L${f(px + w)} ${f(206 - bt(r, 0, 12))}`; });
      s += `<g filter="url(#${p}paint)"><path d="${d} L220 290 L-20 290 Z" fill="${col}"/>`;
      // faces à l'ombre et neiges éternelles
      peaks.forEach(([px, py]) => { const h = 206 - py; s += `<path d="M${f(px)} ${f(py)} L${f(px + h * 0.55)} 206 L${f(px + h * 0.1)} 206 Z" fill="#000" opacity=".12"/>`; if (h > 62) { const sh = h * snow; s += `<path d="M${f(px)} ${f(py)} L${f(px + sh * 0.62)} ${f(py + sh)} L${f(px + sh * 0.25)} ${f(py + sh * 0.8)} L${f(px)} ${f(py + sh * 1.05)} L${f(px - sh * 0.3)} ${f(py + sh * 0.78)} L${f(px - sh * 0.6)} ${f(py + sh)} Z" fill="${lerpHex(P.light, P.mist, 0.3)}" opacity=".9"/>`; } });
      s += `</g>`;
      if (li === 1) s += `<g filter="url(#${p}b6)"><rect x="-10" y="190" width="220" height="16" fill="${P.mist}" opacity=".4"/></g>`;
    });
    const lake = lerpHex(P.sky[2], P.near, 0.5);
    s += `<rect y="204" width="200" height="90" fill="${lake}"/><path d="M0 204 H200" stroke="${P.light}" stroke-width=".8" opacity=".4"/>`;
    s += Array.from({ length: 12 }, (_, i) => `<path d="M${f(bt(r, 0, 180))} ${208 + i * 5} h${f(bt(r, 10, 30))}" stroke="${P.light}" stroke-width=".8" opacity=".3"/>`).join('');
    s += `<path d="M-10 262 Q60 248 120 258 Q170 266 214 252 V290 H-10 Z" fill="${P.near}" filter="url(#${p}paint)"/>`;
    return { s, gy: () => 256, water: 204 };
  },
  iles(c) {
    const { p, r, P } = c;
    let s = `<g filter="url(#${p}b6)">${Array.from({ length: 6 }, () => `<ellipse cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 240, 280))}" rx="50" ry="14" fill="${P.mist}" opacity=".5"/>`).join('')}</g>`;
    const isle = (x, y, w, main) => { let t = `<g filter="url(#${p}paint)"><path d="M${f(x - w)} ${f(y)} Q${f(x)} ${f(y - 6)} ${f(x + w)} ${f(y)} L${f(x + w * 0.5)} ${f(y + w * 0.6)} L${f(x + w * 0.1)} ${f(y + w * 1.2)} L${f(x - w * 0.4)} ${f(y + w * 0.55)} Z" fill="${lerpHex(P.near, '#5a3a2a', 0.3)}"/><path d="M${f(x - w)} ${f(y)} Q${f(x)} ${f(y - 6)} ${f(x + w)} ${f(y)} Q${f(x)} ${f(y + 3)} ${f(x - w)} ${f(y)} Z" fill="${lerpHex(P.mid, '#5f9e5c', 0.45)}"/>`; if (!main) t += roundTree(x + bt(r, -w / 2, w / 2), y - 1, w * 0.9, lerpHex(P.mid, '#3f7a4a', 0.4), P.light); t += `<path d="M${f(x + w * 0.2)} ${f(y + 2)} v${f(w * 1.4)}" stroke="${P.light}" stroke-width=".8" opacity=".5" stroke-dasharray="2 3"/></g>`; return t; };
    s += isle(bt(r, 20, 50), bt(r, 120, 160), 14) + isle(bt(r, 150, 185), bt(r, 90, 150), 11);
    const mx = 100, my = 222;
    s += isle(mx, my, 46, true);
    if (c.kind !== 'g') s += `<g filter="url(#${p}paint)">${house(82, my - 2, 18, 14, '#e8d3b0', '#b5475a', P.warm)}${roundTree(118, my - 1, 30, lerpHex(P.mid, '#3f7a4a', 0.4), P.light)}${pineTree(66, my, 18, lerpHex(P.near, '#2f5e4a', 0.4))}</g>` + fig(106, my - 2, 1, P.ink, { arm: [5, -20] });
    return { s, gy: () => my - 2 };
  },
  foret(c) {
    const { p, r, P } = c;
    let s = `<path d="M-10 232 Q100 222 214 232 V290 H-10 Z" fill="${P.near}"/>`;
    // rayons de lumière entre les arbres
    s += `<g filter="url(#${p}b6)" opacity=".35">${Array.from({ length: 4 }, () => { const x = bt(r, 20, 180); return `<path d="M${f(x)} -10 L${f(x + 14)} -10 L${f(x + 50)} 240 L${f(x + 24)} 240 Z" fill="${P.light}"/>`; }).join('')}</g>`;
    [P.far, P.mid, P.near].forEach((col, li) => {
      let t = '';
      for (let k = 0; k < 6 - li; k++) {
        const x = bt(r, -10, 210), w = 5 + li * 4, base = 236 + li * 8;
        if (li === 2 && x > 60 && x < 140) continue;
        t += `<path d="M${f(x - w * 0.5)} -10 L${f(x - w * 0.55)} ${f(base - 10)} Q${f(x - w * 1.3)} ${f(base)} ${f(x - w * 1.6)} ${f(base + 4)} H${f(x + w * 1.6)} Q${f(x + w * 1.3)} ${f(base)} ${f(x + w * 0.55)} ${f(base - 10)} L${f(x + w * 0.5)} -10 Z" fill="${col}"/>`;
        for (let b = 0; b < 2; b++) { const by = bt(r, 40, 170), dir = r() < 0.5 ? -1 : 1; t += `<path d="M${f(x)} ${f(by)} q${f(dir * 10)} -6 ${f(dir * (16 + li * 4))} -16" stroke="${col}" stroke-width="${f(1.5 + li)}" fill="none" stroke-linecap="round"/>`; }
        t += `<path d="M${f(x - w * 0.2)} 20 V${f(base - 20)}" stroke="#000" stroke-width="${f(w * 0.3)}" opacity=".12"/>`;
      }
      t += Array.from({ length: 6 - li }, () => `<ellipse cx="${f(bt(r, -10, 210))}" cy="${f(bt(r, -10, 30 + li * 10))}" rx="${f(bt(r, 30, 50))}" ry="${f(bt(r, 16, 26))}" fill="${lerpHex(col, '#2f5e4a', 0.25)}"/>`).join('');
      s += `<g filter="url(#${p}paint)" opacity="${f(0.7 + li * 0.15)}">${t}</g>`;
      if (li < 2) s += `<g filter="url(#${p}b6)"><rect x="-10" y="${200 + li * 14}" width="220" height="18" fill="${P.mist}" opacity=".35"/></g>`;
    });
    s += `<path d="M76 290 Q96 260 100 234 Q104 260 124 290 Z" fill="${lerpHex(P.mist, P.near, 0.5)}" opacity=".5"/>`;
    c.after = (c.after || '') + Array.from({ length: 8 }, () => { const x = bt(r, 0, 200), y = bt(r, 248, 280); return `<path d="M${f(x)} ${f(y)} q-2 -6 -5 -8 M${f(x)} ${f(y)} q2 -7 6 -9 M${f(x)} ${f(y)} v-9" stroke="${lerpHex(P.near, '#2f5e4a', 0.4)}" stroke-width="1.2" fill="none"/>`; }).join('');
    return { s, gy: () => 236 };
  },
  desert(c) {
    const { p, r, P } = c;
    const sand = lerpHex(P.mid, P.warm, 0.3), rock = lerpHex(P.far, '#b5653f', 0.25);
    let s = `<g filter="url(#${p}paint)">`;
    const xs = [bt(r, -20, 30), bt(r, 70, 110), bt(r, 140, 190)];
    xs.forEach((x, i) => {
      const w = bt(r, 34, 58), h = bt(r, 26, 58), base = 204;
      const col = lerpHex(rock, P.sky[1], 0.25 + i * 0.12);
      s += `<path d="M${f(x)} ${base} Q${f(x + 4)} ${f(base - h * 0.5)} ${f(x + 8)} ${f(base - h)} Q${f(x + w / 2)} ${f(base - h - 3)} ${f(x + w - 8)} ${f(base - h + 1)} Q${f(x + w - 3)} ${f(base - h * 0.5)} ${f(x + w + 4)} ${base} Z" fill="${col}"/>`;
      s += `<path d="M${f(x + w * 0.62)} ${f(base - h + 1)} Q${f(x + w - 3)} ${f(base - h * 0.5)} ${f(x + w + 4)} ${base} H${f(x + w * 0.55)} Z" fill="#000" opacity=".13"/>`;
      for (let k = 1; k < 4; k++) s += `<path d="M${f(x + 4)} ${f(base - h + k * h / 4)} H${f(x + w)}" stroke="${lerpHex(col, '#ffffff', 0.18)}" stroke-width="1" opacity=".6"/>`;
    });
    s += `</g>`;
    s += fillUnder(ridgeD(208, 6, c.seed, 0.5), lerpHex(sand, P.sky[2], 0.25)) + fillUnder(ridgeD(238, 9, c.seed + 2, 0.6), sand);
    s += `<path d="${smooth(ridgeD(238, 9, c.seed + 2, 0.6))}" stroke="${P.light}" stroke-width="1" fill="none" opacity=".35"/>`;
    const cactus = (x, y, h, col) => `<path d="M${f(x)} ${f(y)} V${f(y - h)}" stroke="${col}" stroke-width="${f(h * 0.16)}" stroke-linecap="round"/><path d="M${f(x)} ${f(y - h * 0.45)} h${f(-h * 0.3)} v${f(-h * 0.3)} M${f(x)} ${f(y - h * 0.6)} h${f(h * 0.28)} v${f(-h * 0.25)}" stroke="${col}" stroke-width="${f(h * 0.12)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    c.after = (c.after || '') + cactus(bt(r, 10, 40), 270, bt(r, 22, 32), lerpHex(P.near, '#2f5e4a', 0.3)) + cactus(bt(r, 160, 190), 262, bt(r, 14, 20), lerpHex(P.near, '#2f5e4a', 0.3)) + Array.from({ length: 5 }, () => `<ellipse cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 250, 278))}" rx="${f(bt(r, 2, 5))}" ry="1.8" fill="${P.near}" opacity=".7"/>`).join('');
    return { s, gy: (x) => 238 + wave(x, c.seed + 2, 0.6) * 9 };
  },
  lac(c) {
    const { p, r, P } = c;
    let s = fillUnder(ridgeD(188, 10, c.seed, 0.6), P.far) + `<rect y="198" width="200" height="92" fill="${lerpHex(P.sky[2], P.mid, 0.45)}"/>`;
    s += Array.from({ length: 12 }, (_, i) => `<path d="M${f(bt(r, 0, 180))} ${204 + i * 6} h${f(bt(r, 8, 30))}" stroke="${P.light}" stroke-width=".8" opacity=".35"/>`).join('');
    c.after = (c.after || '') + Array.from({ length: 7 }, () => { const x = bt(r, 0, 200), y = bt(r, 250, 280); return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="7" ry="2.4" fill="${lerpHex(P.near, '#3f7a4a', 0.5)}"/>${r() < 0.4 ? `<circle cx="${f(x + 2)}" cy="${f(y - 1.5)}" r="1.6" fill="#ffb3c7"/>` : ''}`; }).join('') + Array.from({ length: 10 }, () => { const x = r() < 0.5 ? bt(r, 0, 30) : bt(r, 170, 200); return `<path d="M${f(x)} 290 q-1 -20 ${f(bt(r, -4, 4))} -34" stroke="${P.near}" stroke-width="1.6" fill="none"/><ellipse cx="${f(x)}" cy="${f(bt(r, 252, 262))}" rx="1.6" ry="4" fill="${lerpHex(P.near, '#5a3a2a', 0.5)}"/>`; }).join('');
    return { s, gy: () => 198, water: 198 };
  },
};

/* ───────────── Éléments principaux ───────────── */
// kind : g = posé au sol, s = dans le ciel, w = sur l'eau
const H = {};
const PAINT = (c, inner) => `<g filter="url(#${c.p}paint)">${inner}</g>`;

H.baleine = { kind: 's', draw(c, x, y, k) {
  const { p, P, r } = c, A = lerpHex('#2f3f78', P.mid, 0.4), B = lerpHex('#5b70a8', P.far, 0.3), C = lerpHex('#d9c3d6', P.light, 0.3);
  const top = pick(r, ['maison', 'phare', 'foret']);
  let t = `<defs><linearGradient id="${p}wh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${A}"/><stop offset=".55" stop-color="${B}"/><stop offset="1" stop-color="${C}"/></linearGradient></defs>`;
  t += `<path d="M-71 8 Q-65 -24 -23 -28 Q21 -32 43 -14 Q53 -26 67 -40 Q63 -21 71 -7 Q59 -10 51 -2 Q43 22 1 27 Q-49 32 -71 8 Z" fill="url(#${p}wh)"/>`;
  t += `<path d="M-59 14 Q-17 30 35 10 M-55 19 Q-15 34 29 17" stroke="${C}" stroke-width=".9" fill="none" opacity=".6"/><path d="M-13 20 Q-17 40 -33 43 Q-21 32 -21 19" fill="${A}"/><circle cx="-51" cy="-1" r="2" fill="${P.ink}"/>`;
  if (top === 'maison') t += `<path d="M-37 -25 Q-17 -32 21 -26" stroke="#6f8f6a" stroke-width="3" fill="none"/><rect x="-17" y="-40" width="17" height="13" fill="#ead6b6"/><path d="M-19 -39 L-8.5 -50 L2 -39 Z" fill="#b5475a"/><rect x="-13" y="-36" width="5" height="5" fill="${P.warm}" filter="url(#${p}glow)"/>${roundTree(10, -27, 18, '#3f6e5a', '#6fa08a')}`;
  if (top === 'phare') t += `<path d="M-6 -27 L-4 -58 H4 L6 -27 Z" fill="#f2ece0"/><path d="M-5.4 -38 H5.4 L5 -44 H-5 Z M-4.6 -50 H4.6 L4.4 -55 H-4.4Z" fill="#c1121f"/><rect x="-4" y="-64" width="8" height="6" fill="${P.warm}" filter="url(#${p}glow)"/><path d="M-5 -64 L0 -70 L5 -64 Z" fill="#7a2e3a"/><path d="M4 -61 L70 -80 L70 -46 Z" fill="${P.warm}" opacity=".18"/>`;
  if (top === 'foret') t += [-30, -18, -6, 6, 18].map((xx, i) => pineTree(xx, -26 - Math.sin((xx + 40) / 30) * 3, 12 + (i % 2) * 6, '#2f5e4a')).join('');
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>` + Array.from({ length: 5 }, () => `<path d="M${f(x + bt(r, -30, 30) * k)} ${f(y + 28 * k)} q${f(bt(r, -3, 3))} 10 0 ${f(bt(r, 12, 30))}" stroke="${P.light}" stroke-width=".8" stroke-dasharray="1 3" opacity=".6"/>`).join('');
} };
H.tasse = { kind: 'g', draw(c, x, y, k) {
  const { p, P } = c;
  let t = `<defs><linearGradient id="${p}cup" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b8a28e"/><stop offset=".4" stop-color="#f6ead6"/><stop offset="1" stop-color="#a48b7c"/></linearGradient></defs>`;
  t += `<ellipse cx="0" cy="0" rx="40" ry="7" fill="#d9c8b2"/><ellipse cx="0" cy="-1" rx="30" ry="4.5" fill="#bfae98"/><path d="M29 -30 Q47 -30 44 -18 Q41 -9 26 -11" stroke="#e8dcc6" stroke-width="5" fill="none"/><path d="M-31 -36 Q-30 -2 0 0 Q30 -2 31 -36 Z" fill="url(#${p}cup)"/><path d="M-29 -25 Q0 -15 29 -25" stroke="${lerpHex('#5a7fb5', P.mid, 0.3)}" stroke-width="3.5" fill="none" opacity=".85"/><ellipse cx="0" cy="-36" rx="31" ry="6" fill="#efe2cc"/><ellipse cx="0" cy="-35.5" rx="28" ry="4.6" fill="#5e3426"/>`;
  const st = smooth([[-2, -40], [-11, -68], [6, -93], [-7, -118], [12, -142], [25, -164]]);
  let u = `<path d="${st}" stroke="#fff1d6" stroke-width="9" fill="none" opacity=".35" filter="url(#${p}b2)"/><path d="${st}" stroke="#fff6e4" stroke-width="1.6" fill="none" opacity=".8"/><g filter="url(#${p}glow)">${crescent(30, -176, 14, '#fff1c9')}</g>`;
  u += [[3, -78, 2.6], [-5, -108, 2], [9, -130, 3]].map(([a, b, s]) => star4(a, b, s, '#fff6d8')).join('');
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}${u}</g>`;
} };
H.phare = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c, dir = x < 100 ? 1 : -1;
  let t = `<path d="M-22 0 Q-14 -10 0 -8 Q14 -10 22 0 Z" fill="${P.near}"/><path d="M-10 -4 L-6 -70 H6 L10 -4 Z" fill="#f2ece0"/>${[-16, -36, -56].map((yy) => `<path d="M${f(-9.6 + (yy + 4) * -0.06)} ${yy} H${f(9.6 - (yy + 4) * -0.06)} L${f(9 - (yy - 4) * -0.06)} ${yy - 9} H${f(-9 + (yy - 4) * -0.06)} Z" fill="#c1121f"/>`).join('')}<rect x="-9" y="-74" width="18" height="4" fill="${P.ink}"/><rect x="-5" y="-86" width="10" height="12" fill="${P.warm}" filter="url(#${p}glow)"/><path d="M-7 -86 L0 -96 L7 -86 Z" fill="${P.ink}"/>`;
  let beam = `<path d="M0 -80 L${dir * 190} -140 L${dir * 190} -30 Z" fill="${P.warm}" opacity=".16" filter="url(#${p}b2)"/>`;
  beam += Array.from({ length: 5 }, (_, i) => { const bx = dir * (50 + i * 26), by = -84 + bt(r, -14, 14) * (i / 3 + 0.3); return `<g transform="translate(${f(bx)} ${f(by)}) scale(${dir} 1)" opacity=".85"><ellipse rx="5" ry="2.4" fill="${P.warm}"/><path d="M4 0 l4 -3 v6z" fill="${P.warm}"/></g>`; }).join('');
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${beam}${PAINT(c, t)}</g>`;
} };
H.montgolfiere = { kind: 's', draw(c, x, y, k) {
  const { p, P, r } = c;
  const A = pick(r, ['#e07a5f', '#d1495b', '#3d5a80', '#f2cc8f', '#7b2cbf']), B = pick(r, ['#f2cc8f', '#81b29a', '#f4f1de', '#e9c46a']);
  let t = `<path d="M0 -40 C24 -40 30 -16 18 4 L8 18 H-8 L-18 4 C-30 -16 -24 -40 0 -40 Z" fill="${A}"/><path d="M0 -40 C10 -40 12 -16 7 4 L3 18 H-3 L-7 4 C-12 -16 -10 -40 0 -40 Z" fill="${B}"/><path d="M-22 -18 Q0 -12 22 -18" stroke="${lerpHex(A, '#000000', 0.25)}" stroke-width="1.2" fill="none" stroke-dasharray="2 2"/><path d="M-14 -34 Q-20 -20 -16 -6" stroke="#fff" stroke-width="2.5" fill="none" opacity=".35"/>`;
  t += `<path d="M-7 18 L-6 28 M7 18 L6 28" stroke="${P.ink}" stroke-width=".8"/><rect x="-7" y="28" width="14" height="9" rx="1.5" fill="#8a5a3a"/><circle cx="-2" cy="25.5" r="2" fill="${P.ink}"/><circle cx="3" cy="26" r="1.7" fill="${P.ink}"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.escalier = { kind: 'g', draw(c, x, y, k) {
  const { p, P } = c;
  const steps = [];
  for (let i = 0; i < 26; i++) { const t = i / 25; const a = t * Math.PI * 4.2; steps.push({ i, x: Math.sin(a) * 22 * (1 - t * 0.5), y: -t * 200, w: 15 * (1 - t * 0.55), back: Math.cos(a) < 0, t }); }
  const col = lerpHex(P.light, P.mid, 0.3), dk = lerpHex(P.mid, P.ink, 0.4);
  const draw = (st) => `<rect x="${f(st.x - st.w / 2)}" y="${f(st.y)}" width="${f(st.w)}" height="${f(3.5 * (1 - st.t * 0.4))}" fill="${st.back ? lerpHex(col, dk, 0.5) : col}"/><rect x="${f(st.x - st.w / 2)}" y="${f(st.y + 3)}" width="${f(st.w)}" height="2" fill="${dk}" opacity=".6"/>`;
  let t = steps.filter((s) => s.back).map(draw).join('') + `<path d="M0 0 V-205" stroke="${dk}" stroke-width="1.4" opacity=".5"/>` + steps.filter((s) => !s.back).map(draw).join('');
  const top = steps[25];
  t += `<rect x="${f(top.x - 6)}" y="${f(top.y - 18)}" width="12" height="18" rx="1" fill="${P.warm}" filter="url(#${p}glow)"/>`;
  const mid = steps[9];
  t += fig(mid.x, mid.y, 0.8, P.ink, { lantern: true, p });
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.porte = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  const day = P.dark ? ['#7fc4f0', '#e6f4fa', '#fff3c4'] : ['#0d1233', '#3a2f6b', '#7a5a9a'];
  let t = `<defs><linearGradient id="${p}dw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${day[0]}"/><stop offset="1" stop-color="${day[1]}"/></linearGradient><clipPath id="${p}dc"><rect x="-15" y="-56" width="30" height="56"/></clipPath></defs>`;
  t += `<path d="M-15 0 L-60 30 L60 30 L15 0 Z" fill="${P.dark ? '#fff3c4' : '#3a2f6b'}" opacity=".28" filter="url(#${p}b2)"/>`;
  t += `<g clip-path="url(#${p}dc)"><rect x="-15" y="-56" width="30" height="56" fill="url(#${p}dw)"/><circle cx="6" cy="-42" r="6" fill="${day[2]}"/><path d="M-15 -10 Q0 -18 15 -12 V0 H-15 Z" fill="${P.dark ? '#6fb37a' : '#2a2655'}"/>${P.dark ? cloud(-4, -30, 7, '#ffffff', 0.9) : stars(rng(5), 10, 0, '#fff')}</g>`;
  t += `<rect x="-19" y="-60" width="38" height="60" fill="none" stroke="${lerpHex('#8a5a3a', P.mid, 0.3)}" stroke-width="7"/><path d="M15 -56 L30 -50 L30 4 L15 0 Z" fill="${lerpHex('#6b4a32', P.mid, 0.3)}"/><circle cx="26" cy="-26" r="1.5" fill="${P.warm}"/>`;
  t += fig(-34, 2, 1.1, P.ink, { child: r() < 0.5 });
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.arbre_maison = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  const tr = lerpHex('#5b3a24', P.near, 0.4), g1 = lerpHex('#3f7a4a', P.mid, 0.35), g2 = lerpHex('#5f9e5c', P.far, 0.35);
  let t = `<path d="M-8 0 Q-4 -40 -2 -70 L2 -70 Q6 -40 10 0 Z" fill="${tr}"/><path d="M-1 -48 Q-20 -60 -34 -62 M2 -56 Q20 -66 30 -76" stroke="${tr}" stroke-width="4" fill="none"/>`;
  t += Array.from({ length: 11 }, () => `<circle cx="${f(bt(r, -42, 42))}" cy="${f(bt(r, -112, -70))}" r="${f(bt(r, 14, 24))}" fill="${r() < 0.5 ? g1 : g2}"/>`).join('');
  t += `<rect x="4" y="-86" width="22" height="16" fill="#d9b98a"/><path d="M2 -86 L15 -98 L28 -86 Z" fill="#a4513b"/><rect x="9" y="-82" width="6" height="6" fill="${P.warm}" filter="url(#${p}glow)"/><path d="M8 -70 L16 0 M13 -70 L21 0" stroke="#8a5a3a" stroke-width="1.2"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${f(8.8 + i * 0.85)} ${-63 + i * 7.6} h5" stroke="#8a5a3a" stroke-width="1.1"/>`).join('')}`;
  t += `<path d="M-28 -62 V-30 M-20 -62 V-30" stroke="${P.light}" stroke-width=".7"/><rect x="-30" y="-31" width="12" height="2.5" fill="#8a5a3a"/>`;
  t += Array.from({ length: 6 }, () => glowDot(p, bt(r, -40, 40), bt(r, -110, -70), 1.8, P.warm)).join('');
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.voilier = { kind: 's', draw(c, x, y, k) {
  const { p, P, r } = c;
  let t = cloud(0, 16, 40, lerpHex(P.mist, '#ffffff', 0.4), 0.95) + cloud(-30, 18, 20, lerpHex(P.mist, '#ffffff', 0.2), 0.9);
  t += `<path d="M-34 0 Q-30 12 0 12 Q30 12 36 -2 Z" fill="${lerpHex('#7a4a2a', P.near, 0.3)}"/><path d="M-30 4 H32" stroke="#e9c46a" stroke-width="1.2"/><path d="M-6 0 V-56 M14 -2 V-44" stroke="#5a3a24" stroke-width="1.6"/>`;
  t += `<path d="M-6 -54 Q12 -40 -6 -8 Z" fill="#f4ecd8"/><path d="M-6 -52 Q-26 -36 -8 -10 Z" fill="#e8dcc0"/><path d="M14 -42 Q28 -30 14 -6 Z" fill="#f4ecd8"/><path d="M-6 -56 l10 3 l-10 3 Z M14 -44 l8 2 l-8 3 Z" fill="#c1121f"/>`;
  t += [-22, -12, 22].map((xx) => `<circle cx="${xx}" cy="5" r="1.8" fill="${P.warm}"/>`).join('');
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.cerf_volant = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  const kx = bt(r, 30, 60) * (x < 100 ? 1 : -1), ky = -150;
  const col = pick(r, ['#e76f51', '#e63946', '#f4a261', '#4cc9f0']);
  let t = fig(0, 0, 1.1, P.ink, { child: true, arm: [6, -16] });
  t += `<path d="${smooth([[5, -14], [kx * 0.4, -70], [kx * 0.8, -120], [kx, ky + 14]])}" stroke="${P.light}" stroke-width=".6" fill="none" opacity=".8"/>`;
  t += `<g transform="translate(${f(kx)} ${f(ky)}) rotate(${x < 100 ? -25 : 25})"><ellipse rx="9" ry="16" fill="${col}"/><path d="M0 -16 Q6 -8 0 0 Q-6 -8 0 -16Z" fill="#fff" opacity=".3"/><circle cx="-3" cy="-9" r="2" fill="#fff"/><circle cx="-3" cy="-9" r="1" fill="${P.ink}"/><path d="M-6 14 Q0 30 -8 46 M6 14 Q12 32 8 50" stroke="${col}" stroke-width="3" fill="none"/><path d="M0 14 Q4 34 0 56" stroke="#ffd166" stroke-width="2.2" fill="none"/></g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.escargot = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  let sp = '';
  for (let i = 0; i <= 50; i++) { const a = (i / 50) * Math.PI * 4.6, rr = 26 - (i / 50) * 23; sp += `${i ? 'L' : 'M'}${f(6 + Math.cos(a) * rr)} ${f(-32 + Math.sin(a) * rr)} `; }
  let t = `<path d="M-40 -14 L-48 -32 M-34 -14 L-38 -34" stroke="${lerpHex('#c7b39b', P.mid, 0.2)}" stroke-width="2" fill="none"/><circle cx="-48" cy="-33" r="2.4" fill="#c7b39b"/><circle cx="-38" cy="-35" r="2.4" fill="#c7b39b"/>`;
  t += `<path d="M-50 0 Q-52 -16 -36 -14 H36 Q50 -10 54 0 Z" fill="${lerpHex('#c7b39b', P.mid, 0.25)}"/><circle cx="6" cy="-32" r="27" fill="${lerpHex('#c06c34', P.mid, 0.2)}"/><path d="${sp}" stroke="${lerpHex('#7a3f17', P.near, 0.3)}" stroke-width="2.4" fill="none"/>`;
  t += house(-8, -56, 12, 9, '#e8d3b0', '#b5475a', P.warm) + house(8, -58, 10, 12, '#d9c39a', '#7a3a4a', P.warm) + roundTree(24, -52, 14, '#3f6e5a', '#6fa08a');
  t += `<path d="M-2 -76 q4 -6 -1 -12 q-4 -6 2 -12" stroke="${P.light}" stroke-width="1.4" fill="none" opacity=".5"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g><path d="M${f(x + 54 * k)} ${f(y)} H${f(x + 120 * k)}" stroke="${P.light}" stroke-width="2" opacity=".25"/>`;
} };
H.bocal = { kind: 's', draw(c, x, y, k) {
  const { p, P } = c;
  let t = `<defs><clipPath id="${p}bw"><path d="M-22 -30 H22 Q46 0 30 34 H-30 Q-46 0 -22 -30 Z"/></clipPath></defs>`;
  t += `<path d="M-22 -30 H22 Q46 0 30 34 H-30 Q-46 0 -22 -30 Z" fill="#dff4ff" opacity=".35"/><g clip-path="url(#${p}bw)"><rect x="-50" y="-6" width="100" height="50" fill="#5fb3e0" opacity=".85"/><path d="M-14 34 Q0 14 16 34 Z" fill="#f2d091"/><path d="M2 24 Q-2 10 4 -2" stroke="#7a4f2a" stroke-width="2" fill="none"/>${[-160, -120, -50, -10].map((a) => `<path d="M0 0 Q7 -5 15 2 Q7 1 0 0 Z" transform="translate(4 -2) rotate(${a})" fill="#2e9e4f"/>`).join('')}<g transform="translate(-16 10)"><ellipse rx="6" ry="3.6" fill="#ff8c1a"/><path d="M5 0 l5 -4 v8z" fill="#ff8c1a"/></g></g>`;
  t += `<path d="M-22 -30 H22 Q46 0 30 34 H-30 Q-46 0 -22 -30 Z" fill="none" stroke="#f2fbff" stroke-width="1.6" opacity=".9"/><ellipse cy="-30" rx="22" ry="4" fill="none" stroke="#f2fbff" stroke-width="1.6"/><path d="M-30 -8 Q-34 6 -28 20" stroke="#fff" stroke-width="3" opacity=".5" fill="none"/>`;
  t += `<path d="M-20 -32 Q-30 -60 -10 -80 M20 -32 Q30 -60 12 -82" stroke="${P.light}" stroke-width=".6" fill="none"/><ellipse cx="-10" cy="-88" rx="8" ry="9.5" fill="#e63946"/><ellipse cx="12" cy="-90" rx="8" ry="9.5" fill="#f4a261"/><ellipse cx="0" cy="-100" rx="8" ry="9.5" fill="#e9c46a"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.parapluie = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  const col = pick(r, ['#e63946', '#f4a261', '#e9c46a', '#7b2cbf', '#2a9d8f']);
  let t = `<ellipse cy="2" rx="26" ry="4" fill="${P.light}" opacity=".2"/><path d="M-26 -38 Q0 -66 26 -38 Q20 -42 13 -38 Q6 -43 0 -38 Q-6 -43 -13 -38 Q-20 -42 -26 -38 Z" fill="${col}"/><path d="M-26 -38 Q0 -48 26 -38" fill="${lerpHex(col, '#000000', 0.3)}" opacity=".4"/><path d="M0 -60 V-34" stroke="${P.ink}" stroke-width="1"/>`;
  t += fig(-1, 0, 1.6, P.ink, { arm: [0, -24] });
  t += `<path d="M-24 -36 Q-30 -10 -20 0 M24 -36 Q30 -10 20 0" stroke="${P.warm}" stroke-width="10" opacity=".08"/>`;
  const rain = Array.from({ length: 26 }, () => star4(bt(r, -90, 90), bt(r, -200, -40), bt(r, 1, 2.4), P.light)).join('');
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})"><g opacity=".85">${rain}</g>${PAINT(c, t)}</g>`;
} };
H.horloge = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  const wall = lerpHex('#b9a58a', P.mid, 0.35);
  let t = `<g transform="rotate(${f(bt(r, 5, 10) * (r() < 0.5 ? 1 : -1))})"><rect x="-13" y="-120" width="26" height="120" fill="${wall}"/><rect x="-13" y="-120" width="8" height="120" fill="#000" opacity=".12"/><path d="M-16 -120 L0 -150 L16 -120 Z" fill="${lerpHex('#4a5a7a', P.near, 0.3)}"/><circle cy="-100" r="10" fill="#f6efe0"/><circle cy="-100" r="10" fill="none" stroke="#5a4630" stroke-width="1.6"/><path d="M0 -100 L0 -107 M0 -100 L5 -97" stroke="#2b2b2b" stroke-width="1.4"/>${[-70, -50, -30].map((yy) => `<rect x="-4" y="${yy}" width="8" height="10" rx="4" fill="${P.warm}" opacity=".9"/>`).join('')}<rect x="-6" y="-16" width="12" height="16" fill="${P.ink}"/></g>`;
  t += house(-46, 0, 26, 18, lerpHex('#c9a98a', P.mid, 0.4), lerpHex('#7b4b5a', P.near, 0.3), P.warm) + house(20, 0, 22, 14, lerpHex('#d9b98a', P.mid, 0.4), lerpHex('#6b3a4a', P.near, 0.3), P.warm);
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>${birds(x - 30 * k, y - 140 * k, 4, P.ink, k)}`;
} };
H.train = { kind: 's', draw(c, x, y, k) {
  const { p, P, r } = c;
  const rail = lerpHex(P.ink, P.mid, 0.3);
  let t = `<path d="M-130 30 L130 -30" stroke="${rail}" stroke-width="2"/>${Array.from({ length: 26 }, (_, i) => { const xx = -130 + i * 10.4; const yy = 30 - i * 2.4; return `<path d="M${f(xx)} ${f(yy - 1)} l1 5" stroke="${rail}" stroke-width="1.4"/>`; }).join('')}`;
  const car = (xx, w, col) => { const yy = -xx * 0.2308; return `<g transform="translate(${f(xx)} ${f(yy)}) rotate(-13)"><rect x="${-w / 2}" y="-14" width="${w}" height="12" rx="2" fill="${col}"/>${Array.from({ length: Math.floor(w / 7) }, (_, i) => `<rect x="${f(-w / 2 + 3 + i * 7)}" y="-11" width="4" height="4" fill="${P.warm}"/>`).join('')}<circle cx="${-w / 2 + 4}" cy="-1" r="2.4" fill="${P.ink}"/><circle cx="${w / 2 - 4}" cy="-1" r="2.4" fill="${P.ink}"/></g>`; };
  t += car(-60, 22, lerpHex('#7a2e3a', P.mid, 0.3)) + car(-34, 22, lerpHex('#2a6f73', P.mid, 0.3)) + car(-8, 22, lerpHex('#7a2e3a', P.mid, 0.3));
  t += `<g transform="translate(22 -5) rotate(-13)"><rect x="-12" y="-13" width="20" height="11" rx="5" fill="#2b2b33"/><rect x="6" y="-22" width="10" height="20" fill="#3a3a44"/><rect x="8" y="-19" width="5" height="5" fill="${P.warm}"/><rect x="-8" y="-22" width="4" height="9" fill="#2b2b33"/><circle cx="-6" cy="-1" r="3" fill="#c1121f"/><circle cx="2" cy="-1" r="3" fill="#c1121f"/><circle cx="12" cy="-1" r="3" fill="#c1121f"/></g>`;
  const smoke = Array.from({ length: 9 }, (_, i) => `<circle cx="${f(18 - i * 9 - i * i * 0.6)}" cy="${f(-34 - i * 9)}" r="${f(4 + i * 2)}" fill="${lerpHex(P.mist, '#ffffff', 0.4)}" opacity="${f(0.75 - i * 0.05)}"/>`).join('');
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})"><g filter="url(#${p}b2)">${smoke}</g>${PAINT(c, t)}</g>`;
} };
H.funambule = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  const col = lerpHex(P.ink, P.near, 0.2);
  let t = `<path d="M-80 0 L-74 -130 M80 0 L74 -130" stroke="${col}" stroke-width="3"/><path d="M-74 -128 Q0 -112 74 -128" stroke="${col}" stroke-width="1" fill="none"/>`;
  t += `<g transform="translate(6 -119)"><circle cy="4" r="5" fill="none" stroke="${col}" stroke-width="1.3"/><path d="M0 4 V-6" stroke="${col}" stroke-width="1.6"/>${fig(0, -5, 1, col)}<path d="M-26 -14 Q0 -10 26 -14" stroke="${col}" stroke-width="1.2" fill="none"/></g>`;
  t += `<rect x="-78" y="-134" width="8" height="5" fill="${P.warm}" filter="url(#${p}glow)"/><rect x="70" y="-134" width="8" height="5" fill="${P.warm}" filter="url(#${p}glow)"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.balancoire = { kind: 's', draw(c, x, y, k) {
  const { p, P } = c;
  let t = `<g filter="url(#${p}glow)">${crescent(-4, -64, 32, lerpHex(P.light, '#fff1c9', 0.5))}</g><path d="M6 -40 L-6 40 M18 -44 L8 40" stroke="${P.light}" stroke-width=".8"/><rect x="-10" y="39" width="22" height="3" rx="1" fill="#8a5a3a"/>`;
  t += fig(1, 40, 1.4, P.ink, { child: true, dress: true });
  t += `<path d="M-40 30 Q2 70 44 30" stroke="${P.light}" stroke-width=".7" fill="none" stroke-dasharray="2 4" opacity=".6"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.pecheur = { kind: 's', draw(c, x, y, k) {
  const { p, P, r } = c;
  let t = `<g filter="url(#${p}glow)">${crescent(0, 0, 40, lerpHex(P.light, '#fff1c9', 0.5))}</g>`;
  t += `<g transform="translate(18 26)">${fig(0, 0, 1.6, P.ink)}</g><path d="M22 4 L64 -26" stroke="${P.ink}" stroke-width="1.2"/><path d="M64 -26 Q70 20 62 76" stroke="${P.light}" stroke-width=".6" fill="none"/>`;
  t += `<g filter="url(#${p}glow)">${star4(62, 84, 7, P.warm)}</g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.livre = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  let t = `<path d="M0 0 Q-24 -8 -56 -2 L-52 -40 Q-24 -46 0 -36 Z" fill="#f4ead6"/><path d="M0 0 Q24 -8 56 -2 L52 -40 Q24 -46 0 -36 Z" fill="#ebdfc6"/><path d="M-56 -2 Q-24 -8 0 0 Q24 -8 56 -2 L56 2 Q24 -4 0 4 Q-24 -4 -56 2 Z" fill="${lerpHex('#7a2e3a', P.near, 0.3)}"/>`;
  t += Array.from({ length: 6 }, (_, i) => `<path d="M-48 ${-34 + i * 5} Q-26 ${-39 + i * 5} -8 ${-32 + i * 5}" stroke="#bfae98" stroke-width=".8" fill="none"/>`).join('');
  t += `<path d="M-30 -40 L-14 -78 L-2 -58 L10 -92 L30 -40 Z" fill="${lerpHex('#7a8fb0', P.far, 0.4)}"/><path d="M10 -92 L4 -80 L16 -80 Z" fill="#fff"/><path d="M-22 -40 Q-6 -60 22 -40 Z" fill="${lerpHex('#5f9e5c', P.mid, 0.35)}"/>${pineTree(-14, -42, 14, '#2f5e4a')}${pineTree(16, -42, 12, '#2f5e4a')}`;
  t += `<path d="M38 -40 Q44 -20 46 4" stroke="#bfe6ff" stroke-width="3" fill="none" opacity=".85"/><path d="M36 -42 Q40 -50 46 -48" stroke="#bfe6ff" stroke-width="3" fill="none"/>`;
  t += [[-40, -70], [-56, -90], [30, -110]].map(([a, b], i) => `<path d="M${a} ${b} l8 -3 l-2 3 l2 3 z" fill="#f4ead6" transform="rotate(${-10 + i * 8} ${a} ${b})"/>`).join('');
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.champignons = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  const caps = ['#d1495b', '#e76f51', '#9b5de5', '#f4a261'];
  let t = '';
  [[-30, 0.7], [26, 0.85], [0, 1.2], [-52, 0.45], [50, 0.5]].sort((a, b) => a[1] - b[1]).forEach(([xx, s], i) => {
    const h = 40 * s, w = 30 * s, cap = pick(r, caps);
    t += `<path d="M${f(xx - w * 0.35)} 0 Q${f(xx - w * 0.4)} ${f(-h * 0.6)} ${f(xx - w * 0.3)} ${f(-h)} H${f(xx + w * 0.3)} Q${f(xx + w * 0.4)} ${f(-h * 0.6)} ${f(xx + w * 0.35)} 0 Z" fill="#f1e4cf"/><rect x="${f(xx - w * 0.12)}" y="${f(-h * 0.4)}" width="${f(w * 0.24)}" height="${f(h * 0.4)}" rx="${f(w * 0.12)}" fill="${lerpHex('#6b4a3a', P.near, 0.3)}"/><circle cx="${f(xx + w * 0.18)}" cy="${f(-h * 0.7)}" r="${f(w * 0.08)}" fill="${P.warm}"/>`;
    t += `<path d="M${f(xx - w)} ${f(-h + 2)} Q${f(xx - w * 0.9)} ${f(-h - w * 0.95)} ${f(xx)} ${f(-h - w * 0.95)} Q${f(xx + w * 0.9)} ${f(-h - w * 0.95)} ${f(xx + w)} ${f(-h + 2)} Q${f(xx)} ${f(-h - 6 * s)} ${f(xx - w)} ${f(-h + 2)} Z" fill="${cap}"/>`;
    t += Array.from({ length: 4 }, () => `<circle cx="${f(xx + bt(r, -w * 0.6, w * 0.6))}" cy="${f(-h - bt(r, w * 0.25, w * 0.7))}" r="${f(w * bt(r, 0.06, 0.12))}" fill="#fff" opacity=".85"/>`).join('');
  });
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>` + Array.from({ length: 10 }, () => glowDot(p, x + bt(r, -70, 70) * k, y - bt(r, 10, 90) * k, 1.2, '#d8ff8a')).join('');
} };
H.cage = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  const gold = lerpHex('#c9a24a', P.mid, 0.2);
  let t = `<g filter="url(#${p}glow)"><circle cy="-34" r="16" fill="${P.light}"/></g>`;
  t += `<path d="M-24 0 V-40 Q-24 -70 0 -72 Q24 -70 24 -40 V0" stroke="${gold}" stroke-width="2" fill="none"/>${[-16, -8, 0, 8, 16].map((xx) => `<path d="M${xx} 0 V-40 Q${xx} ${-66 + Math.abs(xx) * 0.5} 0 -72" stroke="${gold}" stroke-width="1.2" fill="none"/>`).join('')}<ellipse cy="0" rx="26" ry="4" fill="${gold}"/><path d="M0 -72 V-80" stroke="${gold}" stroke-width="2"/><circle cy="-83" r="3" fill="none" stroke="${gold}" stroke-width="1.5"/>`;
  t += `<path d="M24 -40 L40 -34 L40 -6 L24 -12" fill="none" stroke="${gold}" stroke-width="1.2"/>`;
  t += `<g transform="translate(46 -50)"><ellipse rx="6" ry="4" fill="${lerpHex('#4cc9f0', P.mid, 0.2)}"/><circle cx="5" cy="-3" r="2.6" fill="${lerpHex('#4cc9f0', P.mid, 0.2)}"/><path d="M7 -3 l3 1 l-3 1z" fill="#f4a261"/><path d="M-5 0 l-6 2 l6 1z" fill="${lerpHex('#4cc9f0', P.mid, 0.2)}"/></g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.bouteille = { kind: 'g', draw(c, x, y, k) {
  const { p, P } = c;
  let t = `<defs><clipPath id="${p}bt"><path d="M-46 -6 Q-46 -26 -26 -26 H30 Q40 -26 44 -20 H56 V-12 H44 Q40 -6 30 -6 Z"/></clipPath></defs><ellipse cy="0" rx="54" ry="5" fill="${P.ink}" opacity=".3"/>`;
  t += `<path d="M-46 -6 Q-46 -26 -26 -26 H30 Q40 -26 44 -20 H56 V-12 H44 Q40 -6 30 -6 Z" fill="#cfefff" opacity=".35"/><g clip-path="url(#${p}bt)"><rect x="-50" y="-16" width="100" height="12" fill="#3a8fc4"/><path d="M-50 -16 q8 -3 16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="#3a8fc4"/><path d="M-14 -16 Q0 -10 14 -16 Z" fill="#7a4a2a"/><path d="M-2 -17 V-25 L8 -18 Z" fill="#f4ecd8"/></g>`;
  t += `<path d="M-46 -6 Q-46 -26 -26 -26 H30 Q40 -26 44 -20 H56 V-12 H44 Q40 -6 30 -6 Z" fill="none" stroke="#e6f7ff" stroke-width="1.4"/><rect x="56" y="-20" width="7" height="8" rx="1" fill="#b98a5a"/><path d="M-36 -22 H20" stroke="#fff" stroke-width="2" opacity=".6"/>`;
  t += `<g transform="translate(-60 2) rotate(-12)"><rect x="-8" y="-4" width="16" height="7" rx="3" fill="#f4ead6"/><path d="M-5 -1 h10 M-5 1 h7" stroke="#a89878" stroke-width=".7"/></g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.girafe = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  const fur = lerpHex('#d9a54a', P.mid, 0.35), spot = lerpHex('#8a5a2a', P.near, 0.35), dir = x < 100 ? 1 : -1;
  let t = `<g transform="scale(${dir} 1)">`;
  t += [[-22, 0], [-14, 2], [14, 0], [22, 2]].map(([lx, o]) => `<path d="M${lx} -66 L${lx + o} 0" stroke="${fur}" stroke-width="4" stroke-linecap="round"/>`).join('');
  t += `<path d="M-32 -78 Q-34 -64 -24 -60 Q0 -56 26 -62 Q34 -66 32 -80 Q20 -92 -10 -90 Q-28 -88 -32 -78 Z" fill="${fur}"/><path d="M-32 -76 Q-44 -70 -42 -56" stroke="${fur}" stroke-width="2" fill="none"/>`;
  t += `<path d="M18 -84 Q30 -120 40 -150 L50 -146 Q42 -114 32 -74 Z" fill="${fur}"/><path d="M38 -152 Q46 -164 60 -158 Q66 -152 60 -146 Q52 -144 46 -144 Z" fill="${fur}"/><path d="M44 -160 l-2 -8 M50 -161 l0 -8" stroke="${fur}" stroke-width="2" stroke-linecap="round"/><circle cx="52" cy="-154" r="1.3" fill="${P.ink}"/>`;
  t += Array.from({ length: 16 }, () => { const a = r(); const [sx, sy] = a < 0.6 ? [bt(r, -26, 26), bt(r, -86, -64)] : [30 + (a - 0.6) * 40 + bt(r, -3, 3), -90 - (a - 0.6) * 140]; return `<path d="M${f(sx)} ${f(sy)} l3 -2 l3 2 l-1 3 h-4 Z" fill="${spot}" opacity=".8"/>`; }).join('');
  t += `</g>`;
  // l'allumeur d'étoiles, assis sur la tête
  const hx = dir * 48;
  t += fig(hx, -160, 1.1, P.ink);
  t += `<path d="M${hx + dir * 3} ${-172} L${hx + dir * 40} ${-232}" stroke="${P.ink}" stroke-width="1.2"/>`;
  const lit = `<g filter="url(#${p}glow)">${star4(hx + dir * 42, -236, 6, P.warm)}</g>`;
  const others = Array.from({ length: 7 }, (_, i) => { const sx = bt(r, -90, 90), sy = bt(r, -250, -170); return i < 4 ? `<g filter="url(#${p}glow)">${star4(sx, sy, bt(r, 2, 4), P.light)}</g>` : `<circle cx="${f(sx)}" cy="${f(sy)}" r="2.4" fill="none" stroke="${P.light}" stroke-width=".7" opacity=".6"/>`; }).join('');
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${others}${PAINT(c, t)}${lit}</g>`;
} };
H.echecs = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  const a = lerpHex('#f1e4cf', P.light, 0.3), b = lerpHex('#2b2b33', P.near, 0.3);
  let t = '';
  for (let j = 0; j < 7; j++) for (let i = -6; i < 6; i++) { const y0 = j * j * 1.2 + j * 3, y1 = (j + 1) * (j + 1) * 1.2 + (j + 1) * 3; const sc0 = 0.3 + j * 0.12, sc1 = 0.3 + (j + 1) * 0.12; t += `<path d="M${f(i * 18 * sc0)} ${f(y0)} L${f((i + 1) * 18 * sc0)} ${f(y0)} L${f((i + 1) * 18 * sc1)} ${f(y1)} L${f(i * 18 * sc1)} ${f(y1)} Z" fill="${(i + j) % 2 ? a : b}"/>`; }
  t += `<g transform="translate(-26 26)"><path d="M-14 0 H14 L12 -6 H-12 Z" fill="${b}"/><path d="M-9 -6 Q-12 -30 -6 -44 Q-12 -52 -4 -62 Q8 -66 14 -54 Q18 -48 14 -42 L6 -44 Q4 -30 9 -6 Z" fill="${b}"/><circle cx="2" cy="-55" r="1.6" fill="${a}"/></g>`;
  t += `<g transform="translate(30 18) scale(.8)"><path d="M-14 0 H14 L12 -6 H-12 Z" fill="${a}"/><path d="M-8 -6 Q-10 -40 -6 -54 H6 Q10 -40 8 -6 Z" fill="${a}"/><rect x="-9" y="-58" width="18" height="5" fill="${a}"/><path d="M-2 -58 V-70 M-6 -66 H6" stroke="${a}" stroke-width="3"/></g>`;
  t += `<path d="M-26 26 L-90 40 L-80 46 Z" fill="${P.ink}" opacity=".3"/>`;
  return `<g transform="translate(${f(x)} ${f(y - 10)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.main = { kind: 'w', draw(c, x, y, k) {
  const { p, P, r } = c;
  const skin = lerpHex('#e8c0a0', P.mid, 0.35);
  let t = [16, 26, 36].map((rr, i) => `<ellipse cy="2" rx="${rr}" ry="${rr * 0.22}" fill="none" stroke="${P.light}" stroke-width=".8" opacity="${0.5 - i * 0.12}"/>`).join('');
  t += `<path d="M-10 2 L-12 -30 Q-14 -40 -26 -46 Q-30 -50 -26 -52 Q-16 -50 -10 -46 L-12 -66 Q-12 -70 -8 -70 Q-5 -70 -5 -66 L-4 -52 L-3 -74 Q-2 -78 2 -78 Q5 -78 5 -74 L5 -52 L8 -70 Q9 -73 12 -72 Q15 -71 14 -68 L12 -50 L16 -62 Q18 -65 20 -63 Q22 -61 20 -58 L14 -34 Q12 -20 10 2 Z" fill="${skin}"/>`;
  t += `<g transform="translate(2 -86)"><path d="M-14 0 Q0 7 14 0 Z" fill="#c9a27e"/><path d="M0 -1 V-18 L9 -3 Z" fill="#f1e2c6"/></g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.sablier = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  const wood = lerpHex('#7a4a2a', P.near, 0.3);
  let t = `<defs><clipPath id="${p}sb1"><path d="M-24 -100 H24 Q24 -66 3 -52 H-3 Q-24 -66 -24 -100 Z"/></clipPath><clipPath id="${p}sb2"><path d="M-3 -48 H3 Q24 -34 24 -6 H-24 Q-24 -34 -3 -48 Z"/></clipPath></defs>`;
  t += `<g clip-path="url(#${p}sb1)"><rect x="-30" y="-110" width="60" height="60" fill="#13183a"/>${stars(rng(3), 14, 0)}${Array.from({ length: 14 }, (_, i) => `<circle cx="${-20 + (i * 37) % 40}" cy="${-96 + (i * 23) % 40}" r=".8" fill="#fff"/>`).join('')}${crescent(8, -86, 6, '#fff1c9')}</g>`;
  t += `<g clip-path="url(#${p}sb2)"><rect x="-30" y="-50" width="60" height="50" fill="${lerpHex('#9fd3f0', P.sky[2], 0.4)}"/><path d="M-26 -6 Q-10 -24 4 -16 Q14 -28 26 -12 V0 H-26 Z" fill="#e9c46a"/><path d="M8 -16 Q6 -26 10 -32" stroke="#7a4f2a" stroke-width="1.4" fill="none"/>${[-150, -100, -40, 0].map((a) => `<path d="M0 0 Q5 -4 11 1 Q5 1 0 0 Z" transform="translate(10 -32) rotate(${a})" fill="#2e9e4f"/>`).join('')}</g>`;
  t += `<path d="M0 -52 V-14" stroke="#f2d79a" stroke-width="1.2"/><path d="M-24 -100 H24 Q24 -66 3 -52 H-3 Q-24 -66 -24 -100 Z M-3 -48 H3 Q24 -34 24 -6 H-24 Q-24 -34 -3 -48 Z" fill="none" stroke="#e6f7ff" stroke-width="1.3" opacity=".9"/>`;
  t += `<rect x="-32" y="-108" width="64" height="8" rx="2" fill="${wood}"/><rect x="-32" y="-6" width="64" height="8" rx="2" fill="${wood}"/><path d="M-29 -100 V-6 M29 -100 V-6" stroke="${wood}" stroke-width="3"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.piano = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  const bk = lerpHex('#16141c', P.near, 0.15);
  let t = `<path d="M-40 -30 H20 Q46 -30 50 -16 Q52 -4 30 -4 H-40 Z" fill="${bk}"/><path d="M-40 -30 L-30 -54 Q10 -60 30 -44 L20 -30 Z" fill="${lerpHex(bk, '#ffffff', 0.12)}"/><path d="M-30 -54 L-36 -30" stroke="${P.light}" stroke-width=".6"/><rect x="-40" y="-8" width="40" height="5" fill="#f6efe0"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${-38 + i * 4}" y="-8" width="2" height="3" fill="${bk}"/>`).join('')}<path d="M-36 -4 V0 M24 -4 V0 M40 -10 V0" stroke="${bk}" stroke-width="2.4"/><rect x="-56" y="-12" width="12" height="4" fill="${bk}"/><path d="M-54 -8 V0 M-46 -8 V0" stroke="${bk}" stroke-width="1.6"/>`;
  const notes = Array.from({ length: 6 }, (_, i) => { const nx = -20 + i * 16 + bt(r, -6, 6), ny = -60 - i * 16; return i < 3 ? `<g transform="translate(${f(nx)} ${f(ny)})" fill="${P.light}"><ellipse rx="3.4" ry="2.4" transform="rotate(-20)"/><rect x="2.6" y="-13" width="1.2" height="13"/></g>` : `<path d="M${f(nx - 5)} ${f(ny)} q2.5 -2.5 5 0 q2.5 -2.5 5 0" stroke="${P.light}" stroke-width="1.2" fill="none"/>`; }).join('');
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}${notes}</g>`;
} };
H.telescope = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  let t = `<path d="M-6 0 L0 -18 L6 0 M0 -18 V0" stroke="${P.ink}" stroke-width="1.6" fill="none"/><g transform="translate(0 -18) rotate(-35)"><rect x="-4" y="-3.5" width="30" height="7" rx="2" fill="#b08a3e"/><rect x="24" y="-4.5" width="6" height="9" rx="1.5" fill="#8a6a2e"/></g>`;
  t += fig(-12, 0, 1.4, P.ink) + `<g transform="translate(-26 0)" fill="${P.ink}"><ellipse cx="0" cy="-5" rx="6" ry="4"/><circle cx="5" cy="-9" r="3"/><path d="M6 -12 l1 -3 l1 3z"/></g>`;
  const comet = `<g transform="translate(70 -150) rotate(-28)"><path d="M0 0 L-90 -6 L-90 6 Z" fill="${P.light}" opacity=".35" filter="url(#${p}b2)"/><circle r="4" fill="${P.light}" filter="url(#${p}glow)"/></g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${comet}${PAINT(c, t)}</g>`;
} };
H.elephant = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  const g = lerpHex('#8a8f9a', P.mid, 0.4);
  let t = `<ellipse cx="0" cy="2" rx="40" ry="4" fill="${P.ink}" opacity=".25"/>`;
  t += [-16, -6, 10, 20].map((xx) => `<path d="M${xx} -96 Q${xx + 1} -50 ${xx} 0" stroke="${g}" stroke-width="2.2" fill="none"/>`).join('');
  t += `<ellipse cx="2" cy="-104" rx="26" ry="15" fill="${g}"/><circle cx="-24" cy="-108" r="11" fill="${g}"/><path d="M-32 -104 Q-40 -86 -34 -70 Q-30 -76 -30 -88" stroke="${g}" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="-18" cy="-106" rx="7" ry="9" fill="${lerpHex(g, '#000000', 0.15)}"/><circle cx="-27" cy="-111" r="1.2" fill="${P.ink}"/><path d="M28 -106 Q34 -100 32 -92" stroke="${g}" stroke-width="1.6" fill="none"/>`;
  t += `<path d="M-14 -118 H18 V-122 H-14 Z" fill="#c1121f"/><path d="M-8 -122 V-150 L0 -162 L8 -150 V-122 Z" fill="${lerpHex('#e9d8a6', P.light, 0.3)}"/><rect x="-3" y="-146" width="6" height="8" rx="3" fill="${P.warm}"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.chateau = { kind: 's', draw(c, x, y, k) {
  const { p, P, r } = c;
  const rock = lerpHex('#6b5a5a', P.near, 0.35), wall = lerpHex('#d9cbb0', P.far, 0.3), roof = lerpHex('#3d5a80', P.mid, 0.3);
  let t = `<path d="M-50 0 Q0 -8 50 0 L36 20 L18 34 L4 60 L-10 30 L-30 22 Z" fill="${rock}"/><path d="M-50 0 Q0 -8 50 0 Q0 6 -50 0 Z" fill="${lerpHex('#5f9e5c', P.mid, 0.4)}"/>`;
  t += Array.from({ length: 6 }, () => { const xx = bt(r, -30, 30); return `<path d="M${f(xx)} ${f(14 + Math.abs(xx) * -0.2)} q${f(bt(r, -4, 4))} 12 ${f(bt(r, -2, 2))} ${f(bt(r, 14, 30))}" stroke="${rock}" stroke-width="1" fill="none"/>`; }).join('');
  t += `<path d="M42 2 Q46 30 44 90" stroke="#cfeaff" stroke-width="3" fill="none" opacity=".75"/>`;
  t += `<rect x="-24" y="-30" width="48" height="28" fill="${wall}"/>${[-24, -12, 0, 12].map((xx) => `<rect x="${xx}" y="-34" width="6" height="5" fill="${wall}"/>`).join('')}<rect x="-30" y="-50" width="12" height="48" fill="${wall}"/><path d="M-32 -50 L-24 -66 L-16 -50 Z" fill="${roof}"/><rect x="16" y="-56" width="12" height="54" fill="${wall}"/><path d="M14 -56 L22 -74 L30 -56 Z" fill="${roof}"/><rect x="-6" y="-60" width="12" height="30" fill="${wall}"/><path d="M-8 -60 L0 -80 L8 -60 Z" fill="${roof}"/><path d="M0 -80 V-90 l7 3 l-7 3" stroke="${P.ink}" stroke-width=".8" fill="#c1121f"/>${[[-26, -40], [20, -44], [-2, -50], [-14, -18], [8, -18]].map(([a, b]) => `<rect x="${a}" y="${b}" width="3.5" height="5" rx="1.5" fill="${P.warm}"/>`).join('')}`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.meduses = { kind: 's', draw(c, x, y, k) {
  const { p, P, r } = c;
  const cols = ['#ff9ecf', '#9be7ff', '#c8a2ff', '#ffd59e'];
  let t = '';
  Array.from({ length: 6 }, (_, i) => [bt(r, -80, 80), bt(r, -90, 60), i === 0 ? 1.6 : bt(r, 0.5, 1.1)]).sort((a, b) => a[2] - b[2]).forEach(([xx, yy, s]) => {
    const col = pick(r, cols);
    t += `<g transform="translate(${f(xx)} ${f(yy)}) scale(${f(s)})"><path d="M-14 0 Q-14 -18 0 -18 Q14 -18 14 0 Q7 3 0 0 Q-7 3 -14 0 Z" fill="${col}" opacity=".75" filter="url(#${p}glow)"/>${[-9, -3, 3, 9].map((tx) => `<path d="M${tx} 1 q-3 8 0 14 q3 6 -1 14" stroke="${col}" stroke-width="1" fill="none" opacity=".6"/>`).join('')}<path d="M-8 -10 Q-4 -15 2 -14" stroke="#fff" stroke-width="1.6" opacity=".6" fill="none"/></g>`;
  });
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${t}</g>`;
} };
H.origami = { kind: 's', draw(c, x, y, k) {
  const { p, P, r } = c;
  const a = lerpHex('#f4ecdc', P.light, 0.3), b = lerpHex('#d8ccb4', P.mid, 0.2), cc = lerpHex('#bfae94', P.mid, 0.3);
  let t = `<path d="M-50 4 L0 -6 L-10 10 Z" fill="${b}"/><path d="M0 -6 L52 -40 L14 6 Z" fill="${a}"/><path d="M0 -6 L-6 -50 L14 6 Z" fill="${cc}"/><path d="M-10 10 L14 6 L0 -6 Z" fill="${a}"/><path d="M-50 4 L-62 -16 L-56 -14 Z" fill="${b}"/><path d="M14 6 L44 0 L52 -6 L40 8 Z" fill="${b}"/>`;
  t += `<g transform="translate(2 -6)">${fig(0, 0, 0.9, P.ink, { child: true })}</g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.renard = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  const fur = lerpHex('#d9792b', P.mid, 0.35), cream = lerpHex('#f3e2c6', P.mid, 0.3);
  let t = `<path d="M-80 0 Q-70 -60 0 -64 Q60 -64 76 -10 L80 0 Z" fill="${fur}"/><path d="M76 -6 Q98 -20 92 -44 Q104 -26 96 0 Z" fill="${fur}"/><path d="M92 -44 Q98 -34 96 -26 Q92 -36 92 -44 Z" fill="${cream}"/>`;
  t += `<path d="M-80 0 Q-92 -16 -84 -30 L-90 -46 L-76 -36 Q-70 -38 -64 -36 L-56 -48 L-56 -30 Q-50 -14 -56 0 Z" fill="${fur}"/><path d="M-90 -6 Q-84 0 -72 0 L-80 -14 Z" fill="${cream}"/><path d="M-78 -22 q3 2 6 0" stroke="${P.ink}" stroke-width="1.2" fill="none"/><circle cx="-89" cy="-8" r="1.6" fill="${P.ink}"/>`;
  t += house(-30, -60, 14, 10, '#e8d3b0', '#7a3a4a', P.warm) + house(-10, -64, 12, 13, '#d9c39a', '#b5475a', P.warm) + house(10, -62, 14, 9, '#e8d3b0', '#5a4a7a', P.warm) + pineTree(34, -54, 18, '#2f5e4a') + pineTree(44, -48, 14, '#2f5e4a') + roundTree(-44, -54, 16, '#3f6e5a', '#6fa08a');
  t += `<text x="-66" y="-50" font-size="9" fill="${P.light}" font-family="Georgia,serif" opacity=".7">z</text><text x="-58" y="-60" font-size="7" fill="${P.light}" font-family="Georgia,serif" opacity=".6">z</text>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.echasses = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  const leg = lerpHex('#5a3a24', P.near, 0.4);
  let t = `<path d="M-14 0 L-10 -150 M14 0 L10 -150 M-4 0 L-3 -150 M4 0 L3 -150" stroke="${leg}" stroke-width="1.6"/>${[-40, -80, -120].map((yy) => `<path d="M-12 ${yy} L12 ${yy - 14} M12 ${yy} L-12 ${yy - 14}" stroke="${leg}" stroke-width=".8"/>`).join('')}`;
  t += `<rect x="-18" y="-168" width="36" height="20" fill="${lerpHex('#d9b98a', P.mid, 0.3)}"/><path d="M-22 -168 L0 -186 L22 -168 Z" fill="${lerpHex('#a4513b', P.mid, 0.3)}"/><rect x="-10" y="-162" width="7" height="7" fill="${P.warm}" filter="url(#${p}glow)"/><rect x="4" y="-160" width="7" height="12" fill="#6b4a3a"/><rect x="-24" y="-150" width="48" height="3" fill="${leg}"/><path d="M12 -150 L20 0 M16 -150 L24 0" stroke="${leg}" stroke-width=".8"/>`;
  const fog = `<g filter="url(#${p}b6)">${Array.from({ length: 4 }, (_, i) => `<ellipse cx="${f(bt(r, -60, 60))}" cy="${-30 - i * 22}" rx="60" ry="10" fill="${P.mist}" opacity=".45"/>`).join('')}</g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}${fog}</g>`;
} };
H.lanternes = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  let t = fig(0, 0, 1.6, P.ink, { dress: true, arm: [4, -24] });
  const L = Array.from({ length: 18 }, () => { const yy = bt(r, -230, -20), sc = 0.4 + (1 - (-yy) / 230) * 0.9; return [bt(r, -90, 90) * (1 - sc * 0.3), yy, sc]; });
  L.push([6, -36, 1.3]);
  const lan = L.map(([xx, yy, sc]) => `<g transform="translate(${f(xx)} ${f(yy)}) scale(${f(sc)})" filter="url(#${p}glow)"><path d="M-4 -6 H4 L5 5 H-5 Z" fill="${P.warm}"/><path d="M-3 5 H3" stroke="#ff8a3d" stroke-width="1.4"/></g>`).join('');
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${lan}${PAINT(c, t)}</g>`;
} };
H.cle = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  const gold = lerpHex('#c9a24a', P.mid, 0.2);
  let t = `<g transform="rotate(-25)"><path d="M-3 0 V-70" stroke="${gold}" stroke-width="7"/><path d="M-3 -16 h12 v5 h-6 v5 h-6 Z" fill="${gold}"/><circle cy="-84" r="16" fill="none" stroke="${gold}" stroke-width="6"/><circle cy="-84" r="5" fill="${gold}"/>${[0, 1, 2, 3].map((i) => `<circle cx="${f(Math.cos(i * Math.PI / 2 + 0.78) * 16)}" cy="${f(-84 + Math.sin(i * Math.PI / 2 + 0.78) * 16)}" r="3" fill="${gold}"/>`).join('')}</g><path d="M-30 4 Q0 -10 30 4" fill="${P.near}"/>`;
  const hole = `<g transform="translate(${x < 100 ? 90 : -90} -150)"><circle r="10" fill="${P.warm}" filter="url(#${p}glow)"/><path d="M-5 4 L-9 24 H9 L5 4 Z" fill="${P.warm}" filter="url(#${p}glow)"/><path d="M-12 26 L-40 120 H40 L12 26 Z" fill="${P.warm}" opacity=".12"/></g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${hole}${PAINT(c, t)}</g>`;
} };
H.tortue = { kind: 'w', draw(c, x, y, k) {
  const { p, P, r } = c;
  const sk = lerpHex('#6b9a6a', P.mid, 0.35), sh = lerpHex('#5a4a2a', P.near, 0.3);
  let t = `<path d="M-70 4 Q-60 -2 -50 4 M50 4 Q64 -2 74 6" stroke="${P.light}" stroke-width="1" opacity=".5" fill="none"/><path d="M48 -2 Q70 -12 76 -2 Q72 6 52 6 Z" fill="${sk}"/><circle cx="74" cy="-4" r="1.3" fill="${P.ink}"/><path d="M-40 4 L-60 14 L-30 10 Z M30 4 L46 16 L22 10 Z" fill="${sk}"/>`;
  t += `<path d="M-52 4 Q-50 -30 0 -32 Q50 -30 52 4 Z" fill="${sh}"/>${[-30, -10, 10, 30].map((xx) => `<path d="M${xx} -4 l6 -14 h10" stroke="${lerpHex(sh, '#000000', 0.25)}" stroke-width="1" fill="none"/>`).join('')}`;
  t += `<path d="M-36 -26 Q0 -50 36 -26 Q0 -30 -36 -26 Z" fill="${lerpHex('#5f9e5c', P.mid, 0.35)}"/>${roundTree(-16, -30, 26, lerpHex('#3f7a4a', P.mid, 0.3), P.light)}${house(2, -32, 14, 10, '#e8d3b0', '#b5475a', P.warm)}${pineTree(26, -30, 16, '#2f5e4a')}`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.theiere = { kind: 's', draw(c, x, y, k) {
  const { p, P, r } = c;
  const body = lerpHex('#f1e4cf', P.light, 0.2), deco = lerpHex('#3d5a80', P.mid, 0.2);
  let t = `<g transform="rotate(28)"><path d="M-26 0 Q-30 -26 0 -28 Q30 -26 26 0 Q20 12 0 12 Q-20 12 -26 0 Z" fill="${body}"/><path d="M24 -10 Q40 -14 46 -30 L50 -28 Q44 -6 26 2 Z" fill="${body}"/><path d="M-26 -14 Q-42 -16 -40 -2 Q-38 8 -24 4" stroke="${body}" stroke-width="4" fill="none"/><ellipse cy="-28" rx="12" ry="3" fill="${lerpHex(body, '#000000', 0.1)}"/><circle cy="-33" r="3.5" fill="${deco}"/>${[-12, 0, 12].map((xx) => `<circle cx="${xx}" cy="-8" r="3.5" fill="${deco}" opacity=".85"/><circle cx="${xx}" cy="-8" r="1.4" fill="${body}"/>`).join('')}</g>`;
  const stream = `<path d="M40 22 Q60 80 56 220" stroke="#bfe6ff" stroke-width="5" fill="none" opacity=".85"/><path d="M40 22 Q60 80 56 220" stroke="#ffffff" stroke-width="1.4" fill="none" opacity=".7"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${stream}${PAINT(c, t)}</g>`;
} };
H.ours = { kind: 'w', draw(c, x, y, k) {
  const { p, P } = c;
  const w = lerpHex('#f6f7f9', P.light, 0.2), ice = lerpHex('#dff1fb', P.mist, 0.3);
  let t = `<path d="M-46 0 L-40 -10 H34 L44 0 Z" fill="${ice}"/><path d="M-46 0 H44 L40 6 H-42 Z" fill="${lerpHex(ice, P.mid, 0.4)}"/>`;
  t += `<path d="M-18 -10 Q-22 -34 -6 -38 Q4 -40 8 -30 Q14 -40 22 -36 Q26 -30 20 -26 Q22 -18 16 -10 Z" fill="${w}"/><circle cx="16" cy="-37" r="2.2" fill="${w}"/><circle cx="21" cy="-30" r="1" fill="${P.ink}"/><circle cx="25" cy="-27" r="1.3" fill="${P.ink}"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.chaise = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  const wood = lerpHex('#8a5a3a', P.near, 0.3);
  let t = `<path d="M-60 0 L60 0 L50 8 L-50 8 Z" fill="${lerpHex('#7a2e3a', P.near, 0.3)}" opacity=".85"/><path d="M-42 2 H42" stroke="#e9c46a" stroke-width=".8" stroke-dasharray="3 3"/>`;
  t += `<path d="M-14 0 V-24 M14 0 V-24 M-14 -24 H14 M-14 -24 V-58 M14 -24 V-58 M-14 -58 H14 M-14 -48 H14 M-14 -38 H14" stroke="${wood}" stroke-width="3" fill="none"/><rect x="-16" y="-27" width="32" height="4" fill="${wood}"/>`;
  t += `<path d="M-12 -60 Q0 -64 12 -60 L10 -66 H-10 Z" fill="${P.ink}"/><rect x="-6" y="-74" width="12" height="9" fill="${P.ink}"/>`;
  t += `<path d="M40 0 V-70" stroke="${P.ink}" stroke-width="1.6"/><path d="M30 -70 H50 L44 -84 H36 Z" fill="${lerpHex('#e9c46a', P.mid, 0.2)}"/><path d="M30 -70 L10 -10 H70 L50 -70 Z" fill="${P.warm}" opacity=".15"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.moulin = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  const wall = lerpHex('#e6d8bc', P.mid, 0.3);
  let t = `<path d="M-16 0 L-10 -70 H10 L16 0 Z" fill="${wall}"/><path d="M-12 -70 L0 -84 L12 -70 Z" fill="${lerpHex('#7a3a4a', P.near, 0.3)}"/><rect x="-4" y="-14" width="8" height="14" rx="4" fill="${P.ink}"/><rect x="-3" y="-46" width="6" height="7" fill="${P.warm}"/>`;
  const feather = (a) => `<g transform="translate(0 -70) rotate(${a})"><path d="M0 0 Q-10 -30 0 -62 Q10 -30 0 0 Z" fill="${lerpHex('#f4f1de', P.light, 0.3)}"/><path d="M0 0 V-60" stroke="${lerpHex('#bfae94', P.mid, 0.3)}" stroke-width="1"/>${Array.from({ length: 6 }, (_, i) => `<path d="M0 ${-12 - i * 8} l-6 -4 M0 ${-12 - i * 8} l6 -4" stroke="${lerpHex('#d8ccb4', P.mid, 0.3)}" stroke-width=".7"/>`).join('')}</g>`;
  t += [20, 110, 200, 290].map(feather).join('') + `<circle cy="-70" r="3" fill="${P.ink}"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>${birds(x + 30 * k, y - 120 * k, 4, P.ink, k)}`;
} };
H.echelle = { kind: 'g', draw(c, x, y, k) {
  const { p, P } = c;
  const wood = lerpHex('#8a5a3a', P.light, 0.15);
  let t = `<path d="M-8 0 L6 -200 M8 0 L18 -200" stroke="${wood}" stroke-width="2"/>${Array.from({ length: 20 }, (_, i) => { const tt = (i + 1) / 21; return `<path d="M${f(-8 + 14 * tt)} ${f(-200 * tt)} L${f(8 + 10 * tt)} ${f(-200 * tt)}" stroke="${wood}" stroke-width="1.4"/>`; }).join('')}`;
  t += fig(8, -120, 1.2, P.ink);
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}<g filter="url(#${p}glow)">${star4(14, -212, 9, P.warm)}</g></g>`;
} };
H.avion = { kind: 's', draw(c, x, y, k) {
  const { p, P, r } = c;
  const a = lerpHex('#f6f1e4', P.light, 0.3), b = lerpHex('#d6ccb8', P.mid, 0.25);
  let t = `<path d="M-50 -10 L46 0 L-38 4 Z" fill="${a}"/><path d="M-38 4 L46 0 L-30 18 Z" fill="${b}"/><path d="M-50 -10 L46 0" stroke="${lerpHex(b, '#000000', 0.15)}" stroke-width=".8"/>`;
  t += `<g transform="translate(-14 -4)">${fig(0, 0, 0.9, P.ink, { child: true })}</g>`;
  const trail = `<path d="M-54 0 Q-110 30 -160 10" stroke="${P.light}" stroke-width="1" stroke-dasharray="3 4" fill="none" opacity=".7"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)}) rotate(${f(bt(r, -14, 4))})">${trail}${PAINT(c, t)}</g>`;
} };
H.lit = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  const wood = lerpHex('#7a4a2a', P.near, 0.3), q = lerpHex('#c1121f', P.mid, 0.35);
  let t = `<rect x="-44" y="-36" width="6" height="36" fill="${wood}"/><path d="M-44 -36 Q-41 -44 -38 -36" fill="${wood}"/><rect x="38" y="-20" width="6" height="20" fill="${wood}"/><rect x="-40" y="-16" width="80" height="10" fill="${wood}"/>`;
  t += `<rect x="-38" y="-24" width="22" height="9" rx="4" fill="#f4f1e8"/><circle cx="-26" cy="-26" r="5" fill="${lerpHex('#e8c0a0', P.mid, 0.3)}"/><path d="M-20 -22 Q10 -34 40 -20 V-12 H-20 Z" fill="${q}"/>${[-8, 6, 20, 32].map((xx) => `<rect x="${xx}" y="-22" width="6" height="6" fill="${lerpHex(q, '#ffffff', 0.3)}" opacity=".6"/>`).join('')}`;
  const bubbles = [[-14, -60, 7], [-4, -90, 11], [12, -132, 17]].map(([a, b, rr], i) => `<circle cx="${a}" cy="${b}" r="${rr}" fill="${P.light}" opacity=".18"/><circle cx="${a}" cy="${b}" r="${rr}" fill="none" stroke="${P.light}" stroke-width=".8" opacity=".7"/>` + (i === 2 ? `<g transform="translate(${a} ${b})"><ellipse rx="7" ry="3.5" fill="${P.warm}"/><path d="M6 0 l5 -3 v6z" fill="${P.warm}"/></g>` : i === 1 ? star4(a, b, 5, P.warm) : '')).join('');
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${bubbles}${PAINT(c, t)}</g>`;
} };
H.arbre_lunes = { kind: 'g', draw(c, x, y, k) {
  const { p, P, r } = c;
  const bark = lerpHex('#3a2a2a', P.near, 0.3);
  const segs = [], tips = [];
  const grow = (x0, y0, a, len, d) => { const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len; segs.push(`<path d="M${f(x0)} ${f(y0)} L${f(x1)} ${f(y1)}" stroke="${bark}" stroke-width="${f(Math.max(0.8, d * 1.6))}" stroke-linecap="round"/>`); if (d <= 1) { tips.push([x1, y1]); return; } const sp = bt(r, 0.35, 0.6); grow(x1, y1, a - sp, len * 0.74, d - 1); grow(x1, y1, a + sp, len * 0.74, d - 1); };
  grow(0, 0, -Math.PI / 2, 40, 6);
  const fruits = tips.filter(() => r() < 0.45).map(([a, b]) => `<g filter="url(#${p}glow)">${crescent(a, b + 4, 3.2, P.light)}</g>`).join('');
  const fallen = Array.from({ length: 4 }, () => `<g filter="url(#${p}glow)">${crescent(bt(r, -40, 40), bt(r, -2, 4), 2.6, P.light)}</g>`).join('');
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, segs.join(''))}${fruits}${fallen}</g>`;
} };
H.bateau_papier = { kind: 'w', draw(c, x, y, k) {
  const { p, P } = c;
  const a = lerpHex('#f6f1e4', P.light, 0.3), b = lerpHex('#d6ccb8', P.mid, 0.3);
  let t = `<path d="M-40 -12 L40 -12 L28 4 H-28 Z" fill="${b}"/><path d="M-26 -12 L0 -50 L26 -12 Z" fill="${a}"/><path d="M0 -50 L0 -12 L26 -12 Z" fill="${b}" opacity=".6"/>`;
  t += fig(-14, -12, 1.1, P.ink, { child: true, lantern: true, p });
  t += `<g transform="translate(0 6) scale(1 -1)" opacity=".25"><path d="M-40 -12 L40 -12 L28 4 H-28 Z M-26 -12 L0 -50 L26 -12 Z" fill="${a}"/></g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };
H.oiseau_geant = { kind: 's', draw(c, x, y, k) {
  const { p, P, r } = c;
  const fe = lerpHex('#f1ece0', P.light, 0.2), sh = lerpHex('#b9b0a0', P.mid, 0.3);
  let t = `<path d="M-60 -10 Q-30 -50 10 -16 Q30 -60 70 -40 Q40 -20 20 0 Q0 10 -20 4 Q-40 0 -60 -10 Z" fill="${fe}"/><path d="M-20 4 Q0 10 20 0 L34 10 Q10 18 -20 4 Z" fill="${sh}"/><path d="M20 0 Q34 -4 42 2 L54 6 L42 6 Q34 8 30 6 Z" fill="${fe}"/><path d="M54 6 L62 9 L54 8 Z" fill="#f4a261"/><circle cx="44" cy="2" r="1" fill="${P.ink}"/>`;
  t += `<path d="M10 8 V40" stroke="${P.light}" stroke-width=".7"/>${house(2, 52, 16, 12, '#e8d3b0', '#b5475a', P.warm)}`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${PAINT(c, t)}</g>`;
} };

/* ───────────── Petits détails vivants ───────────── */
const MINOR = {
  oiseaux: (c) => birds(bt(c.r, 20, 140), bt(c.r, 30, 110), 4 + Math.floor(c.r() * 4), c.P.ink),
  lucioles: (c) => Array.from({ length: 16 }, () => glowDot(c.p, bt(c.r, 5, 195), bt(c.r, 140, 270), bt(c.r, 0.8, 1.6), '#e8ff9a')).join(''),
  lanternes: (c) => Array.from({ length: 7 }, () => { const s = bt(c.r, 0.4, 0.9); return `<g transform="translate(${f(bt(c.r, 10, 190))} ${f(bt(c.r, 30, 150))}) scale(${f(s)})" filter="url(#${c.p}glow)"><path d="M-4 -6 H4 L5 5 H-5 Z" fill="${c.P.warm}"/></g>`; }).join(''),
  poissons: (c) => Array.from({ length: 5 }, () => `<g transform="translate(${f(bt(c.r, 15, 185))} ${f(bt(c.r, 30, 140))}) rotate(${f(bt(c.r, -20, 20))})" opacity=".85" filter="url(#${c.p}glow)"><ellipse rx="4.5" ry="2.2" fill="${c.P.warm}"/><path d="M4 0 l4 -3 v6z" fill="${c.P.warm}"/></g>`).join(''),
  feuilles: (c) => Array.from({ length: 14 }, () => `<path d="M0 0 Q4 -4 8 0 Q4 4 0 0 Z" transform="translate(${f(bt(c.r, 0, 200))} ${f(bt(c.r, 20, 260))}) rotate(${f(bt(c.r, 0, 360))})" fill="${pick(c.r, ['#e76f51', '#f4a261', '#e9c46a', '#c1121f'])}" opacity=".85"/>`).join(''),
  petales: (c) => Array.from({ length: 18 }, () => `<ellipse cx="${f(bt(c.r, 0, 200))}" cy="${f(bt(c.r, 10, 270))}" rx="2.4" ry="1.3" transform="rotate(${f(bt(c.r, 0, 180))} 100 140)" fill="#ffc4d6" opacity=".85"/>`).join(''),
  etoile_filante: (c) => { const x = bt(c.r, 40, 180), y = bt(c.r, 20, 70); return `<path d="M${f(x)} ${f(y)} l-50 18" stroke="${c.P.light}" stroke-width="1.4" opacity=".7" stroke-linecap="round"/><circle cx="${f(x)}" cy="${f(y)}" r="1.8" fill="${c.P.light}" filter="url(#${c.p}glow)"/>`; },
  papillons: (c) => Array.from({ length: 5 }, () => { const col = pick(c.r, ['#ffd166', '#4cc9f0', '#ff70a6', '#ffffff']); return `<g transform="translate(${f(bt(c.r, 20, 180))} ${f(bt(c.r, 80, 230))}) rotate(${f(bt(c.r, -30, 30))})" opacity=".9"><path d="M0 0 Q-6 -6 -5 1 Q-3 4 0 0 Z M0 0 Q6 -6 5 1 Q3 4 0 0 Z" fill="${col}"/></g>`; }).join(''),
  ballons: (c) => Array.from({ length: 4 }, () => { const x = bt(c.r, 15, 185), y = bt(c.r, 30, 150), col = pick(c.r, ['#e63946', '#f4a261', '#e9c46a', '#2a9d8f']); return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="4" ry="4.8" fill="${col}"/><path d="M${f(x)} ${f(y + 5)} q2 6 -1 12" stroke="${c.P.light}" stroke-width=".4" fill="none"/>`; }).join(''),
  temoins: (c) => { const x = bt(c.r, 20, 60), y = c.gy(x); return fig(x, y, 1.2, c.P.ink, { arm: [5, -22] }) + fig(x + 10, c.gy(x + 10), 1, c.P.ink, { child: true }); },
  bateaux: (c) => c.water ? Array.from({ length: 3 }, () => { const x = bt(c.r, 10, 190), y = bt(c.r, c.water + 8, 270); return `<g transform="translate(${f(x)} ${f(y)}) scale(.5)"><path d="M-12 0 H12 L8 5 H-8 Z M-8 0 L0 -12 L8 0 Z" fill="${lerpHex('#f6f1e4', c.P.light, 0.3)}"/></g>`; }).join('') : '',
};

/* ───────────── Composition d'une carte ───────────── */
// la baleine et la tasse existent déjà en cartes signature : pas de doublon généré
const HEROES = Object.keys(H).filter((h) => h !== 'baleine' && h !== 'tasse');
const OK = {
  g: ['dunes', 'collines', 'neige', 'prairie', 'iles', 'foret', 'desert', 'mer', 'lac', 'montagnes'],
  s: ['mer', 'dunes', 'collines', 'neige', 'prairie', 'nuages', 'toits', 'montagnes', 'iles', 'desert', 'lac'],
  w: ['mer', 'lac', 'montagnes'],
};
// les petits sujets sont agrandis pour remplir la carte
const SCALE = { cage: 1.45, parapluie: 1.5, porte: 1.5, bouteille: 1.35, telescope: 1.35, chaise: 1.45, ours: 1.6, origami: 1.4, bateau_papier: 1.45, avion: 1.25, champignons: 1.15, livre: 1.2, tasse: 1.15, lit: 1.3, cerf_volant: 1.1, main: 1.25, renard: 0.95, moulin: 1.2, bocal: 1.15 };
const NOT = { girafe: ['iles', 'foret'], echasses: ['iles'], escalier: ['foret'], renard: ['iles'], elephant: ['iles'], horloge: ['iles'] };
const MINORS = Object.keys(MINOR);
export const CONTE_COUNT = 79;
// répartition équilibrée des décors et des palettes (calculée une fois, déterministe)
const PLAN = (() => {
  const r = rng(4242), useS = {}, useP = T.map(() => 0), last = {};
  const out = [];
  for (let i = 0; i < CONTE_COUNT; i++) {
    const hero = HEROES[(i * 7) % HEROES.length], kind = H[hero].kind;
    const prev = out[i - 1], before = last[hero];
    const sets = OK[kind].filter((x) => !(NOT[hero] || []).includes(x) && x !== prev?.set && x !== before?.set);
    const set = sets.map((x) => [x, (useS[x] || 0) + r() * 0.9]).sort((a, b) => a[1] - b[1])[0][0];
    useS[set] = (useS[set] || 0) + 1;
    const pals = T.map((_, k) => k).filter((k) => k !== prev?.pal && k !== before?.pal && !(set === 'neige' && T[k].n === 'automne') && !(set === 'desert' && (T[k].n === 'glace' || T[k].n === 'aurore')));
    const pal = pals.map((k) => [k, useP[k] + r() * 0.9]).sort((a, b) => a[1] - b[1])[0][0];
    useP[pal]++;
    out.push((last[hero] = { hero, kind, set, pal }));
  }
  return out;
})();

export function conteCard(i, p) {
  const r = rng(9001 + i * 131);
  const { hero, kind, set, pal } = PLAN[i % CONTE_COUNT];
  const round = Math.floor(i / HEROES.length);
  const P = T[pal];
  const c = { p, r, P, kind, seed: (i * 1.37) % 10, cel: [0, 0], celK: 1 };
  const heroX = kind === 's' ? bt(r, 80, 120) : bt(r, 70, 130);
  c.cel = [heroX < 100 ? bt(r, 130, 170) : bt(r, 30, 70), bt(r, 36, 70)];
  c.celK = bt(r, 0.8, 1.3);
  let s = sky(c);
  const g = SET[set](c);
  c.gy = g.gy;
  c.water = g.water;
  s += g.s;
  // pose de l'élément principal
  let hx = heroX, hy, hk = bt(r, 0.95, 1.2) * (SCALE[hero] || 1);
  if (kind === 's') hy = bt(r, 90, 130);
  else if (kind === 'w') hy = (g.water ?? g.gy(hx)) + bt(r, 14, 40);
  else hy = g.float ? g.gy(hx) : g.gy(hx) + 2;
  if (kind === 'g' && (set === 'mer' || set === 'lac' || set === 'montagnes')) {
    // au bord de l'eau : un rivage pour poser l'élément
    const shore = Math.max(hy + 26, 236);
    s += `<path d="M-10 ${f(shore)} Q100 ${f(shore - 16)} 214 ${f(shore + 2)} V290 H-10 Z" fill="${lerpHex(P.near, '#c9a46a', set === 'mer' ? 0.35 : 0.1)}" filter="url(#${p}paint)"/>`;
    hy = shore - 8;
  }
  if (hero === 'escalier' || hero === 'echelle' || hero === 'echasses') hk = Math.min(hk, (hy - 20) / 215);
  if (hero === 'girafe') hk = Math.min(hk, (hy - 20) / 245);
  if (hero === 'funambule' || hero === 'echecs') hx = 100;
  s += H[hero].draw(c, hx, hy, hk);
  const m1 = MINORS[(i * 3 + round) % MINORS.length], m2 = MINORS[(i * 5 + 7 + round * 2) % MINORS.length];
  s += MINOR[m1](c) + (r() < 0.55 && m2 !== m1 ? MINOR[m2](c) : '');
  s += c.after || '';
  return card(p, 9001 + i, s, { grain: 0.18 });
}
