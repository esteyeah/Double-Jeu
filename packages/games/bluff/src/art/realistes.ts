// @ts-nocheck
/**
 * Versions plus réalistes de six cartes : la valise qui brille, la tête de chat griffonnée dans
 * un cahier, les deux frères sur le toit face à la tour Eiffel, les deux jeux d'ombres (chat
 * botté, super-héros) et le combat de boxe entre deux robots casqués.
 * Évocations libres : pas de logo, pas de nom, pas de personnage officiel.
 */
import { f, rng, bt, card, pick, lerpHex, star4 } from './kit';
import { gens } from './gens';

const lin = (p, id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${p}${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c, k) => { const [col, op = 1] = c.split('@'); return `<stop offset="${f(k / (stops.length - 1))}" stop-color="${col}" stop-opacity="${op}"/>`; }).join('')}</linearGradient>`;
const rad = (p, id, stops, cx = '50%', cy = '50%', r = '50%') => `<radialGradient id="${p}${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map((c, k) => { const [col, op = 1] = c.split('@'); return `<stop offset="${f(k / (stops.length - 1))}" stop-color="${col}" stop-opacity="${op}"/>`; }).join('')}</radialGradient>`;
/** filtre qui transforme un dessin en ombre portée (gardé l'alpha, couleur unie, léger flou) */
const silFilter = (p, col = [0.1, 0.07, 0.12], op = 0.78, blur = 1.1) => `<filter id="${p}sil" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix values="0 0 0 0 ${col[0]}  0 0 0 0 ${col[1]}  0 0 0 0 ${col[2]}  0 0 0 ${op} 0"/><feGaussianBlur stdDeviation="${blur}"/></filter>`;

