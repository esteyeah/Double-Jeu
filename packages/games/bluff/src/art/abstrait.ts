// @ts-nocheck
/**
 * Style B, « abstrait pictural » : compositions de formes et de matières (marbre, vitrail,
 * aquarelle, champs de couleur…) où se cache presque toujours un petit élément évocateur
 * (une barque, un œil, une silhouette, une clé…) pour accrocher l'imagination.
 */
import { f, rng, bt, smooth, wave, lerpHex, stars, star4, card, pick } from './kit';

const PAL = [
  ['#0f2a2e', '#1f4e4a', '#2f6f63', '#e7d8b8', '#c98b5a', '#e9c46a'],
  ['#0b1030', '#26346e', '#3b2d63', '#c1121f', '#fff3d0', '#c9b6ff'],
  ['#2b1d3a', '#e76f51', '#f4a261', '#e9c46a', '#2a9d8f', '#f6efe0'],
  ['#ece0c6', '#1d3557', '#e63946', '#f1c453', '#457b9d', '#141414'],
  ['#103b3a', '#3fbf9b', '#f28cb1', '#f6d77a', '#8fd3f4', '#fdf6ec'],
  ['#2a1838', '#6f4f80', '#c9849c', '#f6c9b4', '#ffd27a', '#fff3e2'],
  ['#071a2e', '#0f4c75', '#3282b8', '#bbe1fa', '#f6d6a8', '#ff9f68'],
  ['#1b2a1f', '#3a5a40', '#a3b18a', '#dad7cd', '#e09f3e', '#9e2a2b'],
  ['#3a1f1d', '#9e2a2b', '#e09f3e', '#f2cc8f', '#540b0e', '#fff3d6'],
];
const PAPER = ['#ece0c6', '#efe6d2', '#e9dcc3', '#f1e7d0', '#e6d8bd'];

/* Petits éléments évocateurs, dessinés autour de (0,0) */
const ACC = {
  barque: (col) => `<path d="M-12 0 Q0 5 12 0 L9 3 H-9 Z" fill="${col}"/><path d="M0 0 V-14 L8 -2 Z" fill="${col}" opacity=".85"/>`,
  silhouette: (col) => `<g fill="${col}"><circle cy="-15" r="2.8"/><path d="M-3.2 -12 Q0 -13.5 3.2 -12 L3.8 -3 L2.2 -3 L2 0 H0.5 L0 -3 L-0.5 0 H-2 L-2.2 -3 L-3.8 -3 Z"/></g>`,
  oiseau: (col) => `<path d="M-10 0 Q-5 -6 0 -1 Q5 -6 10 0 Q5 -3 0 1 Q-5 -3 -10 0 Z" fill="${col}"/>`,
  cle: (col) => `<g fill="none" stroke="${col}" stroke-width="2"><circle cx="-8" r="4"/><path d="M-4 0 H10 M6 0 V4 M9 0 V3"/></g>`,
  oeil: (col, bg) => `<path d="M-12 0 Q0 -9 12 0 Q0 9 -12 0 Z" fill="${bg}"/><circle r="4.2" fill="${col}"/><circle r="1.8" fill="#111"/>`,
  poisson: (col) => `<ellipse rx="8" ry="4" fill="${col}"/><path d="M7 0 L13 -4 V4 Z" fill="${col}"/><circle cx="-4" cy="-1" r=".9" fill="#111"/>`,
  maison: (col, bg) => `<rect x="-7" y="-9" width="14" height="9" fill="${col}"/><path d="M-9 -9 L0 -17 L9 -9 Z" fill="${col}"/><rect x="-2" y="-6" width="4" height="4" fill="${bg}"/>`,
  echelle: (col) => `<g stroke="${col}" stroke-width="1.3"><path d="M-4 0 V-30 M4 0 V-30"/>${[-5, -11, -17, -23, -29].map((y) => `<path d="M-4 ${y} H4"/>`).join('')}</g>`,
  ballon: (col) => `<ellipse cy="-12" rx="6" ry="7.5" fill="${col}"/><path d="M0 -4 q2 6 -1 12" stroke="${col}" stroke-width=".7" fill="none"/>`,
  croissant: (col) => `<path d="M0 -10 A10 10 0 1 0 7 7 A8 8 0 1 1 0 -10 Z" fill="${col}"/>`,
  arbre: (col) => `<path d="M0 0 V-8" stroke="${col}" stroke-width="2"/><circle cy="-14" r="7" fill="${col}"/>`,
};
const accent = (name, x, y, k, col, bg = '#f6efe0', rot = 0) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(k)})">${ACC[name](col, bg)}</g>`;

/* ───────────── familles ───────────── */
function marbre(p, r, C, i) {
  const rot = bt(r, -30, 30), fx = bt(r, 0.005, 0.01), fy = bt(r, 0.02, 0.035);
  let s = `<defs><filter id="${p}mb" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="turbulence" baseFrequency="${f(fx * 1000) / 1000} ${f(fy * 1000) / 1000}" numOctaves="4" seed="${i + 2}"/><feDisplacementMap in="SourceGraphic" scale="${f(bt(r, 60, 90))}"/></filter><filter id="${p}mb2" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="turbulence" baseFrequency=".02" numOctaves="3" seed="${i + 9}"/><feDisplacementMap in="SourceGraphic" scale="36"/></filter>`;
  const shape = pick(r, ['cercle', 'arche', 'amande']);
  const cx = bt(r, 80, 120), cy = bt(r, 100, 140);
  const clip = shape === 'cercle' ? `<circle cx="${f(cx)}" cy="${f(cy)}" r="52"/>` : shape === 'arche' ? `<path d="M${f(cx - 40)} ${f(cy + 60)} V${f(cy - 20)} A40 40 0 0 1 ${f(cx + 40)} ${f(cy - 20)} V${f(cy + 60)} Z"/>` : `<path d="M${f(cx)} ${f(cy - 70)} Q${f(cx + 60)} ${f(cy)} ${f(cx)} ${f(cy + 70)} Q${f(cx - 60)} ${f(cy)} ${f(cx)} ${f(cy - 70)} Z"/>`;
  s += `<clipPath id="${p}pt">${clip}</clipPath></defs><rect width="200" height="280" fill="${C[0]}"/>`;
  s += `<g filter="url(#${p}mb)" transform="rotate(${f(rot)} 100 140)">${Array.from({ length: 16 }, (_, k) => `<rect x="-80" y="${-80 + k * 28}" width="360" height="${f(bt(r, 8, 26))}" fill="${C[(k * 5 + i) % 6]}"/>`).join('')}</g>`;
  s += `<g filter="url(#${p}mb)" transform="rotate(${f(rot)} 100 140)" stroke="${C[5]}" fill="none" stroke-width="1.2" opacity=".85">${Array.from({ length: 7 }, (_, k) => `<path d="M-60 ${-40 + k * 50} H260"/>`).join('')}</g>`;
  s += `<g filter="url(#${p}b6)" opacity=".6"><g transform="translate(3 6)">${clip.replace('/>', ` fill="#000"/>`)}</g></g>`;
  // dans le portail : une mer au couchant, ou des cercles concentriques
  const inside = r() < 0.55
    ? `<rect width="200" height="280" fill="${C[2]}"/><rect y="${f(cy)}" width="200" height="200" fill="${C[1]}"/><circle cx="${f(cx)}" cy="${f(cy)}" r="18" fill="${C[5]}"/>${Array.from({ length: 8 }, (_, k) => `<path d="M${f(cx - 50)} ${f(cy + 6 + k * 7)} H${f(cx + 50)}" stroke="${C[5]}" stroke-width="1.2" opacity="${f(0.7 - k * 0.07)}" stroke-dasharray="${f(8 + k * 3)} 6"/>`).join('')}${accent('barque', cx - 16, cy + 22, 1.1, C[0])}`
    : `<rect width="200" height="280" fill="${C[4]}"/><g filter="url(#${p}mb2)">${Array.from({ length: 14 }, (_, k) => `<circle cx="${f(cx - 4)}" cy="${f(cy + 8)}" r="${74 - k * 5}" fill="${C[(k + 2) % 6]}"/>`).join('')}</g>`;
  s += `<g clip-path="url(#${p}pt)">${inside}</g><g fill="none" stroke="${C[5]}">${clip.replace('/>', ` stroke-width="2.4"/>`)}</g>`;
  if (shape === 'arche') s += accent('silhouette', cx + 30, cy + 62, 1.2, C[0]);
  const ox = cx < 100 ? bt(r, 140, 170) : bt(r, 30, 60), oy = bt(r, 200, 240);
  s += `<circle cx="${f(ox)}" cy="${f(oy)}" r="15" fill="${C[3]}"/><circle cx="${f(ox)}" cy="${f(oy)}" r="15" fill="url(#${p}dots)" opacity=".15"/><circle cx="${f(200 - ox)}" cy="${f(oy + 18)}" r="5" fill="${C[5]}"/>`;
  s += Array.from({ length: 20 }, () => { const x = bt(r, 10, 190), y = bt(r, 10, 270), k = bt(r, 1.5, 4); return `<path d="M${f(x)} ${f(y)} l${f(k)} ${f(-k * 0.6)} l${f(k * 0.5)} ${f(k)} l${f(-k)} ${f(k * 0.4)} z" fill="${C[5]}" opacity="${f(bt(r, 0.5, 1))}"/>`; }).join('');
  return { s };
}

