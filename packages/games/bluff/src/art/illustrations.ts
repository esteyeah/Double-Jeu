// @ts-nocheck
/**
 * Cartes du style « illustration » (plus figuratif) et quelques cartes faites à la main :
 * valise qui brille, tête faite de petits dessins, village du désert façon carte de jeu de
 * tir, canapé orange devant la fontaine, deux frères sur un toit de cité face à la tour
 * Eiffel, jeux d'ombres, et un combat de boxe entre deux robots casqués.
 * Ce sont des évocations : pas de logo, pas de nom, pas de personnage officiel.
 */
import { f, rng, bt, smooth, lerpHex, stars, star4, card, pick } from './kit';

const lin = (p, id, a, b, vertical = true) => `<linearGradient id="${p}${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const silh = (x, y, k, col) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})" fill="${col}"><circle cy="-15" r="2.8"/><path d="M-3.2 -12 Q0 -13.5 3.2 -12 L3.8 -3 L2.2 -3 L2 0 H0.5 L0 -3 L-0.5 0 H-2 L-2.2 -3 L-3.8 -3 Z"/></g>`;

/* ───────────── La valise qui brille ───────────── */
export function VALISE(p) {
  const r = rng(4101);
  let s = `<defs>${lin(p, 'wall', '#14222b', '#0a1216')}${lin(p, 'lea', '#8a4a26', '#4e2410')}<radialGradient id="${p}gold" cx="50%" cy="100%" r="100%"><stop offset="0" stop-color="#fff6c8"/><stop offset=".35" stop-color="#ffd25a" stop-opacity=".85"/><stop offset="1" stop-color="#ffb52a" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect width="200" height="280" fill="url(#${p}wall)"/>`;
  s += `<path d="M100 146 L-60 -20 H260 Z" fill="url(#${p}gold)" opacity=".9"/>`;
  s += Array.from({ length: 9 }, (_, k) => { const a = -150 + k * 15 + bt(r, -4, 4), t = (a * Math.PI) / 180; return `<path d="M100 150 L${f(100 + Math.cos(t) * 260 - 6)} ${f(150 + Math.sin(t) * 260)} L${f(100 + Math.cos(t) * 260 + 6)} ${f(150 + Math.sin(t) * 260)} Z" fill="#fff2b0" opacity="${f(bt(r, 0.08, 0.2))}"/>`; }).join('');
  // table
  s += `<rect y="206" width="200" height="80" fill="#3a2414"/><rect y="204" width="200" height="6" fill="#5a3a22"/><path d="M0 206 H200" stroke="#ffd25a" stroke-width="1" opacity=".5"/>`;
  // la valise, entrouverte
  s += `<ellipse cx="100" cy="208" rx="74" ry="6" fill="#000" opacity=".4"/>`;
  s += `<path d="M30 160 H170 L174 204 H26 Z" fill="url(#${p}lea)"/><path d="M32 168 H168 M30 196 H170" stroke="#c98a4a" stroke-width="1" stroke-dasharray="3 2" opacity=".7"/>`;
  s += [62, 138].map((x) => `<rect x="${x - 8}" y="158" width="16" height="14" rx="2" fill="#d4a93a"/><rect x="${x - 4}" y="162" width="8" height="6" rx="1" fill="#8a6a1e"/>`).join('');
  s += `<path d="M84 160 Q100 150 116 160" stroke="#3a1a08" stroke-width="5" fill="none"/>`;
  s += `<path d="M28 158 H172 L166 136 H34 Z" fill="#fff6c8" filter="url(#${p}glow)"/><path d="M28 158 H172" stroke="#ffffff" stroke-width="2"/>`;
  s += `<path d="M30 136 L44 96 H156 L170 136 Z" fill="url(#${p}lea)"/><path d="M30 136 H170" stroke="#2a1206" stroke-width="2"/><path d="M44 102 H156" stroke="#c98a4a" stroke-width="1" stroke-dasharray="3 2" opacity=".6"/>`;
  // les mains qui soulèvent le couvercle
  s += [[34, 1], [166, -1]].map(([x, d]) => `<g transform="translate(${x} 134) scale(${d} 1)"><path d="M-14 26 Q-16 8 -6 -2 L4 -6 Q10 -6 10 0 L6 4 Q2 8 0 18 Z" fill="#c78a5e"/><path d="M-4 -4 h12 M-3 0 h11" stroke="#8a5a3a" stroke-width=".8"/><path d="M-20 40 L-14 24 L2 22 L-2 42 Z" fill="#20202a"/></g>`).join('');
  s += Array.from({ length: 26 }, () => { const x = bt(r, 30, 170), y = bt(r, 20, 150); return r() < 0.3 ? `<g filter="url(#${p}glow)">${star4(f(x), f(y), f(bt(r, 2, 4)), '#fff6c8')}</g>` : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(bt(r, 0.5, 1.4))}" fill="#fff2b0" opacity="${f(bt(r, 0.4, 0.9))}"/>`; }).join('');
  return card(p, 4101, s, { grain: 0.14 });
}

/* ───────────── Une tête de chat faite de petits dessins ───────────── */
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
  const r = rng(4202), bg = '#f3ebd9', ink = '#2b2b3a';
  const COLS = [ink, ink, ink, '#e76f51', '#2a9d8f', '#e9a03a', '#8e5fa8'];
  const inEllipse = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  const inTri = (x, y, a, b, c) => { const s1 = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]), s2 = (c[0] - b[0]) * (y - b[1]) - (c[1] - b[1]) * (x - b[0]), s3 = (a[0] - c[0]) * (y - c[1]) - (a[1] - c[1]) * (x - c[0]); return (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0); };
  const earL = [[36, 118], [52, 40], [92, 92]], earR = [[108, 92], [148, 40], [164, 118]];
  const inHead = (x, y) => inEllipse(x, y, 100, 150, 70, 62) || inTri(x, y, ...earL) || inTri(x, y, ...earR);
  const eyes = [[74, 140], [126, 140]];
  let s = `<rect width="200" height="280" fill="${bg}"/>${Array.from({ length: 26 }, (_, k) => `<path d="M0 ${12 + k * 11} H200" stroke="#9fb7d0" stroke-width=".5" opacity=".5"/>`).join('')}<path d="M24 0 V280" stroke="#e8a0a0" stroke-width=".7"/>`;
  const names = Object.keys(DOODLE);
  let d = '';
  for (let y = 36; y < 216; y += 7.2) for (let x = 28; x < 174; x += 7.2) {
    const jx = x + bt(r, -1.5, 1.5) + (Math.round(y / 7.2) % 2 ? 3.6 : 0), jy = y + bt(r, -2, 2);
    if (!inHead(jx, jy)) continue;
    if (eyes.some(([ex, ey]) => Math.hypot(jx - ex, jy - ey) < 15)) continue;
    if (Math.hypot(jx - 100, jy - 170) < 9) continue;
    if (jy > 180 && jy < 196 && Math.abs(jx - 100) < 20) continue;
    const nm = pick(r, names), col = pick(r, COLS);
    d += `<g transform="translate(${f(jx)} ${f(jy)}) rotate(${f(bt(r, -30, 30))}) scale(${f(bt(r, 0.75, 0.95))})">${DOODLE[nm](col)}</g>`;
  }
  s += `<path d="M36 118 L52 40 L86 88 Q100 86 114 88 L148 40 L164 118 Q172 160 150 194 Q128 214 100 214 Q72 214 50 194 Q28 160 36 118 Z" fill="none" stroke="${ink}" stroke-width="1.2" stroke-dasharray="2 2.4" opacity=".55"/>` + d;
  // les yeux : deux soleils en spirale ; le nez : un cœur ; la bouche : deux vagues
  s += eyes.map(([ex, ey]) => `<g transform="translate(${ex} ${ey})"><ellipse rx="13" ry="10" fill="none" stroke="${ink}" stroke-width="1.4"/><circle r="6" fill="#2a9d8f"/><ellipse rx="2" ry="5.4" fill="${ink}"/><circle cx="-2.4" cy="-2.4" r="1.4" fill="#fff"/>${Array.from({ length: 10 }, (_, k) => { const a = (k / 10) * Math.PI * 2; return `<path d="M${f(Math.cos(a) * 15)} ${f(Math.sin(a) * 12)} L${f(Math.cos(a) * 18)} ${f(Math.sin(a) * 14.5)}" stroke="${ink}" stroke-width="1"/>`; }).join('')}</g>`).join('');
  s += `<g transform="translate(100 170) scale(2)">${DOODLE.coeur('#e76f51')}</g><path d="M82 186 q9 8 18 0 q9 8 18 0" stroke="${ink}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  // moustaches : des lignes de petits oiseaux
  s += [[-1, 178, -8], [-1, 188, 0], [1, 178, 8], [1, 188, 0]].map(([dir, yy, rot]) => Array.from({ length: 5 }, (_, k) => `<g transform="translate(${f(100 + dir * (34 + k * 11))} ${f(yy + k * rot * 0.4)}) scale(1.2)">${DOODLE.oiseau(ink)}</g>`).join('')).join('');
  s += `<text x="190" y="268" text-anchor="end" font-family="Georgia,serif" font-style="italic" font-size="9" fill="${ink}" opacity=".6">griffonné en cours de maths</text>`;
  return card(p, 4202, s, { paper: true, grain: 0.22 });
}

/* ───────────── Le village du désert (inspiré d'une célèbre carte de jeu de tir) ───────────── */
export function MIRAGE(p) {
  const r = rng(4303), sand = '#e9c58e', wall = '#dcb07a', wallD = '#b8864f', shade = '#a8743f';
  let s = `<defs>${lin(p, 'sk', '#6fb3e6', '#cfe8f6')}${lin(p, 'gr', '#e8c48a', '#c99a5e')}</defs><rect width="200" height="280" fill="url(#${p}sk)"/>`;
  // dôme bleu et palais au fond
  s += `<rect x="96" y="60" width="104" height="120" fill="${wall}"/><path d="M118 62 Q140 22 162 62 Z" fill="#2f7fb5"/><path d="M140 26 V16" stroke="#d4a93a" stroke-width="2"/><circle cx="140" cy="15" r="2" fill="#d4a93a"/><path d="M122 62 Q140 34 158 62" stroke="#5fb0e0" stroke-width="2" fill="none" opacity=".7"/>${[0, 1, 2, 3, 4].map((k) => `<path d="M${106 + k * 18} 100 V84 Q${112 + k * 18} 74 ${118 + k * 18} 84 V100 Z" fill="#3a2a1a"/>`).join('')}<rect x="96" y="60" width="104" height="6" fill="${wallD}"/>`;
  s += `<path d="M180 30 V60 M176 34 H184" stroke="${wallD}" stroke-width="5"/><path d="M174 30 Q180 18 186 30 Z" fill="#2f7fb5"/>`;
  // grand « A » peint sur le mur
  s += `<text x="150" y="160" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="44" fill="#d9481e" opacity=".85" transform="rotate(-4 150 150)">A</text><path d="M120 168 q14 4 34 -2" stroke="#d9481e" stroke-width="2.4" fill="none" opacity=".7"/>`;
  // bâtiment de gauche avec balcon de bois et arche
  s += `<path d="M-10 40 H86 V230 H-10 Z" fill="${wall}"/><path d="M86 40 V230" stroke="${shade}" stroke-width="3"/><rect x="-10" y="40" width="96" height="6" fill="${wallD}"/>`;
  s += `<path d="M18 230 V170 Q40 140 62 170 V230 Z" fill="#2a1d12"/><path d="M18 170 Q40 140 62 170" stroke="${wallD}" stroke-width="5" fill="none"/><path d="M24 230 V176 Q40 156 56 176 V230" fill="#5a3a22"/><path d="M40 160 V230" stroke="#3a2412" stroke-width="1.4"/>`;
  s += `<rect x="6" y="96" width="70" height="8" fill="#7a5232"/>${Array.from({ length: 9 }, (_, k) => `<path d="M${10 + k * 8} 104 V122" stroke="#7a5232" stroke-width="2"/>`).join('')}<rect x="6" y="120" width="70" height="4" fill="#7a5232"/><rect x="20" y="64" width="18" height="26" fill="#2a1d12"/><rect x="48" y="64" width="18" height="26" fill="#2a1d12"/><path d="M20 64 h18 M48 64 h18" stroke="${wallD}" stroke-width="3"/>`;
  // auvents de toile
  s += `<path d="M86 120 L120 128 L118 136 L86 130 Z" fill="#c1121f"/><path d="M86 130 L118 136" stroke="#8a0d16" stroke-width="1"/><path d="M196 186 L160 194 L162 202 L196 196 Z" fill="#2a7f6f"/>`;
  // passage voûté au centre (le « connecteur »)
  s += `<path d="M90 230 V176 Q110 154 130 176 V230 Z" fill="#3a2a1a"/><path d="M90 176 Q110 154 130 176" stroke="${wallD}" stroke-width="4" fill="none"/><path d="M96 230 V190 L124 190 V230 Z" fill="#000" opacity=".3"/>`;
  // ombres franches et sol de sable
  s += `<path d="M-10 214 H210 V290 H-10 Z" fill="url(#${p}gr)"/><path d="M86 214 L150 290 H-10 V250 Z" fill="${shade}" opacity=".35"/>`;
  s += Array.from({ length: 30 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 220, 280))}" r=".7" fill="#a8743f" opacity=".6"/>`).join('');
  // caisses de bois empilées
  const crate = (x, y, w) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${w}" fill="#a8743f"/><rect width="${w}" height="${w}" fill="none" stroke="#6b4422" stroke-width="2.4"/><path d="M0 0 L${w} ${w} M${w} 0 L0 ${w}" stroke="#6b4422" stroke-width="2"/><rect x="2" y="2" width="${w - 4}" height="${w - 4}" fill="none" stroke="#c99a5e" stroke-width=".8"/></g>`;
  s += crate(112, 222, 34) + crate(146, 222, 34) + crate(128, 190, 32) + crate(-6, 236, 30);
  // palmier
  s += `<path d="M190 214 Q186 150 196 104" stroke="#7a5232" stroke-width="5" fill="none"/>${[-150, -110, -60, -20, 20].map((a) => { const t = (a * Math.PI) / 180; return `<path d="M196 104 Q${f(196 + Math.cos(t) * 16)} ${f(104 + Math.sin(t) * 16 - 8)} ${f(196 + Math.cos(t) * 34)} ${f(104 + Math.sin(t) * 22 + 10)}" stroke="#3f7a4a" stroke-width="5" fill="none" stroke-linecap="round"/>`; }).join('')}`;
  s += `<path d="M150 26 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 Z" fill="#fff" opacity=".9" transform="translate(-112 40) scale(.5)"/>`;
  return card(p, 4303, s, { grain: 0.12 });
}

