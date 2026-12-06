// @ts-nocheck
/**
 * Cartes « illustration » faites sur demande :
 * - trois expressions : avoir le cœur sur la main, être haut comme trois pommes (dont une
 *   croquée), mettre les pieds dans le plat ;
 * - pétanque, pastis et jeu de cartes ; Halloween à la sonnette ; une course de billes ;
 * - cartes tirées de photos : l'homme en costume au bar, le copain dessiné devant le mur jaune,
 *   le poste de jeu (clavier lumineux et fusil orange et blanc à l'écran), l'entrée du village
 *   provençal et sa mairie.
 * Évocations libres : pas de logo, pas de nom de lieu ni de personne.
 */
import { f, rng, bt, card, pick, lerpHex, star4 } from './kit';
import { gens } from './gens';

const lin = (p, id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${p}${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c, k) => { const [col, op = 1] = c.split('@'); return `<stop offset="${f(k / (stops.length - 1))}" stop-color="${col}" stop-opacity="${op}"/>`; }).join('')}</linearGradient>`;
const rad = (p, id, stops, cx = '50%', cy = '50%', r = '50%') => `<radialGradient id="${p}${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map((c, k) => { const [col, op = 1] = c.split('@'); return `<stop offset="${f(k / (stops.length - 1))}" stop-color="${col}" stop-opacity="${op}"/>`; }).join('')}</radialGradient>`;
const bokeh = (r, n, cols, y0 = 0, y1 = 280) => Array.from({ length: n }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, y0, y1))}" r="${f(bt(r, 3, 12))}" fill="${pick(r, cols)}" opacity="${f(bt(r, 0.08, 0.3))}"/>`).join('');
const cloud = (x, y, w, op = 0.95) => `<g opacity="${op}">${[[0, 0, 1], [-0.32, 0.12, 0.7], [0.34, 0.1, 0.74], [0.12, -0.18, 0.66]].map(([dx, dy, k]) => `<ellipse cx="${f(x + dx * w)}" cy="${f(y + dy * w)}" rx="${f(w * 0.42 * k)}" ry="${f(w * 0.26 * k)}" fill="#fff"/>`).join('')}</g>`;
const HEART = 'M0 18 C-26 2 -24 -20 -10 -22 C-4 -23 -1 -18 0 -14 C1 -18 4 -23 10 -22 C24 -20 26 2 0 18 Z';

/* ───────────── Avoir le cœur sur la main ───────────── */
export function COEUR_MAIN(p) {
  const r = rng(7101), sk = '#e8b48e';
  let s = `<defs>${lin(p, 'bg', ['#3a1a2a', '#6a2a3a', '#c86a5a'])}${rad(p, 'heart', ['#ff8a8a', '#e01e3a', '#7a0618'], '38%', '32%', '70%')}${rad(p, 'halo', ['#ffd0b0@.7', '#ffd0b0@0'])}${lin(p, 'skin', ['#f2c8a4', '#d99a72', '#a86a48'], 1, 1)}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>${bokeh(r, 30, ['#ffd0a0', '#ff8a8a', '#fff'])}`;
  s += `<circle cx="100" cy="104" r="80" fill="url(#${p}halo)"/>`;
  // la main ouverte, paume vers le ciel, qui sort d'une manche
  s += `<path d="M150 300 L118 214 Q112 200 124 196 L160 206 L200 280 Z" fill="#2a3a5a"/><path d="M118 214 L160 206" stroke="#f4f4f4" stroke-width="5"/>`;
  s += `<path d="M120 204 Q98 214 72 206 Q52 198 44 176 Q40 164 50 162 Q58 162 62 172 Q66 180 74 180 L70 150 Q68 140 76 139 Q84 139 86 150 L90 176 L90 140 Q90 130 98 130 Q106 131 106 141 L106 176 L110 146 Q112 137 120 138 Q127 140 126 150 L122 180 L128 160 Q131 152 138 155 Q144 158 141 168 L134 196 Q130 206 120 204 Z" fill="url(#${p}skin)"/>`;
  s += `<path d="M76 186 Q96 196 122 188 M72 178 Q88 182 104 180" stroke="#a86a48" stroke-width="1" fill="none" opacity=".6"/><path d="M84 150 v6 M104 142 v6 M124 152 v5 M139 162 v4" stroke="#fff" stroke-width="1.2" opacity=".35"/>${[[74, 141], [94, 132], [114, 140], [134, 156]].map(([x, y]) => `<path d="M${x} ${y + 2} q3 -3 6 0" stroke="#f6d4c0" stroke-width="1.6" fill="none"/>`).join('')}`;
  // le cœur qui bat, posé dans la paume
  s += `<g transform="translate(98 150)"><ellipse cy="24" rx="30" ry="6" fill="#7a2a1a" opacity=".4"/><g transform="scale(1.6)"><path d="${HEART}" fill="url(#${p}heart)"/><path d="M-14 -14 Q-18 -6 -12 2" stroke="#fff" stroke-width="2.4" fill="none" opacity=".55" stroke-linecap="round"/><path d="M0 -12 Q2 -4 0 4 M-6 6 Q0 10 6 6" stroke="#9a0a20" stroke-width=".8" fill="none" opacity=".6"/></g></g>`;
  s += [[-1, 1], [1, 1]].map(([d]) => `<path d="M${100 + d * 52} 120 q${d * 8} -6 ${d * 14} 0 M${100 + d * 56} 132 q${d * 10} -4 ${d * 16} 2" stroke="#ffd0d0" stroke-width="1.6" fill="none" opacity=".7" stroke-linecap="round"/>`).join('');
  s += Array.from({ length: 14 }, () => `<g transform="translate(${f(bt(r, 20, 180))} ${f(bt(r, 20, 110))}) scale(${f(bt(r, 0.12, 0.3))})"><path d="${HEART}" fill="#ff9aaa" opacity=".7"/></g>`).join('');
  return card(p, 7101, s, { grain: 0.14 });
}