function kandinsky(p, r, C, i) {
  const ink = '#141414', bg = pick(r, PAPER);
  const cols = C.filter((c) => c !== C[0] && c !== ink);
  let s = `<rect width="200" height="280" fill="${bg}"/><g filter="url(#${p}paint)">`;
  s += `<path d="M0 280 L200 280 L200 ${f(bt(r, 180, 220))} Q120 ${f(bt(r, 200, 240))} 0 ${f(bt(r, 190, 230))} Z" fill="${lerpHex(bg, '#a08a60', 0.2)}" opacity=".7"/><g filter="url(#${p}drop)">`;
  // grand astre à anneaux
  const bx = bt(r, 50, 150), by = bt(r, 60, 130), br = bt(r, 30, 46);
  s += `<circle cx="${f(bx)}" cy="${f(by)}" r="${f(br + 8)}" fill="${pick(r, cols)}" opacity=".45"/>` + [1, 0.7, 0.4, 0.15].map((k, n) => `<circle cx="${f(bx + n * 2)}" cy="${f(by - n * 2)}" r="${f(br * k)}" fill="${n === 3 ? ink : cols[(n + i) % cols.length]}"/>`).join('');
  // triangle et demi-disque
  const tx = 200 - bx + bt(r, -20, 20), ty = bt(r, 40, 120);
  s += `<path d="M${f(tx)} ${f(ty)} L${f(tx + bt(r, 30, 60))} ${f(ty + bt(r, 60, 100))} L${f(tx - bt(r, 20, 50))} ${f(ty + bt(r, 70, 100))} Z" fill="${pick(r, cols)}" opacity=".9"/>`;
  const hx = bt(r, 30, 170), hy = bt(r, 230, 260), hr = bt(r, 22, 34);
  s += `<path d="M${f(hx - hr)} ${f(hy)} A${f(hr)} ${f(hr)} 0 0 1 ${f(hx + hr)} ${f(hy)} Z" fill="${pick(r, cols)}"/>`;
  // damier
  const qx = bt(r, 20, 150), qy = bt(r, 150, 200), n = pick(r, [3, 4]);
  s += `<g transform="translate(${f(qx)} ${f(qy)}) rotate(${f(bt(r, -25, 25))})">${Array.from({ length: n * n }, (_, k) => `<rect x="${(k % n) * 8}" y="${Math.floor(k / n) * 8}" width="8" height="8" fill="${(k + Math.floor(k / n)) % 2 ? ink : '#f6efe0'}"/>`).join('')}</g>`;
  s += `<circle cx="${f(bt(r, 20, 180))}" cy="${f(bt(r, 20, 260))}" r="${f(bt(r, 5, 9))}" fill="${ink}"/><circle cx="${f(bt(r, 20, 180))}" cy="${f(bt(r, 140, 260))}" r="${f(bt(r, 8, 13))}" fill="${pick(r, cols)}"/>`;
  s += `<rect x="${f(bt(r, 100, 160))}" y="${f(bt(r, 200, 250))}" width="${f(bt(r, 30, 50))}" height="9" fill="${pick(r, cols)}" transform="rotate(${f(bt(r, -40, 40))} 140 230)"/>`;
  s += `</g>`;
  // lignes, vague, arcs, points
  s += `<path d="M${f(bt(r, 0, 30))} ${f(bt(r, 240, 270))} L${f(bt(r, 170, 200))} ${f(bt(r, 20, 60))}" stroke="${ink}" stroke-width="2"/><path d="M${f(bt(r, 10, 40))} ${f(bt(r, 10, 40))} L${f(bt(r, 160, 190))} ${f(bt(r, 230, 270))}" stroke="${ink}" stroke-width=".8"/><path d="M0 ${f(bt(r, 130, 160))} H200" stroke="${ink}" stroke-width=".6" opacity=".6"/>`;
  const wy = bt(r, 160, 210);
  s += `<path d="${smooth(Array.from({ length: 7 }, (_, k) => [10 + k * 30, wy + (k % 2 ? -14 : 8)]))}" stroke="${pick(r, cols)}" stroke-width="2.4" fill="none"/>`;
  const ax = bt(r, 100, 140);
  s += [0, 1, 2, 3, 4].map((k) => `<path d="M${f(ax + k * 6)} 272 A${44 - k * 6} ${44 - k * 6} 0 0 1 ${f(ax + 88 - k * 6)} 272" stroke="${k === 4 ? ink : cols[(k + i) % cols.length]}" stroke-width="2" fill="none"/>`).join('');
  const dx = bt(r, 20, 140), dy = bt(r, 10, 60);
  s += Array.from({ length: 16 }, () => `<circle cx="${f(dx + bt(r, 0, 50))}" cy="${f(dy + bt(r, 0, 40))}" r="${f(bt(r, 1, 3))}" fill="${ink}"/>`).join('');
  s += `<path d="M${f(bt(r, 20, 60))} ${f(bt(r, 60, 120))} q10 -14 20 0 t20 0" stroke="${C[1] === ink ? C[2] : C[1]}" stroke-width="1.6" fill="none"/>`;
  s += accent(pick(r, ['oiseau', 'barque', 'cle']), bt(r, 40, 160), bt(r, 20, 60), 1.3, ink, '#f6efe0', bt(r, -20, 20));
  s += `</g>`;
  return { s, paper: true };
}

function flux(p, r, C, i) {
  let s = `<defs><linearGradient id="${p}fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C[0]}"/><stop offset="1" stop-color="${lerpHex(C[0], C[1], 0.6)}"/></linearGradient></defs><rect width="200" height="280" fill="url(#${p}fg)"/>${stars(r, 40, 280, C[5], 0.5)}`;
  const n = 8, tilt = bt(r, -0.5, 0.5);
  let top = null;
  s += `<g filter="url(#${p}paint)">`;
  for (let k = 0; k < n; k++) {
    const y0 = 40 + k * 28, s0 = i * 0.7 + k * 0.4;
    const pts = Array.from({ length: 9 }, (_, j) => [-20 + j * 30, y0 + tilt * (j * 30 - 100) + wave(j * 30, s0, 1.4) * 26]);
    const col = C[1 + ((k + i) % 5)], w = bt(r, 10, 22);
    s += `<path d="${smooth(pts)}" stroke="${lerpHex(col, '#000000', 0.35)}" stroke-width="${f(w + 4)}" fill="none" stroke-linecap="round" opacity=".5"/><path d="${smooth(pts)}" stroke="${col}" stroke-width="${f(w)}" fill="none" stroke-linecap="round"/><path d="${smooth(pts.map(([x, y]) => [x, y - w * 0.3]))}" stroke="#fff" stroke-width="1" fill="none" opacity=".35"/>`;
    if (k === 3) top = [pts[4][0], pts[4][1] - w / 2];
  }
  s += `</g>`;
  s += accent(pick(r, ['barque', 'silhouette', 'ballon']), top[0], top[1] + 1, 1.3, C[0], C[5]);
  s += `<circle cx="${f(bt(r, 30, 170))}" cy="${f(bt(r, 20, 50))}" r="${f(bt(r, 8, 14))}" fill="${C[5]}" filter="url(#${p}glow)"/>`;
  return { s };
}

