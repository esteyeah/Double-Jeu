// @ts-nocheck
/**
 * Style D, « papier découpé » : couches de papier superposées avec leur ombre portée,
 * chacune un ton plus sombre que la précédente, et quelques petits personnages découpés.
 */
import { f, rng, bt, smooth, wave, lerpHex, stars, star4, card } from './kit';

const ridge = (base, amp, s0, k) => (x) => base + wave(x, s0, k) * amp;
const layer = (p, fn, col, extra = '') => { const pts = []; for (let x = -10; x <= 210; x += 10) pts.push([x, fn(x)]); return `<path d="${smooth(pts)} L210 290 L-10 290 Z ${extra}" fill="${col}" filter="url(#${p}layer)"/>`; };
const sky = (p, a, b, c) => `<defs><linearGradient id="${p}sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><rect width="200" height="280" fill="url(#${p}sk)"/>`;
const moonDisc = (p, x, y, rr, col) => `<circle cx="${x}" cy="${y}" r="${rr * 1.8}" fill="${col}" opacity=".15"/><circle cx="${x}" cy="${y}" r="${rr}" fill="${col}" filter="url(#${p}glow)"/>`;
const person = (x, y, k, col) => `<g transform="translate(${f(x)} ${f(y)}) scale(${k})" fill="${col}"><circle cy="-15" r="2.6"/><path d="M-3 -12 L3 -12 L4 0 L-4 0 Z"/></g>`;

function mer(p, r) {
  let s = sky(p, '#1d2b53', '#7e5a9b', '#f6b38f') + stars(r, 30, 90) + moonDisc(p, 132, 92, 24, '#fff1d6');
  s += `<g stroke="#2a2340" stroke-width=".9" fill="none" opacity=".7">${[[40, 60], [50, 54], [60, 62]].map(([x, y]) => `<path d="M${x - 3} ${y} q1.5 -1.5 3 0 q1.5 -1.5 3 0"/>`).join('')}</g>`;
  // îlot et phare au fond
  s += `<g filter="url(#${p}layer)"><path d="M10 150 Q30 132 56 140 L60 152 Z" fill="#5b4a7a"/><path d="M34 140 L36 108 H42 L44 140 Z" fill="#5b4a7a"/><path d="M33 108 L39 100 L45 108 Z" fill="#5b4a7a"/></g><rect x="36" y="102" width="6" height="5" fill="#ffd27a" filter="url(#${p}glow)"/><path d="M42 104 L120 86 L120 114 Z" fill="#ffd27a" opacity=".18"/>`;
  const cols = ['#7a6aa8', '#5f5596', '#4a4384', '#363270', '#25235a', '#171640'];
  cols.forEach((c, i) => {
    const base = 150 + i * 22;
    s += layer(p, ridge(base, 6 + i, 3 + i * 1.7, 1.4 + i * 0.1), c);
    if (i === 2) { const x = 120, y = ridge(base, 6 + i, 3 + i * 1.7, 1.4 + i * 0.1)(x); s += `<g transform="translate(${x} ${f(y + 2)})" fill="${c}" filter="url(#${p}layer)"><path d="M-18 0 Q0 7 18 0 L14 -4 H-14 Z"/></g><g transform="translate(${x} ${f(y + 2)})" fill="#f4ecd8" filter="url(#${p}layer)"><path d="M-2 -4 V-34 L14 -6 Z M-4 -4 V-26 L-14 -6 Z"/></g><rect x="${x - 9}" y="${f(y - 1)}" width="3" height="2" fill="#ffd27a"/>`; }
    if (i === 4) s += Array.from({ length: 3 }, (_, k) => `<g transform="translate(${30 + k * 60} ${base + 18}) rotate(${-20 + k * 15})" fill="#f4a261"><ellipse rx="6" ry="3"/><path d="M5 0 l4 -3 v6z"/></g>`).join('');
  });
  return s;
}