/* ───────────── Haut comme trois pommes ───────────── */
export function TROIS_POMMES(p) {
  const r = rng(7202), G = gens(p);
  let s = `<defs>${lin(p, 'bg', ['#bfe3f2', '#f4ead6'])}${rad(p, 'red', ['#ff7a6a', '#d42a2a', '#7a0e10'], '34%', '30%', '75%')}${rad(p, 'grn', ['#c8f07a', '#6ab02a', '#2a6a10'], '34%', '30%', '75%')}${lin(p, 'tab', ['#c8925a', '#8a5a2e'])}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  s += `<rect y="214" width="200" height="70" fill="url(#${p}tab)"/>${Array.from({ length: 6 }, (_, k) => `<path d="M0 ${222 + k * 10} Q100 ${218 + k * 10} 200 ${224 + k * 10}" stroke="#6a3e1a" stroke-width=".6" fill="none" opacity=".5"/>`).join('')}<path d="M0 214 H200" stroke="#e0b07a" stroke-width="1.4"/>`;
  // une toise au mur
  s += `<rect x="16" y="40" width="16" height="174" fill="#f6efd8" stroke="#c9b48a" stroke-width=".8"/>${Array.from({ length: 18 }, (_, k) => `<path d="M16 ${210 - k * 10} h${k % 5 === 0 ? 10 : 5}" stroke="#5a4a2a" stroke-width=".8"/>`).join('')}`;
  // trois pommes empilées, celle du haut croquée
  const apple = (x, y, R, fill, bite) => {
    let a = `<g transform="translate(${x} ${y})"><ellipse cy="${f(R * 0.95)}" rx="${f(R * 0.8)}" ry="${f(R * 0.18)}" fill="#000" opacity=".2"/><path d="M0 ${f(-R * 0.72)} C${f(R * 0.5)} ${f(-R * 1.05)} ${f(R * 1.15)} ${f(-R * 0.75)} ${f(R * 1.05)} ${f(R * 0.05)} C${f(R * 0.98)} ${f(R * 0.7)} ${f(R * 0.5)} ${f(R * 1.02)} 0 ${f(R * 0.88)} C${f(-R * 0.5)} ${f(R * 1.02)} ${f(-R * 0.98)} ${f(R * 0.7)} ${f(-R * 1.05)} ${f(R * 0.05)} C${f(-R * 1.15)} ${f(-R * 0.75)} ${f(-R * 0.5)} ${f(-R * 1.05)} 0 ${f(-R * 0.72)} Z" fill="url(#${p}${fill})"/>`;
    if (bite) a += `<circle cx="${f(R * 1.08)}" cy="${f(-R * 0.05)}" r="${f(R * 0.36)}" fill="#f4ead6"/><path d="M${f(R * 0.78)} ${f(-R * 0.32)} A${f(R * 0.36)} ${f(R * 0.36)} 0 0 0 ${f(R * 0.8)} ${f(R * 0.24)}" stroke="#fff6d8" stroke-width="2.4" fill="none"/>`;
    a += `<path d="M0 ${f(-R * 0.7)} Q2 ${f(-R * 1.1)} 4 ${f(-R * 1.2)}" stroke="#5a3a1a" stroke-width="2" fill="none"/><path d="M3 ${f(-R * 1.05)} Q${f(R * 0.5)} ${f(-R * 1.45)} ${f(R * 0.7)} ${f(-R * 1.1)} Q${f(R * 0.4)} ${f(-R * 0.95)} 3 ${f(-R * 1.05)} Z" fill="#4a9a2a"/><ellipse cx="${f(-R * 0.45)}" cy="${f(-R * 0.3)}" rx="${f(R * 0.18)}" ry="${f(R * 0.3)}" fill="#fff" opacity=".4" transform="rotate(20 ${f(-R * 0.45)} ${f(-R * 0.3)})"/></g>`;
    return a;
  };
  s += apple(80, 190, 22, 'red', false) + apple(80, 148, 20, 'grn', false) + apple(80, 110, 18, 'red', true);
  // le petit bonhomme, aussi haut que la pile
  s += G.person({ x: 140, y: 109, k: 0.46, skin: '#f0c4a0', hair: '#4a2a18', style: 'boucles', top: '#e9a03a', kind: 'tee', bottoms: '#2a4a8a', pants: true, shoes: '#c1121f', armL: 'down', armR: 'hip', mouth: 'smile', brows: 'up' });
  s += `<path d="M112 92 H162" stroke="#c1121f" stroke-width="1" stroke-dasharray="3 2"/><path d="M112 92 l4 -2 v4 Z M162 92 l-4 -2 v4 Z" fill="#c1121f"/>`;
  s += Array.from({ length: 8 }, () => `<circle cx="${f(bt(r, 104, 118))}" cy="${f(bt(r, 208, 212))}" r=".8" fill="#fff6d8"/>`).join('');
  return card(p, 7202, s + G.defs(), { grain: 0.12 });
}

/* ───────────── Mettre les pieds dans le plat ───────────── */
export function PIEDS_PLAT(p) {
  const r = rng(7303), G = gens(p);
  let s = `<defs>${lin(p, 'wall', ['#f2e2c4', '#d8b88a'])}${lin(p, 'cloth', ['#fbf7ee', '#e2d8c4'])}${rad(p, 'lamp', ['#fff6d8@.8', '#fff6d8@0'], '50%', '0%', '90%')}</defs><rect width="200" height="280" fill="url(#${p}wall)"/>`;
  s += `<rect x="20" y="20" width="44" height="34" fill="#8a6a3a"/><rect x="23" y="23" width="38" height="28" fill="#6a9ab8"/><path d="M23 45 L36 34 L46 42 L61 30 V51 H23 Z" fill="#3a6a4a"/><path d="M100 0 V24" stroke="#3a2a1a" stroke-width="1.2"/><path d="M84 24 H116 L108 34 H92 Z" fill="#c9a24a"/><path d="M100 30 L10 200 H190 Z" fill="url(#${p}lamp)"/>`;
  // les convives choqués
  s += `<g transform="translate(26 150) scale(1.3)">${G.head({ skin: '#f0c8a8', hair: '#8a5a2a', style: 'court', mouth: 'open', brows: 'up', beard: 'courte', turn: 0.4 })}</g><path d="M4 190 Q26 176 48 190 V230 H4 Z" fill="#2a4a6a"/>`;
  s += `<g transform="translate(176 146) scale(1.3)">${G.head({ skin: '#c8906a', hair: '#1a1210', style: 'long', mouth: 'open', brows: 'up', turn: -0.4, glasses: 'clair' })}</g><path d="M154 188 Q176 174 198 188 V230 H154 Z" fill="#8a2a4a"/>`;
  // la table et le plat de spaghettis
  s += `<path d="M-10 196 H210 V290 H-10 Z" fill="url(#${p}cloth)"/><path d="M-10 196 H210" stroke="#c9b48a" stroke-width="1"/>${[30, 60, 90, 120, 150, 180].map((x) => `<path d="M${x} 196 L${x + (x - 100) * 0.4} 290" stroke="#e8dcc4" stroke-width="1"/>`).join('')}`;
  s += `<g transform="translate(44 226)"><ellipse rx="16" ry="5" fill="#fff" stroke="#c9c2b2"/><path d="M-6 -2 q6 -4 12 0" stroke="#c8822a" stroke-width="1.4" fill="none"/></g><g transform="translate(160 228)"><ellipse rx="16" ry="5" fill="#fff" stroke="#c9c2b2"/></g><path d="M20 220 l-2 -18 M24 220 l2 -18 M176 222 l-4 -16" stroke="#c9ccd2" stroke-width="1.4"/><path d="M60 210 V188 Q60 180 66 180 Q72 180 72 188 V210 Z" fill="#a8d0e0" opacity=".6"/><path d="M60 196 H72 V210 H60 Z" fill="#8a1a2a" opacity=".7"/>`;
  s += `<ellipse cx="102" cy="232" rx="50" ry="14" fill="#000" opacity=".12"/><ellipse cx="102" cy="228" rx="48" ry="13" fill="#f6f2ea" stroke="#c9c2b2" stroke-width="1.2"/><ellipse cx="102" cy="226" rx="38" ry="9" fill="#e8b84a"/>${Array.from({ length: 30 }, () => { const x = bt(r, 70, 134), y = bt(r, 220, 232); return `<path d="M${f(x)} ${f(y)} q${f(bt(r, -6, 6))} ${f(bt(r, -3, 3))} ${f(bt(r, -10, 10))} 0" stroke="#f4d07a" stroke-width="1" fill="none"/>`; }).join('')}<path d="M80 224 q10 -6 22 0 q12 -6 22 0" fill="#c42a1a"/>`;
  // la sauce qui gicle
  s += Array.from({ length: 14 }, () => { const a = bt(r, -2.8, -0.3), d = bt(r, 14, 34); return `<circle cx="${f(110 + Math.cos(a) * d)}" cy="${f(220 + Math.sin(a) * d * 0.8)}" r="${f(bt(r, 1, 2.6))}" fill="#c42a1a"/>`; }).join('');
  // la femme, debout sur la table, un pied en plein dans le plat
  s += `<g transform="translate(104 60) scale(.62)">`;
  s += `<path d="M-10 130 L-14 200 L-20 222 Q-8 228 -4 220 L0 202 L-2 130 Z" fill="#f0c4a0"/><path d="M10 130 L18 196 L12 252" stroke="#f0c4a0" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M-24 222 Q-22 214 -12 216 L-2 218 L-4 226 H-22 Z" fill="#c1121f"/><path d="M-4 222 L-2 232" stroke="#c1121f" stroke-width="2"/><path d="M2 250 Q4 244 14 246 L22 250 L20 258 H4 Z" fill="#c1121f"/>`;
  s += G.torso({ top: '#2a9d8f', kind: 'tee', trim: '#1a6a60' }) + `<path d="M-24 100 L-34 150 Q0 160 34 150 L24 100 Z" fill="#2a9d8f"/><path d="M-24 100 L-34 150 Q0 160 34 150 L24 100 Z" fill="${G.fold()}"/><path d="M-16 110 L-22 150 M0 108 V156 M16 110 L22 150" stroke="#1a6a60" stroke-width="1.2" opacity=".6"/>`;
  s += G.arm({ top: '#2a9d8f', kind: 'tee', skin: '#f0c4a0' }, -1, 'up') + G.arm({ top: '#2a9d8f', kind: 'tee', skin: '#f0c4a0' }, 1, 'wave');
  s += G.head({ skin: '#f0c4a0', hair: '#6a2a14', style: 'long', mouth: 'grin', brows: 'up', eyes: '#3a6a5a', lip: '#c8484a' });
  s += `</g>`;
  return card(p, 7303, s + G.defs(), { grain: 0.12 });
}