/* ───────────── La valise qui s'ouvre et qui brille ───────────── */
export function VALISE(p) {
  const r = rng(6101);
  let s = `<defs>${lin(p, 'wall', ['#2a1a14', '#140c0a'])}${lin(p, 'tab', ['#5a3418', '#2a160a'])}${lin(p, 'lea', ['#9a5a2e', '#6e3a18', '#3e1e0a'])}${lin(p, 'lid', ['#5a1418', '#a82a2a', '#ffcf7a'])}${lin(p, 'brass', ['#fff0b0', '#d4a93a', '#7a5a14'], 1, 1)}${rad(p, 'halo', ['#fffbe6', '#ffd25a@.75', '#ff9a2a@0'])}${lin(p, 'beam', ['#fff3c0@0', '#fff3c0@.55'], 0, 1)}
  <pattern id="${p}dam" width="22" height="30" patternUnits="userSpaceOnUse"><path d="M11 2 Q17 8 11 15 Q5 8 11 2 Z M11 15 Q19 20 11 28 Q3 20 11 15 Z" fill="#3a2418" opacity=".55"/><circle cx="0" cy="15" r="2" fill="#3a2418" opacity=".5"/><circle cx="22" cy="15" r="2" fill="#3a2418" opacity=".5"/></pattern></defs>`;
  s += `<rect width="200" height="280" fill="url(#${p}wall)"/><rect width="200" height="200" fill="url(#${p}dam)"/><rect y="0" width="200" height="200" fill="url(#${p}wall)" opacity=".45"/>`;
  // la lumière jaillit de la fente
  s += `<ellipse cx="100" cy="176" rx="150" ry="120" fill="url(#${p}halo)" opacity=".75"/>`;
  s += Array.from({ length: 11 }, (_, k) => { const a = -168 + k * 15.6 + bt(r, -3, 3), t = (a * Math.PI) / 180, x0 = 40 + k * 12; return `<path d="M${f(x0 - 4)} 176 L${f(x0 + Math.cos(t) * 280 - 10)} ${f(176 + Math.sin(t) * 280)} L${f(x0 + Math.cos(t) * 280 + 10)} ${f(176 + Math.sin(t) * 280)} L${f(x0 + 4)} 176 Z" fill="#fff3c0" opacity="${f(bt(r, 0.06, 0.16))}"/>`; }).join('');
  // la table
  s += `<path d="M-10 204 H210 V290 H-10 Z" fill="url(#${p}tab)"/>${Array.from({ length: 9 }, (_, k) => `<path d="M-10 ${212 + k * 8} Q60 ${210 + k * 8 + (k % 3)} 210 ${213 + k * 8}" stroke="#1e0e06" stroke-width=".6" fill="none" opacity=".6"/>`).join('')}<path d="M-10 204 H210" stroke="#8a5a30" stroke-width="1.4"/><ellipse cx="100" cy="214" rx="90" ry="12" fill="#ffcf7a" opacity=".22"/>`;
  s += `<ellipse cx="100" cy="240" rx="84" ry="7" fill="#000" opacity=".5" filter="url(#${p}b2)"/>`;
  // le couvercle, ouvert vers l'arrière : on voit sa doublure de satin, éclairée par en dessous
  s += `<path d="M36 176 L48 116 H152 L164 176 Z" fill="url(#${p}lid)"/><path d="M50 122 H150 M46 140 H154 M42 158 H158" stroke="#5a0e12" stroke-width=".8" opacity=".5"/><path d="M60 130 Q100 124 140 130 L142 150 Q100 144 58 150 Z" fill="#7a1a1e" opacity=".5"/><path d="M58 150 Q100 144 142 150" stroke="#ffcf7a" stroke-width=".8" opacity=".6"/>`;
  s += `<path d="M36 176 L48 116 H152 L164 176" stroke="#4a2410" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M48 116 H152" stroke="#8a5a30" stroke-width="2"/>`;
  s += [[49, 117], [151, 117]].map(([x, y]) => `<path d="M${x - 5} ${y - 2} h10 v6 h-10 Z" fill="url(#${p}brass)"/>`).join('');
  // la fente de lumière (on ne voit pas l'intérieur)
  s += `<path d="M34 176 H166 L168 184 H32 Z" fill="#fffbe6" filter="url(#${p}glow)"/><path d="M32 182 H168" stroke="#fff" stroke-width="2.4" filter="url(#${p}glow)"/>`;
  // le corps de la valise : cuir, coutures, coins et serrures en laiton, poignée, étiquettes
  s += `<path d="M30 184 H170 Q174 184 174 190 V232 Q174 238 168 238 H32 Q26 238 26 232 V190 Q26 184 30 184 Z" fill="url(#${p}lea)"/><path d="M30 186 H170" stroke="#ffcf7a" stroke-width="1.4" opacity=".7"/><path d="M32 192 H168 M32 230 H168" stroke="#d9a060" stroke-width=".8" stroke-dasharray="2.4 1.6" opacity=".75"/>`;
  s += Array.from({ length: 30 }, () => `<path d="M${f(bt(r, 30, 170))} ${f(bt(r, 194, 228))} q${f(bt(r, 2, 6))} ${f(bt(r, -1, 1))} ${f(bt(r, 4, 10))} 0" stroke="#2a1206" stroke-width=".4" fill="none" opacity=".35"/>`).join('');
  s += [[26, 184, 1, 1], [174, 184, -1, 1], [26, 238, 1, -1], [174, 238, -1, -1]].map(([x, y, dx, dy]) => `<path d="M${x} ${y} h${dx * 10} v${dy * 3} h${-dx * 7} v${dy * 7} h${-dx * 3} Z" fill="url(#${p}brass)"/>`).join('');
  s += [62, 138].map((x) => `<rect x="${x - 9}" y="184" width="18" height="15" rx="2" fill="url(#${p}brass)"/><rect x="${x - 5}" y="188" width="10" height="7" rx="1" fill="#6a4a10"/><circle cx="${x}" cy="191.6" r="1.4" fill="#2a1a06"/><path d="M${x - 8} 185 h16" stroke="#fff6c8" stroke-width=".8"/>`).join('');
  s += `<path d="M84 186 Q84 176 100 176 Q116 176 116 186" stroke="#3a1a08" stroke-width="5" fill="none"/><path d="M86 184 Q87 179 100 179" stroke="#8a5a30" stroke-width="1" fill="none"/>`;
  s += `<g transform="translate(84 214) rotate(-8)"><ellipse rx="12" ry="8" fill="#e8d8b0"/><ellipse rx="10" ry="6" fill="none" stroke="#c1121f" stroke-width="1"/><text y="1.8" text-anchor="middle" font-family="Georgia,serif" font-size="4.6" fill="#1d3557">VENEZIA</text></g><g transform="translate(140 218) rotate(6)"><rect x="-13" y="-7" width="26" height="14" rx="1.4" fill="#2a6a8a"/><rect x="-11" y="-5" width="22" height="10" fill="none" stroke="#f2e6c8" stroke-width=".6"/><text y="1.6" text-anchor="middle" font-family="Georgia,serif" font-size="4.6" fill="#f2e6c8">GRAND HÔTEL</text></g><g transform="translate(46 212) rotate(-14)"><circle r="8" fill="#d9a03a"/><circle r="6" fill="none" stroke="#5a2a0a" stroke-width=".6"/><path d="M-3 1 L0 -3 L3 1 Z" fill="#5a2a0a"/></g>`;
  s += `<rect x="26" y="232" width="148" height="6" fill="#000" opacity=".2"/>`;
  // poussières dorées en suspension
  s += Array.from({ length: 50 }, () => { const x = bt(r, 20, 180), y = bt(r, 20, 176); return r() < 0.15 ? `<g filter="url(#${p}glow)">${star4(f(x), f(y), f(bt(r, 1.6, 3.4)), '#fff6c8')}</g>` : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(bt(r, 0.3, 1.1))}" fill="#fff2b0" opacity="${f(bt(r, 0.3, 0.9))}"/>`; }).join('');
  return card(p, 6101, s, { grain: 0.16 });
}

/* ───────────── La tête de chat, griffonnée dans un cahier ───────────── */
const DOODLE = {
  etoile: (c) => `<path d="M0 -4 L1.2 -1.2 L4 -1 L1.8 1 L2.5 4 L0 2.4 L-2.5 4 L-1.8 1 L-4 -1 L-1.2 -1.2 Z" fill="${c}"/>`,
  coeur: (c) => `<path d="M0 3.5 C-5 0 -4 -4 -1.5 -4 C-.4 -4 0 -3 0 -2.4 C0 -3 .4 -4 1.5 -4 C4 -4 5 0 0 3.5 Z" fill="${c}"/>`,
  poisson: (c) => `<ellipse rx="3.6" ry="2" fill="${c}"/><path d="M3 0 l2.6 -2 v4 Z" fill="${c}"/>`,
  oiseau: (c) => `<path d="M-4 0 q2 -2.4 4 0 q2 -2.4 4 0" stroke="${c}" stroke-width="1" fill="none"/>`,
  fleur: (c) => `${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-2" rx="1.3" ry="2" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="1" fill="#f6efe0"/>`,
  feuille: (c) => `<path d="M-3.5 2.5 Q-3 -3 3.5 -2.5 Q3 3 -3.5 2.5 Z" fill="${c}"/><path d="M-3 2 L3 -2" stroke="#f6efe0" stroke-width=".4"/>`,
  note: (c) => `<ellipse cx="-1" cy="2" rx="1.6" ry="1.2" fill="${c}"/><path d="M.5 2 V-3.5 L3 -2.5" stroke="${c}" stroke-width=".8" fill="none"/>`,
  spirale: (c) => `<path d="M0 0 q1 -1 1.5 0 q.5 2 -1.5 2.2 q-3 0 -2.8 -2.6 q.4 -3 3.6 -2.8 q4 .6 3.4 4.4" stroke="${c}" stroke-width=".8" fill="none"/>`,
  tasse: (c) => `<path d="M-3 -2 H2.4 V1.4 Q2.4 3 0 3 H-.6 Q-3 3 -3 1.4 Z" fill="${c}"/><path d="M2.4 -1 q2 0 1.6 1.6 q-.4 1 -1.6 .8" stroke="${c}" stroke-width=".7" fill="none"/>`,
  cle: (c) => `<circle cx="-2.4" r="1.6" fill="none" stroke="${c}" stroke-width=".8"/><path d="M-.8 0 H4 M3 0 V1.4" stroke="${c}" stroke-width=".8"/>`,
  ballon: (c) => `<ellipse cy="-1" rx="2.2" ry="2.8" fill="${c}"/><path d="M0 1.8 q1 1.6 -.4 3" stroke="${c}" stroke-width=".4" fill="none"/>`,
  champignon: (c) => `<path d="M-3.4 0 Q-3.4 -3.6 0 -3.6 Q3.4 -3.6 3.4 0 Z" fill="${c}"/><rect x="-1" y="0" width="2" height="3" fill="${c}" opacity=".6"/>`,
  nuage: (c) => `<path d="M-4 1.5 Q-4.6 -1 -2 -1.2 Q-1.4 -3.6 1 -2.6 Q3.4 -3 3.6 -.6 Q5 0 4 1.5 Z" fill="${c}"/>`,
  eclair: (c) => `<path d="M1 -4 L-2 .4 H.4 L-1 4 L2.4 -.8 H0 Z" fill="${c}"/>`,
  lune: (c) => `<path d="M.6 -3.6 A3.6 3.6 0 1 0 3 2.6 A2.8 2.8 0 1 1 .6 -3.6 Z" fill="${c}"/>`,
  arbre: (c) => `<path d="M0 3 V0" stroke="${c}" stroke-width=".9"/><circle cy="-1.4" r="2.4" fill="${c}"/>`,
  goutte: (c) => `<path d="M0 -3.6 Q2.6 0 2.4 1.4 A2.4 2.4 0 0 1 -2.4 1.4 Q-2.6 0 0 -3.6 Z" fill="${c}"/>`,
  croix: (c) => `<path d="M-2.4 -2.4 L2.4 2.4 M2.4 -2.4 L-2.4 2.4" stroke="${c}" stroke-width="1"/>`,
};
export function TETE(p) {
  const r = rng(6202), ink = '#24243a';
  const inE = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  const inT = (x, y, a, b, c) => { const s1 = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]), s2 = (c[0] - b[0]) * (y - b[1]) - (c[1] - b[1]) * (x - b[0]), s3 = (a[0] - c[0]) * (y - c[1]) - (a[1] - c[1]) * (x - c[0]); return (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0); };
  const CX = 102, CY = 150;
  const earL = [[44, 124], [56, 50], [92, 98]], earR = [[112, 98], [148, 50], [160, 124]];
  const earLi = [[56, 112], [60, 66], [84, 100]], earRi = [[120, 100], [144, 66], [148, 112]];
  const inHead = (x, y) => inE(x, y, CX, CY, 64, 56) || inT(x, y, ...earL) || inT(x, y, ...earR);
  const eyes = [[80, 144], [124, 144]];
  let s = `<defs>${lin(p, 'desk', ['#8a5a32', '#5e3a1e'])}${lin(p, 'pen', ['#f4c430', '#e0a010', '#b87a08'], 0, 1)}</defs><rect width="200" height="280" fill="url(#${p}desk)"/>${Array.from({ length: 14 }, (_, k) => `<path d="M-10 ${k * 22 + 6} Q100 ${k * 22 + (k % 3) * 4} 210 ${k * 22 + 10}" stroke="#3e2410" stroke-width=".8" fill="none" opacity=".45"/>`).join('')}`;
  // le cahier, un peu de travers
  s += `<g transform="rotate(-3 100 140)"><rect x="18" y="14" width="172" height="250" rx="3" fill="#000" opacity=".4" filter="url(#${p}b6)"/><rect x="14" y="8" width="172" height="250" rx="3" fill="#fbf8ef"/>`;
  s += Array.from({ length: 22 }, (_, k) => `<path d="M14 ${30 + k * 10.6} H186" stroke="#9fb7d0" stroke-width=".55" opacity=".6"/>`).join('') + `<path d="M36 8 V258" stroke="#e8a0a0" stroke-width=".8"/>`;
  s += Array.from({ length: 16 }, (_, k) => `<circle cx="22" cy="${22 + k * 15}" r="3" fill="#2a2a2a"/><path d="M14 ${22 + k * 15} Q8 ${19 + k * 15} 10 ${14 + k * 15}" stroke="#9a9aa0" stroke-width="2" fill="none"/>`).join('');
  s += `<circle cx="160" cy="226" r="20" fill="none" stroke="#a87a4a" stroke-width="3" opacity=".22"/><circle cx="160" cy="226" r="17" fill="#a87a4a" opacity=".06"/>`;
  // les petits dessins : contour dense, rayures orange sur le front, intérieur des oreilles rose, museau clair
  const names = Object.keys(DOODLE);
  let d = '';
  const put = (x, y, nm, col, sc = 0.8, rot = bt(r, -35, 35)) => { d += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(sc)})">${DOODLE[nm](col)}</g>`; };
  const contour = [];
  for (let k = 0; k < 140; k++) { const a = (k / 140) * Math.PI * 2; const x = CX + Math.cos(a) * 64, y = CY + Math.sin(a) * 56; if (!(inT(x, y - 3, ...earL) || inT(x, y - 3, ...earR))) contour.push([x, y]); }
  [earL, earR].forEach(([a, b, c]) => { [[a, b], [b, c]].forEach(([u, v]) => { for (let k = 0; k <= 14; k++) contour.push([u[0] + (v[0] - u[0]) * (k / 14), u[1] + (v[1] - u[1]) * (k / 14)]); }); });
  contour.forEach(([x, y]) => put(x, y, pick(r, ['etoile', 'spirale', 'croix', 'coeur', 'note']), ink, 0.62));
  for (let y = 54; y < 206; y += 6.6) for (let x = 46; x < 160; x += 6.6) {
    const jx = x + bt(r, -1.4, 1.4) + (Math.round(y / 6.6) % 2 ? 3.3 : 0), jy = y + bt(r, -1.4, 1.4);
    if (!inHead(jx, jy) || !inHead(jx + 4, jy) || !inHead(jx - 4, jy) || !inHead(jx, jy + 4)) continue;
    if (eyes.some(([ex, ey]) => ((jx - ex) / 15) ** 2 + ((jy - ey) / 11) ** 2 < 1)) continue;
    if (Math.hypot(jx - CX, jy - 170) < 8) continue;
    let col = pick(r, [ink, ink, '#4a4a6a', '#e76f51', '#2a9d8f', '#e9a03a', '#8e5fa8']), sc = bt(r, 0.62, 0.8), nm = pick(r, names);
    if (inT(jx, jy, ...earLi) || inT(jx, jy, ...earRi)) { col = pick(r, ['#f28fa8', '#e86a8a', '#f4a6b8']); nm = pick(r, ['coeur', 'fleur', 'ballon']); }
    else if (jy < 132 && [88, 102, 116].some((sx) => Math.abs(jx - sx + (jy - 110) * 0.15 * Math.sign(sx - 102)) < 4.4)) { col = pick(r, ['#e76f51', '#d9541e', '#e9a03a']); nm = pick(r, ['feuille', 'goutte', 'eclair']); sc = 0.85; }
    else if (inE(jx, jy, CX, 178, 26, 18)) { if (r() < 0.55) continue; col = pick(r, ['#9aa8b8', '#b8a8c8']); sc = 0.55; }
    else if (jx < 70 || jx > 134) col = pick(r, [ink, ink, '#4a4a6a', '#8e5fa8']);
    put(jx, jy, nm, col, sc);
  }
  s += d;
  // les yeux en amande, faits de petites feuilles, l'iris en pointillés, la pupille fendue
  s += eyes.map(([ex, ey], i) => `<g transform="translate(${ex} ${ey}) rotate(${i ? -8 : 8})"><path d="M-14 0 Q0 -12 14 0 Q0 12 -14 0 Z" fill="#fbf8ef" stroke="${ink}" stroke-width="1.3"/>${Array.from({ length: 30 }, (_, k) => { const a = (k / 30) * Math.PI * 2, rr = 3 + (k % 3) * 2; return `<circle cx="${f(Math.cos(a) * rr)}" cy="${f(Math.sin(a) * rr)}" r=".9" fill="${k % 2 ? '#2a9d8f' : '#8ac926'}"/>`; }).join('')}<path d="M0 -8 Q2.4 0 0 8 Q-2.4 0 0 -8 Z" fill="${ink}"/><circle cx="-2.6" cy="-2.6" r="1.4" fill="#fff"/>${Array.from({ length: 7 }, (_, k) => `<path d="M${-12 + k * 4} ${f(-7.4 + Math.abs(k - 3) * 1.2)} l${-1 + k * 0.3} -4" stroke="${ink}" stroke-width=".8"/>`).join('')}</g>`).join('');
  s += `<g transform="translate(${CX} 170) scale(2.2)">${DOODLE.coeur('#e86a8a')}</g><path d="M${CX} 178 V182 M${CX - 10} 184 Q${CX - 5} 190 ${CX} 182 Q${CX + 5} 190 ${CX + 10} 184" stroke="${ink}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
  s += [[-1, 172, -0.25], [-1, 182, 0], [-1, 192, 0.25], [1, 172, -0.25], [1, 182, 0], [1, 192, 0.25]].map(([dir, yy, sl]) => Array.from({ length: 7 }, (_, k) => `<path d="M${f(CX + dir * (26 + k * 7))} ${f(yy + k * 7 * sl)} l${dir * 4} ${f(sl * 4)}" stroke="${ink}" stroke-width="1" stroke-linecap="round"/>`).join('')).join('');
  s += `<text x="178" y="250" text-anchor="end" font-family="Georgia,serif" font-style="italic" font-size="8" fill="${ink}" opacity=".55">cours de maths, mardi</text></g>`;
  // le crayon et la gomme posés sur le bureau
  s += `<g transform="translate(150 262) rotate(-28)"><rect x="-6" y="-60" width="6" height="0" fill="none"/><path d="M-3.4 -70 H3.4 V30 H-3.4 Z" fill="url(#${p}pen)"/><path d="M-1.1 -70 V30 M1.1 -70 V30" stroke="#b87a08" stroke-width=".5"/><path d="M-3.4 30 L0 44 L3.4 30 Z" fill="#e9c89a"/><path d="M-1 39.6 L0 44 L1 39.6 Z" fill="#2a2a2a"/><rect x="-3.6" y="-80" width="7.2" height="10" fill="#f28fa8"/><rect x="-3.6" y="-72" width="7.2" height="3" fill="#c9ccd2"/></g><g transform="translate(26 254) rotate(12)"><rect x="-10" y="-5" width="20" height="10" rx="2" fill="#f4f4f0"/><rect x="2" y="-5" width="8" height="10" rx="1" fill="#2a6ad8"/></g>`;
  s += Array.from({ length: 8 }, () => `<path d="M${f(bt(r, 40, 70))} ${f(bt(r, 258, 272))} q1 -1 2 0" stroke="#e8e0d0" stroke-width="1.2" fill="none"/>`).join('');
  return card(p, 6202, s, { grain: 0.14 });
}

/* ───────────── Deux frères sur le toit de la cité, la tour Eiffel au loin ───────────── */
function eiffel(p, x, base, H) {
  // silhouette fidèle : quatre pieds arqués, deux plateformes, flèche
  const w = H * 0.36;
  const P = (t, side) => { const ww = w * (t < 0.3 ? 1 - t * 1.6 : 0.52 - (t - 0.3) * 0.62) ** 1.25; return [x + side * ww, base - t * H]; };
  let s = `<path d="M${f(x - w)} ${base} ${Array.from({ length: 21 }, (_, k) => { const [a, b] = P(k / 20, -1); return `L${f(a)} ${f(b)}`; }).join(' ')} L${f(x)} ${f(base - H * 1.08)} ${Array.from({ length: 21 }, (_, k) => { const [a, b] = P(1 - k / 20, 1); return `L${f(a)} ${f(b)}`; }).join(' ')} L${f(x + w)} ${base} Q${f(x)} ${f(base - H * 0.24)} ${f(x - w)} ${base} Z" fill="url(#${p}eif)"/>`;
  s += `<g stroke="#fff2b0" stroke-width=".35" opacity=".55">${Array.from({ length: 22 }, (_, k) => { const t0 = 0.02 + k * 0.042, [a0, b0] = P(t0, -1), [a1, b1] = P(t0 + 0.042, 1), [c0] = P(t0, 1), [c1] = P(t0 + 0.042, -1); return `<path d="M${f(a0)} ${f(b0)} L${f(a1)} ${f(b1)} M${f(c0)} ${f(b0)} L${f(c1)} ${f(b1)}"/>`; }).join('')}</g>`;
  [0.24, 0.46, 0.86].forEach((t, k) => { const [a, b] = P(t, -1), [c] = P(t, 1); s += `<rect x="${f(a - 1.6)}" y="${f(b - 1.4)}" width="${f(c - a + 3.2)}" height="${k === 2 ? 2 : 2.8}" fill="#ffe7a0"/>`; });
  s += `<path d="M${f(x)} ${f(base - H * 1.08)} V${f(base - H * 1.18)}" stroke="#ffe7a0" stroke-width=".8"/><circle cx="${f(x)}" cy="${f(base - H * 1.18)}" r="1.2" fill="#fff" filter="url(#${p}glow)"/>`;
  return s;
}
export function CITE(p) {
  const r = rng(6303), G = gens(p);
  let s = `<defs>${lin(p, 'sk', ['#05061a', '#1a1840', '#5a3a5a', '#c9784a'])}${lin(p, 'eif', ['#ffe28a', '#e0a030', '#9a5a10'])}${rad(p, 'halo', ['#ffcf6a@.55', '#ffcf6a@0'])}${lin(p, 'tw', ['#2e2a44', '#1a1828'])}${lin(p, 'roof', ['#3a3644', '#1c1a22'])}${lin(p, 'hood', ['#2a2a32', '#121216'], 1, 0)}${lin(p, 'hood2', ['#3a3226', '#16130e'], 1, 0)}</defs><rect width="200" height="280" fill="url(#${p}sk)"/>`;
  s += Array.from({ length: 70 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 0, 100) ** 1.1 / 1.6)}" r="${f(bt(r, 0.2, 0.8))}" fill="#fff" opacity="${f(bt(r, 0.3, 0.9))}"/>`).join('');
  s += `<circle cx="36" cy="40" r="9" fill="#f6f0dc"/><circle cx="39" cy="38" r="8" fill="#1a1840" opacity=".2"/>`;
  // Paris au loin, dans la brume
  s += `<path d="M-10 168 ${Array.from({ length: 41 }, (_, k) => `L${k * 5} ${f(160 - Math.abs(Math.sin(k * 1.7)) * 8 - (k % 7 === 0 ? 8 : 0))}`).join(' ')} L210 168 Z" fill="#2a2440"/>${Array.from({ length: 80 }, () => `<rect x="${f(bt(r, 0, 200))}" y="${f(bt(r, 150, 168))}" width=".9" height=".9" fill="${pick(r, ['#ffd98a', '#fff2c0', '#ffb070'])}" opacity=".8"/>`).join('')}`;
  s += `<circle cx="130" cy="100" r="70" fill="url(#${p}halo)"/>`;
  s += eiffel(p, 130, 166, 116);
  s += `<g fill="#0a0812"><circle cx="128.8" cy="37.6" r=".9"/><path d="M128.2 38.4 h1.2 v2 h-1.2 Z"/><circle cx="131.4" cy="37.8" r=".9"/><path d="M130.8 38.6 h1.2 v2 h-1.2 Z"/></g>`;
  s += `<rect y="160" width="200" height="14" fill="#5a3a5a" opacity=".25" filter="url(#${p}b2)"/>`;
  // les tours de la cité, balcons et paraboles
  const tower = (x, w, top, floors) => {
    let t = `<rect x="${x}" y="${top}" width="${w}" height="${290 - top}" fill="url(#${p}tw)"/><rect x="${x}" y="${top}" width="${w}" height="3" fill="#4a4660"/>`;
    const fh = (290 - top) / floors;
    for (let i = 0; i < floors; i++) for (let xx = x + 3; xx < x + w - 6; xx += 9) {
      const y = top + 5 + i * fh, lit = r() < 0.38;
      t += `<rect x="${f(xx)}" y="${f(y)}" width="6" height="${f(fh * 0.5)}" fill="${lit ? pick(r, ['#ffd98a', '#ffe9b8', '#9fd3ff', '#ffb070']) : '#0e0c18'}" opacity="${lit ? f(bt(r, 0.7, 1)) : 1}"/>`;
      if (lit && r() < 0.4) t += `<rect x="${f(xx)}" y="${f(y)}" width="2.4" height="${f(fh * 0.5)}" fill="#c9502a" opacity=".5"/>`;
      t += `<rect x="${f(xx - 1)}" y="${f(y + fh * 0.5)}" width="8" height="1.4" fill="#4a4660"/>`;
      if (r() < 0.08) t += `<ellipse cx="${f(xx + 6)}" cy="${f(y + fh * 0.32)}" rx="2" ry="2.6" fill="#8a8aa0"/>`;
    }
    return t;
  };
  s += tower(-8, 58, 104, 16) + tower(156, 56, 120, 14) + tower(56, 34, 170, 9);
  // le toit et le muret
  s += `<path d="M-10 212 H210 V290 H-10 Z" fill="url(#${p}roof)"/><rect x="-10" y="204" width="220" height="12" fill="#4a4652"/><path d="M-10 204 H210" stroke="#7a7488" stroke-width="1"/>${Array.from({ length: 50 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 216, 280))}" r=".6" fill="#5a5664" opacity=".6"/>`).join('')}`;
  // les deux frères assis sur le muret, de dos
  const back = (x, k, hood, fill, rim) => {
    let b = `<g transform="translate(${x} 206) scale(${k})">`;
    b += `<path d="M-30 4 Q-34 -40 -24 -56 Q-14 -66 0 -66 Q14 -66 24 -56 Q34 -40 30 4 Z" fill="url(#${p}${fill})"/>`;
    b += `<path d="M-30 4 Q-38 -20 -32 -44 Q-30 -54 -22 -56 Q-26 -30 -22 4 Z M30 4 Q38 -20 32 -44 Q30 -54 22 -56 Q26 -30 22 4 Z" fill="#000" opacity=".35"/><path d="M-22 -56 Q-26 -30 -22 4 M22 -56 Q26 -30 22 4" stroke="#000" stroke-width="1.6" opacity=".5" fill="none"/><path d="M-28 -48 Q-18 -60 -8 -60 M28 -48 Q18 -60 8 -60" stroke="#fff" stroke-width="1" opacity=".12" fill="none"/>`;
    b += `<path d="M-2 -60 Q0 -30 -2 2" stroke="#000" stroke-width="2" opacity=".3" fill="none"/><path d="M-22 -30 Q-12 -24 -4 -28 M10 -26 Q18 -22 24 -30 M-24 -10 Q-14 -4 -8 -10" stroke="#000" stroke-width="1.6" opacity=".25" fill="none"/>`;
    if (hood) b += `<path d="M-15 -60 Q-18 -92 0 -94 Q18 -92 15 -60 Q8 -54 0 -54 Q-8 -54 -15 -60 Z" fill="url(#${p}${fill})"/><path d="M-12 -62 Q0 -56 12 -62" stroke="#000" stroke-width="1.6" opacity=".35" fill="none"/><path d="M0 -92 Q2 -76 0 -58" stroke="#000" stroke-width="1" opacity=".3" fill="none"/>`;
    else b += `<path d="M-7 -60 L-7 -70 Q0 -73 7 -70 L7 -60 Z" fill="#4a2c1c"/><path d="M-12 -72 Q-13 -94 0 -94 Q13 -94 12 -72 Q0 -76 -12 -72 Z" fill="#1a1612"/><path d="M-12 -84 Q0 -96 12 -84 Q14 -90 10 -94 Q0 -100 -10 -94 Q-14 -90 -12 -84 Z" fill="#0e0c0a"/><path d="M-6 -73 Q0 -78 6 -73" stroke="#2a2420" stroke-width="2" fill="none"/>`;
    b += `<path d="M${rim > 0 ? 24 : -24} -56 Q${rim * 34} -40 ${rim * 30} 4" stroke="#ffb35a" stroke-width="1.8" fill="none" opacity=".75"/>`;
    if (hood) b += `<path d="M${rim * 12} -88 Q${rim * 18} -76 ${rim * 15} -60" stroke="#ffb35a" stroke-width="1.4" fill="none" opacity=".7"/>`;
    return b + `</g>`;
  };
  s += back(84, 0.74, true, 'hood', 1) + back(130, 0.72, false, 'hood2', 1);
  s += `<path d="M104 160 q2 -4 0 -8 q-2 -4 1 -8" stroke="#d8d8e0" stroke-width=".8" fill="none" opacity=".25"/>`;
  return card(p, 6303, s + G.defs(), { grain: 0.18 });
}

/* ───────────── Jeux d'ombres : le chat et son ombre de chat botté ───────────── */
export function OMBRE_CHAT(p) {
  const r = rng(6404);
  let s = `<defs>${rad(p, 'lt', ['#ffe9b8', '#d9a868', '#6a4224'], '82%', '72%', '85%')}${lin(p, 'fl', ['#6a4026', '#3a2010'])}${lin(p, 'fur', ['#e8a050', '#c87a30', '#8a4a1a'], 0.6, 1)}${rad(p, 'flame', ['#fffbe6', '#ffd25a', '#ff7a1a@0'])}${silFilter(p, [0.16, 0.08, 0.04], 0.8, 0.9)}</defs>`;
  s += `<rect width="200" height="280" fill="url(#${p}lt)"/>${Array.from({ length: 30 }, () => `<ellipse cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 0, 200))}" rx="${f(bt(r, 6, 20))}" ry="${f(bt(r, 3, 8))}" fill="#7a4a24" opacity=".05"/>`).join('')}`;
  s += `<rect x="0" y="196" width="200" height="6" fill="#4a2a16"/>`;
  // le plancher
  s += `<path d="M0 202 H200 V280 H0 Z" fill="url(#${p}fl)"/>${Array.from({ length: 10 }, (_, k) => `<path d="M${-80 + k * 36} 280 L${40 + k * 16} 202" stroke="#2a160a" stroke-width=".8"/>`).join('')}${[214, 232, 258].map((y) => `<path d="M0 ${y} H200" stroke="#2a160a" stroke-width=".5" opacity=".6"/>`).join('')}`;
  // l'ombre portée : sur le sol puis sur le mur, le chat botté (chapeau à plume, cape, bottes, rapière)
  s += `<path d="M150 236 L70 202 L110 202 L176 236 Z" fill="#2a1408" opacity=".45" filter="url(#${p}b2)"/>`;
  s += `<g filter="url(#${p}sil)" transform="translate(-6 -4) scale(1.04)">`;
  s += `<path d="M58 198 Q54 190 64 188 L72 188 L74 162 L70 154 L92 150 L90 160 L88 198 Z"/><path d="M68 160 L96 152 L98 162 L72 170 Z"/>`;
  s += `<path d="M94 198 Q92 190 100 188 L106 188 L108 162 L104 156 L124 152 L122 162 L118 198 Z"/><path d="M102 162 L128 152 L130 162 L106 170 Z"/>`;
  s += `<path d="M76 158 Q72 130 78 112 Q84 100 98 102 Q110 106 112 122 Q114 140 112 158 Z"/>`;
  s += `<path d="M96 104 Q130 108 150 140 Q164 168 168 196 Q150 184 136 190 Q140 170 124 150 Q116 132 102 122 Z"/>`;
  s += `<path d="M112 150 Q136 150 146 128 Q150 116 144 106" stroke="#000" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  s += `<circle cx="88" cy="88" r="15"/><path d="M76 92 Q66 92 62 98 Q68 104 80 102 Z"/><path d="M80 80 L74 64 L88 74 Z"/><path d="M64 98 l-12 -4 M64 100 l-12 2" stroke="#000" stroke-width="1"/>`;
  s += `<ellipse cx="88" cy="72" rx="34" ry="7" transform="rotate(-14 88 72)"/><path d="M72 72 Q74 48 92 48 Q108 50 106 68 Z"/><path d="M96 54 Q120 26 146 34 Q160 40 156 56 Q146 44 130 46 Q118 50 108 60 Z"/><path d="M104 58 Q128 40 150 48" stroke="#000" stroke-width="2" fill="none"/>`;
  s += `<path d="M80 114 Q64 116 52 108" stroke="#000" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="50" cy="107" r="5"/><path d="M47 104 Q42 96 52 98" stroke="#000" stroke-width="2.4" fill="none"/><path d="M50 106 L8 40" stroke="#000" stroke-width="1.8"/><path d="M42 98 L56 106" stroke="#000" stroke-width="3"/>`;
  s += `<path d="M108 120 Q120 132 112 142" stroke="#000" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M76 136 H112" stroke="#000" stroke-width="4"/>`;
  s += `</g>`;
  // la bougie qui éclaire
  s += `<g transform="translate(184 236)"><ellipse cy="2" rx="12" ry="3" fill="#000" opacity=".3"/><path d="M-9 0 Q-9 4 0 4 Q9 4 9 0 L7 -2 H-7 Z" fill="#c9a24a"/><rect x="-4" y="-26" width="8" height="25" fill="#f6efe0"/><path d="M-4 -26 Q0 -24 4 -26 L4 -20 Q2 -18 2 -14 Q0 -16 -1 -20 Q-3 -22 -4 -20 Z" fill="#fff"/><path d="M0 -26 V-29" stroke="#1a1a1a" stroke-width=".8"/><circle cy="-34" r="16" fill="url(#${p}flame)" opacity=".6"/><path d="M0 -42 Q4.6 -34 0 -28.6 Q-4.6 -34 0 -42 Z" fill="#ffd25a"/><path d="M0 -38 Q2 -33 0 -30 Q-2 -33 0 -38 Z" fill="#fffbe6"/></g>`;
  // le vrai chat, roux tigré, assis de profil, qui regarde son ombre
  s += `<g transform="translate(148 238)"><ellipse cx="2" cy="-1" rx="26" ry="5" fill="#000" opacity=".35"/>`;
  s += `<path d="M14 -4 Q36 -2 34 -18 Q32 -26 26 -24" stroke="#c87a30" stroke-width="5.4" fill="none" stroke-linecap="round"/><path d="M14 -4 Q36 -2 34 -18" stroke="#8a4a1a" stroke-width="5.4" fill="none" stroke-dasharray="3 4" stroke-linecap="round" opacity=".7"/>`;
  s += `<path d="M-14 -2 Q-18 -24 -10 -38 Q-4 -46 6 -44 Q18 -40 20 -24 Q22 -10 16 -2 Z" fill="url(#${p}fur)"/>`;
  s += `<path d="M-12 -2 Q-14 -14 -10 -24 L-6 -2 Z" fill="#f2c890"/><path d="M-10 -2 V-14 M-4 -2 V-12" stroke="#8a4a1a" stroke-width=".7"/>`;
  s += [-34, -28, -22, -16, -10].map((y, k) => `<path d="M${2 + k} ${y} Q10 ${y - 3} 18 ${y + 2}" stroke="#8a4a1a" stroke-width="1.6" fill="none" opacity=".75"/>`).join('');
  s += `<path d="M-12 -44 Q-16 -58 -6 -62 Q6 -62 6 -50 Q4 -42 -6 -40 Q-12 -40 -12 -44 Z" fill="url(#${p}fur)"/><path d="M-10 -58 L-12 -70 L-4 -61 Z M0 -60 L4 -71 L6 -58 Z" fill="#c87a30"/><path d="M-10 -59 L-11 -66 L-6 -61 Z" fill="#f2a0a0" opacity=".7"/>`;
  s += `<path d="M-15 -48 Q-18 -46 -16 -43 Q-12 -42 -10 -44" fill="#f2c890"/><ellipse cx="-9" cy="-52" rx="2" ry="2.4" fill="#d9e85a"/><ellipse cx="-9.4" cy="-52" rx=".7" ry="2" fill="#1a1a1a"/><circle cx="-9.8" cy="-53" r=".5" fill="#fff"/><path d="M-16.4 -47 l1.4 .4" stroke="#d96a7a" stroke-width="1.2"/>`;
  s += `<path d="M-15 -45 l-12 -2 M-15 -44 l-12 2 M-14 -43 l-10 4" stroke="#fff6e0" stroke-width=".4"/><path d="M-6 -60 Q0 -62 4 -56 M-8 -56 Q-2 -58 2 -52" stroke="#8a4a1a" stroke-width="1" fill="none"/>`;
  s += `<path d="M4 -44 Q14 -40 18 -30" stroke="#ffe0b0" stroke-width="1.4" fill="none" opacity=".7"/>`;
  s += Array.from({ length: 40 }, () => { const x = bt(r, -12, 18), y = bt(r, -42, -4); return `<path d="M${f(x)} ${f(y)} l${f(bt(r, -1, 1))} ${f(bt(r, 1.4, 2.6))}" stroke="${pick(r, ['#8a4a1a', '#f2b060'])}" stroke-width=".4" opacity=".6"/>`; }).join('');
  s += `</g>`;
  return card(p, 6404, s, { grain: 0.16 });
}