function desert(p, r) {
  let s = sky(p, '#2b1d4e', '#c55d6d', '#f9c58d') + stars(r, 40, 90) + `<circle cx="70" cy="150" r="44" fill="#ffe2b0" opacity=".95"/>`;
  s += `<g filter="url(#${p}layer)"><path d="M110 170 L140 124 L170 170 Z" fill="#c9705a"/><path d="M150 170 L168 142 L186 170 Z" fill="#b5604e"/></g>`;
  const cols = ['#e89a6e', '#d77d5f', '#bf6152', '#9c4848', '#73344a', '#4a2240'];
  cols.forEach((c, i) => {
    const fn = ridge(164 + i * 22, 10 + i * 1.5, 2 + i * 2.2, 0.7 + i * 0.08);
    s += layer(p, fn, c);
    if (i === 2) s += Array.from({ length: 4 }, (_, k) => { const x = 50 + k * 18, y = fn(x); return `<g transform="translate(${x} ${f(y + 1)})" fill="${c}" filter="url(#${p}layer)"><path d="M-8 0 V-7 Q-8 -12 -3 -12 Q0 -17 3 -12 L7 -14 L8 -10 L6 -8 V0 H4 V-6 H-5 V0 Z"/>${k === 0 ? '<circle cx="-1" cy="-17" r="2"/><path d="M-3 -15 h4 v3 h-4z"/>' : ''}</g>`; }).join('');
    if (i === 4) { const x = 160, y = fn(x); s += `<g transform="translate(${x} ${f(y + 2)})" fill="${c}" filter="url(#${p}layer)"><path d="M-2 0 V-30 Q0 -33 2 -30 V0 Z M-2 -14 H-8 V-22 Q-6 -24 -5 -22 V-17 H-2 Z M2 -18 H7 V-26 Q9 -28 10 -26 V-15 H2 Z"/></g>`; }
  });
  return s;
}

function sousmarin(p, r) {
  let s = sky(p, '#7fd1d8', '#2a7f9e', '#0d2b4a');
  s += `<g opacity=".3" filter="url(#${p}b2)">${Array.from({ length: 6 }, (_, k) => `<path d="M${20 + k * 34} -10 L${k * 36} 200 L${18 + k * 36} 200 Z" fill="#e8fbff"/>`).join('')}</g>`;
  // baleine au loin
  s += `<g filter="url(#${p}layer)" transform="translate(120 100) scale(.6)"><path d="M-70 8 Q-64 -24 -22 -28 Q22 -32 44 -14 Q54 -26 68 -40 Q64 -21 72 -7 Q60 -10 52 -2 Q44 22 2 27 Q-48 32 -70 8 Z" fill="#2f6f8e"/></g>`;
  const cols = ['#2f8a8a', '#277575', '#1f6060', '#184c55', '#123a48', '#0b2838'];
  cols.forEach((c, i) => {
    const base = 160 + i * 20;
    let extra = '';
    for (let k = 0; k < 4 + i; k++) { const x = bt(r, -5, 205), h = bt(r, 20, 50 + i * 6); extra += `M${f(x - 3)} ${f(base + 4)} Q${f(x - 10)} ${f(base - h * 0.5)} ${f(x - 2)} ${f(base - h)} Q${f(x + 4)} ${f(base - h * 0.5)} ${f(x + 4)} ${f(base + 4)} Z `; }
    s += layer(p, ridge(base, 8, 4 + i * 1.3, 0.9), c, extra);
    if (i === 1) s += Array.from({ length: 6 }, () => { const col = ['#f4a261', '#ff9ecf', '#e9c46a'][Math.floor(r() * 3)]; return `<g transform="translate(${f(bt(r, 10, 190))} ${f(bt(r, 110, 170))}) scale(${f(bt(r, 0.7, 1.2))})" fill="${col}"><ellipse rx="5" ry="2.6"/><path d="M4 0 l4 -3 v6z"/></g>`; }).join('');
    if (i === 3) s += `<g transform="translate(70 ${base - 30})" fill="${c}" filter="url(#${p}layer)"><circle r="5"/><rect x="-4" y="4" width="8" height="12" rx="3"/><path d="M-4 15 L-8 24 M4 15 L6 25" stroke="${c}" stroke-width="3"/><rect x="-9" y="2" width="4" height="10" rx="1.5"/></g>` + Array.from({ length: 5 }, (_, k) => `<circle cx="${70 + k * 1.5}" cy="${base - 42 - k * 10}" r="${1.4 + k * 0.4}" fill="none" stroke="#e8fbff" stroke-width=".7"/>`).join('');
  });
  s += Array.from({ length: 3 }, () => { const x = bt(r, 20, 180), y = bt(r, 40, 120); return `<g transform="translate(${f(x)} ${f(y)})" opacity=".85"><path d="M-8 0 Q-8 -10 0 -10 Q8 -10 8 0 Z" fill="#ffc8e8"/>${[-5, -1, 3, 6].map((t) => `<path d="M${t} 0 q-2 6 0 12" stroke="#ffc8e8" stroke-width=".8" fill="none"/>`).join('')}</g>`; }).join('');
  return s;
}

