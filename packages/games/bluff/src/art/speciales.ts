// @ts-nocheck
/**
 * Cartes demandées une par une :
 * - ECHECS : style « illustration » (plus figuratif que les autres) : deux numéros 10 font une
 *   partie d'échecs au milieu d'un stade enneigé. L'un porte un maillot coupé en deux (rayures
 *   grenat et bleu / rayures ciel et blanc), l'autre un maillot blanc liseré bleu ciel et un
 *   bonnet de Noël. Évocation libre : ni écusson, ni logo, ni nom.
 * - CHIFOUMI : deux mains qui jouent à pierre-feuille-ciseaux, en aplats très simples.
 */
import { f, rng, bt, card, pick, lerpHex } from './kit';

export function ECHECS(p) {
  const r = rng(1010);
  const skinA = '#e9bb94', skinB = '#7a4a2e', hairA = '#5a3a22';
  let s = `<defs>
  <linearGradient id="${p}ns" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b1f"/><stop offset="1" stop-color="#1c2a58"/></linearGradient>
  <linearGradient id="${p}gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f7d3a"/><stop offset="1" stop-color="#1d5a28"/></linearGradient>
  <linearGradient id="${p}beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe6" stop-opacity=".55"/><stop offset="1" stop-color="#fffbe6" stop-opacity="0"/></linearGradient>
  <linearGradient id="${p}wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6a3e"/><stop offset="1" stop-color="#5e3a1e"/></linearGradient>
  <radialGradient id="${p}head" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#9a6444"/><stop offset="1" stop-color="${skinB}"/></radialGradient>
  <clipPath id="${p}shirt"><path d="M60 196 L58 150 Q60 134 76 129 L100 129 Q116 134 118 150 L116 196 Z"/></clipPath>
  <clipPath id="${p}back"><path d="M100 292 L106 238 Q112 214 136 208 L176 208 Q200 214 206 238 L212 292 Z"/></clipPath>
  </defs>`;
  // nuit, tribunes et public
  s += `<rect width="200" height="280" fill="url(#${p}ns)"/>`;
  s += `<path d="M-10 58 L210 50 V122 H-10 Z" fill="#121831"/><path d="M-10 58 L210 50" stroke="#3a4672" stroke-width="2"/>`;
  s += Array.from({ length: 260 }, () => { const x = bt(r, -4, 204), y = bt(r, 62, 118); return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(bt(r, 0.8, 1.6))}" fill="${pick(r, ['#2faee0', '#ffffff', '#a50044', '#75aadb', '#f4d35e', '#e63946'])}" opacity="${f(bt(r, 0.25, 0.6))}"/>`; }).join('');
  s += `<rect x="-10" y="112" width="220" height="10" fill="#0d1226"/>${Array.from({ length: 9 }, (_, k) => `<rect x="${k * 24 - 2}" y="113" width="18" height="7" fill="${k % 2 ? '#2faee0' : '#ffffff'}" opacity=".35"/>`).join('')}`;
  // projecteurs
  [[16, -1], [184, 1]].forEach(([x, d]) => {
    s += `<path d="M${x} 36 L${x - d * 6} 300 L${x + d * 120} 300 Z" fill="url(#${p}beam)" opacity=".5"/>`;
    s += `<path d="M${x} 120 V40" stroke="#5a6280" stroke-width="3"/><rect x="${x - 14}" y="22" width="28" height="18" rx="2" fill="#2a3150"/>${Array.from({ length: 8 }, (_, k) => `<circle cx="${x - 9 + (k % 4) * 6}" cy="${27 + Math.floor(k / 4) * 7}" r="2.2" fill="#fffbe6" filter="url(#${p}glow)"/>`).join('')}`;
  });
  // pelouse rayée en perspective
  s += `<rect y="122" width="200" height="160" fill="url(#${p}gr)"/>`;
  let y = 122;
  for (let k = 0; k < 9; k++) { const h = 6 + k * 3.4; if (k % 2) s += `<rect y="${f(y)}" width="200" height="${f(h)}" fill="#ffffff" opacity=".06"/>`; y += h; }
  s += `<path d="M-10 150 H210" stroke="#e8f5e0" stroke-width="1.4" opacity=".7"/><ellipse cx="100" cy="150" rx="70" ry="13" fill="none" stroke="#e8f5e0" stroke-width="1.4" opacity=".7"/>`;
  // joueur du fond : maillot coupé en deux, de face
  s += `<ellipse cx="88" cy="196" rx="44" ry="5" fill="#000" opacity=".25"/>`;
  s += `<g clip-path="url(#${p}shirt)"><rect x="40" y="120" width="49" height="90" fill="#a50044"/>${[0, 1, 2, 3].map((k) => `<rect x="${45 + k * 11}" y="120" width="5.5" height="90" fill="#004d98"/>`).join('')}<rect x="89" y="120" width="40" height="90" fill="#ffffff"/>${[0, 1, 2].map((k) => `<rect x="${93 + k * 10}" y="120" width="5" height="90" fill="#75aadb"/>`).join('')}<path d="M89 120 V210" stroke="#000" stroke-width=".6" opacity=".3"/><rect x="40" y="120" width="90" height="90" fill="#000" opacity=".08"/></g>`;
  s += `<path d="M80 129 L89 140 L98 129" fill="none" stroke="#1d1d2b" stroke-width="2"/><text x="104" y="154" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="9" fill="#1d3557" opacity=".75">10</text>`;
  s += `<rect x="83" y="118" width="12" height="12" fill="${skinA}"/><path d="M83 124 Q89 128 95 124" stroke="#000" stroke-width="2" opacity=".12" fill="none"/>`;
  s += `<ellipse cx="89" cy="106" rx="12.5" ry="14.5" fill="${skinA}"/><ellipse cx="76.5" cy="107" rx="2.6" ry="4" fill="${skinA}"/><ellipse cx="101.5" cy="107" rx="2.6" ry="4" fill="${skinA}"/>`;
  s += `<path d="M76 104 Q74 88 88 87 Q103 86 103 100 Q100 94 92 94 Q83 93 78 100 Z" fill="${hairA}"/><path d="M78 108 Q78 124 89 124 Q100 124 100 108 Q98 116 94 116 Q89 112 84 116 Q80 116 78 108 Z" fill="${hairA}"/>`;
  s += `<path d="M82 103 q3 2 6 0 M91 103 q3 2 6 0" stroke="#2a1a10" stroke-width="1.2" fill="none"/><path d="M85 112 q4 1.5 8 0" stroke="#7a3a2a" stroke-width="1" fill="none"/>`;
  // table et échiquier
  const B = [[48, 166], [124, 166], [136, 192], [36, 192]];
  const P = (u, v) => [B[0][0] + (B[1][0] - B[0][0]) * u + ((B[3][0] + (B[2][0] - B[3][0]) * u) - (B[0][0] + (B[1][0] - B[0][0]) * u)) * v, B[0][1] + (B[3][1] - B[0][1]) * v];
  s += `<path d="M40 162 L132 162 L146 196 L26 196 Z" fill="url(#${p}wood)"/><path d="M26 196 H146 V203 H26 Z" fill="#4a2c14"/><path d="M36 203 L34 240 M136 203 L138 240" stroke="#4a2c14" stroke-width="4"/>`;
  for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { const q = [P(a / 8, b / 8), P((a + 1) / 8, b / 8), P((a + 1) / 8, (b + 1) / 8), P(a / 8, (b + 1) / 8)]; s += `<path d="M${q.map(([x, yy]) => `${f(x)} ${f(yy)}`).join(' L')} Z" fill="${(a + b) % 2 ? '#3b2a1e' : '#f1e3c6'}"/>`; }
  const piece = (u, v, white, king) => { const [x, yy] = P(u, v), k = 0.8 + v * 0.4, col = white ? '#fbf7ee' : '#1a1416', st = white ? '#9a8a70' : '#000'; return `<g transform="translate(${f(x)} ${f(yy)}) scale(${f(k)})"><ellipse cy="0" rx="4" ry="1.4" fill="${col}" stroke="${st}" stroke-width=".4"/><path d="M-3 0 L-1.6 -6 H1.6 L3 0 Z" fill="${col}" stroke="${st}" stroke-width=".4"/>${king ? `<rect x="-2" y="-11" width="4" height="5" fill="${col}" stroke="${st}" stroke-width=".4"/><path d="M0 -15 V-11 M-1.6 -13.5 H1.6" stroke="${st}" stroke-width="1"/>` : `<circle cy="-7.6" r="2.4" fill="${col}" stroke="${st}" stroke-width=".4"/>`}</g>`; };
  s += [[0.19, 0.31, 0, 1], [0.44, 0.19, 0, 0], [0.56, 0.31, 0, 0], [0.31, 0.56, 1, 0], [0.69, 0.69, 1, 1], [0.81, 0.44, 0, 0], [0.56, 0.81, 1, 0]].map(([u, v, w, k]) => piece(u, v, w, k)).join('');
  // bras du joueur du fond qui avance une pièce
  const [hx, hy] = P(0.44, 0.44);
  s += `<path d="M64 142 Q52 160 ${f(hx - 14)} ${f(hy - 2)}" stroke="#a50044" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M60 150 Q56 156 54 164" stroke="#004d98" stroke-width="3" fill="none"/><path d="M${f(hx - 16)} ${f(hy - 2)} L${f(hx - 2)} ${f(hy - 6)}" stroke="${skinA}" stroke-width="6" stroke-linecap="round"/>`;
  s += piece(0.44, 0.44, 0, 0).replace(/translate\(([^ ]+) ([^)]+)\)/, (_, a, b) => `translate(${a} ${f(+b - 6)})`);
  s += `<path d="M114 144 Q126 164 116 172" stroke="#ffffff" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M118 152 Q124 160 122 166" stroke="#75aadb" stroke-width="2.4" fill="none"/><ellipse cx="114" cy="172" rx="5" ry="3.4" fill="${skinA}"/>`;
  // ballon posé dans l'herbe
  s += `<g transform="translate(34 252)"><ellipse cy="10" rx="12" ry="3" fill="#000" opacity=".3"/><circle r="11" fill="#f4f4f0"/><path d="M0 -4 L3.8 -1.2 L2.4 3.2 H-2.4 L-3.8 -1.2 Z" fill="#1a1a1a"/><path d="M0 -4 V-11 M3.8 -1.2 L10 -3 M2.4 3.2 L6 9 M-2.4 3.2 L-6 9 M-3.8 -1.2 L-10 -3" stroke="#1a1a1a" stroke-width=".8"/><path d="M-7 -8 Q-2 -11 3 -10" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/></g>`;
  // joueur de dos, au premier plan : maillot blanc liseré bleu ciel, numéro 10, bonnet de Noël
  s += `<path d="M110 236 Q98 214 104 198 Q108 192 118 194" stroke="#f6f6f2" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M107 226 Q100 214 102 204" stroke="#2faee0" stroke-width="2.4" fill="none"/><ellipse cx="120" cy="194" rx="6" ry="4" fill="${skinB}"/>`;
  s += `<g clip-path="url(#${p}back)"><rect x="90" y="200" width="130" height="100" fill="#f6f6f2"/><path d="M104 240 Q112 216 136 210" stroke="#2faee0" stroke-width="4" fill="none"/><path d="M208 240 Q200 216 176 210" stroke="#2faee0" stroke-width="4" fill="none"/><path d="M150 208 V292" stroke="#000" stroke-width="8" opacity=".04"/><path d="M110 292 Q130 250 128 214" stroke="#000" stroke-width="10" opacity=".05" fill="none"/></g>`;
  s += `<text x="156" y="270" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="40" fill="#2faee0" stroke="#0f3c66" stroke-width="1.2" letter-spacing="-1">10</text>`;
  s += `<path d="M140 208 Q156 214 172 208" stroke="#2faee0" stroke-width="3.4" fill="none"/>`;
  s += `<rect x="146" y="190" width="20" height="20" fill="${skinB}"/><ellipse cx="156" cy="178" rx="18" ry="20" fill="url(#${p}head)"/><ellipse cx="138.5" cy="181" rx="3" ry="5" fill="#6a3e26"/><path d="M140 186 Q142 198 150 200" stroke="#1d120c" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M146 168 Q150 164 156 166" stroke="#fff" stroke-width="2" opacity=".25" fill="none"/>`;
  s += `<path d="M136 166 Q140 128 174 126 Q192 128 192 146 Q184 140 176 142 Q174 156 176 166 Z" fill="#d62828"/><path d="M150 134 Q160 132 168 140" stroke="#fff" stroke-width="2" opacity=".2" fill="none"/><ellipse cx="156" cy="166" rx="22" ry="6.5" fill="#fbfbf6"/>${Array.from({ length: 7 }, (_, k) => `<circle cx="${138 + k * 6}" cy="${166 + (k % 2) * 2 - 1}" r="2.6" fill="#ffffff"/>`).join('')}<circle cx="192" cy="148" r="7" fill="#ffffff"/>`;
  // neige
  s += Array.from({ length: 70 }, () => `<circle cx="${f(r() * 200)}" cy="${f(r() * 280)}" r="${f(0.5 + r() * 1.3)}" fill="#ffffff" opacity="${f(0.4 + r() * 0.5)}"/>`).join('');
  return card(p, 1010, s, { grain: 0.12 });
}

