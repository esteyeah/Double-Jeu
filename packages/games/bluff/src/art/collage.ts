// @ts-nocheck
/**
 * Style C, « collage surréaliste » : papiers déchirés, trame d'imprimerie, ombres portées.
 * Une silhouette (profil, animal, homme au chapeau…) devient une fenêtre sur un autre monde.
 */
import { f, rng, bt, smooth, wave, lerpHex, stars, star4, card, pick } from './kit';

const CP = [
  { paper: '#e9dcc3', a: '#e0703e', b: '#2a6f73', c: '#c9b48a', d: '#7a2e3a' },
  { paper: '#ece3cf', a: '#d1495b', b: '#1d3557', c: '#e9c46a', d: '#457b9d' },
  { paper: '#e6d8bd', a: '#2a9d8f', b: '#e76f51', c: '#264653', d: '#f4a261' },
  { paper: '#efe6d6', a: '#8e6fb3', b: '#e07a9a', c: '#4aa3c9', d: '#e9c46a' },
  { paper: '#e8dcc8', a: '#c0392b', b: '#2c3e50', c: '#d4a373', d: '#6b8f71' },
  { paper: '#f0e6d0', a: '#ef8354', b: '#4f5d75', c: '#bfa27a', d: '#2d3142' },
  { paper: '#e4d9c2', a: '#6a994e', b: '#bc4749', c: '#f2e8cf', d: '#386641' },
];
const CREAM = '#f6efe0';