function toits(p, r) {
  let s = sky(p, '#141a44', '#3b3f7a', '#8f7fb8') + stars(r, 50, 140) + moonDisc(p, 64, 70, 20, '#fff3d6');
  const cols = ['#5a5590', '#47437a', '#363266', '#262352', '#191640'];
  cols.forEach((c, i) => {
    const base = 150 + i * 28;
    let d = `M-10 290 L-10 ${base}`;
    let x = -10;
    while (x < 210) { const w = bt(r, 18, 34), h = bt(r, 6, 26), kind = r(); d += kind < 0.5 ? ` L${f(x)} ${f(base - h)} L${f(x + w / 2)} ${f(base - h - w * 0.45)} L${f(x + w)} ${f(base - h)}` : ` L${f(x)} ${f(base - h)} H${f(x + w * 0.7)} V${f(base - h - 10)} H${f(x + w * 0.82)} V${f(base - h)} H${f(x + w)}`; x += w; }
    d += ` L210 ${base} L210 290 Z`;
    s += `<path d="${d}" fill="${c}" filter="url(#${p}layer)"/>`;
    s += Array.from({ length: 6 + i * 2 }, () => `<rect x="${f(bt(r, 0, 196))}" y="${f(bt(r, base - 6, base + 20))}" width="3" height="4" fill="#ffcf7a" opacity="${f(bt(r, 0.6, 1))}"/>`).join('');
    if (i === 2) s += `<g transform="translate(140 ${base - 26})" fill="${c}" filter="url(#${p}layer)"><path d="M-6 0 Q-7 -8 -3 -10 L-4 -15 L-1 -12 H2 L5 -15 L4 -10 Q8 -8 6 0 Z"/><path d="M6 -2 Q14 -4 12 -14" stroke="${c}" stroke-width="2" fill="none"/></g>`;
    if (i === 1) s += `<path d="M20 ${base - 30} Q60 ${base - 18} 100 ${base - 32}" stroke="#d9d2f2" stroke-width=".6" fill="none"/>${[34, 52, 70, 86].map((x, k) => `<rect x="${x}" y="${base - 28 + (k % 2) * 2}" width="7" height="9" fill="${['#e76f51', '#e9c46a', '#f4f1de', '#2a9d8f'][k]}" opacity=".85"/>`).join('')}`;
  });
  s += `<g transform="translate(150 60)" filter="url(#${p}layer)"><path d="M0 -16 C10 -16 12 -4 6 6 L2 11 H-2 L-6 6 C-12 -4 -10 -16 0 -16 Z" fill="#e07a5f"/><rect x="-2.5" y="14" width="5" height="4" fill="#6b4a3a"/></g>`;
  return s;
}