/* ───────────── Pétanque, pastis et jeu de cartes ───────────── */
export function PETANQUE(p) {
  const r = rng(7404);
  let s = `<defs>${lin(p, 'bg', ['#9ab86a', '#4a6a2a'])}${lin(p, 'tab', ['#e8dcc0', '#c9b48a'])}${rad(p, 'steel', ['#ffffff', '#b8bec6', '#5a606a', '#2a2e34'], '34%', '28%', '80%')}${lin(p, 'pastis', ['#f6e27a', '#e8c43a', '#c89a1a'])}${rad(p, 'wood', ['#f0b46a', '#c8782a', '#7a3a10'], '35%', '30%', '75%')}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  // terrasse sous les platanes : taches de soleil
  s += `<rect y="0" width="200" height="120" fill="#6a8a4a"/>${Array.from({ length: 40 }, () => `<ellipse cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 0, 130))}" rx="${f(bt(r, 6, 20))}" ry="${f(bt(r, 4, 12))}" fill="${pick(r, ['#3a5a2a', '#8aaa5a', '#c8d88a'])}" opacity=".5" filter="url(#${p}b2)"/>`).join('')}<path d="M30 130 Q26 60 34 0 M176 130 Q180 70 168 0" stroke="#a89a7a" stroke-width="12" fill="none"/><path d="M30 80 q6 -4 4 10 M176 60 q-6 4 -2 12" stroke="#7a6a4a" stroke-width="3" fill="none"/>`;
  s += `<path d="M0 120 H200 V160 H0 Z" fill="#d8c49a"/>${Array.from({ length: 50 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 122, 158))}" r=".8" fill="#a8946a"/>`).join('')}`;
  // la table de café
  s += `<path d="M-10 150 H210 V290 H-10 Z" fill="url(#${p}tab)"/>${Array.from({ length: 70 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 152, 280))}" r=".6" fill="#a8946a" opacity=".5"/>`).join('')}${[60, 110, 160, 210].map((x) => `<ellipse cx="${x - 30}" cy="${150 + x * 0.3}" rx="16" ry="5" fill="#fff" opacity=".15" filter="url(#${p}b2)"/>`).join('')}`;
  // le jeu de cartes en éventail
  const cardF = (x, y, rot, val, suit, red) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-13" y="-19" width="26" height="38" rx="2.4" fill="#fdfcf8" stroke="#c9c2b2" stroke-width=".6"/><text x="-10" y="-11" font-family="Georgia,serif" font-weight="700" font-size="7" fill="${red ? '#c1121f' : '#111'}">${val}</text><text x="0" y="6" text-anchor="middle" font-size="14" fill="${red ? '#c1121f' : '#111'}">${suit}</text></g>`;
  s += `<ellipse cx="54" cy="238" rx="40" ry="9" fill="#000" opacity=".15"/>` + cardF(36, 230, -24, 'A', '♠', false) + cardF(46, 226, -10, 'K', '♥', true) + cardF(58, 226, 6, 'Q', '♦', true) + cardF(70, 230, 20, 'A', '♣', false);
  s += `<g transform="translate(40 266) rotate(-8)"><rect x="-14" y="-9" width="28" height="18" rx="2" fill="#1d3557"/><rect x="-11" y="-6" width="22" height="12" rx="1" fill="none" stroke="#e9c46a" stroke-width=".6"/></g>`;
  // le verre de pastis, glaçons et carafe
  s += `<g transform="translate(116 210)"><ellipse cy="40" rx="20" ry="4" fill="#000" opacity=".2"/><path d="M-14 -40 L-12 38 Q0 42 12 38 L14 -40 Z" fill="#f6fbff" opacity=".35" stroke="#fff" stroke-width=".8"/><path d="M-13.4 -14 L-12 38 Q0 42 12 38 L13.4 -14 Q0 -11 -13.4 -14 Z" fill="url(#${p}pastis)" opacity=".92"/><ellipse cy="-14" rx="13.4" ry="2.4" fill="#f8ec9a"/>${[[-6, -12, 7], [4, -10, 6], [-2, -4, 6]].map(([x, y, w]) => `<rect x="${x - w / 2}" y="${y - w / 2}" width="${w}" height="${w}" rx="1.4" fill="#fff" opacity=".55" transform="rotate(${f(bt(r, -20, 20))} ${x} ${y})"/>`).join('')}<path d="M-10 -36 V32" stroke="#fff" stroke-width="2" opacity=".5"/>${Array.from({ length: 8 }, () => `<circle cx="${f(bt(r, -9, 9))}" cy="${f(bt(r, 0, 34))}" r=".7" fill="#fff" opacity=".6"/>`).join('')}</g>`;
  s += `<g transform="translate(176 194)"><ellipse cy="46" rx="16" ry="3" fill="#000" opacity=".15"/><path d="M-8 -30 Q-6 -36 -4 -40 H4 Q6 -36 8 -30 Q16 -10 16 20 Q16 46 0 46 Q-16 46 -16 20 Q-16 -10 -8 -30 Z" fill="#e8f6ff" opacity=".35" stroke="#fff" stroke-width=".8"/><path d="M-15 10 Q0 14 15 10 Q16 46 0 46 Q-16 46 -15 10 Z" fill="#d8eef8" opacity=".6"/><path d="M-10 -20 Q-14 10 -10 36" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/></g>`;
  // la boule de pétanque striée et le cochonnet
  s += `<g transform="translate(150 252)"><ellipse cy="20" rx="24" ry="5" fill="#000" opacity=".3"/><circle r="22" fill="url(#${p}steel)"/>${[-12, 0, 12].map((y) => `<path d="M-21 ${y} Q0 ${y + 6} 21 ${y}" stroke="#3a3e44" stroke-width=".8" fill="none" opacity=".7"/>`).join('')}<path d="M-6 -21 Q-2 0 -6 21 M6 -21 Q2 0 6 21" stroke="#3a3e44" stroke-width=".8" fill="none" opacity=".5"/><ellipse cx="-8" cy="-9" rx="7" ry="4" fill="#fff" opacity=".55" transform="rotate(-30 -8 -9)"/></g>`;
  s += `<g transform="translate(96 268)"><ellipse cy="6" rx="7" ry="2" fill="#000" opacity=".3"/><circle r="6" fill="url(#${p}wood)"/><circle cx="-2" cy="-2" r="1.6" fill="#fff" opacity=".5"/></g>`;
  return card(p, 7404, s, { grain: 0.14 });
}