export function CHIFOUMI(p) {
  const bg = '#f3ead8', skin = '#f2c29b', skinD = '#d99c72', ink = '#3a2a2a';
  let s = `<rect width="200" height="280" fill="${bg}"/><circle cx="100" cy="148" r="78" fill="#f6d77a" opacity=".55"/>`;
  s += `<text x="100" y="40" text-anchor="middle" font-family="Georgia,serif" font-size="13" letter-spacing="4" fill="${ink}" opacity=".8">CHI · FOU · MI</text>`;
  // le poing (pierre), venant de la gauche
  s += `<g filter="url(#${p}drop)"><rect x="-10" y="170" width="70" height="40" fill="#1d3557"/><rect x="52" y="166" width="10" height="48" rx="3" fill="#f6efe0"/>`;
  s += `<rect x="60" y="160" width="44" height="56" rx="16" fill="${skin}"/>${[0, 1, 2, 3].map((k) => `<rect x="94" y="${162 + k * 13}" width="18" height="12.5" rx="6" fill="${skin}" stroke="${skinD}" stroke-width="1.2"/>`).join('')}`;
  s += `<path d="M68 166 Q86 156 100 164 Q104 170 96 172 Q84 170 70 176 Z" fill="${skin}" stroke="${skinD}" stroke-width="1.2"/></g>`;
  s += `<g stroke="${ink}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".55"><path d="M82 150 q4 -4 8 0"/><path d="M70 146 q4 -5 8 -1"/><path d="M118 196 q5 0 7 4"/></g>`;
  // les ciseaux, venant de la droite
  s += `<g filter="url(#${p}drop)"><rect x="140" y="92" width="70" height="38" fill="#e63946"/><rect x="138" y="88" width="10" height="46" rx="3" fill="#f6efe0"/>`;
  s += `<g transform="rotate(16 112 100)"><rect x="40" y="94" width="80" height="12" rx="6" fill="${skin}" stroke="${skinD}" stroke-width="1.2"/></g><g transform="rotate(-12 112 114)"><rect x="44" y="108" width="76" height="12" rx="6" fill="${skin}" stroke="${skinD}" stroke-width="1.2"/></g>`;
  s += `<rect x="98" y="88" width="44" height="48" rx="15" fill="${skin}"/>${[0, 1].map((k) => `<rect x="92" y="${118 + k * 9}" width="16" height="9" rx="4.5" fill="${skin}" stroke="${skinD}" stroke-width="1.1"/>`).join('')}<path d="M104 132 Q100 120 112 116 Q124 116 124 124" fill="${skin}" stroke="${skinD}" stroke-width="1.2"/></g>`;
  s += `<g fill="${ink}" opacity=".7"><path d="M30 92 l3 -9 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 Z" transform="scale(.7) translate(10 40)"/><circle cx="160" cy="222" r="3"/><circle cx="172" cy="232" r="2"/></g>`;
  return card(p, 2020, s, { paper: true, grain: 0.18 });
}

export const SPECIALES = { ECHECS, CHIFOUMI };