// un théâtre de papier : rideaux, rampe de lumière, et un acteur qui tient un crâne
function theatre(p, r) {
  let s = `<rect width="200" height="280" fill="#1b0f1e"/><g opacity=".5">${stars(r, 40, 200, '#f6d9a0')}</g>`;
  s += `<path d="M30 60 H170 V214 H30 Z" fill="#2c1b33" filter="url(#${p}layer)"/>`;
  s += `<path d="M100 66 L40 214 H160 Z" fill="#fff1c9" opacity=".12"/><ellipse cx="100" cy="206" rx="46" ry="8" fill="#fff1c9" opacity=".25"/>`;
  // décor en carton : vagues et lune de théâtre suspendue
  s += `<path d="M120 74 V96" stroke="#8a7a6a" stroke-width=".6"/><path d="M114 98 A12 12 0 1 0 128 110 A9 9 0 1 1 114 98 Z" fill="#f2d88a" filter="url(#${p}layer)"/>`;
  s += [0, 1].map((k) => `<path d="M30 ${196 + k * 8} q12 -10 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 V214 H30 Z" fill="${['#3d5a80', '#2b4060'][k]}" filter="url(#${p}layer)"/>`).join('');
  // plancher de scène
  s += `<path d="M18 212 H182 L196 236 H4 Z" fill="#8a5a3a" filter="url(#${p}layer)"/>${Array.from({ length: 7 }, (_, k) => `<path d="M${30 + k * 24} 212 L${18 + k * 28} 236" stroke="#6b4228" stroke-width=".8"/>`).join('')}<rect x="4" y="236" width="192" height="10" fill="#5e3a22"/>`;
  s += Array.from({ length: 8 }, (_, k) => `<path d="M${22 + k * 22} 237 a5 5 0 0 1 10 0 Z" fill="#ffe08a" filter="url(#${p}glow)"/>`).join('');
  // l'acteur et son crâne
  s += `<g transform="translate(96 212)" fill="#1a1020" filter="url(#${p}layer)"><path d="M-7 0 L-6 -24 Q-8 -32 -4 -36 H6 Q10 -32 8 -24 L9 0 H5 L4 -16 H-2 L-3 0 Z"/><circle cy="-42" r="6"/><path d="M-6 -46 Q0 -52 6 -46 L5 -44 H-5 Z" fill="#2c1b33"/><path d="M6 -32 Q16 -34 22 -40" stroke="#1a1020" stroke-width="3" fill="none"/><path d="M-6 -32 Q-14 -22 -10 -14" stroke="#1a1020" stroke-width="3" fill="none"/></g>`;
  s += `<g transform="translate(122 170)"><path d="M-5 0 Q-6 -9 0 -9 Q6 -9 5 0 L3 3 H-3 Z" fill="#f4efe2"/><circle cx="-2" cy="-4" r="1.3" fill="#1a1020"/><circle cx="2" cy="-4" r="1.3" fill="#1a1020"/></g>`;
  // rideaux et lambrequin (plusieurs épaisseurs de papier)
  const curtain = (side, col, w) => { const x0 = side ? 200 : 0, dx = side ? -1 : 1; let d = `M${x0} 0 H${x0 + dx * w}`; for (let k = 0; k <= 6; k++) d += ` Q${x0 + dx * (w - 6 + (k % 2) * 8)} ${k * 36 + 18} ${x0 + dx * (w - k * 3)} ${k * 36 + 36}`; d += ` Q${x0 + dx * (w * 0.4)} 250 ${x0 + dx * 4} 258 L${x0} 258 Z`; return `<path d="${d}" fill="${col}" filter="url(#${p}layer)"/>`; };
  s += curtain(0, '#7a1626', 46) + curtain(0, '#9e1e30', 38) + curtain(0, '#c22b3c', 28) + curtain(1, '#7a1626', 46) + curtain(1, '#9e1e30', 38) + curtain(1, '#c22b3c', 28);
  s += [['#6a1222', 46], ['#9e1e30', 38], ['#c22b3c', 30]].map(([c, h]) => `<path d="M0 0 H200 V${h} ${Array.from({ length: 8 }, (_, k) => `Q${f(200 - k * 25 - 12.5)} ${h + 14} ${f(200 - (k + 1) * 25)} ${h}`).join(' ')} Z" fill="${c}" filter="url(#${p}layer)"/>`).join('');
  s += `<path d="M0 34 H200" stroke="#e0b44a" stroke-width="2"/>${Array.from({ length: 8 }, (_, k) => `<circle cx="${12.5 + k * 25}" cy="${44}" r="2" fill="#e0b44a"/>`).join('')}`;
  // le public, au premier rang
  s += `<g fill="#0e0812" filter="url(#${p}layer)"><path d="M-10 290 V262 ${Array.from({ length: 9 }, (_, k) => `Q${k * 24 + 2} ${246 + (k % 3) * 3} ${k * 24 + 14} 262`).join(' ')} V290 Z"/></g>`;
  return s;
}