/* ───────────── Mondes (remplissent 200 × 280) ───────────── */
function scene(kind, p, r, q = p) {
  const g = (id, a, b, c) => `<defs><linearGradient id="${p}${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>`;
  let s = '';
  if (kind === 'mer') {
    s += g('sg', '#0e1838', '#2c3f7a', '#4b5f9a') + `<rect width="200" height="290" fill="url(#${p}sg)"/>` + stars(r, 60, 180, '#fff6dd');
    s += `<path d="M70 70 A16 16 0 1 0 86 92 A12 12 0 1 1 70 70 Z" fill="#fff1c9" filter="url(#${q}glow)"/>`;
    s += [0, 1, 2, 3, 4].map((i) => `<path d="M0 ${196 + i * 12} q12 -6 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0" stroke="#9fb7e6" stroke-width="1.4" fill="none" opacity="${0.8 - i * 0.13}"/>`).join('');
    s += `<g transform="translate(92 196)"><path d="M-12 0 Q0 6 12 0 Z" fill="#c9a27e"/><path d="M0 -1 V-18 L9 -3 Z" fill="#f1e2c6"/></g><path d="M40 190 L40 150 L46 146 L46 190 Z" fill="#e8dcc0"/><path d="M43 148 L120 120 L120 136 Z" fill="#fff1c9" opacity=".25"/>`;
  } else if (kind === 'foret') {
    s += g('fg', '#1b3a2f', '#3f6e5a', '#a7c4a0') + `<rect width="200" height="290" fill="url(#${p}fg)"/><circle cx="120" cy="80" r="22" fill="#f6e7b0" filter="url(#${q}glow)"/>`;
    ['#5f8a6e', '#3f6e5a', '#24483a', '#13281f'].forEach((col, i) => { let d = ''; for (let k = 0; k < 9; k++) { const x = -10 + k * 26 + bt(r, -8, 8), y = 140 + i * 36, h = bt(r, 40, 70); d += `M${f(x - 12)} ${f(y + 30)} L${f(x)} ${f(y - h)} L${f(x + 12)} ${f(y + 30)} Z `; } s += `<path d="${d}" fill="${col}"/><rect y="${170 + i * 36}" width="200" height="120" fill="${col}"/>`; });
    s += `<g transform="translate(70 214)" fill="#0c1a14"><path d="M-10 0 L-9 -10 Q-9 -14 -3 -14 L6 -14 L9 -21 L8 -27 L10 -27 L12 -21 L14 -27 L15 -22 L13 -18 L15 -16 L12 -14 L9 -13 L8 -9 L9 0 L7 0 L6 -8 L-4 -8 L-5 0 L-7 0 L-7 -7 Z"/></g>`;
    s += Array.from({ length: 14 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 150, 270))}" r="1.2" fill="#e8ff9a" filter="url(#${q}glow)"/>`).join('');
  } else if (kind === 'ville') {
    s += g('vg', '#1a1238', '#5b3a7a', '#e58f8f') + `<rect width="200" height="290" fill="url(#${p}vg)"/>` + stars(r, 40, 120, '#fff') + `<circle cx="140" cy="70" r="20" fill="#ffe2b0"/>`;
    ['#4a2f66', '#2f1d48', '#1a1030'].forEach((col, i) => { let x = -4; while (x < 204) { const w = bt(r, 14, 26), h = bt(r, 50, 110) - i * 18; s += `<rect x="${f(x)}" y="${f(240 + i * 14 - h)}" width="${f(w)}" height="${f(h + 60)}" fill="${col}"/>`; for (let k = 0; k < 6; k++) if (r() < 0.45) s += `<rect x="${f(x + 3 + (k % 2) * (w / 2 - 2))}" y="${f(244 + i * 14 - h + Math.floor(k / 2) * 12)}" width="3" height="4" fill="#ffcf7a"/>`; x += w + 2; } });
  } else if (kind === 'desert') {
    s += g('dg', '#f6a46b', '#f8c98a', '#fde6c4') + `<rect width="200" height="290" fill="url(#${p}dg)"/><circle cx="96" cy="110" r="34" fill="#fff3d6"/><circle cx="96" cy="110" r="34" fill="#e76f51" opacity=".35"/>`;
    s += `<path d="M110 190 L140 140 L170 190 Z" fill="#c97b4a"/><path d="M140 140 L170 190 H150 Z" fill="#000" opacity=".15"/>`;
    ['#e9a86a', '#d98c5a', '#b5653f'].forEach((col, i) => { const pts = Array.from({ length: 9 }, (_, k) => [-10 + k * 28, 186 + i * 28 + wave(k * 28, i * 2 + 1) * 12]); s += `<path d="${smooth(pts)} L214 290 L-10 290 Z" fill="${col}"/>`; });
    s += Array.from({ length: 4 }, (_, k) => `<g transform="translate(${40 + k * 16} ${212 - k * 2})" fill="#5a2e1e"><path d="M-6 0 V-6 Q-6 -10 -2 -10 Q0 -14 3 -10 L6 -12 L7 -9 L5 -7 V0 H3 V-5 H-4 V0 Z"/></g>`).join('');
  } else if (kind === 'sousmarin') {
    s += g('ug', '#0f4c75', '#0b3554', '#06192b') + `<rect width="200" height="290" fill="url(#${p}ug)"/>`;
    s += `<g opacity=".25" filter="url(#${q}b2)">${Array.from({ length: 5 }, (_, k) => `<path d="M${30 + k * 36} 0 L${10 + k * 40} 290 L${30 + k * 40} 290 Z" fill="#bbe1fa"/>`).join('')}</g>`;
    s += Array.from({ length: 7 }, () => { const x = bt(r, 0, 200); return `<path d="M${f(x)} 290 q-8 -30 0 -60 q8 -30 -2 -70" stroke="#2a9d8f" stroke-width="${f(bt(r, 3, 6))}" fill="none" stroke-linecap="round"/>`; }).join('');
    s += Array.from({ length: 9 }, () => { const col = pick(r, ['#f4a261', '#e76f51', '#e9c46a', '#ff9ecf']); return `<g transform="translate(${f(bt(r, 10, 190))} ${f(bt(r, 40, 240))}) scale(${f(bt(r, 0.6, 1.3))})"><ellipse rx="7" ry="3.6" fill="${col}"/><path d="M6 0 L11 -4 V4 Z" fill="${col}"/></g>`; }).join('');
    s += Array.from({ length: 20 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 0, 280))}" r="${f(bt(r, 1, 3))}" fill="none" stroke="#bbe1fa" stroke-width=".7" opacity=".7"/>`).join('');
    s += `<path d="M0 260 Q50 240 100 256 T200 250 V290 H0 Z" fill="#e9c46a" opacity=".8"/>`;
  } else if (kind === 'montagne') {
    s += g('mg', '#7fa7d1', '#c9dcef', '#f2ecdf') + `<rect width="200" height="290" fill="url(#${p}mg)"/><circle cx="60" cy="80" r="18" fill="#fff8e1"/>`;
    s += `<path d="M-10 200 L50 100 L80 150 L120 70 L170 160 L210 120 V290 H-10 Z" fill="#6b7fa0"/><path d="M50 100 L62 120 L54 118 L46 126 L40 116 Z M120 70 L134 96 L124 92 L114 104 L108 92 Z" fill="#fff"/><path d="M-10 230 Q60 200 120 226 T210 214 V290 H-10 Z" fill="#3f5a7a"/><path d="M-10 260 Q80 240 210 258 V290 H-10 Z" fill="#24364f"/>`;
    s += `<g stroke="#24364f" stroke-width="1" fill="none">${[[70, 60], [80, 54], [90, 62]].map(([x, y]) => `<path d="M${x - 4} ${y} q2 -2 4 0 q2 -2 4 0"/>`).join('')}</g>`;
  } else {
    // ciel de nuages au couchant
    s += g('cg', '#f28c6b', '#f6b98a', '#fde2c4') + `<rect width="200" height="290" fill="url(#${p}cg)"/><circle cx="100" cy="170" r="30" fill="#fff3d6"/>`;
    s += Array.from({ length: 9 }, (_, k) => `<ellipse cx="${f(bt(r, -10, 210))}" cy="${f(60 + k * 24)}" rx="${f(bt(r, 30, 60))}" ry="${f(bt(r, 8, 14))}" fill="${pick(r, ['#fff4e6', '#f9d3c0', '#f3b6a6'])}"/>`).join('');
    s += Array.from({ length: 3 }, () => { const x = bt(r, 30, 170), y = bt(r, 60, 200), col = pick(r, ['#e63946', '#2a9d8f', '#e9c46a']); return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="6" ry="7.5" fill="${col}"/><path d="M${f(x)} ${f(y + 7.5)} q2 6 -1 12" stroke="#5a3a2a" stroke-width=".5" fill="none"/>`; }).join('');
  }
  return s;
}
const SCENES = ['mer', 'foret', 'ville', 'desert', 'sousmarin', 'montagne', 'ciel'];

/* ───────────── Silhouettes ───────────── */
const PROFILE = 'M38 290 C36 236 20 172 32 130 C44 82 90 60 122 80 C131 87 134 100 132 111 L147 129 Q142 135 135 136 L138 143 Q135 147 134 150 L136 157 Q134 169 125 173 C117 177 109 183 111 201 C113 232 119 258 121 290 Z';
const PROFILE2 = 'M48 290 C46 250 30 200 34 160 C30 130 40 100 60 86 C58 66 72 50 92 52 C110 46 128 58 132 76 C140 90 142 104 140 116 L154 136 Q150 142 142 142 L144 150 Q141 154 140 156 L142 163 Q140 176 130 178 C120 182 114 190 116 206 C118 236 124 262 126 290 Z';
const ANIMAL = {
  baleine: 'M8 160 Q16 96 92 90 Q152 86 176 116 Q186 98 198 82 Q196 108 190 126 Q198 142 186 146 Q172 140 168 144 Q150 192 90 196 Q26 200 8 160 Z',
  chat: 'M48 280 Q30 236 44 186 Q52 156 68 140 L58 92 L86 116 Q100 112 114 116 L142 92 L132 140 Q152 164 152 204 Q156 246 138 280 Z M138 270 Q176 262 178 220 Q180 196 166 186 Q176 206 168 226 Q160 252 136 254 Z',
  oiseau: 'M14 170 Q56 112 110 122 Q138 88 162 94 Q178 98 186 112 L200 118 L184 124 Q180 154 150 176 Q118 202 68 196 Q56 218 32 230 Q38 204 46 190 Q24 186 14 170 Z',
  poisson: 'M10 150 Q60 70 132 110 L192 72 Q180 146 192 214 L132 176 Q60 222 10 150 Z',
};

/* ───────────── Décor commun du collage ───────────── */
const halftone = (p, inner, op = 0.2) => `${inner}${inner.replace(/fill="[^"]*"/, `fill="url(#${p}dots)" opacity="${op}"`)}`;
const paperBirds = (p, r, n, col) => `<g fill="${col}" filter="url(#${p}drop)">${Array.from({ length: n }, (_, i) => { const x = bt(r, 14, 186), y = bt(r, 14, 120), d = r() < 0.5 ? 1 : -1; return `<path d="M${f(x)} ${f(y)} l${10 * d} -4 l${-3 * d} 4 l${3 * d} 4 z"/>`; }).join('')}</g>`;
const label = (p, x, y, rot) => `<g transform="rotate(${f(rot)} ${f(x + 17)} ${f(y + 12)})"><g filter="url(#${p}torn)"><rect x="${f(x)}" y="${f(y)}" width="34" height="24" fill="${CREAM}"/></g><path d="M${f(x + 6)} ${f(y + 8)} h20 M${f(x + 6)} ${f(y + 13)} h14 M${f(x + 6)} ${f(y + 18)} h18" stroke="#8a7a62" stroke-width="1"/></g>`;
const thread = (pts) => `<path d="${smooth(pts)}" stroke="#b5303a" stroke-width="1" fill="none"/>`;
const tornCircle = (p, x, y, rr, col) => `<g filter="url(#${p}torn)">${halftone(p, `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="${col}"/>`, 0.22)}</g>`;
const tornBand = (p, y, h, col, rot) => `<g filter="url(#${p}torn)"><rect x="-20" y="${f(y)}" width="240" height="${f(h)}" fill="${col}" transform="rotate(${f(rot)} 100 ${f(y + h / 2)})"/></g>`;

/* ───────────── familles ───────────── */
function profil(p, r, K, i) {
  const path = i % 2 ? PROFILE2 : PROFILE, mirror = i >= 2;
  const tr = mirror ? 'translate(200 0) scale(-1 1)' : '';
  const sc = ['desert', 'foret', 'ville', 'montagne'][i % 4];
  let s = `<defs><clipPath id="${p}h"><path d="${path}" transform="${tr}"/></clipPath></defs><rect width="200" height="280" fill="${K.paper}"/>`;
  s += tornCircle(p, mirror ? 72 : 128, bt(r, 80, 100), 62, K.a);
  s += tornBand(p, 196, 44, K.b, -7) + tornBand(p, 236, 14, K.c, 4);
  s += `<g filter="url(#${p}torn)"><path d="${path}" fill="${CREAM}" transform="${tr} translate(-2 -2) scale(1.02)"/></g>`;
  s += `<g clip-path="url(#${p}h)">${scene(sc, p, r)}</g>`;
  const ex = mirror ? 200 - 92 : 92;
  s += thread([[ex, 58], [ex + (mirror ? 14 : -14), 40], [ex + (mirror ? 30 : -30), 20], [ex + (mirror ? 50 : -50), -4]]);
  s += `<g filter="url(#${p}drop)">${[0, 1, 2].map((k) => { const x = ex + (mirror ? -1 : 1) * (k * 20 - 6), y = 46 - k * 14, col = k ? K.d : K.a; return `<g transform="translate(${f(x)} ${f(y)}) rotate(${mirror ? 210 : -30}) scale(${f(1 - k * 0.25)})"><ellipse rx="15" ry="6.5" fill="${col}"/><path d="M13 0 L24 -8 V8 Z" fill="${lerpHex(col, '#000000', 0.2)}"/><circle cx="-8" cy="-1.5" r="1.4" fill="#141414"/></g>`; }).join('')}</g>`;
  s += paperBirds(p, r, 3, CREAM) + label(p, mirror ? 18 : 150, 238, mirror ? -8 : 8);
  return s;
}

function animal(p, r, K, i) {
  const names = ['chat', 'baleine', 'poisson', 'oiseau'], nm = names[i % names.length], path = ANIMAL[nm];
  const sc = { baleine: ['ville', 'foret', 'montagne'], chat: ['mer', 'ville', 'ciel'], oiseau: ['desert', 'mer', 'ciel'], poisson: ['ciel', 'montagne', 'desert'] }[nm][i % 3];
  let s = `<defs><clipPath id="${p}an"><path d="${path}"/></clipPath></defs><rect width="200" height="280" fill="${K.paper}"/>`;
  s += tornBand(p, 20, 60, K.c, -4) + tornCircle(p, bt(r, 40, 160), bt(r, 40, 70), 26, K.a);
  s += tornBand(p, 214, 70, K.b, 5);
  s += `<g filter="url(#${p}drop)"><g filter="url(#${p}torn)"><path d="${path}" fill="${CREAM}" transform="translate(-3 -3) scale(1.03)"/></g></g>`;
  s += `<g clip-path="url(#${p}an)">${scene(sc, p, r)}</g>`;
  if (nm === 'baleine') s += `<circle cx="48" cy="140" r="4" fill="#141414"/><path d="M150 84 q-6 -20 4 -34 M156 84 q4 -22 18 -30" stroke="${K.d}" stroke-width="2" fill="none"/>`;
  if (nm === 'poisson') s += `<circle cx="46" cy="140" r="5" fill="${CREAM}"/><circle cx="46" cy="140" r="2.4" fill="#141414"/>`;
  if (nm === 'oiseau') s += `<circle cx="160" cy="108" r="3" fill="#141414"/>`;
  if (nm === 'chat') s += `<path d="M80 150 q6 -4 12 0 M108 150 q6 -4 12 0" stroke="#141414" stroke-width="2" fill="none"/>`;
  // l'animal est tenu par un fil, ou suivi par un petit personnage
  const fx = bt(r, 30, 170);
  s += r() < 0.5 ? thread([[fx, 280], [fx + 10, 250], [100, 230], [100, 200]]) + `<g transform="translate(${f(fx)} 272)" fill="#2b2238"><circle cy="-15" r="3"/><path d="M-4 -12 H4 L5 0 H-5 Z"/></g>` : paperBirds(p, r, 4, K.d);
  s += label(p, bt(r, 10, 150), bt(r, 236, 248), bt(r, -10, 10));
  return s;
}

function mainFil(p, r, K, i) {
  let s = `<rect width="200" height="280" fill="${lerpHex(K.b, '#0b1d2a', 0.3)}"/>`;
  s += `<g filter="url(#${p}torn)"><path d="M-10 0 H210 V60 Q150 40 100 70 Q40 96 -10 70 Z" fill="${lerpHex(K.b, '#000000', 0.25)}"/></g>`;
  s += Array.from({ length: 16 }, () => { const x = bt(r, 8, 192), y = bt(r, 8, 170); return `<path d="M${f(x - 2.5)} ${f(y)} h5 M${f(x)} ${f(y - 2.5)} v5" stroke="${K.d}" stroke-width="1.2"/>`; }).join('');
  const obj = ['cerfvolant', 'ballon', 'nuage', 'poisson'][i % 4];
  const ox = bt(r, 70, 130), oy = bt(r, 56, 84);
  if (obj === 'lune') s += `<defs><clipPath id="${p}mo"><circle cx="${f(ox)}" cy="${f(oy)}" r="34"/></clipPath></defs><g filter="url(#${p}torn)"><circle cx="${f(ox)}" cy="${f(oy)}" r="34" fill="#f3e6c8"/></g><g clip-path="url(#${p}mo)"><circle cx="${f(ox + 20)}" cy="${f(oy - 8)}" r="34" fill="url(#${p}dots)" opacity=".35"/></g><circle cx="${f(ox - 12)}" cy="${f(oy - 10)}" r="5" fill="#d9c6a0"/><circle cx="${f(ox + 6)}" cy="${f(oy + 14)}" r="3.5" fill="#d9c6a0"/>`;
  if (obj === 'ballon') s += `<g filter="url(#${p}torn)">${halftone(p, `<ellipse cx="${f(ox)}" cy="${f(oy)}" rx="28" ry="34" fill="${K.a}"/>`)}</g><path d="M${f(ox - 4)} ${f(oy + 34)} h8 l-4 -5 z" fill="${K.a}"/>`;
  if (obj === 'poisson') s += `<g filter="url(#${p}torn)" transform="translate(${f(ox)} ${f(oy)}) rotate(-20)">${halftone(p, `<path d="M-40 0 Q-10 -26 26 -4 L42 -18 V18 L26 4 Q-10 26 -40 0 Z" fill="${K.d}"/>`)}</g><circle cx="${f(ox - 22)}" cy="${f(oy + 6)}" r="3" fill="#141414"/>`;
  if (obj === 'nuage') s += `<g filter="url(#${p}torn)"><path d="M${f(ox - 40)} ${f(oy + 10)} Q${f(ox - 44)} ${f(oy - 10)} ${f(ox - 22)} ${f(oy - 12)} Q${f(ox - 14)} ${f(oy - 34)} ${f(ox + 6)} ${f(oy - 22)} Q${f(ox + 26)} ${f(oy - 34)} ${f(ox + 34)} ${f(oy - 8)} Q${f(ox + 48)} ${f(oy - 4)} ${f(ox + 40)} ${f(oy + 10)} Z" fill="${CREAM}"/></g>` + Array.from({ length: 9 }, (_, k) => `<path d="M${f(ox - 30 + k * 8)} ${f(oy + 16)} l-3 ${f(bt(r, 8, 20))}" stroke="#9fb7e6" stroke-width="1.4"/>`).join('');
  if (obj === 'cerfvolant') s += `<g filter="url(#${p}torn)">${halftone(p, `<path d="M${f(ox)} ${f(oy - 36)} L${f(ox + 26)} ${f(oy)} L${f(ox)} ${f(oy + 34)} L${f(ox - 26)} ${f(oy)} Z" fill="${K.a}"/>`)}</g><path d="M${f(ox)} ${f(oy + 34)} q10 14 -4 26 q-12 12 4 24" stroke="${K.d}" stroke-width="2" fill="none"/>`;
  const hx = ox < 100 ? bt(r, 130, 160) : bt(r, 40, 70), dir = hx > 100 ? 1 : -1;
  s += thread([[ox, oy + 36], [ox + (hx - ox) * 0.3 + 10, oy + 80], [hx - dir * 6, 160], [hx + dir * 4, 205]]);
  s += `<g filter="url(#${p}drop)">${Array.from({ length: 7 }, (_, k) => `<rect x="${f(ox < 100 ? 30 + k * 9 : 160 - k * 9)}" y="${168 - k * 11}" width="12" height="5" fill="${K.d}"/>`).join('')}</g>`;
  [[K.a, 210, 0.9], [lerpHex(K.a, K.b, 0.4), 226, 1], [lerpHex(K.b, '#2a1520', 0.4), 246, 1.1]].forEach(([c, y, k], li) => {
    let d = ''; let x = -6 + li * 7;
    while (x < 206) { const w = bt(r, 18, 30) * k, h = bt(r, 20, 50) * k; d += `M${f(x)} 290 V${f(y - h)} H${f(x + w)} V290 Z `; x += w - 1; }
    s += `<g filter="url(#${p}drop)"><g filter="url(#${p}torn)"><path d="${d}" fill="${c}"/></g>`;
    for (let n = 0; n < 9; n++) { const ax = bt(r, 0, 196), ay = bt(r, y - 26 * k, y + 10); s += `<path d="M${f(ax)} ${f(ay + 10)} V${f(ay + 3)} a3 3 0 0 1 6 0 V${f(ay + 10)} Z" fill="#2a1520" opacity=".75"/>`; }
    s += `</g>`;
  });
  s += `<g filter="url(#${p}drop)"><g filter="url(#${p}torn)" transform="translate(${f(hx)} 0) scale(${dir} 1)"><path d="M-12 290 L-16 246 Q-18 232 -12 226 L-22 214 Q-26 208 -20 207 L-8 218 L-6 206 Q-4 200 0 205 L0 222 Q8 230 6 246 L8 290 Z" fill="#f0d2b4"/></g></g>`;
  s += paperBirds(p, r, 4, '#f3e6c8');
  return s;
}

function teteObjet(p, r, K, i) {
  const obj = ['pomme', 'cage', 'fenetre', 'ampoule'][i % 4];
  let s = `<rect width="200" height="280" fill="${K.paper}"/>`;
  // ciel de papier déchiré, horizon, mer
  s += `<g filter="url(#${p}torn)"><rect x="12" y="14" width="176" height="200" fill="${lerpHex(K.d, '#9fc3e0', 0.5)}"/></g>`;
  s += Array.from({ length: 5 }, () => `<g filter="url(#${p}torn)"><ellipse cx="${f(bt(r, 20, 180))}" cy="${f(bt(r, 30, 150))}" rx="${f(bt(r, 14, 26))}" ry="${f(bt(r, 6, 10))}" fill="${CREAM}"/></g>`).join('');
  s += `<g filter="url(#${p}torn)"><rect x="12" y="168" width="176" height="46" fill="${lerpHex(K.b, '#1d3557', 0.4)}"/></g>${[0, 1, 2].map((k) => `<path d="M14 ${180 + k * 10} q10 -4 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="${CREAM}" stroke-width="1" fill="none" opacity=".5"/>`).join('')}`;
  // le personnage au chapeau
  const coat = lerpHex('#2b2b33', K.b, 0.2);
  s += `<g filter="url(#${p}drop)"><g filter="url(#${p}torn)"><path d="M54 280 L58 208 Q60 176 86 168 L94 160 H106 L114 168 Q140 176 142 208 L146 280 Z" fill="${coat}"/></g><path d="M93 162 L100 190 L107 162 Z" fill="${CREAM}"/><path d="M98 166 L100 188 L102 166 Z" fill="${K.a}"/><path d="M100 196 V280" stroke="#000" stroke-width="1" opacity=".3"/></g>`;
  const hy = 126;
  if (obj === 'pomme') s += `<g filter="url(#${p}drop)"><g filter="url(#${p}torn)">${halftone(p, `<path d="M100 ${hy - 26} Q126 ${hy - 40} 134 ${hy - 6} Q136 ${hy + 26} 100 ${hy + 30} Q64 ${hy + 26} 66 ${hy - 6} Q74 ${hy - 40} 100 ${hy - 26} Z" fill="${K.d === '#386641' ? '#6a994e' : '#7fb069'}"/>`)}</g><path d="M100 ${hy - 26} Q104 ${hy - 38} 110 ${hy - 42}" stroke="#5a3a24" stroke-width="2.4" fill="none"/><path d="M106 ${hy - 36} Q120 ${hy - 46} 126 ${hy - 34} Q114 ${hy - 28} 106 ${hy - 36} Z" fill="#386641"/></g>`;
  if (obj === 'nuage') s += `<g filter="url(#${p}drop)"><g filter="url(#${p}torn)"><path d="M62 ${hy + 16} Q56 ${hy - 4} 76 ${hy - 8} Q78 ${hy - 32} 100 ${hy - 30} Q122 ${hy - 40} 128 ${hy - 12} Q146 ${hy - 6} 138 ${hy + 16} Z" fill="${CREAM}"/></g></g>${Array.from({ length: 6 }, (_, k) => `<path d="M${74 + k * 11} ${hy + 22} l-2 12" stroke="#9fb7e6" stroke-width="1.4"/>`).join('')}`;
  if (obj === 'lune') s += `<g filter="url(#${p}drop)"><g filter="url(#${p}torn)">${halftone(p, `<circle cx="100" cy="${hy}" r="30" fill="#f3e6c8"/>`, 0.3)}</g><circle cx="90" cy="${hy - 8}" r="5" fill="#d9c6a0"/><circle cx="110" cy="${hy + 10}" r="4" fill="#d9c6a0"/><circle cx="108" cy="${hy - 14}" r="2.5" fill="#d9c6a0"/></g>`;
  if (obj === 'cage') s += `<g filter="url(#${p}drop)" stroke="#c9a24a" fill="none" stroke-width="1.6"><path d="M74 ${hy + 28} V${hy - 6} Q74 ${hy - 36} 100 ${hy - 38} Q126 ${hy - 36} 126 ${hy - 6} V${hy + 28}"/>${[82, 91, 100, 109, 118].map((x) => `<path d="M${x} ${hy + 28} V${hy - 6} Q${x} ${hy - 30} 100 ${hy - 38}"/>`).join('')}<path d="M72 ${hy + 28} H128" stroke-width="3"/></g><g transform="translate(100 ${hy + 8})"><ellipse rx="8" ry="5" fill="${K.a}"/><circle cx="6" cy="-4" r="3.4" fill="${K.a}"/><path d="M9 -4 l4 1 l-4 1 z" fill="#e9c46a"/></g>`;
  if (obj === 'ampoule') s += `<g filter="url(#${p}glow)"><path d="M100 ${hy - 34} Q128 ${hy - 34} 128 ${hy - 6} Q128 ${hy + 8} 112 ${hy + 18} V${hy + 26} H88 V${hy + 18} Q72 ${hy + 8} 72 ${hy - 6} Q72 ${hy - 34} 100 ${hy - 34} Z" fill="#fff1b0"/></g><path d="M92 ${hy + 8} L96 ${hy - 10} L100 ${hy + 4} L104 ${hy - 10} L108 ${hy + 8}" stroke="#c98b2a" stroke-width="1.2" fill="none"/><rect x="88" y="${hy + 26}" width="24" height="10" fill="#8a8a8a"/><path d="M88 ${hy + 30} H112 M88 ${hy + 34} H112" stroke="#555" stroke-width="1"/>`;
  if (obj === 'fenetre') s += `<defs><clipPath id="${p}fw"><rect x="72" y="${hy - 32}" width="56" height="62"/></clipPath></defs><g filter="url(#${p}drop)"><g clip-path="url(#${p}fw)"><rect x="60" y="${hy - 40}" width="80" height="80" fill="#0e1838"/>${stars(r, 30, 280, '#fff')}<path d="M110 ${hy - 20} A10 10 0 1 0 118 ${hy - 6} A8 8 0 1 1 110 ${hy - 20} Z" fill="#fff1c9"/></g><rect x="72" y="${hy - 32}" width="56" height="62" fill="none" stroke="${CREAM}" stroke-width="4"/><path d="M100 ${hy - 32} V${hy + 30} M72 ${hy} H128" stroke="${CREAM}" stroke-width="2.4"/></g>`;
  if (obj === 'bocal') s += `<g filter="url(#${p}drop)"><circle cx="100" cy="${hy}" r="32" fill="#cfefff" opacity=".55"/><path d="M68 ${hy + 4} Q100 ${hy - 4} 132 ${hy + 4} Q130 ${hy + 30} 100 ${hy + 32} Q70 ${hy + 30} 68 ${hy + 4} Z" fill="#3a8fc4" opacity=".85"/><g transform="translate(96 ${hy + 14})"><ellipse rx="8" ry="4.5" fill="#ff8c1a"/><path d="M7 0 l6 -4 v8z" fill="#ff8c1a"/></g><circle cx="100" cy="${hy}" r="32" fill="none" stroke="#f2fbff" stroke-width="1.6"/><path d="M78 ${hy - 14} Q82 ${hy - 24} 92 ${hy - 26}" stroke="#fff" stroke-width="2.4" fill="none" opacity=".7"/></g>`;
  // chapeau melon, posé au-dessus
  if (obj !== 'cage' && obj !== 'nuage') s += `<g filter="url(#${p}drop)" transform="translate(0 ${obj === 'pomme' ? -16 : -6})"><ellipse cx="100" cy="${hy - 34}" rx="26" ry="5" fill="#1a1a1f"/><path d="M80 ${hy - 34} Q80 ${hy - 62} 100 ${hy - 62} Q120 ${hy - 62} 120 ${hy - 34} Z" fill="#1a1a1f"/><path d="M80 ${hy - 40} H120" stroke="${K.a}" stroke-width="3"/></g>`;
  s += paperBirds(p, r, 3, CREAM) + label(p, bt(r, 14, 30), 244, -6);
  return s;
}

function dechirure(p, r, K, i) {
  const sc = ['sousmarin', 'desert', 'foret', 'ciel'][i % 4];
  let s = `<rect width="200" height="280" fill="${K.paper}"/>`;
  // papier peint
  const motif = i % 2 ? Array.from({ length: 12 }, (_, k) => `<path d="M${(k % 4) * 54 + 12} ${Math.floor(k / 4) * 96 + 20} q6 -10 12 0 q-6 10 -12 0" fill="${K.c}" opacity=".6"/>`).join('') : Array.from({ length: 10 }, (_, k) => `<rect x="${k * 20}" y="0" width="8" height="280" fill="${K.c}" opacity=".35"/>`).join('');
  s += motif + `<rect y="236" width="200" height="44" fill="${lerpHex(K.d, '#3a2a1a', 0.4)}"/><rect y="232" width="200" height="5" fill="${lerpHex(K.c, '#000000', 0.2)}"/>`;
  // la déchirure
  const cx = bt(r, 86, 114), cy = bt(r, 110, 130);
  const pts = Array.from({ length: 22 }, (_, k) => { const a = (k / 22) * Math.PI * 2, rr = (k % 2 ? 58 : 66) + bt(r, -8, 8); return [cx + Math.cos(a) * rr * 0.9, cy + Math.sin(a) * rr * 1.15]; });
  const d = 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L') + ' Z';
  s += `<defs><clipPath id="${p}tr"><path d="${d}"/></clipPath></defs>`;
  s += `<g filter="url(#${p}drop)"><g filter="url(#${p}torn)"><path d="${d}" fill="${CREAM}" transform="translate(${f(cx)} ${f(cy)}) scale(1.08) translate(${f(-cx)} ${f(-cy)})"/></g></g><g clip-path="url(#${p}tr)">${scene(sc, p, r)}</g>`;
  // lambeaux recourbés
  s += Array.from({ length: 3 }, (_, k) => { const [x, y] = pts[(k * 7 + 2) % 22]; return `<path d="M${f(x)} ${f(y)} l${f(bt(r, -14, 14))} ${f(bt(r, -14, 14))} l${f(bt(r, 6, 12))} ${f(bt(r, 2, 8))} Z" fill="${lerpHex(K.paper, '#000000', 0.08)}" filter="url(#${p}drop)"/>`; }).join('');
  // quelque chose sort du trou, et quelqu'un regarde
  const out = ['poisson', 'oiseaux', 'echelle', 'eau'][i % 4];
  if (out === 'poisson') s += `<g transform="translate(${f(cx + 70)} ${f(cy - 50)}) rotate(-20)" filter="url(#${p}drop)">${halftone(p, `<path d="M-16 0 Q-4 -10 10 -2 L18 -8 V8 L10 2 Q-4 10 -16 0 Z" fill="${K.a}"/>`)}</g>`;
  if (out === 'oiseaux') s += `<g fill="#2b2238">${Array.from({ length: 5 }, (_, k) => `<path d="M${f(cx + 40 + k * 10)} ${f(cy - 70 - k * 12)} q4 -4 8 0 q4 -4 8 0 q-4 -1 -8 2 q-4 -3 -8 -2 Z"/>`).join('')}</g>`;
  if (out === 'echelle') s += `<g stroke="#8a5a3a" stroke-width="2.4">${'<path d="M' + f(cx - 10) + ' 236 L' + f(cx - 4) + ' ' + f(cy + 30) + ' M' + f(cx + 10) + ' 236 L' + f(cx + 14) + ' ' + f(cy + 30) + '"/>'}${Array.from({ length: 6 }, (_, k) => `<path d="M${f(cx - 9 + k * 1)} ${f(228 - k * 14)} H${f(cx + 11 + k * 0.6)}"/>`).join('')}</g>`;
  if (out === 'eau') s += `<path d="M${f(cx - 10)} ${f(cy + 60)} Q${f(cx - 14)} 200 ${f(cx - 30)} 236 H${f(cx + 20)} Q${f(cx + 6)} 200 ${f(cx + 8)} ${f(cy + 60)} Z" fill="#6fa8dc" opacity=".85"/><ellipse cx="${f(cx - 6)}" cy="242" rx="44" ry="6" fill="#6fa8dc" opacity=".8"/>`;
  const fx = cx < 100 ? 168 : 30;
  s += `<g transform="translate(${fx} 250) scale(1.6)" fill="#1e1a24"><circle cy="-15" r="2.8"/><path d="M-3.2 -12 Q0 -13.5 3.2 -12 L3.8 -3 L2.2 -3 L2 0 H0.5 L0 -3 L-0.5 0 H-2 L-2.2 -3 L-3.8 -3 Z"/></g>`;
  return s;
}

function oeilSoleil(p, r, K, i) {
  const hz = bt(r, 150, 176);
  let s = `<defs><linearGradient id="${p}os" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lerpHex(K.b, '#0e1838', 0.4)}"/><stop offset="1" stop-color="${lerpHex(K.a, '#f6c08a', 0.4)}"/></linearGradient></defs><rect width="200" height="280" fill="url(#${p}os)"/>`;
  // l'œil-soleil
  const ex = bt(r, 70, 130), ey = bt(r, 70, 96);
  s += `<circle cx="${f(ex)}" cy="${f(ey)}" r="54" fill="#fff3d6" opacity=".18"/><g filter="url(#${p}torn)"><path d="M${f(ex - 48)} ${f(ey)} Q${f(ex)} ${f(ey - 40)} ${f(ex + 48)} ${f(ey)} Q${f(ex)} ${f(ey + 40)} ${f(ex - 48)} ${f(ey)} Z" fill="${CREAM}"/></g>`;
  s += halftone(p, `<circle cx="${f(ex)}" cy="${f(ey)}" r="17" fill="${K.c === '#f2e8cf' ? K.a : K.c}"/>`, 0.3) + `<circle cx="${f(ex)}" cy="${f(ey)}" r="7" fill="#141414"/><circle cx="${f(ex - 5)}" cy="${f(ey - 5)}" r="3" fill="#fff"/>`;
  s += Array.from({ length: 9 }, (_, k) => { const a = Math.PI + (k / 8) * Math.PI; return `<path d="M${f(ex + Math.cos(a) * 50)} ${f(ey + Math.sin(a) * 30)} L${f(ex + Math.cos(a) * 62)} ${f(ey + Math.sin(a) * 42)}" stroke="#141414" stroke-width="1.6"/>`; }).join('');
  // sol en damier en perspective
  let fl = '';
  const rows = 9;
  for (let j = 0; j < rows; j++) {
    const t0 = j / rows, t1 = (j + 1) / rows, y0 = hz + (280 - hz) * t0 * t0, y1 = hz + (280 - hz) * t1 * t1;
    for (let k = -8; k < 8; k++) { const xa = (t) => 100 + k * 8 * (1 + t * 9), xb = (t) => 100 + (k + 1) * 8 * (1 + t * 9); if ((j + k) % 2) fl += `M${f(xa(t0))} ${f(y0)} L${f(xb(t0))} ${f(y0)} L${f(xb(t1))} ${f(y1)} L${f(xa(t1))} ${f(y1)} Z `; }
  }
  s += `<rect y="${f(hz)}" width="200" height="${f(290 - hz)}" fill="${CREAM}"/><path d="${fl}" fill="${lerpHex(K.d, '#141414', 0.3)}"/>`;
  // arche isolée, cyprès, personnage et longues ombres
  const ax = ex < 100 ? bt(r, 130, 160) : bt(r, 40, 70);
  const thing = ['arche', 'porte', 'escalier', 'piano'][i % 4];
  if (thing === 'arche') s += `<g filter="url(#${p}drop)"><path d="M${f(ax - 18)} ${f(hz + 30)} V${f(hz - 20)} A18 18 0 0 1 ${f(ax + 18)} ${f(hz - 20)} V${f(hz + 30)} H${f(ax + 10)} V${f(hz - 18)} A10 10 0 0 0 ${f(ax - 10)} ${f(hz - 18)} V${f(hz + 30)} Z" fill="${K.a}"/></g>`;
  if (thing === 'porte') s += `<g filter="url(#${p}drop)"><rect x="${f(ax - 14)}" y="${f(hz - 30)}" width="28" height="60" fill="${K.a}"/><rect x="${f(ax - 10)}" y="${f(hz - 26)}" width="20" height="56" fill="#0e1838"/>${stars(r, 8, 0)}<path d="M${f(ax + 2)} ${f(hz - 16)} a5 5 0 1 0 4 7 a4 4 0 1 1 -4 -7 Z" fill="#fff1c9"/></g>`;
  if (thing === 'escalier') s += `<g filter="url(#${p}drop)">${Array.from({ length: 8 }, (_, k) => `<rect x="${f(ax - 20 + k * 5)}" y="${f(hz + 26 - k * 9)}" width="${f(40 - k * 5)}" height="9" fill="${lerpHex(K.a, '#ffffff', k * 0.04)}"/>`).join('')}</g>`;
  if (thing === 'piano') s += `<g filter="url(#${p}drop)"><path d="M${f(ax - 24)} ${f(hz + 14)} H${f(ax + 10)} Q${f(ax + 28)} ${f(hz + 14)} ${f(ax + 26)} ${f(hz + 2)} Q${f(ax + 20)} ${f(hz - 6)} ${f(ax + 6)} ${f(hz - 4)} L${f(ax - 24)} ${f(hz - 4)} Z" fill="#141414"/><rect x="${f(ax - 24)}" y="${f(hz + 12)}" width="22" height="4" fill="${CREAM}"/><path d="M${f(ax - 22)} ${f(hz + 16)} v14 M${f(ax + 18)} ${f(hz + 12)} v18" stroke="#141414" stroke-width="2.4"/></g>`;
  s += `<path d="M${f(ax - 18)} ${f(hz + 30)} L${f(ax - 80)} ${f(hz + 50)} L${f(ax - 60)} ${f(hz + 50)} L${f(ax - 10)} ${f(hz + 30)} Z" fill="#000" opacity=".2"/>`;
  [[bt(r, 10, 30), 0.8], [bt(r, 170, 190), 1]].forEach(([x, k]) => { s += `<g filter="url(#${p}torn)"><path d="M${f(x)} ${f(hz + 6)} Q${f(x - 9 * k)} ${f(hz - 30 * k)} ${f(x)} ${f(hz - 70 * k)} Q${f(x + 9 * k)} ${f(hz - 30 * k)} ${f(x)} ${f(hz + 6)} Z" fill="${K.d}"/></g>`; });
  const px = 200 - ax + bt(r, -10, 10), py = hz + 60;
  s += `<path d="M${f(px)} ${f(py)} L${f(px - 50)} ${f(py + 14)} L${f(px - 44)} ${f(py + 16)} Z" fill="#000" opacity=".3"/><g transform="translate(${f(px)} ${f(py)}) scale(1.7)" fill="#1e1a24"><circle cy="-15" r="2.8"/><path d="M-3.2 -12 Q0 -13.5 3.2 -12 L3.8 -3 L2.2 -3 L2 0 H0.5 L0 -3 L-0.5 0 H-2 L-2.2 -3 L-3.8 -3 Z"/></g>`;
  s += `<circle cx="${f(px + 30)}" cy="${f(py + 10)}" r="6" fill="${K.a}"/><path d="M${f(px + 30)} ${f(py + 16)} L${f(px - 4)} ${f(py + 24)}" stroke="#000" stroke-width="3" opacity=".2"/>`;
  s += paperBirds(p, r, 2, CREAM);
  return s;
}

function bandes(p, r, K, i) {
  let s = `<rect width="200" height="280" fill="${K.paper}"/>`;
  const order = [['ciel', 'mer', 'desert', 'foret'], ['mer', 'montagne', 'ville', 'sousmarin'], ['ville', 'ciel', 'foret', 'mer'], ['montagne', 'desert', 'sousmarin', 'ciel']][i % 4];
  const hs = [66, 70, 70, 74];
  let y = 0;
  order.forEach((sc, k) => {
    const rot = bt(r, -3, 3), h = hs[k];
    s += `<defs><clipPath id="${p}bd${k}"><rect x="-10" y="${f(y)}" width="220" height="${h}" transform="rotate(${f(rot)} 100 ${f(y + h / 2)})"/></clipPath></defs>`;
    s += `<g filter="url(#${p}drop)"><g filter="url(#${p}torn)"><g clip-path="url(#${p}bd${k})"><g transform="translate(0 ${f(y - 100 + h / 2)})">${scene(sc, p + 'k' + k, r, p)}</g></g></g></g>`;
    y += h;
  });
  // un élément traverse les bandes
  const cross = ['baleine', 'echelle', 'fil', 'cerf'][i % 4];
  if (cross === 'baleine') s += `<g filter="url(#${p}drop)" transform="translate(100 140) rotate(-18) scale(.7)"><path d="${ANIMAL.baleine}" transform="translate(-100 -140)" fill="${lerpHex(K.b, '#2f3f78', 0.5)}"/><circle cx="-52" cy="0" r="3" fill="#fff"/></g>`;
  if (cross === 'echelle') s += `<g stroke="${CREAM}" stroke-width="2.6" filter="url(#${p}drop)"><path d="M86 280 L92 20 M112 280 L116 20"/>${Array.from({ length: 18 }, (_, k) => `<path d="M${f(86 + k * 0.33)} ${270 - k * 14} H${f(112 + k * 0.22)}"/>`).join('')}</g><g transform="translate(102 110) scale(1.4)" fill="#1e1a24"><circle cy="-15" r="2.8"/><path d="M-3.2 -12 Q0 -13.5 3.2 -12 L3.8 -3 L2.2 -3 L2 0 H0.5 L0 -3 L-0.5 0 H-2 L-2.2 -3 L-3.8 -3 Z"/></g>`;
  if (cross === 'fil') s += thread([[20, 0], [60, 70], [150, 120], [70, 200], [140, 280]]) + `<g transform="translate(150 120)" filter="url(#${p}drop)">${halftone(p, `<circle r="12" fill="${K.a}"/>`)}</g>`;
  if (cross === 'cerf') s += `<g filter="url(#${p}drop)" transform="translate(96 160) scale(2.6)" fill="${lerpHex(K.d, '#1e1a24', 0.5)}"><path d="M-10 0 L-9 -10 Q-9 -14 -3 -14 L6 -14 L9 -21 L8 -27 L10 -27 L12 -21 L14 -27 L15 -22 L13 -18 L15 -16 L12 -14 L9 -13 L8 -9 L9 0 L7 0 L6 -8 L-4 -8 L-5 0 L-7 0 L-7 -7 Z"/></g>`;
  s += label(p, bt(r, 140, 156), 248, 6);
  return s;
}

/* ───────────── nouvelles formes de collage ───────────── */
const man = (x, y, k, col = '#1e1a24') => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})" fill="${col}"><circle cy="-15" r="2.8"/><path d="M-3.2 -12 Q0 -13.5 3.2 -12 L3.8 -3 L2.2 -3 L2 0 H0.5 L0 -3 L-0.5 0 H-2 L-2.2 -3 L-3.8 -3 Z"/></g>`;
const torn = (p, inner) => `<g filter="url(#${p}drop)"><g filter="url(#${p}torn)">${inner}</g></g>`;

// une valise ouverte : un monde entier dans le couvercle, des oiseaux qui s'en échappent
function valise(p, r, K, j) {
  const sc = ['montagne', 'sousmarin'][j % 2], leather = lerpHex('#8a4a2a', K.d, 0.25), lin = lerpHex(K.a, '#ffffff', 0.2);
  let s = `<rect width="200" height="280" fill="${K.paper}"/>` + tornBand(p, 214, 70, lerpHex(K.c, '#000000', 0.1), -3);
  s += `<defs><clipPath id="${p}vl"><rect x="40" y="60" width="120" height="96" rx="6"/></clipPath></defs>`;
  s += torn(p, `<rect x="30" y="50" width="140" height="114" rx="12" fill="${leather}"/>`);
  s += `<g clip-path="url(#${p}vl)"><g transform="translate(0 -30) scale(1 .85)">${scene(sc, p, r)}</g></g><rect x="40" y="60" width="120" height="96" rx="6" fill="none" stroke="${lin}" stroke-width="3"/>`;
  s += torn(p, `<path d="M24 164 H176 L170 232 Q168 240 160 240 H40 Q32 240 30 232 Z" fill="${lerpHex(leather, '#ffffff', 0.08)}"/>`);
  s += `<path d="M30 176 H170" stroke="${lerpHex(leather, '#000000', 0.3)}" stroke-width="2"/>${[64, 136].map((x) => `<rect x="${x - 7}" y="166" width="14" height="74" fill="${lerpHex(leather, '#000000', 0.25)}"/><rect x="${x - 6}" y="196" width="12" height="9" rx="1" fill="#d4a93a"/>`).join('')}<path d="M86 166 Q100 150 114 166" stroke="${lerpHex(leather, '#000000', 0.35)}" stroke-width="5" fill="none"/>`;
  s += [[52, 220, K.a, 'ICI'], [148, 212, K.b, 'LÀ-BAS']].map(([x, y, c, t]) => `<g transform="rotate(${x > 100 ? 8 : -10} ${x} ${y})">${tornCircle(p, x, y, 12, c)}<text x="${x}" y="${y + 2.5}" text-anchor="middle" font-size="5.5" font-family="Georgia,serif" fill="${CREAM}">${t}</text></g>`).join('');
  s += j % 2 ? `<path d="M60 160 Q56 190 40 214 Q30 230 34 250 H70 Q66 226 74 206 Q82 186 78 160 Z" fill="#6fa8dc" opacity=".85"/>${Array.from({ length: 3 }, (_, k) => `<g transform="translate(${50 + k * 8} ${196 + k * 18}) rotate(${60 + k * 20})"><ellipse rx="5" ry="2.4" fill="${K.d}"/><path d="M4 0 l4 -3 v6z" fill="${K.d}"/></g>`).join('')}` : paperBirds(p, r, 5, K.d);
  s += man(178, 262, 1.5) + label(p, 14, 248, -6);
  return s;
}

// un tableau encadré d'où sort une cascade, ou un train
function cadre(p, r, K, j) {
  const sc = ['foret', 'montagne'][j % 2], gold = '#c9a24a', wall = lerpHex(K.paper, K.c, 0.25);
  let s = `<rect width="200" height="280" fill="${wall}"/>${Array.from({ length: 9 }, (_, k) => `<path d="M${k * 24} 0 V200" stroke="${lerpHex(wall, '#000000', 0.08)}" stroke-width="7"/>`).join('')}<rect y="200" width="200" height="80" fill="${lerpHex(K.d, '#3a2a1a', 0.4)}"/><rect y="196" width="200" height="5" fill="${lerpHex(K.c, '#000000', 0.25)}"/>`;
  const x0 = 44, y0 = 40, w = 112, h = 120;
  s += `<defs><clipPath id="${p}cf"><rect x="${x0}" y="${y0}" width="${w}" height="${h}"/></clipPath></defs>`;
  s += `<g filter="url(#${p}drop)"><rect x="${x0 - 12}" y="${y0 - 12}" width="${w + 24}" height="${h + 24}" fill="${gold}"/><rect x="${x0 - 6}" y="${y0 - 6}" width="${w + 12}" height="${h + 12}" fill="none" stroke="${lerpHex(gold, '#000000', 0.3)}" stroke-width="2"/>${[[x0 - 12, y0 - 12], [x0 + w + 12, y0 - 12], [x0 - 12, y0 + h + 12], [x0 + w + 12, y0 + h + 12]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="6" fill="${gold}"/>`).join('')}</g>`;
  s += `<g clip-path="url(#${p}cf)"><g transform="translate(${x0} ${y0}) scale(.56 .43)">${scene(sc, p, r)}</g></g>`;
  if (j % 2 === 0) {
    s += torn(p, `<path d="M88 ${y0 + h - 30} Q86 ${y0 + h + 20} 80 200 Q70 232 40 250 L160 254 Q124 232 118 200 Q114 ${y0 + h + 20} 112 ${y0 + h - 30} Z" fill="#7fbfe6"/>`) + Array.from({ length: 6 }, (_, k) => `<path d="M${92 + k * 4} ${y0 + h} Q${90 + k * 4} 190 ${84 + k * 6} 226" stroke="#ffffff" stroke-width="1.2" fill="none" opacity=".7"/>`).join('') + `<g transform="translate(130 246)">${torn(p, `<path d="M-12 0 Q0 6 12 0 L8 4 H-8 Z M0 0 V-14 L8 -2 Z" fill="${K.a}"/>`)}</g>`;
  } else {
    s += `<path d="M90 ${y0 + h} L40 280 M110 ${y0 + h} L160 280" stroke="#3a3a3a" stroke-width="2.4"/>${Array.from({ length: 8 }, (_, k) => { const t = (k + 1) / 9, y = y0 + h + (280 - y0 - h) * t * t; return `<path d="M${f(90 - 50 * t * t - 4)} ${f(y)} H${f(110 + 50 * t * t + 4)}" stroke="#6b4a32" stroke-width="${f(1.5 + t * 3)}"/>`; }).join('')}`;
    s += torn(p, `<rect x="74" y="172" width="52" height="46" rx="6" fill="${K.b}"/>`) + `<circle cx="100" cy="190" r="13" fill="${lerpHex(K.b, '#000000', 0.3)}"/><circle cx="100" cy="190" r="8" fill="#ffe9a8" filter="url(#${p}glow)"/><rect x="92" y="150" width="16" height="22" fill="${lerpHex(K.b, '#000000', 0.4)}"/>${tornCircle(p, 100, 138, 10, CREAM)}${tornCircle(p, 112, 118, 13, CREAM)}<path d="M74 218 L66 230 H134 L126 218 Z" fill="#3a3a3a"/>`;
  }
  s += man(j % 2 ? 26 : 176, 262, 1.7);
  return s;
}

// un timbre-poste géant sur une enveloppe ; quelqu'un sort du timbre
function timbre(p, r, K, j) {
  const sc = ['desert', 'ville'][j % 2], env = lerpHex(K.paper, '#ffffff', 0.25);
  let s = `<rect width="200" height="280" fill="${lerpHex(K.paper, K.b, 0.25)}"/>` + torn(p, `<rect x="10" y="20" width="180" height="240" fill="${env}" transform="rotate(-3 100 140)"/>`);
  s += `<g transform="rotate(-3 100 140)">${[0, 1, 2].map((k) => `<path d="M30 ${196 + k * 12} H150" stroke="${lerpHex(env, '#000000', 0.25)}" stroke-width="1.2"/>`).join('')}<text x="30" y="188" font-family="Georgia,serif" font-style="italic" font-size="9" fill="${lerpHex(env, '#000000', 0.5)}">Monsieur Quelqu'un</text></g>`;
  const x0 = 70, y0 = 36, w = 96, h = 120, step = 8;
  let perf = '';
  for (let x = x0; x <= x0 + w; x += step) perf += `<circle cx="${x}" cy="${y0}" r="3"/><circle cx="${x}" cy="${y0 + h}" r="3"/>`;
  for (let y = y0; y <= y0 + h; y += step) perf += `<circle cx="${x0}" cy="${y}" r="3"/><circle cx="${x0 + w}" cy="${y}" r="3"/>`;
  s += `<defs><mask id="${p}tm"><rect x="${x0 - 4}" y="${y0 - 4}" width="${w + 8}" height="${h + 8}" fill="#fff"/><g fill="#000">${perf}</g></mask><clipPath id="${p}tc"><rect x="${x0 + 6}" y="${y0 + 6}" width="${w - 12}" height="${h - 26}"/></clipPath></defs>`;
  s += `<g transform="rotate(6 ${x0 + w / 2} ${y0 + h / 2})"><g filter="url(#${p}drop)"><rect x="${x0 - 4}" y="${y0 - 4}" width="${w + 8}" height="${h + 8}" fill="${CREAM}" mask="url(#${p}tm)"/></g>`;
  s += `<g clip-path="url(#${p}tc)"><g transform="translate(${x0 + 6} ${y0 + 6}) scale(.42 .34)">${scene(sc, p, r)}</g></g>`;
  s += `<text x="${x0 + 10}" y="${y0 + h - 8}" font-family="Georgia,serif" font-size="10" font-weight="700" fill="${K.a}">2F</text><text x="${x0 + w - 8}" y="${y0 + h - 8}" text-anchor="end" font-family="Georgia,serif" font-size="6" letter-spacing="1" fill="${lerpHex(K.b, '#000000', 0.2)}">RÊVERIE</text></g>`;
  s += `<g stroke="${lerpHex(K.d, '#000000', 0.2)}" fill="none" stroke-width="1.4" opacity=".7"><circle cx="58" cy="80" r="22"/><circle cx="58" cy="80" r="17"/>${[0, 1, 2, 3].map((k) => `<path d="M76 ${66 + k * 8} q12 -5 24 0 t24 0 t24 0"/>`).join('')}</g><text x="58" y="83" text-anchor="middle" font-size="6" font-family="Georgia,serif" fill="${lerpHex(K.d, '#000000', 0.2)}" opacity=".8">NULLE PART</text>`;
  s += `<path d="M${x0 + 30} ${y0 + h + 4} L${x0 + 14} 172" stroke="#1e1a24" stroke-width=".8" stroke-dasharray="2 2"/>` + man(x0 + 12, 178, 1.6);
  return s;
}

// des engrenages de papier ; dans le plus grand, une fenêtre sur un monde
function engrenages(p, r, K, j) {
  const sc = ['ville', 'mer'][j % 2];
  const gear = (cx, cy, R, n, col, rot) => { let d = ''; for (let k = 0; k < n * 2; k++) { const a0 = (k / (n * 2)) * Math.PI * 2 + rot, a1 = ((k + 1) / (n * 2)) * Math.PI * 2 + rot, rr = k % 2 ? R : R + 7; d += `${k ? 'L' : 'M'}${f(cx + Math.cos(a0) * rr)} ${f(cy + Math.sin(a0) * rr)} L${f(cx + Math.cos(a1) * rr)} ${f(cy + Math.sin(a1) * rr)} `; } return torn(p, halftone(p, `<path d="${d}Z" fill="${col}"/>`, 0.18)) + `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 0.22)}" fill="${K.paper}"/>`; };
  let s = `<rect width="200" height="280" fill="${K.paper}"/>` + tornBand(p, 0, 60, lerpHex(K.c, '#ffffff', 0.2), 3);
  const big = j % 2 ? [92, 150, 58] : [110, 128, 56];
  s += gear(big[0] - 74, big[1] + 76, 30, 10, K.a, 0.2) + gear(big[0] + 58, big[1] - 74, 26, 9, K.d, 0.1) + gear(big[0] + 70, big[1] + 60, 22, 8, K.c, 0.3);
  s += gear(big[0], big[1], big[2], 16, K.b, 0);
  s += `<defs><clipPath id="${p}gw"><circle cx="${big[0]}" cy="${big[1]}" r="${big[2] - 10}"/></clipPath></defs><g clip-path="url(#${p}gw)"><g transform="translate(${big[0] - 60} ${big[1] - 84}) scale(.6)">${scene(sc, p, r)}</g></g><circle cx="${big[0]}" cy="${big[1]}" r="${big[2] - 10}" fill="none" stroke="${CREAM}" stroke-width="3"/>`;
  const hx = big[0] - 74, hy = big[1] + 76;
  s += `<path d="M${hx} ${hy} L${hx - 18} ${hy - 26}" stroke="#3a2a1a" stroke-width="3"/><circle cx="${hx - 18}" cy="${hy - 26}" r="3" fill="#3a2a1a"/>` + man(hx - 30, hy - 4, 1.6);
  s += paperBirds(p, r, 3, K.d) + label(p, 150, 244, 8);
  return s;
}

// une femme dont la robe est un ciel (ou un océan)
function robe(p, r, K, j) {
  const sc = ['ciel', 'sousmarin'][j % 2], skin = lerpHex('#e8c9a8', K.paper, 0.2);
  let s = `<rect width="200" height="280" fill="${K.paper}"/>` + tornCircle(p, j % 2 ? 60 : 140, 70, 48, lerpHex(K.a, K.paper, 0.2));
  const dress = 'M86 104 Q100 98 114 104 L120 140 Q160 210 178 270 Q100 286 22 270 Q40 210 80 140 Z';
  s += `<defs><clipPath id="${p}rb"><path d="${dress}"/></clipPath></defs>`;
  s += torn(p, `<path d="${dress}" fill="${CREAM}" transform="translate(100 180) scale(1.03) translate(-100 -180)"/>`);
  s += `<g clip-path="url(#${p}rb)">${scene(sc, p, r)}</g>`;
  s += torn(p, `<path d="M92 104 Q90 90 94 82 H106 Q110 90 108 104 Z" fill="${skin}"/><ellipse cx="100" cy="66" rx="14" ry="18" fill="${skin}"/><path d="M86 60 Q86 40 102 42 Q118 42 116 62 Q110 52 100 54 Q90 54 86 60 Z" fill="#2b1d1d"/><circle cx="112" cy="40" r="8" fill="#2b1d1d"/>`);
  s += `<path d="M86 108 Q66 130 70 160 M114 108 Q138 124 150 110" stroke="${skin}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  s += j % 2 ? Array.from({ length: 5 }, (_, k) => `<g transform="translate(${150 + k * 6} ${108 - k * 14})"><ellipse rx="5" ry="2.4" fill="${K.c}"/><path d="M4 0 l4 -3 v6z" fill="${K.c}"/></g>`).join('') : `<g fill="#1e1a24">${Array.from({ length: 5 }, (_, k) => `<path d="M${152 + k * 8} ${100 - k * 12} q4 -4 8 0 q4 -4 8 0 q-4 -1 -8 2 q-4 -3 -8 -2 Z"/>`).join('')}</g>`;
  s += label(p, j % 2 ? 150 : 14, 20, j % 2 ? 6 : -6);
  return s;
}

// un parapluie retourné qui sert de bateau, sous la pluie
function parapluie(p, r, K, j) {
  const sea = lerpHex(K.b, '#1d3557', 0.3);
  let s = `<rect width="200" height="280" fill="${lerpHex(K.paper, K.c, 0.3)}"/>`;
  s += torn(p, `<path d="M20 70 Q16 44 44 44 Q52 20 82 28 Q102 10 126 28 Q160 22 164 50 Q188 54 180 74 Z" fill="${lerpHex(K.b, '#ffffff', 0.55)}"/>`) + `<g stroke="${lerpHex(K.b, '#000000', 0.1)}" stroke-width="1.2">${Array.from({ length: 16 }, (_, k) => `<path d="M${30 + k * 9.5} ${80 + (k % 3) * 8} l-3 10"/>`).join('')}</g>`;
  const ux = j % 2 ? 80 : 110, uy = 188;
  s += torn(p, halftone(p, `<path d="M${ux - 48} ${uy - 20} Q${ux - 36} ${uy + 22} ${ux} ${uy + 24} Q${ux + 36} ${uy + 22} ${ux + 48} ${uy - 20} Q${ux + 36} ${uy - 10} ${ux + 24} ${uy - 18} Q${ux + 12} ${uy - 8} ${ux} ${uy - 18} Q${ux - 12} ${uy - 8} ${ux - 24} ${uy - 18} Q${ux - 36} ${uy - 10} ${ux - 48} ${uy - 20} Z" fill="${K.a}"/>`, 0.2));
  s += `<path d="M${ux} ${uy + 20} V${uy - 70}" stroke="#2b2238" stroke-width="2.4"/><path d="M${ux} ${uy - 70} q8 -6 10 2" stroke="#2b2238" stroke-width="2.4" fill="none"/><path d="M${ux + 1} ${uy - 64} L${ux + 30} ${uy - 52} L${ux + 1} ${uy - 40} Z" fill="${CREAM}"/>`;
  s += man(ux - 18, uy - 12, 1.4);
  s += `<g filter="url(#${p}torn)">${[0, 1, 2].map((k) => `<path d="M-10 ${200 + k * 22} q15 -10 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 V290 H-10 Z" fill="${lerpHex(sea, '#ffffff', 0.18 - k * 0.08)}"/>`).join('')}</g>`;
  if (j % 2) s += Array.from({ length: 4 }, (_, k) => `<g transform="translate(${30 + k * 44} ${236 + (k % 2) * 18})"><ellipse rx="7" ry="3.4" fill="${K.d}"/><path d="M6 0 l5 -4 v8z" fill="${K.d}"/></g>`).join('');
  else s += `<g transform="translate(160 228)">${torn(p, `<path d="M-14 0 Q0 6 14 0 L10 4 H-10 Z M0 0 V-16 L9 -2 Z" fill="${CREAM}"/>`)}</g>`;
  return s;
}

// une montgolfière dont l'enveloppe est un poisson (ou une fraise)
function montgolfiere(p, r, K, j) {
  let s = `<rect width="200" height="280" fill="${lerpHex(K.paper, K.c, 0.2)}"/>` + tornBand(p, 0, 120, lerpHex(K.b, '#ffffff', 0.45), -2);
  s += torn(p, `<path d="M-10 230 L30 180 L60 214 L100 160 L140 210 L170 184 L210 226 V290 H-10 Z" fill="${lerpHex(K.d, '#ffffff', 0.15)}"/>`) + torn(p, `<path d="M-10 250 Q60 230 120 252 T210 244 V290 H-10 Z" fill="${K.d}"/>`);
  const cx = 100, cy = 100;
  if (j % 2 === 0) s += torn(p, halftone(p, `<path d="M${cx} ${cy - 70} Q${cx + 48} ${cy - 40} ${cx + 40} ${cy + 10} Q${cx + 30} ${cy + 40} ${cx + 8} ${cy + 50} L${cx + 22} ${cy + 74} L${cx} ${cy + 64} L${cx - 22} ${cy + 74} L${cx - 8} ${cy + 50} Q${cx - 30} ${cy + 40} ${cx - 40} ${cy + 10} Q${cx - 48} ${cy - 40} ${cx} ${cy - 70} Z" fill="${K.a}"/>`, 0.22)) + `<circle cx="${cx - 14}" cy="${cy - 34}" r="6" fill="${CREAM}"/><circle cx="${cx - 14}" cy="${cy - 34}" r="2.6" fill="#141414"/><path d="M${cx - 30} ${cy - 10} Q${cx} ${cy} ${cx + 30} ${cy - 12} M${cx - 26} ${cy + 14} Q${cx} ${cy + 22} ${cx + 26} ${cy + 12}" stroke="${CREAM}" stroke-width="1.4" fill="none" opacity=".7"/><path d="M${cx + 16} ${cy - 50} q10 4 14 16" stroke="${CREAM}" stroke-width="2" fill="none"/>`;
  else s += torn(p, halftone(p, `<path d="M${cx} ${cy + 56} Q${cx - 52} ${cy + 10} ${cx - 44} ${cy - 30} Q${cx - 36} ${cy - 60} ${cx} ${cy - 54} Q${cx + 36} ${cy - 60} ${cx + 44} ${cy - 30} Q${cx + 52} ${cy + 10} ${cx} ${cy + 56} Z" fill="#d1495b"/>`, 0.18)) + Array.from({ length: 18 }, (_, k) => `<ellipse cx="${f(cx - 30 + (k % 6) * 12 + (Math.floor(k / 6) % 2) * 6)}" cy="${f(cy - 30 + Math.floor(k / 6) * 24)}" rx="1.6" ry="2.6" fill="#ffe08a"/>`).join('') + torn(p, `<path d="M${cx - 30} ${cy - 50} Q${cx - 14} ${cy - 70} ${cx} ${cy - 56} Q${cx + 14} ${cy - 70} ${cx + 30} ${cy - 50} Q${cx + 10} ${cy - 46} ${cx} ${cy - 54} Q${cx - 10} ${cy - 46} ${cx - 30} ${cy - 50} Z" fill="#4f9a4a"/>`);
  const by = cy + 92;
  s += `<path d="M${cx - 10} ${cy + 62} L${cx - 10} ${by} M${cx + 10} ${cy + 62} L${cx + 10} ${by}" stroke="#3a2a1a" stroke-width="1"/>` + torn(p, `<rect x="${cx - 13}" y="${by}" width="26" height="18" fill="#a0784a"/>`) + `<path d="M${cx - 13} ${by + 6} H${cx + 13}" stroke="#6b4a32" stroke-width="1.4"/>` + man(cx - 2, by + 2, 1.1);
  s += paperBirds(p, r, 3, CREAM) + label(p, 150, 250, 6);
  return s;
}

// une carte postale : même paysage, moitié jour moitié nuit (ou été / hiver)
function cartePostale(p, r, K, j) {
  const land = (sky1, sky2, hill1, hill2, extra) => `<rect width="200" height="280" fill="${sky1}"/><rect y="120" width="200" height="160" fill="${sky2}" opacity=".6"/><path d="M-10 190 Q50 150 110 176 T210 160 V290 H-10 Z" fill="${hill1}"/><path d="M-10 226 Q70 200 130 220 T210 214 V290 H-10 Z" fill="${hill2}"/><path d="M130 216 V170" stroke="#3a2a1a" stroke-width="3"/>${extra}<rect x="56" y="214" width="30" height="3" fill="#3a2a1a"/><path d="M58 217 v8 M84 217 v8" stroke="#3a2a1a" stroke-width="2"/>`;
  let A, B;
  if (j % 2 === 0) {
    A = land('#9fd3f0', '#fde6c4', '#7cb342', '#4f8a2c', `<circle cx="130" cy="152" r="22" fill="#5f9e5c"/><circle cx="46" cy="56" r="16" fill="#fff3b0"/>`) + man(70, 214, 1.3);
    B = land('#14183a', '#3b2d63', '#26402e', '#16281c', `<circle cx="130" cy="152" r="22" fill="#20382a"/><path d="M150 50 A14 14 0 1 0 162 68 A11 11 0 1 1 150 50 Z" fill="#fff3d0"/>${stars(r, 30, 140, '#fff')}`) + `<circle cx="72" cy="206" r="3" fill="#ffd98a" filter="url(#${p}glow)"/>` + man(70, 214, 1.3);
  } else {
    A = land('#f8c98a', '#fde6c4', '#d9a54a', '#a4713a', `<circle cx="130" cy="152" r="22" fill="#e76f51"/>${Array.from({ length: 8 }, () => `<path d="M${f(bt(r, 0, 200))} ${f(bt(r, 60, 240))} q3 -3 6 0 q-3 3 -6 0" fill="#e76f51"/>`).join('')}`) + man(70, 214, 1.3);
    B = land('#c9d6e4', '#f4f7fb', '#f4f7fb', '#e2e9f1', `<path d="M108 152 L130 120 L152 152 Z M114 168 L130 140 L146 168 Z" fill="#3d6a6a"/>${Array.from({ length: 40 }, () => `<circle cx="${f(r() * 200)}" cy="${f(r() * 280)}" r="${f(0.8 + r())}" fill="#fff"/>`).join('')}`) + `<path d="M66 214 v-6 h8 v6" fill="#e63946"/>` + man(70, 214, 1.3);
  }
  const cut = j % 2 === 0 ? 'M100 -10 L120 80 L90 150 L116 220 L96 290 H210 V-10 Z' : 'M-10 -10 H96 L80 70 L112 140 L88 210 L104 290 H-10 Z';
  let s = `<rect width="200" height="280" fill="${K.paper}"/>`;
  s += `<defs><clipPath id="${p}pc"><rect x="16" y="22" width="168" height="200"/></clipPath><clipPath id="${p}pb"><path d="${cut}"/></clipPath></defs>`;
  s += `<g filter="url(#${p}drop)"><rect x="8" y="14" width="184" height="252" fill="#fbf7ee" transform="rotate(-2 100 140)"/></g><g transform="rotate(-2 100 140)"><g clip-path="url(#${p}pc)">${A}<g clip-path="url(#${p}pb)">${B}</g><g filter="url(#${p}torn)"><path d="${cut}" fill="none" stroke="#fbf7ee" stroke-width="4"/></g></g>`;
  s += `<text x="20" y="246" font-family="Georgia,serif" font-style="italic" font-size="12" fill="#3a2a46">${j % 2 ? 'Été comme hiver…' : 'Bons baisers d’ailleurs'}</text><path d="M20 254 H120" stroke="#c9b48a" stroke-width=".8"/><rect x="156" y="232" width="24" height="28" fill="none" stroke="#c9b48a" stroke-width="1" stroke-dasharray="2 2"/></g>`;
  return s;
}

// une main tient une loupe : dans la lentille, le monde ordinaire devient merveilleux
function loupe(p, r, K, j) {
  const g1 = '#a9a49a', g2 = '#8a857c', g3 = '#6f6a62';
  let s = `<rect width="200" height="280" fill="${K.paper}"/>` + tornBand(p, 30, 110, '#cfcac0', -2) + tornBand(p, 150, 60, g1, 3) + tornBand(p, 200, 90, g2, -2);
  s += `<g filter="url(#${p}torn)">${Array.from({ length: 9 }, (_, k) => { const x = 6 + k * 22, h = 30 + ((k * 37) % 50); return `<rect x="${x}" y="${150 - h}" width="18" height="${h}" fill="${g3}"/>${Array.from({ length: 4 }, (_, n) => `<rect x="${x + 3}" y="${154 - h + n * 9}" width="4" height="5" fill="#c9c4ba"/><rect x="${x + 11}" y="${154 - h + n * 9}" width="4" height="5" fill="#c9c4ba"/>`).join('')}`; }).join('')}</g>`;
  s += `<rect width="200" height="280" fill="url(#${p}dots)" opacity=".08"/>`;
  const cx = 92, cy = 128, R = 52;
  s += `<defs><clipPath id="${p}lp"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath></defs>`;
  s += `<g filter="url(#${p}drop)"><circle cx="${cx}" cy="${cy}" r="${R + 7}" fill="#2b2b33"/></g><g clip-path="url(#${p}lp)"><g transform="translate(${cx - 70} ${cy - 98}) scale(.7)">${scene('sousmarin', p, r)}</g></g>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${R + 3.5}" fill="none" stroke="#c9a24a" stroke-width="3"/><path d="M${cx - 34} ${cy - 30} Q${cx - 20} ${cy - 44} ${cx - 2} ${cy - 46}" stroke="#ffffff" stroke-width="4" opacity=".45" fill="none" stroke-linecap="round"/>`;
  s += torn(p, `<path d="M${cx + 38} ${cy + 40} L${cx + 82} ${cy + 96} L${cx + 72} ${cy + 106} L${cx + 30} ${cy + 48} Z" fill="#5a3a24"/>`);
  s += torn(p, `<path d="M${cx + 64} ${cy + 84} Q${cx + 58} ${cy + 72} ${cx + 70} ${cy + 70} Q${cx + 86} ${cy + 66} ${cx + 96} ${cy + 80} L${cx + 112} ${cy + 152} H${cx + 74} L${cx + 70} ${cy + 116} Q${cx + 58} ${cy + 108} ${cx + 62} ${cy + 98} Z" fill="#e8c4a0"/>`) + `<path d="M${cx + 70} ${cy + 86} h14 M${cx + 68} ${cy + 96} h16 M${cx + 70} ${cy + 106} h14" stroke="#b98a64" stroke-width="1.2"/><rect x="${cx + 72}" y="${cy + 140}" width="44" height="20" fill="${K.b}"/>`;
  s += man(34, 262, 1.5, '#4a4640') + label(p, 14, 20, -6);
  return s;
}

const FAMS = { profil, animal, mainFil, teteObjet, dechirure, oeilSoleil, bandes, valise, cadre, timbre, engrenages, robe, parapluie, montgolfiere, cartePostale, loupe };
// liste explicite (famille, graine, variante) : les cartes appréciées gardent leur graine d'origine
const SPEC = [
  ['loupe', 46, 0], ['valise', 30, 0], ['teteObjet', 3, 0], ['cadre', 31, 0], ['dechirure', 4, 0], ['timbre', 32, 0], ['robe', 33, 0], ['animal', 1, 0], ['engrenages', 34, 0],
  ['parapluie', 35, 0], ['oeilSoleil', 12, 1], ['montgolfiere', 36, 0], ['cartePostale', 37, 0], ['mainFil', 9, 1], ['valise', 38, 1], ['bandes', 6, 0], ['cadre', 39, 1],
  ['profil', 14, 2], ['timbre', 40, 1], ['robe', 41, 1], ['dechirure', 18, 2], ['engrenages', 42, 1], ['animal', 15, 2], ['parapluie', 43, 1], ['teteObjet', 24, 3],
  ['montgolfiere', 44, 1], ['cartePostale', 45, 1],
];
export const COLLAGE_COUNT = SPEC.length;
export function collageCard(n, p) {
  const [name, i, j] = SPEC[n % SPEC.length];
  const r = rng(7007 + i * 113);
  const K = CP[(i * 3 + Math.floor(i / 7)) % CP.length];
  const s = FAMS[name](p, r, K, j);
  return card(p, 7007 + i, s, { paper: true, grain: 0.3 });
}