function nebuleuse(p, r, C, i) {
  let s = `<defs><filter id="${p}nb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter></defs><rect width="200" height="280" fill="${lerpHex(C[0], '#000000', 0.3)}"/>`;
  s += `<g filter="url(#${p}nb)" style="mix-blend-mode:screen">${Array.from({ length: 9 }, (_, k) => `<ellipse cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 20, 260))}" rx="${f(bt(r, 30, 70))}" ry="${f(bt(r, 18, 45))}" fill="${C[1 + (k % 5)]}" opacity="${f(bt(r, 0.35, 0.7))}" transform="rotate(${f(bt(r, -40, 40))} 100 140)"/>`).join('')}</g>`;
  s += `<g filter="url(#${p}paint)" opacity=".5">${Array.from({ length: 5 }, () => `<path d="${smooth(Array.from({ length: 5 }, (_, j) => [bt(r, -10, 210), 20 + j * 60 + bt(r, -20, 20)]))}" stroke="${pick(r, C.slice(3))}" stroke-width="${f(bt(r, 0.6, 2))}" fill="none"/>`).join('')}</g>`;
  s += stars(r, 120, 280, '#ffffff', 0.7) + Array.from({ length: 6 }, () => `<g filter="url(#${p}glow)">${star4(f(bt(r, 10, 190)), f(bt(r, 10, 270)), f(bt(r, 2, 5)), '#fff')}</g>`).join('');
  const px = bt(r, 70, 130), py = bt(r, 150, 210), pr = bt(r, 20, 30);
  s += `<defs><radialGradient id="${p}pl" cx="35%" cy="30%"><stop offset="0" stop-color="${C[5]}"/><stop offset="1" stop-color="${C[1]}"/></radialGradient></defs>`;
  s += `<path d="M${f(px - pr * 1.9)} ${f(py)} A${f(pr * 1.9)} ${f(pr * 0.45)} 0 0 1 ${f(px + pr * 1.9)} ${f(py)}" stroke="${C[4]}" stroke-width="2" fill="none" transform="rotate(-14 ${f(px)} ${f(py)})"/><circle cx="${f(px)}" cy="${f(py)}" r="${f(pr)}" fill="url(#${p}pl)"/><path d="M${f(px - pr * 1.9)} ${f(py)} A${f(pr * 1.9)} ${f(pr * 0.45)} 0 0 0 ${f(px + pr * 1.9)} ${f(py)}" stroke="${C[4]}" stroke-width="2" fill="none" transform="rotate(-14 ${f(px)} ${f(py)})"/>`;
  s += accent(pick(r, ['silhouette', 'maison', 'arbre']), px + bt(r, -6, 6), py - pr + 1.5, 0.9, lerpHex(C[0], '#000000', 0.2), C[5]);
  const cx0 = bt(r, 20, 80), cy0 = bt(r, 30, 80);
  s += `<path d="M${f(cx0)} ${f(cy0)} l60 22" stroke="#fff" stroke-width="1.2" opacity=".6" stroke-linecap="round"/><circle cx="${f(cx0 + 60)}" cy="${f(cy0 + 22)}" r="2" fill="#fff" filter="url(#${p}glow)"/>`;
  return { s };
}

function ondes(p, r, C, i) {
  let s = `<rect width="200" height="280" fill="${C[1]}"/>`;
  const centres = Array.from({ length: 3 }, () => [bt(r, 20, 180), bt(r, 40, 250)]);
  s += `<g filter="url(#${p}paint)">`;
  centres.forEach(([x, y], n) => {
    s += Array.from({ length: 14 }, (_, k) => `<circle cx="${f(x)}" cy="${f(y)}" r="${8 + k * 9}" fill="none" stroke="${C[(n + k) % 2 ? 3 : 2 + (n % 3)]}" stroke-width="${f(3 - k * 0.12)}" opacity="${f(0.75 - k * 0.04)}"/>`).join('');
  });
  s += `</g>`;
  const [dx, dy] = centres[0];
  s += `<path d="M${f(dx)} ${f(dy - 46)} q-5 8 0 12 q5 -4 0 -12 Z" fill="${C[5]}" filter="url(#${p}glow)"/><circle cx="${f(dx)}" cy="${f(dy)}" r="3" fill="${C[5]}"/>`;
  const [lx, ly] = centres[1];
  s += `<g transform="translate(${f(lx + 30)} ${f(ly + 10)}) rotate(${f(bt(r, -30, 30))})"><path d="M-14 0 Q0 -10 14 0 Q0 10 -14 0 Z" fill="${C[4]}"/><path d="M-14 0 H14" stroke="${C[0]}" stroke-width=".8"/></g>`;
  s += accent(pick(r, ['poisson', 'barque', 'oiseau']), centres[2][0], centres[2][1], 1.4, C[0], C[5], bt(r, -20, 20));
  s += Array.from({ length: 12 }, () => `<ellipse cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 0, 280))}" rx="${f(bt(r, 2, 6))}" ry="1" fill="${C[5]}" opacity=".5"/>`).join('');
  return { s };
}

function vitrail(p, r, C, i) {
  // motif caché dans le vitrail
  const motif = ['soleil', 'lune', 'poisson', 'oeil', 'arbre', 'oiseau'][(i * 5) % 6];
  const inside = (x, y) => {
    if (motif === 'soleil') { const d = Math.hypot(x - 100, y - 120); return d < 40 ? 2 : d < 70 && Math.abs(Math.sin(Math.atan2(y - 120, x - 100) * 6)) > 0.6 ? 1 : 0; }
    if (motif === 'lune') return Math.hypot(x - 100, y - 130) < 64 && Math.hypot(x - 134, y - 108) > 52 ? 2 : Math.hypot(x - 150, y - 210) < 10 ? 1 : 0;
    if (motif === 'poisson') { const e = ((x - 90) / 60) ** 2 + ((y - 140) / 34) ** 2 < 1; const t = x > 140 && x < 180 && Math.abs(y - 140) < (x - 140) * 0.9; return e ? (Math.hypot(x - 60, y - 132) < 9 ? 1 : 2) : t ? 2 : 0; }
    if (motif === 'oeil') { const a = Math.abs(y - 140) < 50 * Math.sqrt(Math.max(0, 1 - ((x - 100) / 85) ** 2)); const d = Math.hypot(x - 100, y - 140); return d < 14 ? 3 : d < 34 ? 1 : a ? 2 : 0; }
    if (motif === 'arbre') { const c = Math.hypot(x - 100, y - 104) < 60; const t = Math.abs(x - 100) < 10 && y > 150 && y < 240; return c ? 1 : t ? 2 : 0; }
    // oiseau en vol
    const wingL = y < 140 - (x - 40) * 0.2 && y > 120 - (x - 40) * 0.9 + 0 && x > 40 && x < 100;
    const wingR = y < 140 + (x - 160) * 0.2 && y > 120 + (x - 160) * 0.9 && x > 100 && x < 160;
    const body = ((x - 100) / 16) ** 2 + ((y - 145) / 26) ** 2 < 1;
    return body ? 1 : wingL || wingR ? 2 : 0;
  };
  const lum = (h) => { const v = [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)); return v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11; };
  const L = [...C].sort((a, b) => lum(a) - lum(b));
  const dark = [L[0], lerpHex(L[0], L[1], 0.5), L[1], lerpHex(L[1], L[2], 0.4)];
  const bright = [[L[4], L[5]], [L[3], L[5]], [L[3], L[4]], ['#16121a', L[0]]];
  const nx = 15, ny = 20, W = 200 / (nx - 1), Hh = 280 / (ny - 1);
  const P = [];
  for (let y = 0; y < ny; y++) { P.push([]); for (let x = 0; x < nx; x++) P[y].push([x * W + (x > 0 && x < nx - 1 ? bt(r, -4, 4) : 0), y * Hh + (y > 0 && y < ny - 1 ? bt(r, -4, 4) : 0)]); }
  let s = `<rect width="200" height="280" fill="#111"/><g filter="url(#${p}paint)">`;
  const tri = (a, b, c) => { const cx = (a[0] + b[0] + c[0]) / 3, cy = (a[1] + b[1] + c[1]) / 3, k = inside(cx, cy); const fill = k ? bright[k - 1][Math.floor(r() * 2)] : dark[Math.floor(r() * 4)]; return `<path d="M${f(a[0])} ${f(a[1])} L${f(b[0])} ${f(b[1])} L${f(c[0])} ${f(c[1])} Z" fill="${fill}" stroke="#16121a" stroke-width="1.5" stroke-linejoin="round"/>`; };
  for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    const a = P[y][x], b = P[y][x + 1], c = P[y + 1][x + 1], d = P[y + 1][x];
    s += r() < 0.5 ? tri(a, b, c) + tri(a, c, d) : tri(a, b, d) + tri(b, c, d);
  }
  s += `</g><rect width="200" height="280" fill="url(#${p}lum)"/><defs><radialGradient id="${p}lum" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient></defs>`;
  return { s };
}