/* ───────────── Halloween : la sonnette ───────────── */
export function HALLOWEEN(p) {
  const r = rng(7505), G = gens(p);
  let s = `<defs>${lin(p, 'sk', ['#0e0a24', '#2a1a4a', '#4a2a4a'])}${rad(p, 'moon', ['#fff8dc', '#f2d88a', '#f2d88a@0'])}${lin(p, 'door', ['#5a2a14', '#3a180a'])}${rad(p, 'pump', ['#ffb04a', '#e8701a', '#8a3a08'], '35%', '30%', '75%')}${rad(p, 'lamp', ['#ffcf6a@.8', '#ffcf6a@0'])}</defs><rect width="200" height="280" fill="url(#${p}sk)"/>`;
  s += `<circle cx="46" cy="50" r="40" fill="url(#${p}moon)"/><circle cx="46" cy="50" r="18" fill="#fff4c8"/>${Array.from({ length: 30 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 0, 120))}" r=".6" fill="#fff" opacity=".7"/>`).join('')}`;
  s += [[70, 30, 1], [92, 46, 0.7], [30, 86, 0.8]].map(([x, y, k]) => `<path d="M${x} ${y} q-6 -6 -12 -2 q4 2 4 6 q4 -4 8 -2 q4 -2 8 2 q0 -4 4 -6 q-6 -4 -12 2 Z" fill="#0a0612" transform="scale(${k}) translate(${x * (1 / k - 1)} ${y * (1 / k - 1)})"/>`).join('');
  // la façade, la porte et la sonnette lumineuse
  s += `<path d="M110 30 H210 V230 H110 Z" fill="#3a3040"/>${Array.from({ length: 14 }, (_, k) => `<path d="M110 ${40 + k * 14} H210" stroke="#2a2232" stroke-width="1"/>`).join('')}<path d="M100 30 L160 0 L220 30 Z" fill="#1a1222"/>`;
  s += `<rect x="128" y="90" width="52" height="124" rx="2" fill="url(#${p}door)"/><path d="M128 90 H180 V214" stroke="#2a1006" stroke-width="3" fill="none"/>${[[134, 98, 40, 46], [134, 152, 40, 56]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="none" stroke="#2a1006" stroke-width="2"/>`).join('')}<circle cx="170" cy="160" r="2.4" fill="#c9a24a"/><rect x="146" y="124" width="16" height="4" rx="1" fill="#c9a24a"/>`;
  s += `<circle cx="116" cy="130" r="22" fill="url(#${p}lamp)"/><rect x="111" y="122" width="10" height="16" rx="2" fill="#c9a24a"/><circle cx="116" cy="130" r="3.4" fill="#fff6c8" filter="url(#${p}glow)"/>`;
  s += `<path d="M104 214 H210 V226 H100 Z" fill="#4a4050"/><path d="M96 226 H210 V236 H92 Z" fill="#5a5060"/>`;
  // les citrouilles
  const pump = (x, y, k, face) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cy="12" rx="20" ry="4" fill="#000" opacity=".35"/>${[-10, 0, 10].map((dx) => `<ellipse cx="${dx}" rx="11" ry="12" fill="url(#${p}pump)"/>`).join('')}<path d="M0 -12 Q2 -18 6 -20" stroke="#3a5a1a" stroke-width="3" fill="none"/>${face ? `<path d="M-9 -4 L-5 -8 L-2 -3 Z M9 -4 L5 -8 L2 -3 Z" fill="#ffe28a" filter="url(#${p}glow)"/><path d="M-10 3 L-6 6 L-3 3 L0 6 L3 3 L6 6 L10 3 Q0 12 -10 3 Z" fill="#ffe28a" filter="url(#${p}glow)"/>` : ''}</g>`;
  s += pump(118, 222, 0.9, true) + pump(190, 222, 1.1, true) + pump(100, 250, 0.7, false);
  // les enfants déguisés : un fantôme qui sonne, une sorcière et son seau
  s += `<g transform="translate(68 168)"><ellipse cy="74" rx="22" ry="4" fill="#000" opacity=".35"/><path d="M-20 74 Q-24 30 -18 0 Q-12 -32 0 -32 Q14 -32 18 0 Q22 30 22 74 Q16 68 12 74 Q6 68 0 74 Q-6 68 -10 74 Q-16 68 -20 74 Z" fill="#f2f2f6"/><path d="M8 -6 Q30 -20 44 -38" stroke="#f2f2f6" stroke-width="10" fill="none" stroke-linecap="round"/><ellipse cx="-6" cy="-10" rx="3" ry="4.4" fill="#111"/><ellipse cx="6" cy="-10" rx="3" ry="4.4" fill="#111"/><path d="M-10 20 Q0 30 14 20" stroke="#d8d8e2" stroke-width="1.4" fill="none"/><path d="M-14 40 Q0 48 16 40" stroke="#d8d8e2" stroke-width="1.4" fill="none"/></g>`;
  s += `<path d="M112 130 L114 126" stroke="#f2f2f6" stroke-width="6" stroke-linecap="round"/>`;
  s += `<g transform="translate(26 188) scale(.62)">` + G.torso({ top: '#3a1a5a', kind: 'sweat' }) + `<path d="M-24 100 L-34 170 Q0 178 34 170 L24 100 Z" fill="#2a1048"/>` + G.arm({ top: '#3a1a5a', kind: 'sweat', skin: '#f0c4a0' }, -1, 'down') + G.arm({ top: '#3a1a5a', kind: 'sweat', skin: '#f0c4a0' }, 1, 'front') + G.head({ skin: '#a8d08a', hair: '#1a1a1a', style: 'long', mouth: 'grin', eyes: '#2a2a2a' }) + `<path d="M-26 -14 Q0 -6 26 -14 L22 -20 Q0 -14 -22 -20 Z" fill="#141018"/><path d="M-14 -20 L4 -66 L14 -20 Z" fill="#141018"/><path d="M-12 -24 H14" stroke="#7a3aa8" stroke-width="3"/><path d="M0 -6 L-3 8 L2 8" stroke="#6a9a4a" stroke-width="2" fill="none"/></g>`;
  s += `<g transform="translate(40 246)"><path d="M-10 -8 H10 L8 10 H-8 Z" fill="url(#${p}pump)"/><path d="M-10 -8 Q0 -22 10 -8" stroke="#1a1a1a" stroke-width="1.2" fill="none"/><circle cx="-3" cy="-10" r="2" fill="#e63946"/><circle cx="3" cy="-11" r="2" fill="#2a9d8f"/></g>`;
  s += `<rect y="236" width="200" height="44" fill="#1a1422"/><path d="M0 250 Q50 240 100 252 T200 246" stroke="#5a4a6a" stroke-width="8" fill="none" opacity=".3" filter="url(#${p}b2)"/>`;
  s += `<g transform="translate(92 238)"><path d="M0 -12 L3 -4 L12 -3 L5 2 L7 11 L0 6 L-7 11 L-5 2 L-12 -3 L-3 -4 Z" fill="#ffe28a" opacity="0"/></g>`;
  return card(p, 7505, s + G.defs(), { grain: 0.16 });
}

/* ───────────── La course de billes ───────────── */
export function BILLES(p) {
  const r = rng(7606);
  let s = `<defs>${lin(p, 'bg', ['#1a2a4a', '#2a4a7a'])}${lin(p, 'wood', ['#e8b878', '#b8783a'])}${lin(p, 'rail', ['#7ad0ff', '#2a8ac8'])}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>${Array.from({ length: 30 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 0, 280))}" r="${f(bt(r, 4, 14))}" fill="#fff" opacity=".04"/>`).join('')}`;
  // tableau des scores
  const MC = [['#e63946', '#ffb4b4'], ['#2a9d8f', '#b8fff0'], ['#ffd166', '#fff6c8'], ['#8e5fa8', '#e8c8ff'], ['#4cc9f0', '#e0f8ff'], ['#f78c3a', '#ffe0c0']];
  s += `<rect x="128" y="10" width="64" height="66" rx="4" fill="#0a1220" stroke="#4cc9f0" stroke-width="1"/><text x="160" y="22" text-anchor="middle" font-family="Courier New,monospace" font-weight="700" font-size="7" fill="#4cc9f0">CLASSEMENT</text>${[2, 0, 4, 1, 3].map((m, k) => `<circle cx="140" cy="${32 + k * 9}" r="3" fill="${MC[m][0]}"/><text x="134" y="${34.4 + k * 9}" text-anchor="end" font-family="Courier New,monospace" font-size="6" fill="#fff">${k + 1}</text><rect x="148" y="${30 + k * 9}" width="${36 - k * 5}" height="3.4" fill="${MC[m][0]}" opacity=".7"/>`).join('')}`;
  // l'entonnoir en spirale en haut
  s += `<g transform="translate(58 46)"><ellipse rx="44" ry="14" fill="#2a8ac8" opacity=".35"/>${[40, 30, 20, 10].map((rr, k) => `<ellipse rx="${rr}" ry="${rr * 0.32}" fill="none" stroke="#7ad0ff" stroke-width="${2.4 - k * 0.3}"/>`).join('')}<path d="M-4 4 V20 H4 V4" fill="#2a8ac8"/></g>`;
  // les rampes en zigzag, en bois avec rebords
  const ramps = [[58, 66, 170, 96], [170, 104, 30, 136], [30, 144, 170, 176], [170, 184, 40, 216]];
  ramps.forEach(([x0, y0, x1, y1]) => { s += `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="#000" stroke-width="12" opacity=".25" transform="translate(2 4)"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="url(#${p}wood)" stroke-width="10"/><path d="M${x0} ${y0 + 4} L${x1} ${y1 + 4}" stroke="#7a4a1a" stroke-width="2"/><path d="M${x0} ${y0 - 4} L${x1} ${y1 - 4}" stroke="#fff" stroke-width="1" opacity=".5"/>`; });
  s += `<path d="M170 96 Q186 100 170 104 M30 136 Q14 140 30 144 M170 176 Q186 180 170 184" stroke="url(#${p}rail)" stroke-width="8" fill="none"/>`;
  // ligne d'arrivée à damier et podium
  s += `<path d="M40 216 L40 236 H200" stroke="url(#${p}wood)" stroke-width="10" fill="none"/>${Array.from({ length: 6 }, (_, k) => `<rect x="${60 + (k % 2) * 4}" y="${226 + Math.floor(k / 2) * 4}" width="4" height="4" fill="#111"/><rect x="${64 - (k % 2) * 4}" y="${226 + Math.floor(k / 2) * 4}" width="4" height="4" fill="#fff"/>`).join('')}<path d="M62 210 V246 M70 210 V246" stroke="#ddd" stroke-width="1"/><rect x="58" y="204" width="16" height="7" fill="#fff"/><text x="66" y="209.6" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.6" fill="#111">FIN</text>`;
  s += `<g transform="translate(140 270)">${[[0, 20, '#ffd166', '1'], [-20, 12, '#c9ccd2', '2'], [20, 8, '#d48a4a', '3']].map(([x, h, c, n]) => `<rect x="${x - 9}" y="${-h}" width="18" height="${h}" fill="${c}"/><text x="${x}" y="${-h + 9}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#111">${n}</text>`).join('')}</g>`;
  // les billes de verre, avec leur volute, et des traînées de vitesse
  const marble = (x, y, m, R = 5) => `<g transform="translate(${f(x)} ${f(y)})"><circle r="${R}" fill="${MC[m][0]}"/><path d="M${-R * 0.7} ${R * 0.2} Q0 ${-R * 0.8} ${R * 0.7} ${R * 0.1} Q0 ${R * 0.7} ${-R * 0.7} ${R * 0.2} Z" fill="${MC[m][1]}" opacity=".8"/><circle cx="${-R * 0.35}" cy="${-R * 0.4}" r="${R * 0.28}" fill="#fff" opacity=".85"/><circle r="${R}" fill="none" stroke="#000" stroke-width=".4" opacity=".3"/></g>`;
  const along = (i, t) => { const [x0, y0, x1, y1] = ramps[i]; return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - 7]; };
  [[0, 0.3, 3], [1, 0.2, 1], [1, 0.62, 4], [2, 0.5, 0], [3, 0.3, 5], [3, 0.72, 2]].forEach(([i, t, m]) => { const [x, y] = along(i, t), dir = i % 2 ? 1 : -1; s += `<path d="M${f(x + dir * 6)} ${f(y)} h${dir * 16}" stroke="${MC[m][0]}" stroke-width="5" opacity=".25" stroke-linecap="round"/>` + marble(x, y, m); });
  s += marble(52, 48, 0, 4) + marble(64, 44, 3, 4);
  s += `<g filter="url(#${p}glow)">${star4(96, 224, 5, '#fff6c8')}</g>` + marble(88, 230, 2, 5.4);
  return card(p, 7606, s, { grain: 0.1 });
}