/* ───────────── Jeux d'ombres : l'enfant et son ombre de super-héros ───────────── */
export function OMBRE_HEROS(p) {
  const r = rng(6505), G = gens(p), H = gens(p + 'h');
  let s = `<defs>${lin(p, 'w', ['#2a3460', '#3e4a80'])}${rad(p, 'lt', ['#fff6dc@.75', '#fff6dc@0'], '50%', '50%', '50%')}${lin(p, 'fl', ['#4a3a5a', '#2a2238'])}${silFilter(p, [0.05, 0.05, 0.12], 0.82, 1.2)}</defs>`;
  s += `<rect width="200" height="280" fill="url(#${p}w)"/>${Array.from({ length: 34 }, () => { const x = bt(r, 0, 200), y = bt(r, 0, 190); return `<path d="M${f(x)} ${f(y - 2)} l.6 1.4 1.4 .6 -1.4 .6 -.6 1.4 -.6 -1.4 -1.4 -.6 1.4 -.6 Z" fill="#c9d4ff" opacity=".35"/>`; }).join('')}`;
  s += `<ellipse cx="96" cy="120" rx="96" ry="84" fill="url(#${p}lt)"/>`;
  // fenêtre au clair de lune et poster
  s += `<rect x="150" y="20" width="44" height="58" fill="#0e1430" stroke="#c9cce0" stroke-width="2.4"/><path d="M172 20 V78 M150 49 H194" stroke="#c9cce0" stroke-width="1.6"/><circle cx="184" cy="32" r="6" fill="#f6f0dc"/><rect x="14" y="26" width="26" height="36" fill="#e9c46a" transform="rotate(-4 27 44)"/><path d="M20 52 L27 34 L34 52 Z" fill="#e63946" transform="rotate(-4 27 44)"/>`;
  // l'ombre : un super-héros qui s'envole, poing en avant, cape au vent (dessinée puis aplatie en ombre)
  s += `<g filter="url(#${p}sil)"><g transform="translate(104 92) rotate(-34) scale(1.25)">`;
  // cape qui claque au vent, en plis
  s += `<path d="M26 -8 Q4 -30 -30 -30 Q-46 -30 -62 -40 Q-58 -30 -66 -24 Q-54 -22 -60 -12 Q-46 -16 -44 -6 Q-30 -12 -20 -4 Q0 -4 22 0 Z"/>`;
  // jambes tendues derrière, bottes
  s += `<path d="M-10 -2 L-48 -8" stroke="#000" stroke-width="10" stroke-linecap="round"/><path d="M-10 6 L-44 14" stroke="#000" stroke-width="10" stroke-linecap="round"/><path d="M-50 -12 Q-60 -10 -58 -4 L-46 -4 Z M-46 10 Q-56 14 -52 20 L-42 18 Z"/>`;
  // torse en V, épaules larges
  s += `<path d="M32 -10 Q20 -14 4 -10 Q-10 -6 -14 -4 L-14 10 Q-2 10 8 10 Q22 12 32 8 Z"/>`;
  // le bras en avant, poing fermé
  s += `<path d="M28 -6 L52 -12 L66 -14" stroke="#000" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="70" cy="-14" r="6"/>`;
  // l'autre bras le long du corps
  s += `<path d="M24 6 L8 16 L-4 18" stroke="#000" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
  // la tête et la mèche
  s += `<circle cx="40" cy="-10" r="9"/><path d="M44 -20 Q50 -24 54 -18 Q48 -18 46 -14 Z"/><path d="M34 -2 L40 -2 L38 4 Z"/></g></g>`;
  // le sol, le lit
  s += `<path d="M0 212 H200 V280 H0 Z" fill="url(#${p}fl)"/><rect y="208" width="200" height="5" fill="#5a4a6a"/>`;
  s += `<rect x="146" y="176" width="60" height="40" rx="4" fill="#3a5a9a"/><rect x="146" y="168" width="60" height="14" rx="5" fill="#e8e8f0"/><path d="M150 196 Q170 190 200 198" stroke="#2a4a8a" stroke-width="2" fill="none"/>`;
  // l'enfant : pyjama, serviette nouée en cape, passoire sur la tête, poing levé
  s += `<path d="M78 166 Q60 190 56 236 Q70 230 84 236 Q88 200 92 172 Z" fill="#d42a2a"/><path d="M62 220 Q70 216 80 222" stroke="#a81a1a" stroke-width="1.4" fill="none"/>`;
  s += G.person({ x: 86, y: 150, k: 0.42, skin: '#f2c8a4', hair: '#5a3a22', style: 'court', top: '#7ab0e0', kind: 'sweat', pants: true, bottoms: '#7ab0e0', shoes: '#e8e8ee', armL: 'down', armR: 'up', mouth: 'grin', eyes: '#3a5a7a' });
  s += `<g transform="translate(86 150) scale(.42)"><path d="M-15 -8 Q-16 -30 0 -31 Q16 -30 15 -8 Z" fill="#c9ccd4"/><path d="M-17 -8 H17" stroke="#9a9ea8" stroke-width="2.4"/>${[[-8, -14], [-2, -16], [4, -16], [10, -13], [-5, -22], [2, -23], [8, -20], [-10, -20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#6a6e78"/>`).join('')}<path d="M15 -12 h9" stroke="#c9ccd4" stroke-width="3"/><path d="M-12 -26 q8 -6 16 -2" stroke="#fff" stroke-width="1.4" fill="none" opacity=".7"/></g>`;
  s += `<path d="M78 166 Q86 172 94 166" stroke="#a81a1a" stroke-width="2.4" fill="none"/>`;
  // la lampe torche posée au sol, qui éclaire l'enfant
  s += `<g transform="translate(150 246) rotate(200)"><path d="M0 0 L120 -40 L120 40 Z" fill="#fff6dc" opacity=".08"/><rect x="-18" y="-4" width="18" height="8" rx="2" fill="#2a2a32"/><path d="M0 -6 L8 -8 V8 L0 6 Z" fill="#4a4a56"/><ellipse cx="8" rx="1.6" ry="8" fill="#fffbe6" filter="url(#${p}glow)"/></g>`;
  s += `<g><rect x="20" y="238" width="18" height="12" rx="2" fill="#e9c46a"/><rect x="40" y="242" width="12" height="8" rx="2" fill="#2a9d8f"/><path d="M24 238 V232 H34 V238" stroke="#c99a3a" stroke-width="1.4" fill="none"/></g>`;
  return card(p, 6505, s + G.defs() + H.defs(), { grain: 0.16 });
}

/* ───────────── Combat de boxe entre deux robots casqués ───────────── */
export function BOXE(p) {
  const r = rng(6606);
  let s = `<defs>${lin(p, 'bg', ['#05040c', '#170b26', '#2a1236'])}${rad(p, 'spot', ['#ffffff@.38', '#ffffff@0'], '50%', '0%', '100%')}${lin(p, 'gold', ['#fff6c0', '#e8b93a', '#8a6210', '#d4a93a'], 1, 1)}${lin(p, 'chrome', ['#ffffff', '#b8bec8', '#4a505c', '#d8dde4'], 1, 1)}${rad(p, 'skA', ['#e6b08a', '#c88a62', '#7a4a2e'], '38%', '30%', '75%')}${rad(p, 'skB', ['#9a6a4a', '#6e4428', '#3a2010'], '38%', '30%', '75%')}${rad(p, 'gR', ['#ff6a6a', '#c1121f', '#5a0408'], '35%', '30%', '75%')}${rad(p, 'gB', ['#6aa0ff', '#1d4f9e', '#08204a'], '35%', '30%', '75%')}${rad(p, 'gK', ['#5a5a66', '#16161c', '#000000'], '35%', '30%', '75%')}${lin(p, 'canvas', ['#2a4a8a', '#16305e'])}${lin(p, 'beam', ['#d8c8ff@.35', '#d8c8ff@0'])}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  // rampe de projecteurs et faisceaux dans la fumée
  s += `<rect x="0" y="6" width="200" height="4" fill="#2a2a34"/>${[20, 60, 100, 140, 180].map((x) => `<path d="M${x} 10 L${x - 30} 210 H${x + 30} Z" fill="url(#${p}beam)"/><circle cx="${x}" cy="10" r="3" fill="#fff" filter="url(#${p}glow)"/>`).join('')}`;
  // la pyramide de lumière
  s += `<g stroke="#ff4fd8" stroke-width=".9" fill="none" opacity=".85" filter="url(#${p}glow)"><path d="M100 26 L18 142 H182 Z"/>${Array.from({ length: 7 }, (_, k) => { const t = (k + 1) / 8; return `<path d="M${f(100 - 82 * t)} ${f(26 + 116 * t)} H${f(100 + 82 * t)}"/>`; }).join('')}${Array.from({ length: 9 }, (_, k) => `<path d="M100 26 L${f(18 + k * 20.5)} 142"/>`).join('')}</g><path d="M100 26 L18 142 H182 Z" fill="#ff4fd8" opacity=".06"/>`;
  s += `<rect x="38" y="14" width="124" height="12" rx="2" fill="#0a0a0a" stroke="#2a2a2a"/><text x="100" y="23" text-anchor="middle" font-family="Courier New,monospace" font-weight="700" font-size="6.6" fill="#ff3b3b" letter-spacing="1" filter="url(#${p}glow)">ROUND AROUND THE WORLD</text><text x="100" y="36" text-anchor="middle" font-family="Courier New,monospace" font-weight="700" font-size="5" fill="#4cc9f0" letter-spacing="1.4" filter="url(#${p}glow)">ONE MORE ROUND</text>`;
  // la foule, des têtes en contre-jour et des flashs de téléphones
  s += `<rect y="130" width="200" height="80" fill="#0a0612"/>${Array.from({ length: 60 }, (_, k) => { const row = k % 3, x = bt(r, -4, 204), y = 146 + row * 14; return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(4 + row)}" fill="${['#140c1e', '#100a18', '#0c0812'][row]}"/><path d="M${f(x - 6 - row)} ${f(y + 10)} Q${f(x)} ${f(y + 2)} ${f(x + 6 + row)} ${f(y + 10)}" fill="${['#140c1e', '#100a18', '#0c0812'][row]}"/>`; }).join('')}${Array.from({ length: 16 }, () => `<rect x="${f(bt(r, 0, 200))}" y="${f(bt(r, 140, 176))}" width="1.6" height="2.4" fill="#e8f0ff" opacity=".85" filter="url(#${p}glow)"/>`).join('')}`;
  // le ring en perspective
  s += `<path d="M-20 290 L18 198 H182 L220 290 Z" fill="url(#${p}canvas)"/><ellipse cx="100" cy="246" rx="96" ry="34" fill="url(#${p}spot)"/><path d="M18 198 H182" stroke="#9fb7e6" stroke-width="1.4"/>`;
  [[16, '#c1121f'], [184, '#1d3557']].forEach(([x, c]) => { s += `<rect x="${x - 3}" y="150" width="6" height="52" fill="#c9ccd2"/><rect x="${x - 5}" y="152" width="10" height="34" rx="3" fill="${c}"/>`; });
  [158, 170, 182].forEach((y, k) => { const c = ['#e63946', '#f6f6f6', '#3a6ad8'][k]; s += `<path d="M14 ${y} Q100 ${y + 4} 186 ${y}" stroke="${c}" stroke-width="2.2" fill="none"/><path d="M14 ${y} L-20 ${y + 40 + k * 12}" stroke="${c}" stroke-width="2.6"/><path d="M186 ${y} L220 ${y + 40 + k * 12}" stroke="${c}" stroke-width="2.6"/>`; });
  // un boxeur (repère : face à droite)
  const limb = (pts, w, fill, shade) => `<path d="M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L')}" stroke="${fill}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${pts.map(([x, y]) => `${f(x + 1.6)} ${f(y + 1)}`).join(' L')}" stroke="${shade}" stroke-width="${w * 0.45}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".35"/>`;
  const glove = (x, y, rot, g) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})"><rect x="-14" y="-6" width="8" height="12" rx="2" fill="#f4f4f4"/><path d="M-8 -9 Q-8 -12 0 -12 Q11 -12 12 -2 Q12 10 2 11 L-8 10 Z" fill="url(#${p}${g})"/><path d="M-6 6 Q0 12 6 6 Q4 2 -2 4 Z" fill="url(#${p}${g})" opacity=".9"/>${[[-4, -6], [2, -8], [7, -5], [4, 0], [-2, 3], [8, 4], [0, -2]].map(([a, c]) => `<circle cx="${a}" cy="${c}" r=".7" fill="#fff" opacity=".8"/>`).join('')}<path d="M-2 -10 Q6 -10 9 -4" stroke="#fff" stroke-width="1.6" fill="none" opacity=".45"/><path d="M-8 -8 V9" stroke="#000" stroke-width="1" opacity=".3"/></g>`;
  const boxer = (x, dir, sk, helmet, g, trunk, trunkB, pose) => {
    const skin = `url(#${p}${sk})`, shade = sk === 'skA' ? '#5a2e18' : '#1e0e04';
    let b = `<g transform="translate(${x} 128) scale(${dir} 1)"><ellipse cx="0" cy="122" rx="34" ry="5" fill="#000" opacity=".45"/>`;
    // jambes et chaussures montantes
    b += limb([[-10, 70], [-18, 96], [-24, 118]], 12, skin, shade) + limb([[10, 70], [18, 96], [22, 118]], 12, skin, shade);
    b += `<path d="M-30 122 L-30 104 L-18 104 L-16 122 Z M16 122 L16 104 L28 104 L32 122 Z" fill="#141418"/><path d="M-30 108 H-18 M16 108 H28" stroke="${trunkB}" stroke-width="1.4"/>`;
    // short
    b += `<path d="M-18 52 L-22 82 L-2 84 L0 72 L2 84 L22 82 L18 52 Z" fill="${trunk}"/><path d="M-18 52 H18 V58 H-18 Z" fill="${trunkB}"/><path d="M-20 62 L-22 82 M20 62 L22 82" stroke="${trunkB}" stroke-width="2"/><path d="M-6 60 Q-8 72 -6 82" stroke="#000" stroke-width="2" opacity=".2" fill="none"/>`;
    // torse musclé
    b += `<path d="M-20 0 Q-30 2 -28 16 Q-24 38 -18 54 H18 Q24 38 28 16 Q30 2 20 0 Q0 -4 -20 0 Z" fill="${skin}"/>`;
    b += `<path d="M-18 14 Q-8 24 0 20 Q8 24 18 14" stroke="${shade}" stroke-width="1.2" fill="none" opacity=".55"/><path d="M0 4 V50" stroke="${shade}" stroke-width=".9" opacity=".4"/>${[30, 38, 46].map((y) => `<path d="M-8 ${y} Q-4 ${y + 1.6} -1 ${y} M1 ${y} Q4 ${y + 1.6} 8 ${y}" stroke="${shade}" stroke-width=".9" fill="none" opacity=".45"/>`).join('')}<path d="M-20 22 Q-16 36 -14 50 M20 22 Q16 36 14 50" stroke="${shade}" stroke-width="1" fill="none" opacity=".4"/><path d="M-12 6 Q-4 4 2 8" stroke="#fff" stroke-width="2" fill="none" opacity=".18"/>`;
    // débardeur noir pailleté, comme leurs tenues de scène
    b += `<path d="M-19 4 Q-24 20 -20 40 Q-18 48 -18 54 H18 Q18 48 20 40 Q24 20 19 4 Q10 12 0 12 Q-10 12 -19 4 Z" fill="#0b0b10"/>${Array.from({ length: 26 }, (_, k) => `<circle cx="${f(-16 + ((k * 37) % 32))}" cy="${f(10 + ((k * 13) % 42))}" r=".7" fill="${trunkB}" opacity=".75"/>`).join('')}<path d="M-19 4 Q-10 12 0 12 Q10 12 19 4" stroke="${trunkB}" stroke-width="1.2" fill="none"/>`;
    // cou et casque
    b += `<path d="M-5 -6 V2 Q0 4 5 2 V-6 Z" fill="${skin}"/>`;
    const shell = `<path d="M-17 -12 Q-19 -44 2 -45 Q22 -44 20 -12 Q20 4 2 5 Q-17 4 -17 -12 Z"`;
    if (helmet === 'or') b += `${shell} fill="url(#${p}gold)"/><path d="M-6 -33 Q8 -37 20 -30 Q22 -14 18 -2 Q8 2 -2 -1 Q-8 -16 -6 -33 Z" fill="#030303"/><path d="M-3 -30 Q8 -33 18 -27 L17 -22 Q8 -27 -3 -25 Z" fill="#ff7ad0" opacity=".35"/><path d="M-4 -20 Q8 -22 19 -17 L19 -14 Q8 -19 -4 -17 Z" fill="#6ad8ff" opacity=".25"/><path d="M-6 -33 Q8 -37 20 -30 Q22 -14 18 -2 Q8 2 -2 -1 Q-8 -16 -6 -33 Z" fill="none" stroke="#8a6210" stroke-width="1.2"/><circle cx="-11" cy="-16" r="5" fill="url(#${p}gold)" stroke="#6a4a08" stroke-width="1"/><circle cx="-11" cy="-16" r="2" fill="#8a6210"/><path d="M-10 -40 Q2 -44 14 -38" stroke="#fff" stroke-width="2" fill="none" opacity=".75"/><path d="M-17 -12 Q-17 0 -6 4" stroke="#6a4a08" stroke-width="1.2" fill="none"/>`;
    else b += `${shell} fill="url(#${p}chrome)"/><path d="M-4 -33 Q8 -36 20 -30 Q22 -18 19 -6 Q12 2 4 0 Q-2 -2 -2 -8 L-6 -14 Q-7 -24 -4 -33 Z" fill="#05050a"/>${Array.from({ length: 24 }, (_, k) => { const c = k % 6, rr = Math.floor(k / 6), on = [0, 2, 3, 5, 6, 8, 9, 11, 13, 16, 19, 21, 22].includes(k); return on ? `<rect x="${-1 + c * 3.2}" y="${-28 + rr * 4}" width="2.2" height="2.6" fill="#ff3b3b" filter="url(#${p}glow)"/>` : ''; }).join('')}<path d="M-4 -33 Q8 -36 20 -30" stroke="#ffffff" stroke-width=".8" fill="none" opacity=".6"/><rect x="-17" y="-26" width="9" height="16" rx="3" fill="url(#${p}chrome)" stroke="#4a505c" stroke-width=".8"/>${[-22, -19, -16, -13].map((y) => `<path d="M-15 ${y} h5" stroke="#4a505c" stroke-width=".7"/>`).join('')}<path d="M-8 -41 Q2 -45 14 -39" stroke="#fff" stroke-width="2" fill="none" opacity=".85"/><path d="M2 -45 V-34" stroke="#8a909c" stroke-width=".8"/>`;
    // bras
    if (pose === 'frappe') b += limb([[-20, 6], [-18, 26], [-4, 6]], 10, skin, shade) + glove(-4, 0, -60, g) + limb([[20, 6], [38, 4], [56, 0]], 10, skin, shade) + `<ellipse cx="28" cy="2" rx="7" ry="5" fill="${skin}"/>` + glove(62, -1, 0, g);
    else b += limb([[-20, 6], [-16, 30], [-2, -6]], 10, skin, shade) + glove(-1, -12, -80, g) + limb([[20, 6], [24, 30], [12, -6]], 10, skin, shade) + glove(13, -14, -96, g);
    return b + `</g>`;
  };
  s += boxer(64, 1, 'skA', 'or', 'gK', '#0a0a0a', '#d4a93a', 'frappe') + boxer(138, -1, 'skA', 'chrome', 'gK', '#0a0a0a', '#c9ccd2', 'garde');
  // l'impact
  s += `<g filter="url(#${p}glow)">${star4(118, 124, 8, '#fff6c8')}${star4(124, 114, 3, '#ffffff')}</g>${Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * Math.PI * 2; return `<path d="M${f(118 + Math.cos(a) * 10)} ${f(124 + Math.sin(a) * 10)} l${f(Math.cos(a) * 6)} ${f(Math.sin(a) * 6)}" stroke="#fff6c8" stroke-width="1" opacity=".8"/>`; }).join('')}`;
  s += Array.from({ length: 24 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 20, 140))}" r="${f(bt(r, 0.6, 1.6))}" fill="${pick(r, ['#ff4fd8', '#4cc9f0', '#ffd166'])}" opacity=".6" filter="url(#${p}glow)"/>`).join('');
  return card(p, 6606, s, { grain: 0.14 });
}

export const REALISTES = { VALISE, TETE, CITE, OMBRE_CHAT, OMBRE_HEROS, BOXE };