function aquarelle(p, r, C, i) {
  const bg = pick(r, PAPER);
  let s = `<defs><filter id="${p}wet" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="4" seed="${i + 4}"/><feDisplacementMap in="SourceGraphic" scale="18"/><feGaussianBlur stdDeviation="1.4"/></filter></defs><rect width="200" height="280" fill="${bg}"/>`;
  const hz = bt(r, 150, 190);
  const wash = (d, col, op) => `<path d="${d}" fill="${col}" opacity="${op}" filter="url(#${p}wet)" style="mix-blend-mode:multiply"/>`;
  s += wash(`M-10 -10 H210 V${f(hz - 30)} Q100 ${f(hz + 10)} -10 ${f(hz - 20)} Z`, C[2], 0.55) + wash(`M-10 ${f(hz - 70)} Q60 ${f(hz - 110)} 120 ${f(hz - 80)} Q170 ${f(hz - 60)} 210 ${f(hz - 90)} V${f(hz - 30)} Q100 ${f(hz - 10)} -10 ${f(hz - 30)} Z`, C[4], 0.5);
  const sx = bt(r, 40, 160);
  s += `<circle cx="${f(sx)}" cy="${f(bt(r, 50, 90))}" r="${f(bt(r, 16, 24))}" fill="${C[5]}" opacity=".9" filter="url(#${p}wet)"/>`;
  s += wash(`${smooth(Array.from({ length: 8 }, (_, k) => [-10 + k * 31, hz - 10 + wave(k * 31, i, 1.5) * 16]))} L214 ${f(hz + 6)} L-10 ${f(hz + 6)} Z`, C[1], 0.75);
  s += wash(`M-10 ${f(hz + 4)} H210 V290 H-10 Z`, C[3], 0.5) + wash(`M-10 ${f(hz + 30)} Q100 ${f(hz + 14)} 210 ${f(hz + 40)} V290 H-10 Z`, C[1], 0.35);
  s += Array.from({ length: 8 }, (_, k) => `<path d="M${f(bt(r, 0, 160))} ${f(hz + 10 + k * 10)} h${f(bt(r, 20, 50))}" stroke="${C[5]}" stroke-width="1.6" opacity=".55" filter="url(#${p}wet)"/>`).join('');
  const el = pick(r, ['barque', 'arbre', 'silhouette', 'oiseau']);
  const ex = 200 - sx + bt(r, -20, 20), ey = el === 'barque' ? hz + 24 : hz - 2;
  s += `<g filter="url(#${p}paint)">${accent(el, ex, ey, 2, lerpHex(C[0], '#000000', 0.2), bg)}</g><g opacity=".25" transform="translate(0 ${f(ey * 2 + 6)}) scale(1 -1)">${accent(el, ex, ey, 2, C[0], bg)}</g>`;
  s += Array.from({ length: 30 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 0, 280))}" r="${f(bt(r, 0.5, 2.2))}" fill="${pick(r, C.slice(1))}" opacity=".6"/>`).join('');
  s += birds(r, bt(r, 40, 140), bt(r, 40, 100), C[0]);
  return { s, paper: true };
}
const birds = (r, x, y, col) => `<g stroke="${col}" stroke-width="1" fill="none" opacity=".7">${Array.from({ length: 4 }, (_, k) => { const bx = x + k * 9 + bt(r, -3, 3), by = y + Math.sin(k * 1.7) * 5; return `<path d="M${f(bx - 3)} ${f(by)} q1.5 -1.5 3 0 q1.5 -1.5 3 0"/>`; }).join('')}</g>`;

function rothko(p, r, C, i) {
  let s = `<defs><filter id="${p}soft" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="3" seed="${i}"/><feDisplacementMap in="SourceGraphic" scale="10"/><feGaussianBlur stdDeviation="2.4"/></filter></defs><rect width="200" height="280" fill="${C[0]}"/>`;
  const n = pick(r, [2, 3]);
  const hs = n === 2 ? [bt(r, 100, 130), 0] : [bt(r, 64, 84), bt(r, 50, 70), 0];
  let y = 16;
  const top = 16, total = 280 - 32 - (n - 1) * 10;
  hs[n - 1] = total - hs.slice(0, n - 1).reduce((a, b) => a + b, 0);
  const cols = [C[1 + ((i + 0) % 5)], C[1 + ((i + 2) % 5)], C[1 + ((i + 4) % 5)]];
  hs.slice(0, n).forEach((h, k) => {
    s += `<rect x="16" y="${f(y)}" width="168" height="${f(h)}" fill="${cols[k]}" filter="url(#${p}soft)" opacity=".95"/><rect x="24" y="${f(y + 8)}" width="152" height="${f(h - 16)}" fill="${lerpHex(cols[k], '#ffffff', 0.12)}" filter="url(#${p}soft)" opacity=".6"/>`;
    y += h + 10;
  });
  // un petit élément perdu dans le champ de couleur
  const el = pick(r, ['porte', 'silhouette', 'fenetre', 'echelle']);
  const ex = bt(r, 50, 150), ey = 280 - 24;
  if (el === 'porte') s += `<rect x="${f(ex - 7)}" y="${f(ey - 22)}" width="14" height="22" fill="${C[5]}" filter="url(#${p}glow)"/><path d="M${f(ex - 7)} ${f(ey)} L${f(ex - 30)} ${f(ey + 12)} H${f(ex + 30)} L${f(ex + 7)} ${f(ey)} Z" fill="${C[5]}" opacity=".2"/>` + accent('silhouette', ex + 16, ey, 0.9, C[0]);
  if (el === 'silhouette') s += accent('silhouette', ex, ey, 1.2, C[0]) + `<circle cx="${f(ex + 5)}" cy="${f(ey - 9)}" r="2.2" fill="${C[5]}" filter="url(#${p}glow)"/>`;
  if (el === 'fenetre') s += `<rect x="${f(ex - 9)}" y="80" width="18" height="24" fill="${C[5]}" filter="url(#${p}glow)"/><path d="M${f(ex)} 80 V104 M${f(ex - 9)} 92 H${f(ex + 9)}" stroke="${C[0]}" stroke-width="1.5"/>`;
  if (el === 'echelle') s += accent('echelle', ex, ey, 2.2, C[0]) + `<g filter="url(#${p}glow)">${star4(ex, ey - 74, 4, C[5])}</g>`;
  return { s };
}

