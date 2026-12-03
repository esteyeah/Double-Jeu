// @ts-nocheck
/** Cartes demandées une à une : l'évolution, l'arbre en cubes, « là-haut » et seul au monde, la bougie guitariste. */
import { f, rng, bt, smooth, lerpHex, stars, card } from './kit';

/* ───────── Du singe à l'homme, du côté de la jungle vers la ville ───────── */
function marcheur(u, col) {
  const L = (a, b) => a + (b - a) * u;
  const H = L(17, 27), T = L(19, 20), a = (L(58, 2) * Math.PI) / 180;
  const hip = [0, -H];
  const sh = [hip[0] + Math.sin(a) * T, hip[1] - Math.cos(a) * T];
  const b = (L(80, 4) * Math.PI) / 180;
  const head = [sh[0] + Math.sin(b) * 7.5, sh[1] - Math.cos(b) * 7.5];
  const stride = L(6, 8.5), bend = L(6, 1.5);
  const leg = (dx) => { const ft = [hip[0] + dx, 0]; const kn = [(hip[0] + ft[0]) / 2 + bend, (hip[1] + ft[1]) / 2]; return `M${f(hip[0])} ${f(hip[1])} L${f(kn[0])} ${f(kn[1])} L${f(ft[0])} ${f(ft[1])}`; };
  const arm = (fwd) => {
    const hand = [sh[0] + (fwd ? L(9, 6) : L(-3, -6)), L(-1, sh[1] + 19)];
    const el = [(sh[0] + hand[0]) / 2 + (fwd ? -2 : 2), (sh[1] + hand[1]) / 2];
    return `M${f(sh[0])} ${f(sh[1])} L${f(el[0])} ${f(el[1])} L${f(hand[0])} ${f(hand[1])}`;
  };
  let s = `<g stroke="${col}" stroke-linecap="round" stroke-linejoin="round" fill="none">`;
  s += `<path d="${leg(-stride)}" stroke-width="${f(L(5, 4))}"/><path d="${arm(false)}" stroke-width="${f(L(4.4, 3.2))}"/>`;
  s += `<path d="M${f(hip[0])} ${f(hip[1])} L${f(sh[0])} ${f(sh[1])}" stroke-width="${f(L(13, 9.5))}"/>`;
  s += `<path d="${leg(stride)}" stroke-width="${f(L(5, 4))}"/><path d="${arm(true)}" stroke-width="${f(L(4.4, 3.2))}"/></g>`;
  s += `<circle cx="${f(head[0])}" cy="${f(head[1])}" r="${f(L(6.2, 5))}" fill="${col}"/>`;
  if (u < 0.6) s += `<ellipse cx="${f(head[0] + L(4, 2))}" cy="${f(head[1] + 1.5)}" rx="${f(L(3.6, 2))}" ry="2.6" fill="${col}"/>`;
  return s;
}
export function EVOLUTION(p) {
  const r = rng(501);
  let s = `<defs><linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d1b46"/><stop offset=".45" stop-color="#9c4468"/><stop offset=".75" stop-color="#f08a5d"/><stop offset="1" stop-color="#fbd38d"/></linearGradient>
  <radialGradient id="${p}sun"><stop offset="0" stop-color="#fff1c2"/><stop offset=".5" stop-color="#ffc86b" stop-opacity=".55"/><stop offset="1" stop-color="#ff9a52" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect width="200" height="280" fill="url(#${p}sky)"/>${stars(r, 18, 60, '#ffe9d6')}<circle cx="100" cy="172" r="110" fill="url(#${p}sun)"/><circle cx="100" cy="176" r="52" fill="#ffe7a8" filter="url(#${p}glow)"/>`;
  s += [0, 1, 2, 3].map((i) => `<rect x="40" y="${190 + i * 7}" width="120" height="${2 + i}" fill="#f6a35c" opacity=".55"/>`).join('');
  // jungle à gauche
  let jg = '';
  for (let i = 0; i < 4; i++) {
    const x = 6 + i * 16, h = bt(r, 50, 80);
    jg += `<path d="M${x} 214 Q${x + 4} ${214 - h / 2} ${x + 2} ${214 - h}" stroke="#3a1f3a" stroke-width="3" fill="none"/>`;
    jg += [-150, -110, -60, -20, 20].map((a) => `<path d="M0 0 Q12 -9 28 3 Q12 1 0 0 Z" transform="translate(${x + 2} ${f(214 - h)}) rotate(${a + bt(r, -10, 10)})" fill="#3a1f3a"/>`).join('');
  }
  jg += `<path d="M-10 214 Q20 180 40 196 Q60 172 78 200 L78 214 Z" fill="#3a1f3a"/>`;
  // ville à droite
  let city = '';
  let x = 128;
  while (x < 205) { const w = bt(r, 9, 16), h = bt(r, 24, 70); city += `<rect x="${f(x)}" y="${f(214 - h)}" width="${f(w)}" height="${f(h)}" fill="#3a1f3a"/>`; for (let k = 0; k < 6; k++) if (r() < 0.45) city += `<rect x="${f(x + 2 + (k % 2) * (w / 2 - 1))}" y="${f(214 - h + 5 + Math.floor(k / 2) * 9)}" width="2.4" height="3.4" fill="#ffd98a"/>`; x += w + 1.5; }
  city += `<path d="M168 150 V130 M165 134 H171" stroke="#3a1f3a" stroke-width="1.6"/>`;
  s += `<g filter="url(#${p}paint)">${jg}${city}</g>`;
  s += `<path d="M-10 214 Q100 204 210 214 L210 290 L-10 290 Z" fill="#2a1630"/><path d="M-10 224 Q100 214 210 226" stroke="#7a4a5a" stroke-width="6" fill="none" opacity=".7"/>`;
  s += Array.from({ length: 14 }, () => { const x = bt(r, 0, 200), y = bt(r, 232, 270); return `<path d="M${f(x)} ${f(y)} l-2 -6 M${f(x)} ${f(y)} l1 -7 M${f(x)} ${f(y)} l3 -5" stroke="#4a2a44" stroke-width="1"/>`; }).join('');
  const cols = ['#3b1d12', '#2f1714', '#261318', '#1e101a', '#170c18'];
  [0, 0.25, 0.5, 0.75, 1].forEach((u, i) => { s += `<g transform="translate(${20 + i * 39} ${f(222 - Math.sin(i / 4 * Math.PI) * 3)}) scale(.95)">${marcheur(u, cols[i])}</g>`; });
  s += `<g stroke="#2a1630" stroke-width=".9" fill="none" opacity=".8">${[[60, 70], [68, 64], [52, 62]].map(([x, y]) => `<path d="M${x - 3} ${y} q1.5 -1.5 3 0 q1.5 -1.5 3 0"/>`).join('')}</g>`;
  return card(p, 501, s, { grain: 0.18 });
}