/* ───────────── Le canapé orange devant la fontaine ───────────── */
export function CANAPE(p) {
  const r = rng(4404), sofa = '#c8692f', sofaD = '#9a4a1e', sofaL = '#e08a4a';
  let s = `<defs>${lin(p, 'sk', '#1b2240', '#4b3f6a')}${lin(p, 'gr', '#2f3d2e', '#1a2418')}<radialGradient id="${p}lamp"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".7"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></radialGradient></defs><rect width="200" height="280" fill="url(#${p}sk)"/>`;
  s += `<g fill="#151a30">${Array.from({ length: 8 }, (_, k) => `<rect x="${k * 26 - 4}" y="${60 + ((k * 17) % 40)}" width="24" height="120"/>`).join('')}</g>${Array.from({ length: 40 }, () => `<rect x="${f(bt(r, 0, 196))}" y="${f(bt(r, 70, 150))}" width="2.4" height="3" fill="#ffd98a" opacity="${f(bt(r, 0.3, 0.9))}"/>`).join('')}`;
  s += `<rect y="150" width="200" height="140" fill="url(#${p}gr)"/>`;
  // lampadaires
  [[22, 1], [178, -1]].forEach(([x]) => { s += `<circle cx="${x}" cy="98" r="40" fill="url(#${p}lamp)"/><path d="M${x} 210 V104" stroke="#1a1a22" stroke-width="3"/><path d="M${x - 6} 104 H${x + 6} L${x + 4} 92 H${x - 4} Z" fill="#ffe2a0"/><path d="M${x - 7} 92 H${x + 7} L${x} 86 Z" fill="#1a1a22"/>`; });
  // la fontaine
  s += `<ellipse cx="100" cy="162" rx="70" ry="12" fill="#8a8a96"/><ellipse cx="100" cy="160" rx="64" ry="9" fill="#3a6a8a"/><rect x="94" y="118" width="12" height="42" fill="#9a9aa6"/><ellipse cx="100" cy="120" rx="22" ry="5" fill="#9a9aa6"/><rect x="97" y="96" width="6" height="24" fill="#9a9aa6"/><ellipse cx="100" cy="98" rx="10" ry="3" fill="#9a9aa6"/>`;
  s += `<g stroke="#e6f6ff" fill="none" stroke-linecap="round" opacity=".9"><path d="M100 96 Q100 70 100 66" stroke-width="2.4"/>${[-1, 1].map((d) => `<path d="M100 68 Q${100 + d * 14} 60 ${100 + d * 22} 96" stroke-width="1.4"/><path d="M${100 + d * 20} 120 Q${100 + d * 34} 112 ${100 + d * 44} 156" stroke-width="1.4"/><path d="M${100 + d * 8} 98 Q${100 + d * 18} 98 ${100 + d * 22} 118" stroke-width="1"/>`).join('')}</g>`;
  s += Array.from({ length: 30 }, () => `<circle cx="${f(bt(r, 50, 150))}" cy="${f(bt(r, 60, 160))}" r="${f(bt(r, 0.5, 1.3))}" fill="#e6f6ff" opacity=".8"/>`).join('');
  // le canapé
  s += `<ellipse cx="100" cy="236" rx="84" ry="8" fill="#000" opacity=".4"/>`;
  s += `<path d="M30 186 Q30 168 48 168 H152 Q170 168 170 186 V210 H30 Z" fill="${sofaD}"/>${[0, 1, 2].map((k) => `<path d="M${46 + k * 36} 172 Q${64 + k * 36} 168 ${82 + k * 36} 172 V204 H${46 + k * 36} Z" fill="${sofa}"/><circle cx="${64 + k * 36}" cy="186" r="1.4" fill="${sofaD}"/>`).join('')}`;
  s += `<path d="M36 204 H164 Q168 204 168 212 V222 H32 V212 Q32 204 36 204 Z" fill="${sofaL}"/><path d="M80 204 V222 M120 204 V222" stroke="${sofaD}" stroke-width="1.4"/>`;
  s += `<path d="M14 196 Q14 180 28 180 Q42 180 42 196 V230 H14 Z" fill="${sofa}"/><path d="M158 196 Q158 180 172 180 Q186 180 186 196 V230 H158 Z" fill="${sofa}"/><path d="M18 186 Q28 182 38 186 M162 186 Q172 182 182 186" stroke="${sofaL}" stroke-width="2" fill="none"/><rect x="14" y="222" width="172" height="10" fill="${sofaD}"/>${[20, 180].map((x) => `<rect x="${x - 3}" y="232" width="6" height="8" fill="#3a2414"/>`).join('')}`;
  s += `<g transform="translate(172 176)"><path d="M-5 -10 H5 L4 0 H-4 Z" fill="#f6efe0"/><path d="M5 -8 q4 0 3 4 q-1 2 -4 1" stroke="#f6efe0" stroke-width="1.2" fill="none"/><path d="M-1 -12 q2 -4 0 -7 M2 -12 q2 -4 0 -7" stroke="#fff" stroke-width=".8" fill="none" opacity=".6"/></g>`;
  // six parapluies ouverts
  const umb = (x, y, col, rot, k = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><path d="M-24 0 Q-24 -22 0 -24 Q24 -22 24 0 Q18 -4 12 0 Q6 -4 0 0 Q-6 -4 -12 0 Q-18 -4 -24 0 Z" fill="${col}"/><path d="M0 -24 L-12 0 M0 -24 L12 0 M0 -24 V0" stroke="#000" stroke-width=".7" opacity=".25"/><path d="M0 0 V22 q0 4 -4 4" stroke="#1a1a22" stroke-width="1.6" fill="none"/><path d="M0 -24 V-28" stroke="#1a1a22" stroke-width="1.4"/></g>`;
  s += umb(48, 150, '#e63946', -14) + umb(152, 148, '#ffd166', 12) + umb(100, 136, '#2a9d8f', 0, 1.1) + umb(26, 250, '#8e7dbe', -24, 0.9) + umb(176, 252, '#4cc9f0', 20, 0.9) + umb(100, 262, '#ff70a6', 4, 0.8);
  s += Array.from({ length: 40 }, () => { const x = bt(r, 0, 200), y = bt(r, 0, 280); return `<path d="M${f(x)} ${f(y)} l-1.4 5" stroke="#cfe4ff" stroke-width=".7" opacity=".45"/>`; }).join('');
  return card(p, 4404, s, { grain: 0.12 });
}

/* ───────────── Deux frères sur le toit de la cité, la tour Eiffel au loin ───────────── */
export function CITE(p) {
  const r = rng(4505);
  let s = `<defs>${lin(p, 'sk', '#0a0c22', '#3a2a5a')}<radialGradient id="${p}tg"><stop offset="0" stop-color="#ffcf6a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf6a" stop-opacity="0"/></radialGradient></defs><rect width="200" height="280" fill="url(#${p}sk)"/>` + stars(r, 60, 120, '#fff', 0.6);
  // Paris au loin et la tour Eiffel illuminée, deux silhouettes à son sommet
  s += `<path d="M-10 170 ${Array.from({ length: 22 }, (_, k) => `L${k * 10} ${f(160 - ((k * 37) % 14))} L${k * 10 + 10} ${f(160 - ((k * 37) % 14))}`).join(' ')} L210 170 Z" fill="#1d1838"/>`;
  s += Array.from({ length: 40 }, () => `<rect x="${f(bt(r, 0, 200))}" y="${f(bt(r, 150, 168))}" width="1.4" height="1.4" fill="#ffd98a" opacity=".7"/>`).join('');
  const tx = 132, ty = 166, H = 110;
  s += `<circle cx="${tx}" cy="${ty - 60}" r="60" fill="url(#${p}tg)"/>`;
  s += `<g fill="none" stroke="#ffcf6a" stroke-width="1.2"><path d="M${tx - 22} ${ty} Q${tx - 8} ${ty - 50} ${tx - 2} ${ty - H} M${tx + 22} ${ty} Q${tx + 8} ${ty - 50} ${tx + 2} ${ty - H}"/><path d="M${tx - 14} ${ty - 24} H${tx + 14} M${tx - 8} ${ty - 56} H${tx + 8} M${tx - 4} ${ty - 84} H${tx + 4}" stroke-width="1.8"/><path d="M${tx - 12} ${ty} Q${tx} ${ty - 16} ${tx + 12} ${ty}" stroke-width="1.6"/>${Array.from({ length: 10 }, (_, k) => { const t = k / 10, w = 18 * (1 - t) ** 1.6; return `<path d="M${f(tx - w)} ${f(ty - t * H)} L${f(tx + w * 0.8)} ${f(ty - (t + 0.1) * H)} M${f(tx + w)} ${f(ty - t * H)} L${f(tx - w * 0.8)} ${f(ty - (t + 0.1) * H)}" stroke-width=".5" opacity=".7"/>`; }).join('')}</g><path d="M${tx} ${ty - H} V${ty - H - 10}" stroke="#ffcf6a" stroke-width="1"/>`;
  s += `<g fill="#0a0a14"><circle cx="${tx - 2}" cy="${ty - H - 4}" r=".9"/><circle cx="${tx + 2}" cy="${ty - H - 4}" r=".9"/></g><path d="M${tx} ${ty - H - 10} L${tx - 120} 40" stroke="#fff6c8" stroke-width="6" opacity=".08"/>`;
  // les tours de la cité
  const tower = (x, w, top, col) => { let t = `<rect x="${x}" y="${top}" width="${w}" height="${290 - top}" fill="${col}"/>`; for (let yy = top + 6; yy < 290; yy += 9) for (let xx = x + 4; xx < x + w - 4; xx += 8) if (r() < 0.32) t += `<rect x="${xx}" y="${yy}" width="4" height="5" fill="${pick(r, ['#ffd98a', '#ffe9b0', '#9fd3ff'])}" opacity="${f(bt(r, 0.6, 1))}"/>`; else t += `<rect x="${xx}" y="${yy}" width="4" height="5" fill="#000" opacity=".25"/>`; return t; };
  s += tower(-6, 52, 120, '#2a2440') + tower(150, 60, 132, '#262038') + tower(60, 40, 176, '#221c34');
  // le toit, le « 91 » tagué, et les deux frères de dos
  s += `<path d="M-10 214 H210 V290 H-10 Z" fill="#17131f"/><rect x="-10" y="206" width="220" height="10" fill="#2c2638"/><text x="40" y="250" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="30" fill="#c9b8ff" opacity=".55" transform="rotate(-6 40 250)">91</text><path d="M30 256 q20 6 44 -2" stroke="#c9b8ff" stroke-width="1.6" opacity=".5" fill="none"/>`;
  const bro = (x, k, hood) => `<g transform="translate(${x} 208) scale(${k})" fill="#07060c"><path d="M-16 0 Q-18 -28 -10 -34 Q0 -38 10 -34 Q18 -28 16 0 Z"/><path d="M-10 -32 Q-12 -50 0 -52 Q12 -50 10 -32 Z"/>${hood ? `<path d="M-11 -36 Q-12 -54 0 -56 Q12 -54 11 -36 Q6 -32 0 -32 Q-6 -32 -11 -36 Z"/>` : `<path d="M-12 -46 H12 L10 -52 Q0 -58 -10 -52 Z"/>`}<path d="M-14 0 L-16 16 M14 0 L16 16" stroke="#07060c" stroke-width="5"/></g>`;
  s += bro(92, 1.1, true) + bro(124, 1.05, false);
  s += `<path d="M106 196 q3 -3 6 0" stroke="#ff7a3a" stroke-width="1.4" fill="none"/><circle cx="104" cy="196" r="1.2" fill="#ff7a3a" filter="url(#${p}glow)"/>`;
  return card(p, 4505, s, { grain: 0.16 });
}

/* ───────────── Jeux d'ombres ───────────── */
export function OMBRE_CHAT(p) {
  const r = rng(4606);
  let s = `<defs>${lin(p, 'w', '#f0d9b0', '#c99a62')}<radialGradient id="${p}lt" cx="80%" cy="85%" r="80%"><stop offset="0" stop-color="#fff3d0"/><stop offset="1" stop-color="#9a6a3a"/></radialGradient></defs><rect width="200" height="280" fill="url(#${p}lt)"/>`;
  s += `<path d="M0 216 H200 V280 H0 Z" fill="#6b4226"/>${Array.from({ length: 5 }, (_, k) => `<path d="M0 ${222 + k * 12} H200" stroke="#4e2e18" stroke-width=".8"/>`).join('')}<rect y="212" width="200" height="5" fill="#8a5a36"/>`;
  // l'ombre du chat botté sur le mur
  s += `<g fill="#3a2418" opacity=".72" filter="url(#${p}b2)"><path d="M70 212 L66 176 Q56 170 58 150 L48 130 Q40 110 52 100 Q50 84 60 76 L58 62 L68 70 Q74 66 80 70 L88 58 L88 76 Q96 88 90 100 Q102 108 100 130 L110 150 L104 176 L100 212 H90 L86 186 H80 L80 212 Z"/><path d="M40 72 Q60 46 92 58 L96 66 Q70 62 44 78 Z"/><path d="M58 52 Q50 30 70 36 Q66 46 64 56 Z"/><path d="M100 120 L150 66 L154 70 L106 126 Z"/><path d="M146 66 l8 -6 l2 4 l-6 6 Z"/><path d="M58 150 Q30 170 26 200 Q40 180 62 170 Z"/><path d="M62 200 H52 Q48 212 60 212 H72 Z M88 200 H98 Q104 212 92 212 H82 Z"/></g>`;
  // le vrai chat, tout simple, assis par terre
  s += `<g transform="translate(150 214)"><ellipse cy="2" rx="22" ry="4" fill="#000" opacity=".25"/><path d="M-14 0 Q-18 -20 -8 -30 Q0 -34 8 -30 Q18 -20 14 0 Z" fill="#e0893a"/><path d="M-8 -30 Q-12 -44 -6 -50 L-4 -42 Q0 -44 4 -42 L6 -50 Q12 -44 8 -30 Z" fill="#e0893a"/><circle cy="-38" r="10" fill="#e0893a"/><path d="M-9 -44 L-8 -54 L-2 -46 Z M9 -44 L8 -54 L2 -46 Z" fill="#e0893a"/><path d="M-6 -16 q6 3 12 0 M-8 -22 q8 3 16 0" stroke="#b5601e" stroke-width="1.6" fill="none"/><ellipse cx="-3.4" cy="-39" rx="1.3" ry="2" fill="#1a1a1a"/><ellipse cx="3.4" cy="-39" rx="1.3" ry="2" fill="#1a1a1a"/><path d="M-1 -35 h2 l-1 1.4 Z" fill="#d96a7a"/><path d="M-12 -36 h-8 M12 -36 h8 M-12 -34 l-7 2 M12 -34 l7 2" stroke="#fff" stroke-width=".5"/><path d="M14 -2 Q30 -2 28 -18" stroke="#e0893a" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
  // la bougie qui projette l'ombre
  s += `<g transform="translate(186 214)"><rect x="-4" y="-22" width="8" height="22" fill="#f6efe0"/><path d="M0 -22 V-25" stroke="#1a1a1a" stroke-width=".8"/><path d="M0 -36 Q4 -30 0 -25 Q-4 -30 0 -36 Z" fill="#ffd25a" filter="url(#${p}glow)"/></g>`;
  return card(p, 4606, s, { grain: 0.14 });
}
export function OMBRE_HEROS(p) {
  let s = `<defs><radialGradient id="${p}lt" cx="50%" cy="95%" r="90%"><stop offset="0" stop-color="#d6e6ff"/><stop offset="1" stop-color="#3a4a78"/></radialGradient></defs><rect width="200" height="280" fill="url(#${p}lt)"/>`;
  s += `<g opacity=".25">${Array.from({ length: 12 }, (_, k) => `<path d="M${k * 18} 0 V216" stroke="#ffffff" stroke-width="5"/>`).join('')}</g>`;
  s += `<rect y="216" width="200" height="70" fill="#5a4a6a"/><rect y="212" width="200" height="5" fill="#7a6a8a"/>`;
  // l'ombre : un super-héros qui s'envole, cape au vent
  s += `<g fill="#1a1838" opacity=".75" filter="url(#${p}b2)"><path d="M64 120 Q48 100 40 70 L52 66 Q58 92 74 110 Z"/><circle cx="78" cy="96" r="13"/><path d="M68 108 Q86 104 100 118 L128 150 L118 158 L96 136 L92 170 L104 200 L92 204 L80 174 L74 190 L62 200 L56 192 L70 170 L72 132 Z"/><path d="M70 110 Q120 90 170 60 Q150 110 120 120 Q150 130 176 120 Q140 160 96 136 Z"/></g>`;
  // l'enfant : serviette en guise de cape, passoire sur la tête, bras tendu
  s += `<g transform="translate(120 216)"><ellipse cy="1" rx="18" ry="3" fill="#000" opacity=".25"/><path d="M-6 0 L-5 -18 H5 L6 0 H2 L1 -12 H-1 L-2 0 Z" fill="#3a5a8a"/><path d="M-8 -18 Q-9 -34 0 -36 Q9 -34 8 -18 Z" fill="#e63946"/><path d="M6 -32 Q14 -40 22 -46" stroke="#f2c29b" stroke-width="4" stroke-linecap="round"/><path d="M-6 -30 Q-10 -22 -8 -16" stroke="#f2c29b" stroke-width="4" fill="none" stroke-linecap="round"/><circle cy="-44" r="8" fill="#f2c29b"/><path d="M-9 -46 Q-9 -56 0 -56 Q9 -56 9 -46 Z" fill="#c9ccd2"/>${[-6, -2, 2, 6].map((x) => `<circle cx="${x}" cy="-50" r=".8" fill="#7a7d86"/>`).join('')}<path d="M9 -50 h5" stroke="#c9ccd2" stroke-width="2"/><path d="M-6 -34 Q-24 -24 -28 -2 Q-18 -6 -8 -4 Z" fill="#ffd166"/><path d="M-20 -18 q4 2 8 0" stroke="#e9a03a" stroke-width="1" fill="none"/><circle cx="3" cy="-44" r="1" fill="#1a1a1a"/><path d="M1 -40 q2 1.4 4 0" stroke="#1a1a1a" stroke-width=".7" fill="none"/></g>`;
  // la veilleuse au sol
  s += `<g transform="translate(150 230)"><circle r="18" fill="#fff6d0" opacity=".25" filter="url(#${p}b6)"/><path d="M-6 0 Q-6 -10 0 -10 Q6 -10 6 0 Z" fill="#fff6d0"/><rect x="-7" y="0" width="14" height="4" rx="1" fill="#8a7a9a"/></g>`;
  s += `<g fill="#3a2a4a"><rect x="20" y="236" width="14" height="10" rx="2" fill="#e9c46a"/><rect x="38" y="240" width="10" height="7" rx="2" fill="#2a9d8f"/></g>`;
  return card(p, 4707, s, { grain: 0.14 });
}

/* ───────────── Combat de boxe entre deux robots casqués ───────────── */
export function BOXE(p) {
  const r = rng(4808);
  let s = `<defs>${lin(p, 'bg', '#05040c', '#1c0f2e')}<radialGradient id="${p}spot" cx="50%" cy="0%" r="100%"><stop offset="0" stop-color="#ffffff" stop-opacity=".35"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient><linearGradient id="${p}gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".5" stop-color="#d4a93a"/><stop offset="1" stop-color="#7a5a14"/></linearGradient><linearGradient id="${p}chrome" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#a9b0bc"/><stop offset="1" stop-color="#4a505c"/></linearGradient></defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  // la pyramide de lumière au fond
  s += `<g stroke="#ff4fd8" stroke-width=".8" fill="none" opacity=".75" filter="url(#${p}glow)"><path d="M100 30 L20 140 H180 Z"/>${Array.from({ length: 6 }, (_, k) => { const t = (k + 1) / 7; return `<path d="M${f(100 - 80 * t)} ${f(30 + 110 * t)} H${f(100 + 80 * t)}"/>`; }).join('')}${Array.from({ length: 7 }, (_, k) => `<path d="M100 30 L${20 + k * 26.7} 140"/>`).join('')}</g>`;
  s += `<rect x="40" y="18" width="120" height="12" rx="2" fill="#0a0a0a"/><text x="100" y="27" text-anchor="middle" font-family="Courier New,monospace" font-weight="700" font-size="7" fill="#ff3b3b" letter-spacing="1">ROUND AROUND THE WORLD</text>`;
  // public
  s += `<path d="M-10 160 ${Array.from({ length: 21 }, (_, k) => `Q${k * 10 + 5} ${148 + (k % 3) * 2} ${k * 10 + 10} 160`).join(' ')} V200 H-10 Z" fill="#0c0814"/>${Array.from({ length: 14 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 150, 166))}" r="1" fill="#fff" opacity=".6"/>`).join('')}`;
  // le ring
  s += `<path d="M100 40 L10 290 H190 Z" fill="url(#${p}spot)"/><path d="M0 200 H200 L210 290 H-10 Z" fill="#2b4a8a"/><path d="M0 200 H200" stroke="#9fb7e6" stroke-width="2"/>`;
  [[8, '#c1121f'], [192, '#1d3557']].forEach(([x, c]) => { s += `<rect x="${x - 4}" y="140" width="8" height="64" fill="${c}"/>`; });
  [154, 170, 186].forEach((yy, k) => { s += `<path d="M4 ${yy} Q100 ${yy + 6} 196 ${yy}" stroke="${['#c1121f', '#f6f6f6', '#1d3557'][k]}" stroke-width="2.4" fill="none"/>`; });
  // deux boxeurs robots
  const boxer = (x, dir, helm, visor, glove, trunks) => {
    let b = `<g transform="translate(${x} 0) scale(${dir} 1)">`;
    b += `<ellipse cx="0" cy="252" rx="28" ry="5" fill="#000" opacity=".4"/>`;
    b += `<path d="M-10 250 L-12 214 H-2 L0 250 Z M4 250 L2 214 H12 L16 250 Z" fill="#141418"/><path d="M-14 252 h14 v-4 h-14 Z M2 252 h16 v-4 h-16 Z" fill="#0a0a0a"/>`;
    b += `<path d="M-16 216 L-14 196 H16 L18 216 Z" fill="${trunks}"/><path d="M-14 198 H16" stroke="${helm === 'gold' ? '#d4a93a' : '#c9ccd2'}" stroke-width="3"/>`;
    b += `<path d="M-16 198 L-18 150 Q-10 140 0 140 Q10 140 18 150 L16 198 Z" fill="#1a1a20"/><path d="M-12 150 L12 150 M-14 172 H14" stroke="#2c2c36" stroke-width="1"/><rect x="-6" y="156" width="12" height="10" rx="1" fill="#0a0a0a"/>${[0, 1, 2].map((k) => `<rect x="${-4 + k * 3}" y="${159}" width="2" height="4" fill="${['#ff3b3b', '#ffd166', '#4cc9f0'][k]}"/>`).join('')}`;
    b += `<path d="M16 154 Q30 156 34 140" stroke="#1a1a20" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-16 156 Q-14 140 4 128" stroke="#1a1a20" stroke-width="8" fill="none" stroke-linecap="round"/>`;
    b += `<circle cx="36" cy="134" r="10" fill="${glove}"/><circle cx="6" cy="124" r="9" fill="${glove}"/><path d="M30 128 q6 -2 10 4" stroke="#fff" stroke-width="2" opacity=".35" fill="none"/>`;
    b += `<rect x="-5" y="128" width="10" height="12" fill="#1a1a20"/>`;
    if (helm === 'gold') b += `<path d="M-15 112 Q-15 90 0 90 Q15 90 15 112 Q15 128 0 130 Q-15 128 -15 112 Z" fill="url(#${p}gold)"/><path d="M-13 106 Q0 100 15 106 V116 Q0 112 -13 116 Z" fill="#0a0a0a"/><path d="M-6 104 Q2 100 12 104" stroke="#fff" stroke-width="1" opacity=".5" fill="none"/>`;
    else b += `<path d="M-15 112 Q-15 90 0 90 Q15 90 15 112 Q15 128 0 130 Q-15 128 -15 112 Z" fill="url(#${p}chrome)"/><path d="M-12 100 H14 Q15 112 13 120 H-12 Z" fill="#050508"/>${visor}`;
    return b + `</g>`;
  };
  const led = Array.from({ length: 18 }, (_, k) => { const col = k % 6, row = Math.floor(k / 6); return [1, 2, 3, 4, 7, 8, 10, 13, 15, 16].includes(k) ? `<rect x="${-8 + col * 3.6}" y="${103 + row * 5}" width="2.4" height="3" fill="#ff3b3b"/>` : ''; }).join('');
  s += boxer(62, 1, 'gold', '', '#c1121f', '#0a0a0a') + boxer(142, -1, 'chrome', led, '#1d4f9e', '#2a2a30');
  // étoiles de l'impact entre les gants
  s += `<g filter="url(#${p}glow)">${star4(100, 132, 7, '#fff6c8')}${star4(108, 122, 3, '#ffffff')}</g>`;
  s += Array.from({ length: 20 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 30, 140))}" r="${f(bt(r, 0.6, 1.6))}" fill="${pick(r, ['#ff4fd8', '#4cc9f0', '#ffd166'])}" opacity=".7" filter="url(#${p}glow)"/>`).join('');
  return card(p, 4808, s, { grain: 0.14 });
}

export const ILLUSTRATIONS = { VALISE, TETE, MIRAGE, CANAPE, CITE, OMBRE_CHAT, OMBRE_HEROS, BOXE };