function orbites(p, r, C, i) {
  let s = `<rect width="200" height="280" fill="${C[0]}"/>${stars(r, 70, 280, C[5], 0.6)}`;
  const cx = bt(r, 80, 120), cy = bt(r, 120, 160), tilt = bt(r, -25, 25);
  s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="40" fill="${C[5]}" opacity=".12"/><circle cx="${f(cx)}" cy="${f(cy)}" r="18" fill="${C[5]}" filter="url(#${p}glow)"/><circle cx="${f(cx)}" cy="${f(cy)}" r="18" fill="url(#${p}dots)" opacity=".12"/>`;
  const orb = [];
  for (let k = 0; k < 5; k++) {
    const rx = 34 + k * 20, ry = rx * bt(r, 0.35, 0.55);
    s += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${rx}" ry="${f(ry)}" fill="none" stroke="${C[3]}" stroke-width=".8" stroke-dasharray="${k % 2 ? '2 4' : '0'}" opacity=".6" transform="rotate(${f(tilt)} ${f(cx)} ${f(cy)})"/>`;
    const a = bt(r, 0, Math.PI * 2), tr = (tilt * Math.PI) / 180;
    const px = Math.cos(a) * rx, py = Math.sin(a) * ry;
    orb.push([cx + px * Math.cos(tr) - py * Math.sin(tr), cy + px * Math.sin(tr) + py * Math.cos(tr), bt(r, 4, 11), C[1 + ((k + i) % 5)]]);
  }
  s += `<g filter="url(#${p}paint)">${orb.map(([x, y, rr, col]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="${col}"/><circle cx="${f(x - rr * 0.3)}" cy="${f(y - rr * 0.3)}" r="${f(rr * 0.35)}" fill="#fff" opacity=".3"/>`).join('')}</g>`;
  const big = orb.reduce((a, b) => (b[2] > a[2] ? b : a));
  s += accent(pick(r, ['maison', 'arbre', 'silhouette']), big[0], big[1] - big[2] + 1, 0.55, C[3], C[0]);
  s += `<g filter="url(#${p}b6)" opacity=".35"><path d="M-20 ${f(bt(r, 20, 60))} Q100 ${f(bt(r, 0, 80))} 220 ${f(bt(r, 230, 270))}" stroke="${C[4]}" stroke-width="26" fill="none"/></g>`;
  return { s };
}

function spirale(p, r, C, i) {
  const bg = pick(r, PAPER);
  let s = `<rect width="200" height="280" fill="${bg}"/><g filter="url(#${p}paint)">`;
  // rectangle d'or découpé en carrés (haut, droite, bas, gauche…), arcs en spirale continue
  let x = 14, y = 1, w = 172, h = 278;
  let arcs = '';
  for (let k = 0; k < 10; k++) {
    const d = 'TRBL'[k % 4];
    let sx, sy, side, a0, a1;
    if (d === 'T') { side = w; sx = x; sy = y; y += side; h -= side; a0 = [sx, sy]; a1 = [sx + side, sy + side]; }
    else if (d === 'R') { side = h; sx = x + w - side; sy = y; w -= side; a0 = [sx + side, sy]; a1 = [sx, sy + side]; }
    else if (d === 'B') { side = w; sx = x; sy = y + h - side; h -= side; a0 = [sx + side, sy + side]; a1 = [sx, sy]; }
    else { side = h; sx = x; sy = y; x += side; w -= side; a0 = [sx, sy + side]; a1 = [sx + side, sy]; }
    const col = C[1 + ((k + i) % 5)];
    s += `<rect x="${f(sx)}" y="${f(sy)}" width="${f(side)}" height="${f(side)}" fill="${col}" opacity="${k % 2 ? 0.75 : 0.95}"/><rect x="${f(sx)}" y="${f(sy)}" width="${f(side)}" height="${f(side)}" fill="none" stroke="${bg}" stroke-width="${f(Math.max(0.8, side / 60))}"/>`;
    arcs += `<path d="M${f(a0[0])} ${f(a0[1])} A${f(side)} ${f(side)} 0 0 1 ${f(a1[0])} ${f(a1[1])}" stroke="#141414" stroke-width="${f(Math.max(0.8, side / 70))}" fill="none"/>`;
    if (k === 1) s += Array.from({ length: 5 }, (_, j) => `<path d="M${f(sx + 6)} ${f(sy + 10 + j * side / 6)} q${f(side / 8)} -5 ${f(side / 4)} 0 t${f(side / 4)} 0 t${f(side / 4)} 0" stroke="${bg}" stroke-width="1.4" fill="none" opacity=".8"/>`).join('');
    if (k === 2) s += `<circle cx="${f(sx + side * 0.7)}" cy="${f(sy + side * 0.35)}" r="${f(side * 0.16)}" fill="${C[5] === bg ? C[3] : C[5]}"/>`;
    if (k === 0) s += accent(pick(r, ['oiseau', 'ballon', 'croissant']), sx + side * 0.25, sy + side * 0.3, 1.6, '#141414', bg) + birds(r, sx + side * 0.55, sy + side * 0.2, '#141414');
  }
  s += arcs + `</g>`;
  s += accent(pick(r, ['poisson', 'cle']), x + w / 2, y + h / 2, Math.max(0.35, Math.min(w, h) / 26), '#141414', bg);
  return { s, paper: true };
}

function mosaique(p, r, C, i) {
  const bg = pick(r, PAPER);
  const cols = C.slice(1);
  let s = `<rect width="200" height="280" fill="${bg}"/><g filter="url(#${p}paint)">`;
  const nx = 4, ny = 6, W = 50, H = 280 / 6;
  const special = Math.floor(r() * nx * ny);
  for (let k = 0; k < nx * ny; k++) {
    const x = (k % nx) * W, y = Math.floor(k / nx) * H, a = pick(r, cols), b = pick(r, cols.filter((c) => c !== a));
    s += `<rect x="${x}" y="${f(y)}" width="${W}" height="${f(H)}" fill="${a}"/>`;
    const t = k === special ? 'poisson' : pick(r, ['quart', 'demi', 'rond', 'tri', 'rayures', 'quart2', 'vague']);
    const cx = x + W / 2, cy = y + H / 2, rr = Math.min(W, H) / 2;
    if (t === 'quart') s += `<path d="M${x} ${f(y + H)} V${f(y)} A${W} ${f(H)} 0 0 1 ${x + W} ${f(y + H)} Z" fill="${b}"/>`;
    if (t === 'quart2') s += `<path d="M${x + W} ${f(y)} H${x} A${W} ${f(H)} 0 0 0 ${x + W} ${f(y + H)} Z" fill="${b}"/>`;
    if (t === 'demi') s += `<path d="M${x} ${f(cy)} A${W / 2} ${W / 2} 0 0 1 ${x + W} ${f(cy)} Z" fill="${b}"/>`;
    if (t === 'rond') s += `<circle cx="${cx}" cy="${f(cy)}" r="${f(rr * 0.7)}" fill="${b}"/><circle cx="${cx}" cy="${f(cy)}" r="${f(rr * 0.3)}" fill="${a}"/>`;
    if (t === 'tri') s += `<path d="M${x} ${f(y + H)} L${cx} ${f(y)} L${x + W} ${f(y + H)} Z" fill="${b}"/>`;
    if (t === 'rayures') s += Array.from({ length: 4 }, (_, j) => `<rect x="${x}" y="${f(y + j * H / 4)}" width="${W}" height="${f(H / 8)}" fill="${b}"/>`).join('');
    if (t === 'vague') s += `<path d="M${x} ${f(cy)} q${W / 4} -10 ${W / 2} 0 t${W / 2} 0 V${f(y + H)} H${x} Z" fill="${b}"/>`;
    if (t === 'poisson') s += accent('poisson', cx, cy, 1.5, b === '#141414' ? a : '#141414', '#f6efe0');
  }
  s += `</g>`;
  // un fil rouge traverse la mosaïque
  s += `<path d="${smooth(Array.from({ length: 6 }, (_, k) => [bt(r, 20, 180), k * 56]))}" stroke="${C[0]}" stroke-width="1.6" fill="none" opacity=".8"/>`;
  return { s, paper: true };
}

/* ───────────── nouvelles familles ───────────── */
// tache d'encre symétrique (test de Rorschach) : chacun y voit autre chose
function rorschach(p, r, C, i) {
  const bg = pick(r, PAPER), ink = C[0] === '#ece0c6' ? '#141414' : C[0], red = C[3] === bg ? C[1] : C[3];
  let s = `<defs><filter id="${p}ink" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed="${i + 11}"/><feDisplacementMap in="SourceGraphic" scale="18" xChannelSelector="R" yChannelSelector="G"/></filter></defs><rect width="200" height="280" fill="${bg}"/>`;
  let half = '';
  for (let k = 0; k < 16; k++) { const cy = bt(r, 50, 240), cx = bt(r, 58, 104), rx = bt(r, 8, 30), ry = bt(r, 6, 22); half += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${ink}" transform="rotate(${f(bt(r, -40, 40))} ${f(cx)} ${f(cy)})"/>`; }
  half += `<path d="M100 60 Q70 ${f(bt(r, 80, 120))} ${f(bt(r, 30, 50))} ${f(bt(r, 60, 90))} Q${f(bt(r, 40, 60))} ${f(bt(r, 120, 150))} 100 160 Z" fill="${ink}"/>`;
  for (let k = 0; k < 5; k++) { const cy = bt(r, 90, 220), cx = bt(r, 66, 98); half += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(bt(r, 5, 14))}" ry="${f(bt(r, 4, 10))}" fill="${red}" opacity=".9"/>`; }
  half += Array.from({ length: 14 }, () => `<circle cx="${f(bt(r, 20, 96))}" cy="${f(bt(r, 30, 260))}" r="${f(bt(r, 0.8, 3.2))}" fill="${ink}"/>`).join('');
  s += `<g id="${p}half" filter="url(#${p}ink)">${half}</g><use href="#${p}half" transform="translate(200 0) scale(-1 1)"/>`;
  s += `<path d="M100 20 V264" stroke="${lerpHex(bg, '#000000', 0.12)}" stroke-width=".6" stroke-dasharray="2 3"/>`;
  return { s, paper: true };
}
// carte topographique : courbes de niveau, sentier et croix au trésor
function topographie(p, r, C, i) {
  const bg = lerpHex(pick(r, PAPER), C[3], 0.15), ink = '#3a2a1a';
  let s = `<rect width="200" height="280" fill="${bg}"/>`;
  s += Array.from({ length: 6 }, (_, k) => `<path d="M${k * 40} 0 V280" stroke="${ink}" stroke-width=".4" opacity=".25"/>`).join('') + Array.from({ length: 8 }, (_, k) => `<path d="M0 ${k * 40} H200" stroke="${ink}" stroke-width=".4" opacity=".25"/>`).join('');
  const peaks = Array.from({ length: 3 }, () => [bt(r, 30, 170), bt(r, 40, 240), bt(r, 50, 90)]);
  s += `<g filter="url(#${p}paint)">`;
  peaks.forEach(([px, py, R], pi) => {
    const ph = Array.from({ length: 4 }, () => bt(r, 0, 6.28));
    for (let l = 0; l < 9; l++) {
      const rr = R * (1 - l / 10);
      const pts = Array.from({ length: 24 }, (_, a) => { const t = (a / 24) * Math.PI * 2, m = 1 + 0.18 * Math.sin(t * 2 + ph[0]) + 0.1 * Math.sin(t * 3 + ph[1] + l * 0.2) + 0.06 * Math.sin(t * 5 + ph[2]); return [px + Math.cos(t) * rr * m, py + Math.sin(t) * rr * m * 0.8]; });
      s += `<path d="${smooth(pts, true)}" fill="${lerpHex(C[2], C[4], l / 9)}" fill-opacity="${pi === 0 ? 0.16 : 0.1}" stroke="${lerpHex(C[1], ink, 0.4)}" stroke-width="${l % 4 === 0 ? 1.4 : 0.7}"/>`;
    }
  });
  s += `</g>`;
  const [a, b] = peaks;
  const trail = [[bt(r, 0, 20), 270], [a[0], a[1] + 30], [(a[0] + b[0]) / 2 + 20, (a[1] + b[1]) / 2], [b[0], b[1]]];
  s += `<path d="${smooth(trail)}" stroke="#c1121f" stroke-width="1.8" stroke-dasharray="5 4" fill="none"/><path d="M${f(b[0] - 6)} ${f(b[1] - 6)} l12 12 M${f(b[0] + 6)} ${f(b[1] - 6)} l-12 12" stroke="#c1121f" stroke-width="3" stroke-linecap="round"/>`;
  const rx = 166, ry = 250;
  s += `<g transform="translate(${rx} ${ry})" fill="${ink}"><path d="M0 -16 L3 0 L0 16 L-3 0 Z"/><path d="M-12 0 L0 -2.4 L12 0 L0 2.4 Z" opacity=".6"/><text y="-19" font-size="7" text-anchor="middle" font-family="Georgia,serif">N</text></g>`;
  return { s, paper: true };
}
// ensō : un cercle tracé d'un seul geste de pinceau, avec un petit sujet au centre
function enso(p, r, C, i) {
  const bg = pick(r, PAPER), ink = '#1a1614';
  const cx = 100, cy = bt(r, 120, 140), R = 66, a0 = bt(r, -2.6, -1.6), span = Math.PI * bt(r, 1.7, 1.88);
  let s = `<defs><filter id="${p}dry" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".6 .05" numOctaves="2" seed="${i}"/><feDisplacementMap in="SourceGraphic" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter></defs><rect width="200" height="280" fill="${bg}"/>`;
  let br = '';
  for (let k = 0; k < 60; k++) { const t = k / 59, a = a0 + span * t, w = 14 * Math.sin(Math.PI * Math.min(1, t * 1.6 + 0.1)) * (1 - t * 0.55) + 2; br += `<circle cx="${f(cx + Math.cos(a) * R)}" cy="${f(cy + Math.sin(a) * R)}" r="${f(w / 2)}" fill="${ink}" opacity=".85"/>`; }
  s += `<g filter="url(#${p}dry)">${br}</g>`;
  const subj = i % 2 === 0
    ? `<g transform="translate(${cx} ${f(cy + 4)})"><path d="M-22 0 Q-6 -14 14 -4 Q22 -10 26 -16 Q26 -4 22 2 Q26 8 26 18 Q20 10 14 6 Q-6 16 -22 0 Z" fill="${C[3] === bg ? '#c1121f' : '#d9481e'}"/><path d="M-6 -6 q4 6 0 12 M4 -6 q4 6 0 12" stroke="#f6efe0" stroke-width="2.4" fill="none" opacity=".8"/><circle cx="-14" cy="-2" r="1.4" fill="${ink}"/></g>`
    : `<g transform="translate(${cx} ${f(cy + 26)})"><path d="M-30 0 Q0 6 30 0" stroke="${ink}" stroke-width="1.2" fill="none" opacity=".6"/><path d="M-10 0 Q0 4 10 0 L8 2 H-8 Z" fill="${ink}"/>${accent('silhouette', 2, 0, 0.9, ink)}<path d="M4 -6 L18 -30" stroke="${ink}" stroke-width=".8"/></g>`;
  s += subj + `<rect x="148" y="232" width="18" height="22" rx="2" fill="#b3261e" opacity=".85"/><path d="M152 238 h10 M152 243 h10 M157 236 v14" stroke="${bg}" stroke-width="1.6"/>`;
  s += `<g fill="${ink}" opacity=".75">${Array.from({ length: 3 }, (_, k) => `<path d="M30 ${226 + k * 12} q4 -2 10 0 M34 ${222 + k * 12} v8" stroke="${ink}" stroke-width="1.4" fill="none"/>`).join('')}</g>`;
  return { s, paper: true };
}
// constellation : des étoiles reliées dessinent un objet de tous les jours
const CONST = {
  chat: [[[60, 190], [56, 140], [66, 110], [60, 86], [72, 96], [88, 92], [100, 82], [104, 108], [96, 130], [120, 150], [150, 160], [154, 196], [140, 210], [100, 214], [60, 190]], [[150, 160], [170, 130], [176, 96]]],
  velo: [[[50, 200], [100, 200], [86, 150], [140, 150], [150, 200]], [[86, 150], [80, 134], [96, 134]], [[140, 150], [146, 128], [134, 124]], [[100, 200], [140, 150]], ['o', 50, 200, 30], ['o', 150, 200, 30]],
  theiere: [[[64, 200], [56, 160], [70, 130], [130, 130], [144, 160], [136, 200], [64, 200]], [[144, 160], [176, 130], [184, 120]], [[60, 150], [36, 146], [36, 176], [58, 184]], [[86, 130], [100, 108], [114, 130]]],
  avion: [[[30, 170], [170, 110], [80, 200], [96, 156], [30, 170]], [[96, 156], [170, 110]]],
};
function constellation(p, r, C, i) {
  const bgA = lerpHex(C[0], '#050818', 0.6), bgB = lerpHex(C[1], '#0b1030', 0.4), light = '#fff6dc';
  const name = ['chat', 'velo', 'theiere', 'avion'][Math.floor(i / 3) % 4];
  let s = `<defs><linearGradient id="${p}cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bgA}"/><stop offset="1" stop-color="${bgB}"/></linearGradient></defs><rect width="200" height="280" fill="url(#${p}cg)"/>`;
  s += stars(r, 160, 280, light, 0.8);
  s += `<g stroke="${light}" fill="none" stroke-width=".5" opacity=".18"><circle cx="100" cy="150" r="120"/><circle cx="100" cy="150" r="80"/><path d="M-20 150 H220 M100 0 V290"/>${Array.from({ length: 8 }, (_, k) => `<path d="M100 150 L${f(100 + Math.cos(k * 0.785) * 160)} ${f(150 + Math.sin(k * 0.785) * 160)}"/>`).join('')}</g>`;
  const lines = CONST[name];
  const rings = lines.filter((l) => l[0] === 'o'), polys = lines.filter((l) => l[0] !== 'o');
  s += polys.map((pl) => `<path d="M${pl.map(([x, y]) => `${x} ${y}`).join(' L')}" stroke="${light}" stroke-width=".9" fill="none" opacity=".65"/>`).join('');
  rings.forEach(([, x, y, rr]) => { const pts = Array.from({ length: 8 }, (_, k) => [f(x + Math.cos(k * 0.785) * rr), f(y + Math.sin(k * 0.785) * rr)]); s += `<circle cx="${x}" cy="${y}" r="${rr}" stroke="${light}" stroke-width=".9" fill="none" opacity=".55"/>`; polys.push(pts); });
  const seen = new Set();
  polys.flat().forEach(([x, y]) => { const key = x + ',' + y; if (seen.has(key)) return; seen.add(key); s += `<g filter="url(#${p}glow)">${star4(x, y, bt(r, 2.6, 4.6), light)}</g>`; });
  s += `<text x="100" y="252" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="9" fill="${light}" opacity=".6" letter-spacing="2">${{ chat: 'Felis Domestica', velo: 'Bicycletta Minor', theiere: 'Theiera Borealis', avion: 'Planeur de Papier' }[name]}</text>`;
  return { s };
}
// op art : des lignes qui gonflent comme une sphère, ou deux réseaux de cercles en moiré
function opart(p, r, C, i) {
  const a = '#141414', b = pick(r, PAPER), hot = C[3] === '#ece0c6' ? C[2] : C[3];
  let s = `<rect width="200" height="280" fill="${b}"/>`;
  if (i % 2 === 0) {
    const cx = bt(r, 70, 130), cy = bt(r, 110, 170), R = bt(r, 60, 80);
    const line = (y0) => Array.from({ length: 41 }, (_, k) => { const x = -5 + k * 5.25, d = Math.hypot(x - cx, y0 - cy); const bump = d < R ? Math.sqrt(R * R - d * d) * 0.35 * Math.sign(y0 - cy || 1) : 0; return [x, y0 + bump]; });
    for (let k = 0; k < 28; k++) { const y0 = k * 10.4, y1 = y0 + 5.2; const top = line(y0), bot = line(y1); s += `<path d="M${top.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L')} L${bot.reverse().map(([x, y]) => `${f(x)} ${f(y)}`).join(' L')} Z" fill="${a}"/>`; }
    s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 0.2)}" fill="${hot}" opacity=".9" style="mix-blend-mode:multiply"/>`;
  } else {
    const c1 = [bt(r, 60, 90), bt(r, 100, 130)], c2 = [bt(r, 110, 140), bt(r, 150, 180)];
    s += Array.from({ length: 40 }, (_, k) => `<circle cx="${f(c1[0])}" cy="${f(c1[1])}" r="${4 + k * 5}" fill="none" stroke="${a}" stroke-width="2.2"/>`).join('');
    s += Array.from({ length: 40 }, (_, k) => `<circle cx="${f(c2[0])}" cy="${f(c2[1])}" r="${4 + k * 5}" fill="none" stroke="${hot}" stroke-width="2.2" opacity=".85"/>`).join('');
  }
  return { s, paper: true };
}
// une goutte tombe dans l'eau : couronne d'éclaboussures et ronds dans l'eau
function goutte(p, r, C, i) {
  const top = lerpHex(C[1], '#ffffff', 0.15), deep = C[0] === '#ece0c6' ? C[1] : C[0], hi = '#ffffff';
  let s = `<defs><linearGradient id="${p}gw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${deep}"/></linearGradient></defs><rect width="200" height="280" fill="url(#${p}gw)"/>`;
  const cy = 190;
  s += Array.from({ length: 7 }, (_, k) => `<ellipse cx="100" cy="${cy}" rx="${20 + k * 16}" ry="${f((20 + k * 16) * 0.22)}" fill="none" stroke="${hi}" stroke-width="${f(1.6 - k * 0.18)}" opacity="${f(0.7 - k * 0.09)}"/>`).join('');
  s += `<g filter="url(#${p}paint)"><path d="M78 ${cy} Q80 ${cy - 22} 86 ${cy - 30} Q90 ${cy - 18} 94 ${cy - 34} Q98 ${cy - 16} 104 ${cy - 36} Q108 ${cy - 18} 114 ${cy - 30} Q118 ${cy - 20} 122 ${cy} Q100 ${cy + 6} 78 ${cy} Z" fill="${hi}" opacity=".85"/></g>`;
  s += [[86, cy - 42, 2.4], [104, cy - 50, 3], [116, cy - 44, 2]].map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${hi}"/>`).join('');
  s += `<path d="M100 40 Q108 56 108 64 A8 8 0 0 1 92 64 Q92 56 100 40 Z" fill="${hi}" opacity=".9"/><path d="M97 60 q-2 4 0 7" stroke="${deep}" stroke-width="1" fill="none" opacity=".4"/>`;
  s += `<g transform="translate(${f(bt(r, 30, 60))} 236)">${ACC.poisson(lerpHex(C[4], '#ffffff', 0.1))}</g>`;
  return { s };
}