/* ───────── L'arbre en cubes, ses cadeaux et son étoile ───────── */
export function ARBRE_CUBE(p) {
  const r = rng(511);
  const S = 10.5, CX = 100, CY = 214;
  const P = (x, y, z) => `${f(CX + (x - y) * S * 0.866)},${f(CY + (x + y) * S * 0.5 - z * S)}`;
  const cubes = [];
  const add = (x, y, z, kind, sz = 1) => cubes.push({ x, y, z, kind, sz });
  for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) if (Math.abs(x) + Math.abs(y) < 7 && Math.abs(x) < 5 && Math.abs(y) < 5) add(x, y, 0, 'neige');
  for (let z = 1; z <= 5; z++) add(0, 0, z, 'bois');
  const layers = [[5, 3], [6, 3], [7, 2], [8, 2], [9, 1], [10, 1], [11, 0]];
  for (const [z, rr] of layers) for (let x = -rr; x <= rr; x++) for (let y = -rr; y <= rr; y++) if (!(Math.abs(x) === rr && Math.abs(y) === rr && rr > 1 && r() < 0.6)) add(x, y, z, 'feuille');
  const gifts = [[1, -2, '#d62828', '#ffd23f'], [-2, 1, '#2a6fdb', '#f4f1de'], [2, 1, '#7b2cbf', '#ffd23f'], [-2, -2, '#2bb24c', '#d62828'], [1, 2, '#f4a261', '#2a6fdb'], [3, -1, '#ff70a6', '#ffffff']];
  for (const [x, y, c, rb] of gifts) cubes.push({ x: x + 0.15, y: y + 0.15, z: 1, kind: 'cadeau', sz: 0.7, c, rb });
  const has = new Set(cubes.filter((c) => c.sz === 1).map((c) => `${c.x},${c.y},${c.z}`));
  const visible = cubes.filter((c) => c.sz !== 1 || !(has.has(`${c.x + 1},${c.y},${c.z}`) && has.has(`${c.x},${c.y + 1},${c.z}`) && has.has(`${c.x},${c.y},${c.z + 1}`)));
  visible.sort((a, b) => a.x + a.y + a.z - (b.x + b.y + b.z) || a.z - b.z);
  const GREENS = ['#2e7d32', '#388e3c', '#2b6e2f', '#43a047', '#1f5f2a'];
  const ORN = ['#e63946', '#ffd23f', '#4cc9f0', '#ff70a6'];
  let s = `<defs><linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1230"/><stop offset=".7" stop-color="#22386a"/><stop offset="1" stop-color="#4a5f96"/></linearGradient>
  <radialGradient id="${p}halo"><stop offset="0" stop-color="#ffe680" stop-opacity=".7"/><stop offset="1" stop-color="#ffe680" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect width="200" height="280" fill="url(#${p}sky)"/>`;
  s += `<g filter="url(#${p}b6)" opacity=".5"><path d="M-10 60 Q50 30 100 56 T210 40" stroke="#5ef2b0" stroke-width="14" fill="none"/><path d="M-10 78 Q60 50 120 76 T210 62" stroke="#a78bfa" stroke-width="9" fill="none"/></g>`;
  s += Array.from({ length: 40 }, () => `<rect x="${f(r() * 200)}" y="${f(r() * 160)}" width="1.6" height="1.6" fill="#fff" opacity="${f(0.3 + r() * 0.6)}"/>`).join('');
  s += `<rect x="150" y="24" width="18" height="18" fill="#f6f1d8"/><rect x="153" y="28" width="5" height="5" fill="#ddd6b8"/><rect x="160" y="34" width="4" height="4" fill="#ddd6b8"/>`;
  // collines en escaliers au loin
  let hill = 'M-10 190';
  for (let x = -10, y = 170; x < 210; x += 10) { y += Math.round(bt(r, -1.4, 1.4)) * 5; y = Math.max(150, Math.min(185, y)); hill += ` V${y} H${x + 10}`; }
  s += `<path d="${hill} V290 H-10 Z" fill="#2b3f6e"/>`;
  s += `<circle cx="100" cy="72" r="34" fill="url(#${p}halo)"/>`;
  for (const c of visible) {
    const { x, y, z, sz } = c;
    const top = `${P(x, y, z + sz)} ${P(x + sz, y, z + sz)} ${P(x + sz, y + sz, z + sz)} ${P(x, y + sz, z + sz)}`;
    const left = `${P(x, y + sz, z)} ${P(x + sz, y + sz, z)} ${P(x + sz, y + sz, z + sz)} ${P(x, y + sz, z + sz)}`;
    const right = `${P(x + sz, y, z)} ${P(x + sz, y + sz, z)} ${P(x + sz, y + sz, z + sz)} ${P(x + sz, y, z + sz)}`;
    let t, l, rt;
    if (c.kind === 'neige') { t = r() < 0.15 ? '#dfe9f5' : '#f3f7fc'; l = '#7a5232'; rt = '#5e3e25'; }
    else if (c.kind === 'bois') { t = '#9c6b3e'; l = '#7a4a28'; rt = '#5e3820'; }
    else if (c.kind === 'cadeau') { t = lerpHex(c.c, '#ffffff', 0.25); l = c.c; rt = lerpHex(c.c, '#000000', 0.25); }
    else { const g = GREENS[Math.floor(r() * GREENS.length)]; t = r() < 0.25 && z >= 4 ? '#eef4fb' : lerpHex(g, '#ffffff', 0.12); l = g; rt = lerpHex(g, '#000000', 0.3); }
    s += `<polygon points="${left}" fill="${l}"/><polygon points="${right}" fill="${rt}"/><polygon points="${top}" fill="${t}"/>`;
    if (c.kind === 'neige') s += `<polygon points="${P(x, y + 1, 0.82)} ${P(x + 1, y + 1, 0.82)} ${P(x + 1, y + 1, 1)} ${P(x, y + 1, 1)}" fill="#f3f7fc"/><polygon points="${P(x + 1, y, 0.82)} ${P(x + 1, y + 1, 0.82)} ${P(x + 1, y + 1, 1)} ${P(x + 1, y, 1)}" fill="#dfe9f5"/>`;
    if (c.kind === 'bois') s += `<path d="M${P(x + 0.5, y + 1, z + 0.1).replace(',', ' ')} L${P(x + 0.5, y + 1, z + 0.9).replace(',', ' ')}" stroke="#5e3820" stroke-width="1"/>`;
    if (c.kind === 'cadeau') {
      s += `<path d="M${P(x + sz / 2, y, z + sz).replace(',', ' ')} L${P(x + sz / 2, y + sz, z + sz).replace(',', ' ')} M${P(x, y + sz / 2, z + sz).replace(',', ' ')} L${P(x + sz, y + sz / 2, z + sz).replace(',', ' ')} M${P(x + sz / 2, y + sz, z).replace(',', ' ')} L${P(x + sz / 2, y + sz, z + sz).replace(',', ' ')} M${P(x + sz, y + sz / 2, z).replace(',', ' ')} L${P(x + sz, y + sz / 2, z + sz).replace(',', ' ')}" stroke="${c.rb}" stroke-width="1.6"/>`;
      const [bx, by] = P(x + sz / 2, y + sz / 2, z + sz).split(',').map(Number);
      s += `<path d="M${bx} ${by} l-3.5 -2.5 l0 4 Z M${bx} ${by} l3.5 -2.5 l0 4 Z" fill="${c.rb}"/>`;
    }
    if (c.kind === 'feuille' && r() < 0.16) {
      const [ox, oy] = P(x + 0.5, y + 1, z + 0.5).split(',').map(Number);
      const col = ORN[Math.floor(r() * ORN.length)];
      s += `<rect x="${f(ox - 1.8)}" y="${f(oy - 1.8)}" width="3.6" height="3.6" fill="${col}"/><rect x="${f(ox - 4)}" y="${f(oy - 4)}" width="8" height="8" fill="${col}" opacity=".25"/>`;
    }
  }
  // l'étoile au sommet
  const [sx, sy] = P(0.5, 0.5, 13.1).split(',').map(Number);
  const st = Array.from({ length: 10 }, (_, i) => { const a = ((-90 + i * 36) * Math.PI) / 180; const rr = i % 2 ? 7.5 : 16; return `${f(sx + Math.cos(a) * rr)},${f(sy + Math.sin(a) * rr)}`; }).join(' ');
  s += `<circle cx="${sx}" cy="${sy}" r="26" fill="#ffe680" opacity=".25" filter="url(#${p}b6)"/>`;
  s += `<polygon points="${st}" fill="#ffd23f" stroke="#e8a400" stroke-width="2.4" stroke-linejoin="round" filter="url(#${p}glow)"/>`;
  s += `<ellipse cx="${f(sx - 3.4)}" cy="${f(sy - 0.5)}" rx="1.5" ry="3.2" fill="#1d1d24"/><ellipse cx="${f(sx + 3.4)}" cy="${f(sy - 0.5)}" rx="1.5" ry="3.2" fill="#1d1d24"/>`;
  s += Array.from({ length: 60 }, () => `<rect x="${f(r() * 200)}" y="${f(r() * 280)}" width="1.8" height="1.8" fill="#fff" opacity="${f(0.4 + r() * 0.5)}"/>`).join('');
  return card(p, 511, s, { grain: 0.12 });
}