/* ───────────── Le costume, au bar (d'après une photo) ───────────── */
export function COSTUME(p) {
  const r = rng(7707), G = gens(p);
  let s = `<defs>${lin(p, 'bg', ['#3a2414', '#1e120a'])}${lin(p, 'booth', ['#7a2a1a', '#4a140a'])}${lin(p, 'horn', ['#7ab8ff', '#2a6ac8', '#123a7a'], 1, 1)}${rad(p, 'lamp', ['#ffcf8a@.6', '#ffcf8a@0'])}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  s += `<rect x="0" y="0" width="200" height="120" fill="#4a2e1a"/>${Array.from({ length: 10 }, (_, k) => `<path d="M${k * 22} 0 V120" stroke="#2a180c" stroke-width="2"/>`).join('')}<circle cx="40" cy="30" r="40" fill="url(#${p}lamp)"/><circle cx="160" cy="24" r="34" fill="url(#${p}lamp)"/>`;
  // le cor bleu accroché au mur, le parapluie jaune
  s += `<g transform="translate(150 56) rotate(-12)"><path d="M-30 0 Q-10 -6 10 -4 Q22 -14 28 -20 Q32 0 28 20 Q22 14 10 4 Q-10 6 -30 0 Z" fill="url(#${p}horn)"/><circle cx="-14" cy="0" r="10" fill="none" stroke="#2a6ac8" stroke-width="3"/><path d="M-30 0 h-6" stroke="#c9a24a" stroke-width="2"/><ellipse cx="28" rx="3" ry="20" fill="#0a2a5a"/></g>`;
  s += `<g transform="translate(34 168) rotate(-14)"><path d="M0 -10 V44 q0 7 -7 7" stroke="#5a3a1a" stroke-width="2.4" fill="none"/><path d="M-26 -10 Q-24 -40 0 -44 Q24 -40 26 -10 Q20 -14 13 -10 Q6 -14 0 -10 Q-6 -14 -13 -10 Q-20 -14 -26 -10 Z" fill="#f6d02a"/><path d="M0 -44 L-13 -10 M0 -44 L13 -10 M0 -44 V-10" stroke="#c9a20a" stroke-width=".9"/><path d="M0 -44 V-50" stroke="#5a3a1a" stroke-width="1.6"/><path d="M-20 -24 Q-14 -36 -4 -40" stroke="#fff6a8" stroke-width="1.6" fill="none" opacity=".7"/></g>`;
  s += `<path d="M-10 120 H210 V260 H-10 Z" fill="url(#${p}booth)"/>${[30, 70, 110, 150, 190].map((x) => `<path d="M${x} 124 V256" stroke="#3a0e06" stroke-width="1.4"/><circle cx="${x - 20}" cy="160" r="1.4" fill="#2a0a04"/><circle cx="${x - 20}" cy="210" r="1.4" fill="#2a0a04"/>`).join('')}`;
  // l'homme en costume gris qui ajuste sa cravate
  s += G.person({ x: 104, y: 108, k: 0.92, skin: '#eec09c', hair: '#8a6a3a', style: 'meche', eyes: '#4a6a8a', brows: 'frown', mouth: 'smile', turn: -0.3, top: '#5a5c62', kind: 'costume', armL: 'hold', armR: 'chest', legs: 'none', shadow: false });
  s += `<path d="M62 230 H200 V290 H40 Z" fill="#5a3418"/><path d="M62 230 H200" stroke="#8a5a30" stroke-width="2"/>`;
  s += [[80, 236], [160, 234]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-7 -26 L-6 0 H6 L7 -26 Z" fill="#e8a83a" opacity=".85"/><path d="M-7 -26 H7 L6.6 -20 H-6.6 Z" fill="#fff6e0"/><path d="M-4 -22 V-4" stroke="#fff" stroke-width="1.2" opacity=".5"/></g>`).join('');
  return card(p, 7707, s + G.defs(), { grain: 0.18 });
}