// un long ruban qui se vrille à travers la carte (endroit / envers)
function ruban(p, r, C, i) {
  const bg = pick(r, PAPER), front = C[3] === bg ? C[2] : C[3], back = lerpHex(C[1], '#000000', 0.15);
  let s = `<rect width="200" height="280" fill="${bg}"/>`;
  s += Array.from({ length: 30 }, (_, k) => `<path d="M0 ${k * 10} H200" stroke="${lerpHex(bg, '#000000', 0.08)}" stroke-width=".5"/>`).join('');
  const N = 120, pts = Array.from({ length: N + 1 }, (_, k) => { const t = k / N; return [100 + Math.sin(t * Math.PI * 2.2 + 0.4) * 62 + Math.sin(t * 9) * 8, -10 + t * 300]; });
  let segs = '', shadow = '';
  for (let k = 0; k < N; k++) {
    const t = k / N, [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const w0 = 22 * Math.cos(t * Math.PI * 5.2), w1 = 22 * Math.cos((t + 1 / N) * Math.PI * 5.2);
    const col = w0 >= 0 ? lerpHex(front, '#ffffff', 0.25 * Math.abs(Math.cos(t * Math.PI * 5.2))) : lerpHex(back, '#000000', 0.2 * (1 - Math.abs(Math.cos(t * Math.PI * 5.2))));
    const quad = `M${f(x0 + nx * w0)} ${f(y0 + ny * w0)} L${f(x1 + nx * w1)} ${f(y1 + ny * w1)} L${f(x1 - nx * w1)} ${f(y1 - ny * w1)} L${f(x0 - nx * w0)} ${f(y0 - ny * w0)} Z`;
    segs += `<path d="${quad}" fill="${col}" stroke="${col}" stroke-width=".6"/>`;
    shadow += `<path d="${quad}" fill="#000"/>`;
  }
  s += `<g opacity=".2" filter="url(#${p}b6)" transform="translate(6 8)">${shadow}</g>${segs}`;
  s += `<g transform="translate(${f(pts[96][0] + 34)} ${f(pts[96][1])})">${ACC.silhouette('#141414')}</g><path d="M${f(pts[96][0] + 36)} ${f(pts[96][1] - 12)} L${f(pts[96][0] + 18)} ${f(pts[96][1] - 4)}" stroke="#141414" stroke-width="1.2"/>`;
  return { s, paper: true };
}

// un seul trait continu dessine deux visages qui se font face
function uneLigne(p, r, C, i) {
  const bg = pick(r, PAPER), ink = '#1a1614';
  let s = `<rect width="200" height="280" fill="${bg}"/>`;
  s += `<g filter="url(#${p}paint)"><path d="M30 70 Q70 40 92 92 Q110 140 70 170 Q40 190 34 150 Q28 110 30 70 Z" fill="${C[3] === bg ? C[2] : C[3]}" opacity=".75"/><path d="M120 140 Q170 110 176 170 Q180 230 130 236 Q100 236 104 196 Q106 160 120 140 Z" fill="${C[1]}" opacity=".55"/></g>`;
  const L = [[20, 250], [40, 214], [52, 186], [50, 160], [42, 140], [44, 112], [56, 84], [76, 70], [88, 78], [90, 92], [86, 102], [96, 118], [88, 122], [92, 128], [86, 132], [91, 138], [84, 150], [72, 156], [70, 176], [86, 196], [100, 200], [114, 196], [130, 176], [128, 156], [116, 150], [109, 138], [114, 132], [108, 128], [112, 122], [104, 118], [114, 102], [110, 92], [112, 78], [124, 70], [144, 84], [156, 112], [158, 140], [150, 160], [148, 186], [160, 214], [180, 250]];
  s += `<path d="${smooth(L)}" stroke="${ink}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M70 98 q5 3 10 0 M120 98 q5 3 10 0" stroke="${ink}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M62 80 q-6 -14 4 -24 M138 80 q6 -14 -4 -24" stroke="${ink}" stroke-width="1.2" fill="none"/>`;
  s += `<path d="M100 40 c-6 -8 -16 -2 -10 6 l10 10 l10 -10 c6 -8 -4 -14 -10 -6 Z" fill="#c1121f" opacity=".85"/>`;
  return { s, paper: true };
}
// motif de vagues japonaises (seigaiha) traversé par une petite barque rouge
function seigaiha(p, r, C, i) {
  const cols = [C[0], C[1], C[2], C[4]].map((c) => c === '#ece0c6' ? C[5] : c);
  let s = `<rect width="200" height="280" fill="${cols[0]}"/>`;
  const R = 14;
  for (let row = 0; row < 36; row++) for (let k = -1; k < 9; k++) {
    const x = k * R * 2 + (row % 2) * R, y = row * R * 0.62 - 6;
    s += [1, 0.75, 0.5, 0.25].map((t, n) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * t)}" fill="${n % 2 ? cols[1] : (n === 0 ? cols[2] : cols[3])}"/>`).join('');
  }
  const bx = bt(r, 60, 140), by = bt(r, 130, 170);
  s += `<g filter="url(#${p}drop)"><path d="M${f(bx - 28)} ${f(by)} Q${f(bx)} ${f(by + 14)} ${f(bx + 28)} ${f(by)} L${f(bx + 22)} ${f(by + 8)} H${f(bx - 22)} Z" fill="#c1121f"/><path d="M${f(bx)} ${f(by - 2)} V${f(by - 40)} L${f(bx + 22)} ${f(by - 8)} Z" fill="#f6efe0"/>${ACC.silhouette('#141414').replace('<g fill', `<g transform="translate(${f(bx - 10)} ${f(by)}) scale(.9)" fill`)}</g>`;
  s += `<g transform="translate(${f(bx + 50)} ${f(by - 70)})"><path d="M-14 0 Q-6 -8 0 -1 Q6 -8 14 0 Q6 -3 0 2 Q-6 -3 -14 0 Z" fill="#f6efe0"/></g>`;
  return { s };
}
// un labyrinthe circulaire : quelqu'un à l'entrée, une lueur au centre
function labyrinthe(p, r, C, i) {
  const bg = lerpHex(C[0], '#000000', 0.2), wall = C[3] === '#ece0c6' ? '#f6efe0' : lerpHex(C[3], '#ffffff', 0.2), cx = 100, cy = 136;
  let s = `<rect width="200" height="280" fill="${bg}"/><circle cx="${cx}" cy="${cy}" r="96" fill="${lerpHex(bg, wall, 0.08)}"/>`;
  const arc = (rr, a0, a1) => { const x0 = cx + Math.cos(a0) * rr, y0 = cy + Math.sin(a0) * rr, x1 = cx + Math.cos(a1) * rr, y1 = cy + Math.sin(a1) * rr; return `M${f(x0)} ${f(y0)} A${rr} ${rr} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${f(x1)} ${f(y1)}`; };
  let d = '';
  for (let k = 0; k < 8; k++) {
    const rr = 14 + k * 11, g = bt(r, 0, Math.PI * 2), gap = 26 / rr;
    d += arc(rr, g + gap, g + Math.PI * 2 - 0.001) + ' ';
    if (k < 7) for (let n = 0; n < 2 + Math.floor(k / 2); n++) { const a = bt(r, 0, Math.PI * 2); d += `M${f(cx + Math.cos(a) * rr)} ${f(cy + Math.sin(a) * rr)} L${f(cx + Math.cos(a) * (rr + 11))} ${f(cy + Math.sin(a) * (rr + 11))} `; }
  }
  s += `<path d="${d}" stroke="${wall}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="5" fill="${C[5]}" filter="url(#${p}glow)"/><g filter="url(#${p}glow)">${star4(cx, cy, 8, '#fff6d0')}</g>`;
  s += `<path d="M${cx} ${cy + 92} L${cx} 262" stroke="${wall}" stroke-width="1" stroke-dasharray="2 3" opacity=".6"/>` + accent('silhouette', cx, 266, 1.3, wall);
  s += `<g transform="translate(${cx + 70} 40)">${ACC.cle(wall)}</g>`;
  return { s };
}

