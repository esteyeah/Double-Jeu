// @ts-nocheck
/**
 * Cartes du style « illustration » (plus figuratif) : village du désert façon carte de jeu de
 * tir et canapé orange devant la fontaine. Les autres cartes de ce style sont dans
 * `realistes.ts` et `photos.ts`.
 * Ce sont des évocations : pas de logo, pas de nom, pas de personnage officiel.
 */
import { f, rng, bt, smooth, lerpHex, stars, star4, card, pick } from './kit';

const lin = (p, id, a, b, vertical = true) => `<linearGradient id="${p}${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const silh = (x, y, k, col) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})" fill="${col}"><circle cy="-15" r="2.8"/><path d="M-3.2 -12 Q0 -13.5 3.2 -12 L3.8 -3 L2.2 -3 L2 0 H0.5 L0 -3 L-0.5 0 H-2 L-2.2 -3 L-3.8 -3 Z"/></g>`;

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

export const ILLUSTRATIONS = { MIRAGE, CANAPE };