/* ───────────── Le copain dessiné, devant le mur jaune (d'après un dessin) ───────────── */
export function MUR_JAUNE(p) {
  const r = rng(7808), G = gens(p);
  let s = `<defs>${lin(p, 'bg', ['#1a1a1e', '#2a2a2e'])}${rad(p, 'flood', ['#fff8d8@.5', '#fff8d8@0'], '50%', '0%', '100%')}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  // la tribune jaune et noire
  for (let row = 0; row < 16; row++) for (let k = 0; k < 26; k++) { const x = k * 8 + (row % 2) * 4 + bt(r, -1, 1), y = 30 + row * 9; s += `<circle cx="${f(x)}" cy="${f(y)}" r="3.2" fill="${pick(r, ['#f6d02a', '#f6d02a', '#f6d02a', '#141414', '#e8c010'])}"/><path d="M${f(x - 3)} ${f(y + 6)} q3 -3 6 0" fill="${pick(r, ['#f6d02a', '#141414'])}"/>`; }
  s += Array.from({ length: 10 }, () => { const x = bt(r, 10, 190), y = bt(r, 30, 160); return `<path d="M${f(x)} ${f(y)} l14 -8 l2 4 l-14 8 Z" fill="${pick(r, ['#f6d02a', '#141414'])}" stroke="#141414" stroke-width=".5"/>`; }).join('');
  s += `<path d="M10 60 L190 50 L190 64 L10 74 Z" fill="#141414"/>${Array.from({ length: 18 }, (_, k) => `<rect x="${12 + k * 10}" y="${61 - k * 0.55}" width="5" height="5" fill="#f6d02a"/>`).join('')}`;
  s += `<rect width="200" height="280" fill="url(#${p}flood)"/><rect y="180" width="200" height="100" fill="#1a1a1e" opacity=".6"/>`;
  // le copain, mains dans le dos, sweat noir à écusson jaune
  s += G.person({ x: 100, y: 120, k: 0.95, skin: '#f2cab0', hair: '#c8783e', style: 'boucles', eyes: '#4a6a5a', mouth: 'smile', brows: 'up', turn: 0.15, top: '#2e2e32', kind: 'hoodie', armL: 'hip', armR: 'hip', legs: 'none', shadow: false });
  s += `<g transform="translate(78 172)"><circle r="7.6" fill="#f6d02a" stroke="#141414" stroke-width="1.4"/><circle r="5" fill="none" stroke="#141414" stroke-width=".8"/><path d="M-3 -2 h6 M-3 1 h6" stroke="#141414" stroke-width="1"/></g><path d="M120 168 l6 -2 l-2 4 Z" fill="#fff"/>`;
  s += `<path d="M84 212 Q100 214 116 212" stroke="#f6d02a" stroke-width="3" opacity=".0"/>`;
  return card(p, 7808, s + G.defs(), { grain: 0.16 });
}

/* ───────────── Le poste de jeu (d'après deux photos : le fusil orange et blanc, le clavier lumineux) ───────────── */
export function POSTE(p) {
  const r = rng(7909);
  let s = `<defs>${lin(p, 'bg', ['#0a0614', '#1a0e2a'])}${lin(p, 'rgb', ['#ff2a6a', '#ff8a1a', '#ffe21a', '#3aff6a', '#1ae0ff', '#a83aff'], 1, 0)}${lin(p, 'game', ['#e8c48a', '#c8945a'])}${lin(p, 'gsky', ['#8ac0e8', '#e8f0f4'])}${lin(p, 'desk', ['#2a2430', '#141018'])}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  s += `<path d="M0 30 H200" stroke="url(#${p}rgb)" stroke-width="3" filter="url(#${p}glow)"/><rect y="0" width="200" height="30" fill="url(#${p}rgb)" opacity=".08"/>`;
  // l'écran : vue à la première personne, fusil blanc et orange
  s += `<rect x="14" y="46" width="172" height="112" rx="4" fill="#0a0a0e"/><rect x="18" y="50" width="164" height="100" fill="url(#${p}gsky)"/><path d="M18 110 L60 96 L120 100 L182 92 V150 H18 Z" fill="url(#${p}game)"/><rect x="40" y="76" width="40" height="30" fill="#d8b07a"/><rect x="48" y="84" width="10" height="16" fill="#3a2a1a"/><rect x="130" y="70" width="44" height="36" fill="#c8a06a"/><path d="M130 70 h44 v4 h-44 Z" fill="#a87a4a"/>`;
  s += `<g transform="translate(150 140) rotate(-14)"><path d="M-70 -6 L-30 -8 L-20 -12 L20 -12 L26 -8 L40 -8 L40 0 L26 2 L20 10 L-6 10 L-10 26 Q-14 34 -22 30 L-18 10 L-40 6 Z" fill="#f2f2f0"/><path d="M-30 -8 L-20 -12 L-8 -12 L-12 -2 L-34 -2 Z" fill="#f2721a"/><path d="M0 -12 L14 -12 L10 0 L-4 0 Z" fill="#f2721a"/><path d="M-10 26 Q-14 34 -22 30 L-20 20 Z" fill="#f2721a"/><path d="M-70 -6 L-60 -7 V0 L-70 -2 Z" fill="#1a1a1a"/><path d="M26 -8 L40 -8 L40 0 L26 2 Z" fill="#1a1a1a"/><path d="M-50 -4 H-36 M-16 4 L4 4" stroke="#1a1a1a" stroke-width="1.6"/><path d="M-26 -12 V-16 H-22 V-12" fill="#1a1a1a"/><path d="M-8 6 L6 6 L0 14 Z" fill="#1a1a1a"/></g>`;
  s += `<path d="M100 96 v-6 M100 104 v6 M96 100 h-6 M104 100 h6" stroke="#3aff6a" stroke-width="1.2"/><rect x="22" y="138" width="30" height="8" fill="#000" opacity=".5"/><text x="37" y="144.4" text-anchor="middle" font-family="Courier New,monospace" font-size="6" fill="#fff">100 ♥</text><text x="176" y="58" text-anchor="end" font-family="Courier New,monospace" font-size="6" fill="#fff">16 : 14</text>`;
  s += `<rect x="92" y="158" width="16" height="16" fill="#1a1a22"/><path d="M70 176 H130 L126 180 H74 Z" fill="#1a1a22"/>`;
  s += `<rect x="10" y="40" width="180" height="124" rx="6" fill="none" stroke="url(#${p}rgb)" stroke-width="1" opacity=".5" filter="url(#${p}glow)"/>`;
  // le bureau et le clavier aux touches arc-en-ciel
  s += `<path d="M0 180 H200 V280 H0 Z" fill="url(#${p}desk)"/>`;
  s += `<g transform="translate(100 222) skewX(-8)"><rect x="-86" y="-24" width="172" height="52" rx="4" fill="#0e0e12"/><rect x="-86" y="-24" width="172" height="52" rx="4" fill="none" stroke="url(#${p}rgb)" stroke-width="1.6" filter="url(#${p}glow)"/>`;
  for (let row = 0; row < 5; row++) for (let k = 0; k < 18; k++) { const x = -82 + k * 9.2, y = -20 + row * 9.6, w = row === 4 && k > 4 && k < 11 ? 0 : 7.6; if (!w) continue; s += `<rect x="${f(x)}" y="${f(y)}" width="${w}" height="7.6" rx="1.2" fill="#18181e" stroke="url(#${p}rgb)" stroke-width=".7"/>`; }
  s += `<rect x="-36" y="18.4" width="54" height="7.6" rx="1.2" fill="#18181e" stroke="url(#${p}rgb)" stroke-width=".7"/><rect x="-86" y="-24" width="172" height="52" rx="4" fill="url(#${p}rgb)" opacity=".12"/></g>`;
  // souris, casque, canette
  s += `<g transform="translate(178 262)"><ellipse rx="9" ry="13" fill="#141418"/><path d="M0 -13 V-2" stroke="#2a2a30" stroke-width="1"/><ellipse cy="6" rx="6" ry="3" fill="#3aff6a" opacity=".5" filter="url(#${p}glow)"/></g>`;
  s += `<g transform="translate(26 196)"><path d="M-14 0 Q-14 -22 0 -22 Q14 -22 14 0" stroke="#1a1a20" stroke-width="4" fill="none"/><rect x="-18" y="-6" width="8" height="14" rx="3" fill="#1a1a20"/><rect x="10" y="-6" width="8" height="14" rx="3" fill="#1a1a20"/><rect x="-17" y="-4" width="2" height="10" fill="#1ae0ff" filter="url(#${p}glow)"/></g><g transform="translate(176 196)"><rect x="-6" y="-14" width="12" height="24" rx="2" fill="#2a2a30"/><path d="M-6 -4 H6 L0 6 Z" fill="#3aff6a"/><rect x="-6" y="-14" width="12" height="3" fill="#c9ccd2"/></g>`;
  return card(p, 7909, s, { grain: 0.12 });
}