const FAMS = { flux, nebuleuse, vitrail, aquarelle, ondes, rothko, orbites, spirale, mosaique, marbre, kandinsky, rorschach, topographie, enso, constellation, opart, goutte, ruban, uneLigne, seigaiha, labyrinthe };
// liste explicite (famille, graine) : les cartes appréciées gardent leur graine d'origine
const SPEC = [
  ['flux', 0], ['vitrail', 2], ['rorschach', 26], ['uneLigne', 46], ['topographie', 27], ['ondes', 4], ['seigaiha', 47], ['constellation', 28], ['spirale', 7],
  ['enso', 30], ['mosaique', 8], ['opart', 32], ['marbre', 9], ['goutte', 33], ['kandinsky', 10], ['rorschach', 34], ['flux', 11], ['constellation', 35],
  ['vitrail', 13], ['labyrinthe', 48], ['ruban', 40], ['orbites', 17], ['topographie', 38], ['enso', 39], ['nebuleuse', 23], ['aquarelle', 25],
];
export const ABSTRAIT_COUNT = SPEC.length;
export function abstraitCard(n, p) {
  const [name, i] = SPEC[n % SPEC.length];
  const r = rng(5003 + i * 97);
  const C = PAL[(i * 4 + Math.floor(i / 11) * 2) % PAL.length];
  const { s, paper } = FAMS[name](p, r, C, i);
  return card(p, 5003 + i, s, { paper: !!paper, grain: paper ? 0.25 : 0.2 });
}