/* ───────── La maison aux ballons passe au-dessus de l'île du naufragé ───────── */
export function LA_HAUT(p) {
  const r = rng(521);
  const BC = ['#e63946', '#f4a261', '#e9c46a', '#2a9d8f', '#8e7dbe', '#ff70a6', '#4cc9f0', '#90be6d', '#f28482'];
  let s = `<defs><linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f9bd9"/><stop offset=".6" stop-color="#a6d6f0"/><stop offset="1" stop-color="#ffe3b3"/></linearGradient>
  <linearGradient id="${p}sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f8cc4"/><stop offset="1" stop-color="#0f3d66"/></linearGradient></defs>`;
  s += `<rect width="200" height="280" fill="url(#${p}sky)"/><circle cx="34" cy="176" r="40" fill="#fff3c4" opacity=".35"/><circle cx="34" cy="176" r="14" fill="#fff6d6"/>`;
  s += `<g filter="url(#${p}b6)" fill="#fff">${[[40, 130, 30], [170, 150, 34], [110, 176, 40]].map(([x, y, w]) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="8" opacity=".8"/>`).join('')}</g>`;
  s += `<rect y="196" width="200" height="84" fill="url(#${p}sea)"/><path d="M0 196 H200" stroke="#e6f6ff" stroke-width="1" opacity=".7"/>`;
  s += Array.from({ length: 22 }, () => { const x = bt(r, 0, 200), y = bt(r, 202, 276); return `<path d="M${f(x)} ${f(y)} q3 -2 6 0" stroke="#bfe6ff" stroke-width=".8" fill="none" opacity=".6"/>`; }).join('');
  // l'île
  s += `<g filter="url(#${p}paint)"><ellipse cx="66" cy="238" rx="44" ry="7" fill="#7fd1e8" opacity=".6"/><path d="M28 238 Q66 214 104 238 Z" fill="#f2d091"/>`;
  s += `<path d="M76 234 Q70 210 82 190" stroke="#7a4f2a" stroke-width="3.5" fill="none"/>${[-170, -130, -60, -20, 25].map((a) => `<path d="M0 0 Q12 -9 26 3 Q12 1 0 0 Z" transform="translate(82 190) rotate(${a})" fill="#2e9e4f"/>`).join('')}`;
  s += [[46, 232], [52, 230], [58, 232], [44, 236]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#8a7a62"/>`).join('');
  s += `<g fill="#6b5a45">${[[36, 236], [37, 233], [39, 234], [41, 236], [42, 233], [36, 230], [39, 230]].map(([x, y]) => `<circle cx="${x + 10}" cy="${y + 0}" r=".9"/>`).join('')}</g>`;
  // le naufragé qui salue et son ballon-compagnon
  s += `<g transform="translate(66 230)"><path d="M-3 0 L-2 -9 Q0 -11 2 -9 L3 0 Z" fill="#c9b08a"/><circle cy="-12.5" r="2.8" fill="#c98e6a"/><path d="M-2.6 -11 Q0 -6 2.6 -11 Q0 -8 -2.6 -11Z" fill="#5a4030"/><path d="M-2.8 -14 Q0 -17 2.8 -14" stroke="#5a4030" stroke-width="1.4" fill="none"/><path d="M2 -8 L6 -16" stroke="#c98e6a" stroke-width="1.6" stroke-linecap="round"/></g>`;
  s += `<circle cx="56" cy="232.5" r="3.4" fill="#f4efe2"/><path d="M54.6 231 l1 2.4 l1.3 -2.6" stroke="#c1121f" stroke-width=".7" fill="none"/></g>`;
  // la maison aux ballons
  const hx = 138, hy = 112;
  const balloons = Array.from({ length: 70 }, () => { const a = r() * Math.PI * 2, d = Math.sqrt(r()); return [hx + Math.cos(a) * d * 44, 46 + Math.sin(a) * d * 34, bt(r, 4.2, 6.6), BC[Math.floor(r() * BC.length)]]; }).sort((a, b) => a[1] - b[1]);
  s += balloons.slice(0, 40).map(([x, y]) => `<path d="M${f(x)} ${f(y + 5)} L${hx - 2} ${hy - 26}" stroke="#f3efe8" stroke-width=".35" opacity=".8"/>`).join('');
  s += balloons.map(([x, y, rr, c]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rr)}" ry="${f(rr * 1.15)}" fill="${c}"/><ellipse cx="${f(x)}" cy="${f(y + rr * 0.35)}" rx="${f(rr * 0.9)}" ry="${f(rr * 0.6)}" fill="#000" opacity=".12"/><circle cx="${f(x - rr * 0.35)}" cy="${f(y - rr * 0.4)}" r="${f(rr * 0.28)}" fill="#fff" opacity=".55"/>`).join('');
  s += `<g filter="url(#${p}paint)" transform="translate(${hx} ${hy})">
    <rect x="-4" y="-30" width="5" height="10" fill="#8a4a3a"/>
    <path d="M-24 -10 L0 -26 L24 -10 Z" fill="#6a5a8a"/><path d="M-24 -10 L0 -26 L0 -10 Z" fill="#7d6ca0"/>
    <rect x="-20" y="-10" width="40" height="26" fill="#e6cf9e"/>${[-6, -2, 2, 6, 10].map((y) => `<path d="M-20 ${y} H20" stroke="#cdb383" stroke-width=".8"/>`).join('')}
    <rect x="-15" y="-5" width="9" height="9" fill="#8ec5e8" stroke="#fff" stroke-width="1.2"/><rect x="5" y="0" width="8" height="16" fill="#7a4a3a"/><rect x="-24" y="14" width="48" height="4" fill="#b98a5a"/>
    <path d="M-22 16 V6 M22 16 V6 M-22 6 H22" stroke="#fff" stroke-width="1.2" fill="none"/></g>`;
  s += `<g stroke="#2c3e50" stroke-width=".8" fill="none" opacity=".7">${[[24, 96], [32, 90], [104, 170]].map(([x, y]) => `<path d="M${x - 3} ${y} q1.5 -1.5 3 0 q1.5 -1.5 3 0"/>`).join('')}</g>`;
  return card(p, 521, s, { grain: 0.15 });
}

