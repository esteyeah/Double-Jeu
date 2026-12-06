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
  const hairA = '#4e321e', beardA = '#4a2f1c', inkA = '#3a2014';
  let s = `<defs>
  <linearGradient id="${p}ns" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b1f"/><stop offset="1" stop-color="#1c2a58"/></linearGradient>
  <linearGradient id="${p}gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f7d3a"/><stop offset="1" stop-color="#1a5226"/></linearGradient>
  <linearGradient id="${p}beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe6" stop-opacity=".55"/><stop offset="1" stop-color="#fffbe6" stop-opacity="0"/></linearGradient>
  <linearGradient id="${p}wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a5744a"/><stop offset="1" stop-color="#5e3a1e"/></linearGradient>
  <radialGradient id="${p}skA" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#f3caa6"/><stop offset=".7" stop-color="#e2ae86"/><stop offset="1" stop-color="#c58d68"/></radialGradient>
  <radialGradient id="${p}skB" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#a06a48"/><stop offset=".6" stop-color="#7a4a2e"/><stop offset="1" stop-color="#4e2c18"/></radialGradient>
  <linearGradient id="${p}fold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
  <linearGradient id="${p}hat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8333a"/><stop offset="1" stop-color="#8e1218"/></linearGradient>
  <linearGradient id="${p}jer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d9dde4"/></linearGradient>
  <clipPath id="${p}shirt"><path d="M46 200 L47 148 Q50 130 70 124 L98 124 Q118 130 121 148 L122 200 Z"/></clipPath>
  <clipPath id="${p}back"><path d="M94 292 L99 244 Q103 220 125 212 L140 208 Q156 212 172 208 L187 212 Q207 220 211 244 L216 292 Z"/></clipPath>
  </defs>`;
  // nuit, tribunes, projecteurs
  s += `<rect width="200" height="280" fill="url(#${p}ns)"/><path d="M-10 58 L210 50 V122 H-10 Z" fill="#121831"/><path d="M-10 58 L210 50" stroke="#3a4672" stroke-width="2"/>`;
  s += Array.from({ length: 280 }, () => `<circle cx="${f(bt(r, -4, 204))}" cy="${f(bt(r, 62, 118))}" r="${f(bt(r, 0.8, 1.6))}" fill="${pick(r, ['#2faee0', '#ffffff', '#a50044', '#75aadb', '#f4d35e', '#e63946'])}" opacity="${f(bt(r, 0.2, 0.55))}"/>`).join('');
  s += `<rect x="-10" y="112" width="220" height="10" fill="#0d1226"/>`;
  [[16, -1], [184, 1]].forEach(([x, d]) => { s += `<path d="M${x} 36 L${x - d * 6} 300 L${x + d * 120} 300 Z" fill="url(#${p}beam)" opacity=".45"/><path d="M${x} 120 V40" stroke="#5a6280" stroke-width="3"/><rect x="${x - 14}" y="22" width="28" height="18" rx="2" fill="#2a3150"/>${Array.from({ length: 8 }, (_, k) => `<circle cx="${x - 9 + (k % 4) * 6}" cy="${27 + Math.floor(k / 4) * 7}" r="2.2" fill="#fffbe6" filter="url(#${p}glow)"/>`).join('')}`; });
  s += `<rect y="122" width="200" height="160" fill="url(#${p}gr)"/>`;
  let y = 122; for (let k = 0; k < 9; k++) { const h = 6 + k * 3.4; if (k % 2) s += `<rect y="${f(y)}" width="200" height="${f(h)}" fill="#fff" opacity=".05"/>`; y += h; }
  s += `<path d="M-10 150 H210" stroke="#e8f5e0" stroke-width="1.4" opacity=".6"/><ellipse cx="100" cy="150" rx="70" ry="13" fill="none" stroke="#e8f5e0" stroke-width="1.4" opacity=".6"/>`;
  // ── joueur du fond, de face : maillot coupé en deux ──
  s += `<g clip-path="url(#${p}shirt)"><rect x="40" y="120" width="44" height="90" fill="#9b0a3f"/>${[0, 1, 2, 3].map((k) => `<rect x="${44 + k * 10.5}" y="120" width="5.5" height="90" fill="#0a4a92"/>`).join('')}<rect x="84" y="120" width="44" height="90" fill="#f6f7f9"/>${[0, 1, 2, 3].map((k) => `<rect x="${88 + k * 9.5}" y="120" width="4.8" height="90" fill="#6fa6d8"/>`).join('')}<rect x="40" y="120" width="88" height="90" fill="url(#${p}fold)"/><path d="M60 140 Q64 160 58 190 M108 142 Q104 166 110 192 M80 150 Q86 156 90 150" stroke="#000" stroke-width="3" opacity=".12" fill="none"/></g>`;
  s += `<path d="M73 124 Q84 133 95 124" fill="none" stroke="#1d1d2b" stroke-width="2.4"/><text x="104" y="150" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="8" fill="#1d3557" opacity=".7">10</text>`;
  s += `<path d="M54 136 L46 162" stroke="#9b0a3f" stroke-width="13" stroke-linecap="round"/><path d="M52 140 L46 158" stroke="#0a4a92" stroke-width="3"/>`;
  s += `<path d="M77 104 L77 123 Q84 128 91 123 L91 104 Z" fill="#c9926c"/><path d="M77 112 Q84 118 91 112" stroke="#8a5a3a" stroke-width="2" opacity=".3" fill="none"/>`;
  s += `<path d="M70 92 Q70 76 84 76 Q98 76 98 92 Q98 104 94 110 Q89 117 84 117 Q79 117 74 110 Q70 104 70 92 Z" fill="url(#${p}skA)"/>`;
  s += `<ellipse cx="70.5" cy="95" rx="2.6" ry="4.6" fill="#d9a07a"/><ellipse cx="97.5" cy="95" rx="2.6" ry="4.6" fill="#d9a07a"/><path d="M70.5 92.5 q1.2 2 0 4.5 M97.5 92.5 q-1.2 2 0 4.5" stroke="#a8704e" stroke-width=".7" fill="none"/>`;
  s += `<path d="M68.5 93 Q66 74 82 71.5 Q97 70 100.5 84 Q101 90 98.5 93 Q97 85 91 82.5 Q87 86 79 84 Q73 86 70.5 94 Z" fill="${hairA}"/><path d="M73 81 q7 -6 16 -3 M78 76 q9 -3 17 5 M71 87 q2 -6 8 -8" stroke="#2e1c10" stroke-width=".9" fill="none" opacity=".8"/><path d="M84 74 q6 0 10 4" stroke="#7a5236" stroke-width=".8" fill="none"/>`;
  s += `<path d="M74.5 88.2 q4 -2.4 8 -.4 M85.5 87.8 q4 -2 8 .4" stroke="${hairA}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  s += [78.5, 89.5].map((ex) => `<path d="M${ex - 3.6} 92.4 Q${ex} 90.6 ${ex + 3.6} 92.4 Q${ex} 94.2 ${ex - 3.6} 92.4 Z" fill="#fbf6f0"/><circle cx="${ex}" cy="93" r="1.35" fill="#4a2c1a"/><circle cx="${ex}" cy="93" r=".55" fill="#120a06"/><path d="M${ex - 3.8} 92.3 Q${ex} 90.2 ${ex + 3.8} 92.3" stroke="#3a2014" stroke-width=".9" fill="none"/><path d="M${ex - 3} 94.6 q3 1 6 0" stroke="#b07a58" stroke-width=".5" fill="none"/>`).join('');
  s += `<path d="M84 92 Q83 98 81.6 100.6 Q83.4 102.6 86.6 100.8" stroke="#a8704e" stroke-width="1" fill="none"/><path d="M85.2 93 Q86 97 86.4 99" stroke="#fff" stroke-width=".7" opacity=".35" fill="none"/>`;
  s += `<path d="M71 97 Q71.5 109 77 114.5 Q84 120 91 114.5 Q96.5 109 97 97 Q95.5 104 92 105.5 Q88.5 103.5 84 104.6 Q79.5 103.5 76 105.5 Q72.5 104 71 97 Z" fill="${beardA}" opacity=".95"/>`;
  s += `<path d="M78.6 104.6 Q84 101.6 89.4 104.6 Q86.4 106.4 84 105.4 Q81.6 106.4 78.6 104.6 Z" fill="#3a2414"/><path d="M80.5 108.2 Q84 109.6 87.5 108.2" stroke="#b46a5a" stroke-width="1.3" fill="none"/>`;
  s += Array.from({ length: 40 }, () => { const a = bt(r, 0.15, 2.95), rr = bt(r, 8, 13); return `<path d="M${f(84 + Math.cos(a) * rr * 1.05)} ${f(104 + Math.sin(a) * rr * 0.8)} l${f(bt(r, -0.6, 0.6))} 1.4" stroke="#2e1c10" stroke-width=".5" opacity=".6"/>`; }).join('');
  // ── table et échiquier ──
  const B = [[48, 166], [124, 166], [136, 192], [36, 192]];
  const P = (u, v) => [B[0][0] + (B[1][0] - B[0][0]) * u + ((B[3][0] + (B[2][0] - B[3][0]) * u) - (B[0][0] + (B[1][0] - B[0][0]) * u)) * v, B[0][1] + (B[3][1] - B[0][1]) * v];
  s += `<ellipse cx="88" cy="244" rx="64" ry="7" fill="#000" opacity=".25"/><path d="M40 160 L132 160 L148 196 L24 196 Z" fill="url(#${p}wood)"/><path d="M24 196 H148 V204 H24 Z" fill="#4a2c14"/><path d="M34 204 L32 244 M138 204 L140 244" stroke="#4a2c14" stroke-width="4.5"/>`;
  for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { const q = [P(a / 8, b / 8), P((a + 1) / 8, b / 8), P((a + 1) / 8, (b + 1) / 8), P(a / 8, (b + 1) / 8)]; s += `<path d="M${q.map(([x, yy]) => `${f(x)} ${f(yy)}`).join(' L')} Z" fill="${(a + b) % 2 ? '#3b2a1e' : '#efe0c2'}"/>`; }
  const piece = (u, v, white, kind, dy = 0) => { const [x, yy] = P(u, v), k = 0.85 + v * 0.45, col = white ? '#fbf7ee' : '#1a1416', st = white ? '#9a8a70' : '#000'; let top = `<circle cy="-7.6" r="2.4" fill="${col}" stroke="${st}" stroke-width=".4"/>`; if (kind === 'roi') top = `<rect x="-2" y="-11" width="4" height="5" fill="${col}" stroke="${st}" stroke-width=".4"/><path d="M0 -15 V-11 M-1.6 -13.5 H1.6" stroke="${st}" stroke-width="1"/>`; if (kind === 'cav') top = `<path d="M-2.4 -6 Q-3 -12 1 -14 L3 -12 Q4 -10 2 -9 L3 -6 Z" fill="${col}" stroke="${st}" stroke-width=".4"/>`; if (kind === 'tour') top = `<path d="M-2.4 -6 V-11 H-1.4 V-10 H-.4 V-11 H.6 V-10 H1.4 V-11 H2.4 V-6 Z" fill="${col}" stroke="${st}" stroke-width=".4"/>`; return `<g transform="translate(${f(x)} ${f(yy + dy)}) scale(${f(k)})"><ellipse rx="4" ry="1.4" fill="${col}" stroke="${st}" stroke-width=".4"/><path d="M-3 0 L-1.6 -6 H1.6 L3 0 Z" fill="${col}" stroke="${st}" stroke-width=".4"/>${top}</g>`; };
  s += [[0.19, 0.19, 0, 'roi'], [0.44, 0.19, 0, 'pion'], [0.56, 0.31, 0, 'pion'], [0.31, 0.44, 0, 'cav'], [0.81, 0.31, 0, 'tour'], [0.31, 0.69, 1, 'pion'], [0.69, 0.56, 1, 'pion'], [0.81, 0.81, 1, 'roi'], [0.19, 0.81, 1, 'tour']].map(([u, v, w, k]) => piece(u, v, w, k)).join('');
  // bras gauche posé sur la table
  s += `<path d="M47 162 L60 172" stroke="#e2ae86" stroke-width="8" stroke-linecap="round"/><ellipse cx="63" cy="173.5" rx="5.5" ry="3.6" fill="#e2ae86"/>`;
  // bras qui réfléchit : coude sur la table, poing sous le menton
  s += `<path d="M115 134 L122 163" stroke="#f6f7f9" stroke-width="13" stroke-linecap="round"/><path d="M112 136 L118 160 M117 135 L123 158" stroke="#6fa6d8" stroke-width="2.2"/><path d="M121 163 L101 121" stroke="url(#${p}skA)" stroke-width="9" stroke-linecap="round"/><path d="M121 163 L101 121" stroke="#c58d68" stroke-width="9" stroke-linecap="round" opacity=".35"/>`;
  s += `<g transform="translate(97 117) rotate(-25)"><rect x="-6" y="-5" width="12" height="10" rx="4" fill="#e2ae86"/><path d="M-4 -5 v10 M0 -5 v10 M4 -5 v10" stroke="#b07a58" stroke-width=".6"/></g>`;
  // ── joueur de dos, au premier plan ──
  s += `<path d="M109 232 Q96 216 100 202" stroke="#f3f4f6" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M95 206 Q99 200 105 202" stroke="#2faee0" stroke-width="3.4" fill="none"/>`;
  s += `<path d="M100 203 L113 185" stroke="#6e4128" stroke-width="9" stroke-linecap="round"/>`;
  s += piece(0.62, 0.81, 1, 'cav', -9) + `<path d="M108 186 Q112 178 118 181 Q120 186 116 189 Q112 191 108 188 Z" fill="#6e4128"/><path d="M111 182 q3 -2 6 0" stroke="#4e2c18" stroke-width=".6" fill="none"/>`;
  s += `<g clip-path="url(#${p}back)"><rect x="90" y="200" width="130" height="100" fill="url(#${p}jer)"/><path d="M100 244 Q110 218 134 210 M210 244 Q200 218 178 210" stroke="#2faee0" stroke-width="4.5" fill="none"/><path d="M156 214 V292" stroke="#000" stroke-width="10" opacity=".05"/><path d="M118 292 Q128 250 132 222 M196 292 Q186 252 182 224" stroke="#000" stroke-width="9" opacity=".06" fill="none"/><path d="M128 232 Q140 240 150 236 M164 236 Q176 240 186 232" stroke="#000" stroke-width="2.4" opacity=".07" fill="none"/></g>`;
  s += `<text x="157" y="274" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="42" fill="#2faee0" stroke="#0f3c66" stroke-width="1.4" letter-spacing="-1">10</text>`;
  s += `<path d="M139 210 Q156 216 173 210" stroke="#2faee0" stroke-width="4" fill="none"/>`;
  // ── tête de dos, crâne rasé ──
  const crane = 'M136 180 Q134 158 157 156 Q180 158 179 180 Q179 197 169 203 Q157 208 145 203 Q135 197 136 180 Z';
  s += `<defs><clipPath id="${p}crane"><path d="${crane}"/></clipPath><linearGradient id="${p}fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#120a06" stop-opacity=".75"/><stop offset=".6" stop-color="#120a06" stop-opacity=".45"/><stop offset="1" stop-color="#120a06" stop-opacity="0"/></linearGradient><radialGradient id="${p}nape" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#9c6a48"/><stop offset=".6" stop-color="#6e4228"/><stop offset="1" stop-color="#3e2212"/></radialGradient></defs>`;
  // nuque large et plis
  s += `<path d="M144 216 Q143 202 147 194 H167 Q171 202 170 216 Z" fill="url(#${p}nape)"/><path d="M147 196 Q144 206 145 216 M167 196 Q170 206 169 216" stroke="#2a160a" stroke-width="1.6" opacity=".45" fill="none"/><path d="M150 206 Q157 209 164 206 M151 211 Q157 213 163 211" stroke="#2a160a" stroke-width=".9" opacity=".5" fill="none"/>`;
  // oreilles, des deux côtés
  const ear = (x, d) => `<g transform="translate(${x} 182) scale(${d} 1)"><path d="M0 -7 Q-6 -6 -6 1 Q-5 8 0 9 Q2 2 1 -6 Z" fill="#7a4a2e"/><path d="M-1 -5 Q-5 -4 -4.6 1 Q-4 6 -1 7" stroke="#3e2212" stroke-width=".9" fill="none"/><path d="M-2 -2 Q-3 1 -2 4" stroke="#a87250" stroke-width=".7" fill="none"/></g>`;
  s += ear(137, 1) + ear(178, -1);
  s += `<path d="${crane}" fill="url(#${p}nape)"/><g clip-path="url(#${p}crane)">`;
  // dégradé à la tondeuse : bien noir en haut, qui s'efface vers la nuque
  s += `<path d="M130 150 H186 V188 Q157 194 130 188 Z" fill="url(#${p}fade)" filter="url(#${p}b2)"/>`;
  s += Array.from({ length: 420 }, () => { const x = bt(r, 136, 179), y = bt(r, 156, 190); return `<rect x="${f(x)}" y="${f(y)}" width=".28" height=".9" fill="#0c0604" opacity="${f(Math.max(0, (190 - y) / 34) * 0.55)}"/>`; }).join('');
  s += `<path d="M138 198 Q157 192 178 198" stroke="#2a160a" stroke-width="1.4" opacity=".4" fill="none"/><path d="M175 166 Q181 182 172 198" stroke="#f0c49a" stroke-width="2" opacity=".45" fill="none" filter="url(#${p}b2)"/><path d="M146 166 Q156 161 166 164" stroke="#ffffff" stroke-width="2" opacity=".12" fill="none"/></g>`;
  // barbe visible sur les côtés de la mâchoire
  s += `<path d="M137 190 Q138 200 146 206 L148 203 Q141 198 140 190 Z M178 190 Q177 200 169 206 L167 203 Q174 198 175 190 Z" fill="#1a0e08" opacity=".85"/>`;
  s += `<path d="M140 214 Q157 220 174 214" stroke="#2faee0" stroke-width="4.4" fill="none"/>`;
  s += `<path d="M135 165 Q136 132 164 123 Q188 118 197 137 L193 146 Q186 134 176 135 Q178 150 179 165 Z" fill="url(#${p}hat)"/><path d="M150 131 Q162 128 170 136 M160 146 Q166 140 172 142" stroke="#5e0a10" stroke-width="2" opacity=".35" fill="none"/>`;
  s += Array.from({ length: 13 }, (_, k) => `<circle cx="${f(133 + k * 3.8)}" cy="${f(165 + Math.sin(k * 1.3) * 1.4)}" r="${f(3.2 + (k % 3) * 0.5)}" fill="${k % 2 ? '#f4f4ef' : '#ffffff'}"/>`).join('') + `<path d="M134 168 Q156 173 180 167" stroke="#c9ccd2" stroke-width="1.4" fill="none"/>`;
  s += [[195, 146, 6], [191, 143, 3.6], [199, 149, 3.4], [196, 141, 3]].map(([a, b, rr]) => `<circle cx="${a}" cy="${b}" r="${rr}" fill="#fbfbf6"/>`).join('');
  // ballon et neige
  s += `<g transform="translate(26 256)"><ellipse cy="10" rx="12" ry="3" fill="#000" opacity=".3"/><circle r="11" fill="#f4f4f0"/><path d="M0 -4 L3.8 -1.2 L2.4 3.2 H-2.4 L-3.8 -1.2 Z" fill="#1a1a1a"/><path d="M0 -4 V-11 M3.8 -1.2 L10 -3 M2.4 3.2 L6 9 M-2.4 3.2 L-6 9 M-3.8 -1.2 L-10 -3" stroke="#1a1a1a" stroke-width=".8"/><path d="M-7 -8 Q-2 -11 3 -10" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/></g>`;
  s += Array.from({ length: 70 }, () => `<circle cx="${f(r() * 200)}" cy="${f(r() * 280)}" r="${f(0.5 + r() * 1.3)}" fill="#ffffff" opacity="${f(0.35 + r() * 0.5)}"/>`).join('');
  return card(p, 1010, s, { grain: 0.1 });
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