// far west : buttes, saloon, cow-boy à cheval, cactus et vautours
export function FARWEST(p) {
  const r = rng(3777);
  let s = sky(p, '#f7d58a', '#f0a05a', '#d8603e') + `<circle cx="132" cy="150" r="40" fill="#fff0c4" opacity=".95"/>`;
  s += `<g stroke="#5a2a1e" stroke-width="1.1" fill="none">${[[46, 52], [60, 44], [74, 56]].map(([x, y]) => `<path d="M${x - 5} ${y} q2.5 -3 5 0 q2.5 -3 5 0"/>`).join('')}</g>`;
  s += `<g filter="url(#${p}layer)"><path d="M-10 172 V150 H6 L12 118 H58 L64 150 H74 V172 Z" fill="#d98a5c"/><path d="M150 176 L156 138 H186 L192 108 H214 V176 Z" fill="#cf7a52"/></g>`;
  const saguaro = (x, y, h) => { const w = h * 0.09; return `M${f(x - w)} ${f(y)} V${f(y - h + w)} A${f(w)} ${f(w)} 0 0 1 ${f(x + w)} ${f(y - h + w)} V${f(y)} Z M${f(x - w)} ${f(y - h * 0.45)} H${f(x - h * 0.28)} V${f(y - h * 0.8)} A${f(w * 0.8)} ${f(w * 0.8)} 0 0 1 ${f(x - h * 0.28 + w * 1.6)} ${f(y - h * 0.8)} V${f(y - h * 0.45 - w * 1.6)} H${f(x)} Z M${f(x + w)} ${f(y - h * 0.58)} H${f(x + h * 0.26)} V${f(y - h * 0.85)} A${f(w * 0.8)} ${f(w * 0.8)} 0 0 0 ${f(x + h * 0.26 - w * 1.6)} ${f(y - h * 0.85)} V${f(y - h * 0.58 - w * 1.6)} H${f(x)} Z `; };
  const cols = ['#e3955e', '#c9714a', '#a8553c', '#7e3d32', '#542628'];
  cols.forEach((c, i) => {
    const fn = ridge(176 + i * 24, 5 + i * 2, 1.3 + i * 2.1, 0.6);
    let extra = '';
    if (i === 1) extra = saguaro(28, fn(28) + 2, 40) + saguaro(178, fn(178) + 2, 30);
    if (i === 3) extra = saguaro(168, fn(168) + 2, 70);
    s += layer(p, fn, c, extra);
    if (i === 0) { const x = 92, y = fn(x) + 2; s += `<g transform="translate(${x} ${f(y)})" fill="${c}" filter="url(#${p}layer)"><path d="M-22 0 V-22 H-26 V-38 H6 V-22 H2 V0 Z"/><path d="M4 0 V-18 H22 V0 Z"/><path d="M-26 -22 H8 V-19 H-26 Z" fill="#7e3d32"/></g><text x="${x - 10}" y="${f(y - 28)}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="6" fill="#5a2a1e">SALOON</text>`; }
    if (i === 2) { const x = 62, y = fn(x) + 2; s += `<g transform="translate(${x} ${f(y)})" fill="${c}" filter="url(#${p}layer)"><path d="M-16 -30 Q-18 -40 -6 -40 H12 Q16 -40 18 -46 L22 -54 L26 -52 Q30 -46 28 -40 L24 -36 Q22 -32 18 -30 L16 -14 L18 0 H14 L12 -14 L10 -26 H-8 L-10 -14 L-8 0 H-12 L-14 -14 Z M-16 -34 Q-26 -30 -28 -18 Q-22 -26 -16 -28 Z"/><path d="M-2 -40 L-4 -58 Q0 -62 4 -58 L4 -44 Z"/><circle cy="-64" r="4"/><path d="M-9 -66 H9 L7 -68 Q5 -74 0 -74 Q-5 -74 -7 -68 Z"/><path d="M2 -54 L14 -48" stroke="${c}" stroke-width="2.4"/></g>`; }
    if (i === 4) { s += `<g transform="translate(40 ${f(fn(40) + 6)})" fill="none" stroke="#3a1a1a" stroke-width="1.6"><circle r="13"/><circle r="3" fill="#3a1a1a"/>${Array.from({ length: 6 }, (_, k) => `<path d="M0 0 L${f(Math.cos(k * 1.047) * 13)} ${f(Math.sin(k * 1.047) * 13)}"/>`).join('')}</g>`; s += `<g transform="translate(130 ${f(fn(130) - 4)})" stroke="#9a6a3a" stroke-width=".8" fill="none">${Array.from({ length: 10 }, (_, k) => `<circle cx="${f(Math.cos(k) * 3)}" cy="${f(Math.sin(k * 1.7) * 3)}" r="${6 + (k % 3)}"/>`).join('')}</g>`; }
  });
  return card(p, 3777, s, { grain: 0.22 });
}

const FAM = [mer, desert, sousmarin, toits, theatre];
export const PAPIER_COUNT = 5;
export function papierCard(i, p) {
  const r = rng(3001 + i * 71);
  return card(p, 3001 + i, FAM[i % FAM.length](p, r), { grain: 0.22 });
}