/* ───────── La bougie qui joue de la guitare, une ancre au pied ───────── */
export function BOUGIE(p) {
  const r = rng(531);
  let s = `<defs><radialGradient id="${p}warm" cx="50%" cy="38%" r="60%"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>
  <linearGradient id="${p}wax" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9c3a5"/><stop offset=".4" stop-color="#fbf1df"/><stop offset="1" stop-color="#cdb495"/></linearGradient>
  <linearGradient id="${p}iron" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9aa3ad"/><stop offset="1" stop-color="#4b525b"/></linearGradient>
  <radialGradient id="${p}sea"><stop offset="0" stop-color="#3a5a8a"/><stop offset="1" stop-color="#14213d"/></radialGradient></defs>`;
  s += `<rect width="200" height="280" fill="#1a2440"/>${Array.from({ length: 9 }, (_, i) => `<rect x="${i * 24 - 4}" y="0" width="22" height="210" fill="${i % 2 ? '#1d2848' : '#18213c'}"/>`).join('')}`;
  // hublot
  s += `<circle cx="150" cy="62" r="30" fill="#b08a3e"/><circle cx="150" cy="62" r="24" fill="url(#${p}sea)"/>${stars(r, 0, 0)}`;
  s += `<circle cx="158" cy="52" r="6" fill="#fff3d3"/><path d="M126 70 Q150 64 174 70 V86 H126 Z" fill="#0f1a33" opacity=".8"/><path d="M134 72 h10 M150 75 h12" stroke="#fff3d3" stroke-width="1" opacity=".6"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i * Math.PI / 4; return `<circle cx="${f(150 + Math.cos(a) * 27)}" cy="${f(62 + Math.sin(a) * 27)}" r="1.4" fill="#e6c26e"/>`; }).join('')}`;
  s += `<rect width="200" height="280" fill="url(#${p}warm)"/>`;
  // plancher
  s += `<path d="M-10 210 H210 V290 H-10 Z" fill="#5a3a24"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${-40 + i * 34} 290 L${f(30 + i * 18)} 210" stroke="#3e2616" stroke-width="1.2"/>`).join('')}<path d="M-10 210 H210" stroke="#7a5236" stroke-width="2"/>`;
  // flaque de cire
  s += `<ellipse cx="92" cy="226" rx="30" ry="6" fill="#efe2c8"/><ellipse cx="72" cy="230" rx="9" ry="3" fill="#efe2c8"/>`;
  // chaîne + ancre
  const chain = [];
  for (let i = 0; i <= 9; i++) { const t = i / 9; chain.push([108 + t * 50, 222 + Math.sin(t * Math.PI) * 8]); }
  s += chain.map(([x, y], i) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="3.6" ry="2.2" fill="none" stroke="#8a929c" stroke-width="1.5" transform="rotate(${i % 2 ? 0 : 0} ${f(x)} ${f(y)})"/>`).join('');
  s += `<g transform="translate(168 224) rotate(-24)" filter="url(#${p}paint)"><circle cy="-30" r="5" fill="none" stroke="url(#${p}iron)" stroke-width="3"/><rect x="-2.5" y="-26" width="5" height="34" fill="url(#${p}iron)"/><rect x="-11" y="-20" width="22" height="4" rx="2" fill="url(#${p}iron)"/>
    <path d="M-18 0 Q-16 14 0 14 Q16 14 18 0 L22 4 L16 -2 L14 2 Q12 9 0 9 Q-12 9 -14 2 L-16 -2 L-22 4 Z" fill="url(#${p}iron)"/></g>`;
  // la bougie
  s += `<g filter="url(#${p}paint)">`;
  s += `<rect x="72" y="214" width="40" height="9" rx="2" fill="#6b727b"/><rect x="72" y="214" width="40" height="3" fill="#9aa3ad"/>`;
  s += `<path d="M76 216 V108 Q80 102 86 108 Q90 114 94 106 Q99 100 104 108 Q108 112 110 106 V216 Z" fill="url(#${p}wax)"/>`;
  s += [[80, 108, 24], [95, 106, 34], [106, 108, 18], [78, 140, 14]].map(([x, y, l]) => `<path d="M${x - 3} ${y} Q${x - 3.5} ${y + l} ${x} ${y + l + 3} Q${x + 3.5} ${y + l} ${x + 3} ${y} Z" fill="#fbf1df"/>`).join('');
  s += `<path d="M92 104 V96" stroke="#2b2b2b" stroke-width="1.6"/><g filter="url(#${p}glow)"><path d="M92 98 Q82 84 92 64 Q102 84 92 98 Z" fill="#ff9f1c"/><path d="M92 97 Q87 88 92 76 Q97 88 92 97 Z" fill="#ffe066"/></g>`;
  s += `<path d="M84 128 q3 -3 6 0 M96 128 q3 -3 6 0" stroke="#6b4a3a" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M88 138 q5 5 10 0" stroke="#6b4a3a" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="82" cy="135" r="3" fill="#f4a29a" opacity=".5"/><circle cx="104" cy="135" r="3" fill="#f4a29a" opacity=".5"/>`;
  // guitare
  s += `<g transform="translate(94 176) rotate(-38)"><rect x="-3" y="-62" width="6" height="44" fill="#6b4a2b"/><rect x="-4.5" y="-68" width="9" height="8" rx="1.5" fill="#3b2416"/>
    <path d="M0 -20 Q-14 -22 -14 -8 Q-14 -2 -9 1 Q-19 6 -18 18 Q-15 30 0 30 Q15 30 18 18 Q19 6 9 1 Q14 -2 14 -8 Q14 -22 0 -20 Z" fill="#c8692e"/><path d="M0 -20 Q-14 -22 -14 -8 Q-14 -2 -9 1 Q-19 6 -18 18 Q-15 30 0 30" fill="none" stroke="#7a3a16" stroke-width="1.2"/>
    <circle cy="2" r="5" fill="#2b1a10"/><rect x="-6" y="16" width="12" height="3" fill="#2b1a10"/><path d="M-1.5 -62 V17 M1.5 -62 V17" stroke="#f1e6d2" stroke-width=".5"/></g>`;
  s += `<path d="M76 150 Q66 156 70 168 Q74 176 84 178" stroke="#efe2c8" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M110 150 Q120 140 112 128 Q108 122 104 126" stroke="#efe2c8" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  s += `</g>`;
  // notes de musique
  s += [[40, 120, '#ffe066', 1], [52, 92, '#ffcf7a', 0.8], [130, 128, '#ffe066', 0.9], [36, 160, '#ffcf7a', 0.7], [122, 98, '#ffcf7a', 0.7]].map(([x, y, c, k], i) => `<g transform="translate(${x} ${y}) scale(${k}) rotate(${i % 2 ? -12 : 10})" fill="${c}" filter="url(#${p}glow)"><ellipse cx="0" cy="0" rx="4" ry="3" transform="rotate(-20)"/><rect x="3" y="-16" width="1.4" height="16"/>${i % 2 ? '<path d="M4.4 -16 Q12 -12 9 -5 Q10 -10 4.4 -11 Z"/>' : '<ellipse cx="12" cy="-3" rx="4" ry="3" transform="rotate(-20 12 -3)"/><rect x="15" y="-19" width="1.4" height="16"/><rect x="3" y="-19" width="13.4" height="3"/>'}</g>`).join('');
  return card(p, 531, s, { grain: 0.18 });
}

export const NOUVELLES = { EVOLUTION, ARBRE_CUBE, LA_HAUT, BOUGIE };