/* ───────────── L'entrée du village provençal (d'après une photo) ───────────── */
export function VILLAGE(p) {
  const r = rng(8010);
  let s = `<defs>${lin(p, 'sk', ['#7ab0e0', '#cfe2ee'])}${lin(p, 'hill', ['#5a7a4a', '#3a5a32'])}${lin(p, 'road', ['#8a8a8e', '#5a5a60'])}${lin(p, 'stone', ['#e2d4b4', '#b8a684'])}${rad(p, 'bronze', ['#c8a46a', '#8a6a3a', '#4a3a1a'], '35%', '30%', '75%')}</defs><rect width="200" height="280" fill="url(#${p}sk)"/>${cloud(40, 30, 60, 0.8)}${cloud(150, 22, 50, 0.7)}`;
  s += `<path d="M-10 110 Q40 70 100 84 Q150 70 210 86 V170 H-10 Z" fill="url(#${p}hill)"/>${Array.from({ length: 140 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 88, 160))}" r="${f(bt(r, 2, 4.4))}" fill="${pick(r, ['#4a6a3a', '#6a8a4a', '#3a5a2a', '#7a9a5a'])}" opacity=".8"/>`).join('')}`;
  s += `<path d="M0 150 H60 L40 160 H0 Z" fill="#c8c4c0"/>${[[8, 148, '#c1121f'], [30, 150, '#e8e8ee'], [50, 152, '#3a3a40']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="16" height="7" rx="2" fill="${c}"/><circle cx="${x + 4}" cy="${y + 7}" r="1.8" fill="#111"/><circle cx="${x + 12}" cy="${y + 7}" r="1.8" fill="#111"/>`).join('')}`;
  // la route qui tourne et le rond-point
  s += `<path d="M-10 170 Q60 160 120 176 Q180 196 210 240 V290 H-10 Z" fill="url(#${p}road)"/><path d="M-10 214 Q70 196 150 230" stroke="#f2f2f2" stroke-width="1.6" stroke-dasharray="10 8" fill="none"/>`;
  s += `<path d="M60 206 Q120 190 200 206 V250 Q130 246 70 244 Z" fill="#7a9a4a"/><path d="M60 206 Q120 190 200 206" stroke="#e8e2d8" stroke-width="3" fill="none"/>`;
  // le cyprès, le réverbère, les haies
  s += `<path d="M160 210 Q148 140 160 40 Q172 140 160 210 Z" fill="#2a5a2a"/>${Array.from({ length: 30 }, () => `<path d="M${f(bt(r, 152, 168))} ${f(bt(r, 60, 200))} q2 -4 4 0" stroke="#4a7a3a" stroke-width="1" fill="none"/>`).join('')}`;
  s += `<path d="M186 230 V60" stroke="#f2f2f2" stroke-width="3"/><path d="M60 130 V60" stroke="#2a2a2a" stroke-width="2"/><path d="M54 60 H66 L64 50 H56 Z" fill="#2a2a2a"/><rect x="56" y="52" width="8" height="6" fill="#fff6c8"/>`;
  s += `<ellipse cx="120" cy="208" rx="28" ry="18" fill="#7a9a3a"/>${Array.from({ length: 40 }, () => `<circle cx="${f(bt(r, 96, 144))}" cy="${f(bt(r, 194, 222))}" r="2" fill="${pick(r, ['#9aba4a', '#6a8a2a', '#c8d86a'])}"/>`).join('')}<ellipse cx="186" cy="204" rx="20" ry="22" fill="#4a6a2a"/>`;
  // les panneaux : 40, village fleuri, panneau d'entrée (sans nom)
  s += `<path d="M78 236 V108" stroke="#8a8a8e" stroke-width="3"/><circle cx="78" cy="116" r="11" fill="#fff" stroke="#c1121f" stroke-width="3.4"/><text x="78" y="120.4" text-anchor="middle" font-family="Arial" font-weight="700" font-size="11" fill="#111">40</text><rect x="54" y="98" width="20" height="8" fill="#f6d02a" stroke="#111" stroke-width=".6"/><path d="M58 102 q2 -2 4 0 q2 -2 4 0" stroke="#c1121f" stroke-width="1" fill="none"/>`;
  s += [[132, 0], [154, 1]].map(([y, k]) => `<rect x="50" y="${y}" width="56" height="18" rx="2" fill="#fff" stroke="#c1121f" stroke-width="2.4"/>${k ? `<path d="M58 ${y + 9} H98" stroke="#7a7a80" stroke-width="2.4" stroke-dasharray="4 2"/>` : `<g transform="translate(78 ${y + 9})"><path d="M-14 4 L-10 -2 L-6 2 L-2 -6 L2 0 L6 -4 L10 2 L14 -1 V4 Z" fill="#7a7a80"/><path d="M-2 -6 V-9" stroke="#7a7a80" stroke-width="1.2"/></g>`}`).join('');
  // le monument de pierre et son médaillon de bronze
  s += `<g transform="translate(130 238)"><ellipse cy="4" rx="20" ry="4" fill="#000" opacity=".25"/><path d="M-18 4 Q-20 -30 -10 -40 Q0 -46 10 -40 Q20 -30 18 4 Z" fill="url(#${p}stone)"/>${Array.from({ length: 10 }, () => `<circle cx="${f(bt(r, -14, 14))}" cy="${f(bt(r, -36, 0))}" r=".8" fill="#8a7a5a" opacity=".6"/>`).join('')}<circle cy="-20" r="11" fill="url(#${p}bronze)"/><circle cy="-20" r="9" fill="none" stroke="#c8a46a" stroke-width=".6"/><path d="M-3 -26 Q0 -29 3 -26 L3 -18 L0 -14 L-3 -18 Z" fill="#4a3a1a" opacity=".7"/></g>`;
  return card(p, 8010, s, { grain: 0.12 });
}

/* ───────────── La mairie du village ───────────── */
export function MAIRIE(p) {
  const r = rng(8111);
  let s = `<defs>${lin(p, 'sk', ['#5a9ad8', '#cfe2ee'])}${lin(p, 'fac', ['#f2dcb0', '#dcc090'])}${lin(p, 'shut', ['#8ab0b8', '#5a8a94'])}${lin(p, 'tile', ['#c8784a', '#9a4a2a'])}${lin(p, 'gr', ['#e0d0aa', '#c4b088'])}</defs><rect width="200" height="280" fill="url(#${p}sk)"/>${cloud(160, 26, 50, 0.8)}`;
  // le campanile en fer forgé et sa cloche
  s += `<rect x="86" y="30" width="28" height="30" fill="#e8d2a6"/><g stroke="#1a1a1a" stroke-width="1.2" fill="none"><path d="M90 30 Q100 2 110 30"/><path d="M94 30 Q100 12 106 30"/><path d="M100 4 V-2 M97 0 H103"/></g><path d="M96 16 Q96 10 100 10 Q104 10 104 16 L105 20 H95 Z" fill="#6a5a3a"/><circle cx="100" cy="44" r="9" fill="#fbf6ea" stroke="#3a3a3a" stroke-width="1.2"/><path d="M100 44 V38 M100 44 L104 46" stroke="#1a1a1a" stroke-width="1"/>`;
  // la façade : deux étages, volets, balcon, drapeaux
  s += `<path d="M14 66 L100 54 L186 66 Z" fill="url(#${p}tile)"/><path d="M14 66 H186" stroke="#7a3a1a" stroke-width="2"/><rect x="20" y="66" width="160" height="148" fill="url(#${p}fac)"/>${Array.from({ length: 40 }, () => `<circle cx="${f(bt(r, 22, 178))}" cy="${f(bt(r, 68, 212))}" r="${f(bt(r, 1, 3))}" fill="#c8a878" opacity=".25"/>`).join('')}`;
  s += `<rect x="20" y="66" width="160" height="6" fill="#e8cfa0"/><path d="M20 138 H180" stroke="#c9ae80" stroke-width="2"/>`;
  const win = (x, y, w, h) => `<rect x="${x - 7}" y="${y}" width="7" height="${h}" fill="url(#${p}shut)"/><rect x="${x + w}" y="${y}" width="7" height="${h}" fill="url(#${p}shut)"/>${Array.from({ length: Math.floor(h / 4) }, (_, k) => `<path d="M${x - 7} ${y + 2 + k * 4} h7 M${x + w} ${y + 2 + k * 4} h7" stroke="#4a7a84" stroke-width=".6"/>`).join('')}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#2a3a44"/><path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 3} H${x + w} M${x} ${y + (h * 2) / 3} H${x + w}" stroke="#e8e2d0" stroke-width="1.2"/><rect x="${x - 2}" y="${y - 3}" width="${w + 4}" height="3" fill="#e8d4a8"/><rect x="${x - 2}" y="${y + h}" width="${w + 4}" height="2.4" fill="#e8d4a8"/>`;
  s += [40, 80, 120, 160].map((x, k) => (k === 1 || k === 2 ? '' : win(x - 6, 84, 12, 36))).join('') + win(94, 84, 12, 36);
  s += [40, 160].map((x) => win(x - 6, 152, 12, 34)).join('');
  // balcon en fer forgé et drapeaux
  s += `<rect x="84" y="120" width="32" height="3" fill="#c9ae80"/><path d="M86 120 V110 H114 V120" stroke="#1a1a1a" stroke-width="1" fill="none"/>${Array.from({ length: 7 }, (_, k) => `<path d="M${88 + k * 4} 110 V120" stroke="#1a1a1a" stroke-width=".7"/>`).join('')}`;
  s += `<path d="M90 108 L76 92" stroke="#c9a24a" stroke-width="1.4"/><path d="M76 92 L64 94 L62 108 L74 106 Z" fill="#fff"/><path d="M76 92 L72 92.6 L70 106.6 L74 106 Z" fill="#c1121f"/><path d="M64 94 L68 93.4 L66 107.4 L62 108 Z" fill="#1d3a8a"/><path d="M110 108 L124 92" stroke="#c9a24a" stroke-width="1.4"/><path d="M124 92 L138 94 L136 108 L122 106 Z" fill="#1d3a8a"/>${Array.from({ length: 6 }, (_, k) => { const a = (k / 6) * Math.PI * 2; return `<circle cx="${f(130 + Math.cos(a) * 3.6)}" cy="${f(100 + Math.sin(a) * 3.6)}" r=".7" fill="#ffd12a"/>`; }).join('')}`;
  // l'inscription et la porte
  s += `<text x="100" y="78.6" text-anchor="middle" font-family="Georgia,serif" font-size="5" letter-spacing="1" fill="#5a4a2a">LIBERTÉ · ÉGALITÉ · FRATERNITÉ</text><rect x="72" y="140" width="56" height="12" fill="#e8d4a8"/><text x="100" y="149.2" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="9" letter-spacing="3" fill="#3a2a14">MAIRIE</text>`;
  s += `<path d="M84 214 V170 Q100 156 116 170 V214 Z" fill="#5a3a1e"/><path d="M100 162 V214" stroke="#3a2210" stroke-width="1.4"/><path d="M84 170 Q100 156 116 170" stroke="#e8d4a8" stroke-width="3" fill="none"/>${[176, 192].map((y) => `<rect x="87" y="${y}" width="10" height="12" fill="none" stroke="#3a2210" stroke-width=".8"/><rect x="103" y="${y}" width="10" height="12" fill="none" stroke="#3a2210" stroke-width=".8"/>`).join('')}<rect x="78" y="214" width="44" height="4" fill="#d8c8a0"/><rect x="74" y="218" width="52" height="4" fill="#cbb890"/>`;
  // la place : sol clair, platanes, fontaine, bancs
  s += `<path d="M-10 214 H210 V290 H-10 Z" fill="url(#${p}gr)"/>${Array.from({ length: 60 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 222, 280))}" r=".7" fill="#a8946a" opacity=".6"/>`).join('')}`;
  const plat = (x, k) => `<g transform="translate(${x} 260) scale(${k})"><ellipse cy="2" rx="24" ry="4" fill="#000" opacity=".2"/><path d="M-4 0 Q-6 -40 -2 -80 H4 Q6 -40 6 0 Z" fill="#c8bc9a"/>${Array.from({ length: 8 }, () => `<ellipse cx="${f(bt(r, -4, 4))}" cy="${f(bt(r, -76, -4))}" rx="2.4" ry="3.4" fill="${pick(r, ['#8a8a6a', '#e8e0c8', '#a8a080'])}"/>`).join('')}<path d="M0 -70 Q-20 -86 -30 -84 M2 -70 Q22 -88 30 -82" stroke="#a89a7a" stroke-width="3" fill="none"/>${Array.from({ length: 22 }, () => `<circle cx="${f(bt(r, -40, 40))}" cy="${f(bt(r, -120, -76))}" r="${f(bt(r, 8, 14))}" fill="${pick(r, ['#5a8a3a', '#6a9a4a', '#4a7a2a'])}" opacity=".9"/>`).join('')}</g>`;
  s += plat(12, 1) + plat(190, 0.95);
  s += `<g transform="translate(100 252)"><ellipse cy="10" rx="30" ry="6" fill="#000" opacity=".15"/><ellipse cy="4" rx="28" ry="7" fill="#c8b890"/><ellipse cy="2" rx="24" ry="5" fill="#5a9ab8"/><rect x="-3" y="-20" width="6" height="22" fill="#c8b890"/><ellipse cy="-20" rx="9" ry="2.6" fill="#c8b890"/><path d="M0 -22 Q-8 -30 -12 -2 M0 -22 Q8 -30 12 -2" stroke="#cfe8f6" stroke-width="1.2" fill="none" opacity=".9"/></g>`;
  s += `<g transform="translate(50 238)"><rect x="-14" y="-6" width="28" height="3" fill="#2a4a3a"/><rect x="-14" y="-1" width="28" height="3" fill="#2a4a3a"/><path d="M-12 2 V8 M12 2 V8" stroke="#1a1a1a" stroke-width="1.6"/></g>`;
  return card(p, 8111, s, { grain: 0.12 });
}

export const DEMANDES = { COEUR_MAIN, TROIS_POMMES, PIEDS_PLAT, PETANQUE, HALLOWEEN, BILLES, COSTUME, MUR_JAUNE, POSTE, VILLAGE, MAIRIE };
