// @ts-nocheck
/**
 * Cartes « illustration » faites sur demande :
 * - trois expressions : avoir le cœur sur la main, être haut comme trois pommes (dont une
 *   croquée), mettre les pieds dans le plat ;
 * - pétanque, pastis et jeu de cartes ; Halloween à la sonnette ; une course de billes ;
 * - clins d'œil à un jeu d'arène en ligne, à une série d'évasion et à une série de labo dans le désert ;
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
    const d = `M0 ${f(-R * 0.72)} C${f(R * 0.5)} ${f(-R * 1.05)} ${f(R * 1.15)} ${f(-R * 0.75)} ${f(R * 1.05)} ${f(R * 0.05)} C${f(R * 0.98)} ${f(R * 0.7)} ${f(R * 0.5)} ${f(R * 1.02)} 0 ${f(R * 0.88)} C${f(-R * 0.5)} ${f(R * 1.02)} ${f(-R * 0.98)} ${f(R * 0.7)} ${f(-R * 1.05)} ${f(R * 0.05)} C${f(-R * 1.15)} ${f(-R * 0.75)} ${f(-R * 0.5)} ${f(-R * 1.05)} 0 ${f(-R * 0.72)} Z`;
    let a = `<g transform="translate(${x} ${y})"><ellipse cy="${f(R * 0.95)}" rx="${f(R * 0.8)}" ry="${f(R * 0.18)}" fill="#000" opacity=".2"/>`;
    if (!bite) a += `<path d="${d}" fill="url(#${p}${fill})"/>`;
    else {
      // vraie croquée : l'encoche festonnée des dents, la chair claire sur le bord
      const bx = R * 0.98, by = -R * 0.05, br = R * 0.4;
      const teeth = [-60, -30, 0, 30, 60].map((deg) => { const t = (deg * Math.PI) / 180; return `<circle cx="${f(bx - Math.cos(t) * br)}" cy="${f(by + Math.sin(t) * br)}" r="${f(R * 0.11)}" fill="#000"/>`; }).join('');
      a += `<mask id="${p}bite" maskUnits="userSpaceOnUse" x="-60" y="-60" width="120" height="120"><rect x="-60" y="-60" width="120" height="120" fill="#fff"/><circle cx="${f(bx)}" cy="${f(by)}" r="${f(br)}" fill="#000"/>${teeth}</mask><clipPath id="${p}pomme"><path d="${d}"/></clipPath>`;
      a += `<g mask="url(#${p}bite)"><path d="${d}" fill="url(#${p}${fill})"/><g clip-path="url(#${p}pomme)"><circle cx="${f(bx)}" cy="${f(by)}" r="${f(br + R * 0.16)}" fill="#f8efc8"/><circle cx="${f(bx)}" cy="${f(by)}" r="${f(br + R * 0.16)}" fill="none" stroke="#e8d49a" stroke-width="1"/>${teeth.replace(/fill="#000"/g, 'fill="#f8efc8"').replace(/r="([0-9.]+)"/g, (_, v) => `r="${f(+v + R * 0.16)}"`)}</g></g>`;
      a += `<ellipse cx="${f(bx - br - R * 0.02)}" cy="${f(by + 1)}" rx="1" ry="1.8" fill="#4a2a10"/>`;
    }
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
  // la piste qui serpente : virages relevés, bosses et une boucle
  const segs = [[[58, 66], [110, 96], [198, 92], [128, 118]], [[128, 118], [64, 124], [6, 104], [26, 148]], [[26, 148], [44, 186], [184, 146], [168, 186]], [[168, 186], [154, 220], [56, 196], [40, 226]]];
  const bz = (sg, t) => { const [[a, b], [c, d], [e, g], [h, k]] = sg, u = 1 - t; return [u * u * u * a + 3 * u * u * t * c + 3 * u * t * t * e + t * t * t * h, u * u * u * b + 3 * u * u * t * d + 3 * u * t * t * g + t * t * t * k]; };
  const track = `M58 66 ${segs.map(([, c, e, h]) => `C${c.join(' ')} ${e.join(' ')} ${h.join(' ')}`).join(' ')}`;
  s += `<path d="${track}" stroke="#000" stroke-width="14" opacity=".28" fill="none" transform="translate(3 5)"/><path d="${track}" stroke="#7a4a1a" stroke-width="13" fill="none" stroke-linecap="round"/><path d="${track}" stroke="url(#${p}wood)" stroke-width="10" fill="none" stroke-linecap="round"/><path d="${track}" stroke="#7a4a1a" stroke-width="2.4" fill="none" opacity=".5"/><path d="${track}" stroke="#fff" stroke-width="1" fill="none" opacity=".55" transform="translate(0 -4)"/>`;
  // une boucle bleue au milieu de la piste
  s += `<g transform="translate(98 166)"><circle r="17" fill="none" stroke="#000" stroke-width="8" opacity=".25" transform="translate(2 3)"/><circle r="17" fill="none" stroke="url(#${p}rail)" stroke-width="7"/><circle r="17" fill="none" stroke="#fff" stroke-width="1" opacity=".6"/></g>`;
  // poteaux de soutien
  s += [[150, 120], [40, 140], [130, 176], [90, 210]].map(([x, y]) => `<path d="M${x} ${y + 6} V${y + 24}" stroke="#5a3a1a" stroke-width="2.4"/>`).join('');
  // ligne d'arrivée à damier et podium
  s += `<path d="M40 226 Q40 236 60 236 H200" stroke="url(#${p}wood)" stroke-width="10" fill="none"/>${Array.from({ length: 6 }, (_, k) => `<rect x="${60 + (k % 2) * 4}" y="${226 + Math.floor(k / 2) * 4}" width="4" height="4" fill="#111"/><rect x="${64 - (k % 2) * 4}" y="${226 + Math.floor(k / 2) * 4}" width="4" height="4" fill="#fff"/>`).join('')}<path d="M62 210 V246 M70 210 V246" stroke="#ddd" stroke-width="1"/><rect x="58" y="204" width="16" height="7" fill="#fff"/><text x="66" y="209.6" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.6" fill="#111">FIN</text>`;
  s += `<g transform="translate(140 270)">${[[0, 20, '#ffd166', '1'], [-20, 12, '#c9ccd2', '2'], [20, 8, '#d48a4a', '3']].map(([x, h, c, n]) => `<rect x="${x - 9}" y="${-h}" width="18" height="${h}" fill="${c}"/><text x="${x}" y="${-h + 9}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#111">${n}</text>`).join('')}</g>`;
  // les billes de verre, avec leur volute, et des traînées de vitesse
  const marble = (x, y, m, R = 5) => `<g transform="translate(${f(x)} ${f(y)})"><circle r="${R}" fill="${MC[m][0]}"/><path d="M${-R * 0.7} ${R * 0.2} Q0 ${-R * 0.8} ${R * 0.7} ${R * 0.1} Q0 ${R * 0.7} ${-R * 0.7} ${R * 0.2} Z" fill="${MC[m][1]}" opacity=".8"/><circle cx="${-R * 0.35}" cy="${-R * 0.4}" r="${R * 0.28}" fill="#fff" opacity=".85"/><circle r="${R}" fill="none" stroke="#000" stroke-width=".4" opacity=".3"/></g>`;
  const along = (i, t) => { const [x, y] = bz(segs[i], t); return [x, y - 5]; };
  [[0, 0.3, 3], [1, 0.2, 1], [1, 0.62, 4], [2, 0.5, 0], [3, 0.3, 5], [3, 0.72, 2]].forEach(([i, t, m]) => { const [x, y] = along(i, t), [px, py] = along(i, Math.max(0, t - 0.08)); s += `<path d="M${f(x)} ${f(y)} L${f(px)} ${f(py)}" stroke="${MC[m][0]}" stroke-width="7" opacity=".3" stroke-linecap="round"/>` + marble(x, y, m); });
  s += marble(52, 48, 0, 4) + marble(64, 44, 3, 4) + marble(44, 42, 4, 3.6) + marble(72, 50, 5, 3.6) + marble(58, 40, 1, 3.6);
  s += `<rect x="4" y="34" width="192" height="210" rx="6" fill="#bfe8ff" opacity=".05" stroke="#bfe8ff" stroke-width="1" stroke-opacity=".25"/><path d="M14 40 L40 240" stroke="#fff" stroke-width="6" opacity=".05"/>`;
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
  s += `<path d="M-10 120 H210 V260 H-10 Z" fill="url(#${p}booth)"/>${[30, 70, 110, 150, 190].map((x) => `<path d="M${x} 124 V256" stroke="#3a0e06" stroke-width="1.4"/><circle cx="${x - 20}" cy="160" r="1.4" fill="#2a0a04"/><circle cx="${x - 20}" cy="210" r="1.4" fill="#2a0a04"/>`).join('')}`;
  // l'homme en costume gris qui ajuste sa cravate
  // le parquet du bar et un mange-debout
  s += `<path d="M-10 236 H210 V290 H-10 Z" fill="#3a2212"/>${Array.from({ length: 7 }, (_, k) => `<path d="M${-10 + k * 34} 236 L${-40 + k * 40} 290" stroke="#24140a" stroke-width="1.2"/>`).join('')}<path d="M-10 236 H210" stroke="#6a4224" stroke-width="2"/>`;
  s += `<ellipse cx="168" cy="200" rx="26" ry="6" fill="#6a4224"/><ellipse cx="168" cy="198" rx="26" ry="6" fill="#8a5a30"/><path d="M168 204 V262" stroke="#2a180c" stroke-width="4"/><ellipse cx="168" cy="264" rx="14" ry="3.4" fill="#2a180c"/>`;
  s += `<g transform="translate(40 196) rotate(-10) scale(.85)"><path d="M0 -10 V44 q0 7 -7 7" stroke="#5a3a1a" stroke-width="2.4" fill="none"/><path d="M-26 -10 Q-24 -40 0 -44 Q24 -40 26 -10 Q20 -14 13 -10 Q6 -14 0 -10 Q-6 -14 -13 -10 Q-20 -14 -26 -10 Z" fill="#f6d02a"/><path d="M0 -44 L-13 -10 M0 -44 L13 -10 M0 -44 V-10" stroke="#c9a20a" stroke-width=".9"/><path d="M0 -44 V-50" stroke="#5a3a1a" stroke-width="1.6"/><path d="M-20 -24 Q-14 -36 -4 -40" stroke="#fff6a8" stroke-width="1.6" fill="none" opacity=".7"/></g>`;
  s += G.person({ x: 92, y: 124, k: 0.72, skin: '#eec09c', hair: '#8a6a3a', style: 'meche', eyes: '#4a6a8a', brows: 'frown', mouth: 'smile', turn: -0.3, top: '#5a5c62', kind: 'costume', armL: 'hold', armR: 'chest', pants: true, bottoms: '#55575d', shoes: '#141414', legs: 'stand' });
  s += [[158, 198], [176, 197]].map(([x, y]) => `<g transform="translate(${x} ${y}) scale(.7)"><path d="M-7 -26 L-6 0 H6 L7 -26 Z" fill="#e8a83a" opacity=".85"/><path d="M-7 -26 H7 L6.6 -20 H-6.6 Z" fill="#fff6e0"/><path d="M-4 -22 V-4" stroke="#fff" stroke-width="1.2" opacity=".5"/></g>`).join('');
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
  s += `<path d="M0 238 H200 V280 H0 Z" fill="#2a2a2e"/><path d="M0 238 H200" stroke="#f6d02a" stroke-width="2"/>`;
  s += G.person({ x: 100, y: 120, k: 0.72, skin: '#f2cab0', hair: '#c8783e', style: 'boucles', eyes: '#4a6a5a', mouth: 'smile', brows: 'up', turn: 0.15, top: '#2e2e32', kind: 'hoodie', armL: 'hip', armR: 'hip', pants: true, bottoms: '#1c1c22', shoes: '#ececf0', legs: 'stand' });
  s += `<g transform="translate(83.4 159.6) scale(.76)"><circle r="7.6" fill="#f6d02a" stroke="#141414" stroke-width="1.4"/><circle r="5" fill="none" stroke="#141414" stroke-width=".8"/><path d="M-3 -2 h6 M-3 1 h6" stroke="#141414" stroke-width="1"/></g><path d="M115 156 l4.6 -1.6 l-1.6 3 Z" fill="#fff"/>`;
  return card(p, 7808, s + G.defs(), { grain: 0.16 });
}

/* ───────────── Le poste de jeu (d'après deux photos : le fusil orange et blanc, le clavier lumineux) ───────────── */
export function POSTE(p) {
  const r = rng(7909);
  let s = `<defs>${lin(p, 'bg', ['#0a0614', '#1a0e2a'])}${lin(p, 'rgb', ['#ff2a6a', '#ff8a1a', '#ffe21a', '#3aff6a', '#1ae0ff', '#a83aff'], 1, 0)}${lin(p, 'game', ['#e8c48a', '#c8945a'])}${lin(p, 'gsky', ['#8ac0e8', '#e8f0f4'])}${lin(p, 'desk', ['#2a2430', '#141018'])}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  s += `<path d="M0 30 H200" stroke="url(#${p}rgb)" stroke-width="3" filter="url(#${p}glow)"/><rect y="0" width="200" height="30" fill="url(#${p}rgb)" opacity=".08"/>`;
  // l'écran : vue à la première personne, fusil blanc et orange
  s += `<rect x="14" y="46" width="172" height="112" rx="4" fill="#0a0a0e"/><rect x="18" y="50" width="164" height="100" fill="url(#${p}gsky)"/><path d="M18 110 L60 96 L120 100 L182 92 V150 H18 Z" fill="url(#${p}game)"/><rect x="40" y="76" width="40" height="30" fill="#d8b07a"/><rect x="48" y="84" width="10" height="16" fill="#3a2a1a"/><rect x="130" y="70" width="44" height="36" fill="#c8a06a"/><path d="M130 70 h44 v4 h-44 Z" fill="#a87a4a"/>`;
  // le fusil (vue à la première personne), habillé blanc et orange, tenu dans l'écran
  s += `<clipPath id="${p}ecran"><rect x="18" y="50" width="164" height="100"/></clipPath><g clip-path="url(#${p}ecran)"><g transform="translate(128 130) rotate(-9) scale(.78)">`;
  s += `<path d="M30 -8 L74 -6 Q78 6 74 20 L36 8 Z" fill="#f4f4f2" stroke="#1a1a1a" stroke-width="1.2"/><path d="M44 -7 L60 -6 L66 14 L52 10 Z" fill="#f2721a"/><path d="M70 -5 Q73 6 70 18" stroke="#1a1a1a" stroke-width="2.4" fill="none"/>`;
  s += `<path d="M14 6 L28 6 L31 26 Q25 31 19 27 Z" fill="#2a2a2e" stroke="#000" stroke-width=".8"/>`;
  s += `<path d="M-12 6 H4 Q6 24 15 38 L1 45 Q-10 28 -12 6 Z" fill="#f2721a" stroke="#1a1a1a" stroke-width="1.2"/><path d="M-8 10 Q-4 26 4 40" stroke="#1a1a1a" stroke-width=".8" fill="none"/><path d="M-10 14 H2 M-8 22 H5 M-5 30 H9" stroke="#fff" stroke-width=".9" opacity=".7"/>`;
  s += `<path d="M6 6 Q8 15 18 14" stroke="#1a1a1a" stroke-width="1.6" fill="none"/><path d="M10 7 L11 12" stroke="#1a1a1a" stroke-width="1.4"/>`;
  s += `<path d="M-24 -10 H30 L32 7 H-24 Z" fill="#f4f4f2" stroke="#1a1a1a" stroke-width="1.2"/><path d="M-24 -10 Q2 -15 30 -10" fill="#f4f4f2" stroke="#1a1a1a" stroke-width="1"/><path d="M-4 -12 L14 -12 L18 0 L-2 0 Z" fill="#f2721a"/><path d="M20 -8 L28 -8 L29 2 L22 2 Z" fill="#1a1a1a"/><path d="M-20 -4 H-6 M-20 0 H-10" stroke="#1a1a1a" stroke-width=".7"/><circle cx="2" cy="3" r="1.4" fill="#1a1a1a"/>`;
  s += `<path d="M-27 -10 L-24 -15 H-17 L-15 -10 Z" fill="#1a1a1a"/>`;
  s += `<path d="M-54 -5 H-24 L-26 7 H-52 Z" fill="#f2721a" stroke="#1a1a1a" stroke-width="1.1"/><path d="M-50 -2 V5 M-44 -2 V5 M-38 -2 V5 M-32 -2 V5" stroke="#b8500e" stroke-width="1.4"/>`;
  s += `<rect x="-54" y="-11" width="31" height="5" rx="2" fill="#f4f4f2" stroke="#1a1a1a" stroke-width="1"/><path d="M-50 -11 L-40 -6" stroke="#f2721a" stroke-width="2"/>`;
  s += `<rect x="-86" y="-4" width="34" height="3.6" fill="#1a1a1a"/><rect x="-92" y="-5.6" width="8" height="6.6" rx="1" fill="#1a1a1a"/><path d="M-66 -4 L-65 -11 H-61 L-60 -4 Z" fill="#1a1a1a"/><path d="M-60 -11 H-54" stroke="#1a1a1a" stroke-width="1.4"/>`;
  s += `<path d="M-20 -9 L30 -9" stroke="#fff" stroke-width=".8" opacity=".9"/></g></g>`;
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

/* ───────────── Arène de jeu en ligne : la base, le cristal, les sbires, le héros ───────────── */
export function ARENE(p) {
  const r = rng(8101);
  let s = `<defs>${lin(p, 'bg', ['#0a1a14', '#123024', '#0a1610'])}${lin(p, 'riv', ['#2a7ab8', '#1a4a7a'], 1, 1)}${rad(p, 'cb', ['#e8ffff', '#4cd0ff', '#0a4a8a'], '40%', '35%', '70%')}${rad(p, 'cr', ['#ffe0f0', '#ff3a6a', '#6a0a2a'], '40%', '35%', '70%')}${rad(p, 'aura', ['#4cd0ff@.55', '#4cd0ff@0'])}${rad(p, 'auraR', ['#ff3a6a@.5', '#ff3a6a@0'])}${lin(p, 'blade', ['#ffffff', '#8af0ff', '#2a9ad8'])}${lin(p, 'hud', ['#1a2230', '#0a0e16'])}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  // la carte vue d'en haut : la rivière en diagonale, trois couloirs, la jungle
  s += `<path d="M-10 150 Q60 120 100 118 Q150 116 210 70 V100 Q150 140 100 140 Q60 140 -10 176 Z" fill="url(#${p}riv)" opacity=".8"/>${Array.from({ length: 10 }, () => { const x = bt(r, 0, 200); return `<path d="M${f(x)} ${f(150 - x * 0.35)} q6 -2 12 0" stroke="#bfe8ff" stroke-width=".8" fill="none" opacity=".5"/>`; }).join('')}`;
  s += `<path d="M24 236 L24 30 L176 30 M24 236 L176 236 L176 30 M24 236 L176 30" stroke="#a89a6a" stroke-width="9" fill="none" opacity=".55" stroke-linejoin="round"/>`;
  s += Array.from({ length: 40 }, () => { const x = bt(r, 30, 170), y = bt(r, 40, 228); return Math.abs(x - (200 - y * 0.75)) < 18 ? '' : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(bt(r, 3, 7))}" fill="${pick(r, ['#1e4a2a', '#2a5a30', '#163a22'])}"/>`; }).join('');
  // les tours
  const tour = (x, y, c) => `<g transform="translate(${x} ${y})"><ellipse cy="2" rx="5" ry="2" fill="#000" opacity=".4"/><path d="M-3.4 2 L-2.4 -12 H2.4 L3.4 2 Z" fill="#8a8a96"/><circle cy="-14" r="2.6" fill="${c}" filter="url(#${p}glow)"/></g>`;
  s += [[24, 170], [24, 100], [90, 236], [150, 236], [70, 180]].map(([x, y]) => tour(x, y, '#4cd0ff')).join('') + [[176, 100], [176, 170], [110, 30], [50, 30], [130, 86]].map(([x, y]) => tour(x, y, '#ff3a6a')).join('');
  // les deux cristaux de base
  const cristal = (x, y, g, a, k) => `<g transform="translate(${x} ${y}) scale(${k})"><circle r="26" fill="url(#${p}${a})"/><path d="M-16 8 L-12 -2 H12 L16 8 Z" fill="#5a5a66"/><path d="M0 -30 L10 -8 L0 4 L-10 -8 Z" fill="url(#${p}${g})" filter="url(#${p}glow)"/><path d="M0 -30 L0 4 M-10 -8 L10 -8" stroke="#fff" stroke-width=".6" opacity=".6"/></g>`;
  s += cristal(170, 50, 'cr', 'auraR', 0.8) + cristal(36, 222, 'cb', 'aura', 1);
  // les sbires qui avancent dans le couloir du milieu
  const sbire = (x, y, c) => `<g transform="translate(${f(x)} ${f(y)})"><ellipse cy="3" rx="3" ry="1.2" fill="#000" opacity=".4"/><path d="M-2.6 2 L0 -5 L2.6 2 Z" fill="${c}"/><circle cy="-5.6" r="1.6" fill="${c}"/></g>`;
  s += [0, 1, 2, 3].map((k) => sbire(70 + k * 7, 166 - k * 5, '#4cd0ff')).join('') + [0, 1, 2, 3].map((k) => sbire(116 + k * 7, 134 - k * 5, '#ff3a6a')).join('');
  // le héros au premier plan : capuche, épée lumineuse, sort qui part
  s += `<g transform="translate(130 190)"><ellipse cy="38" rx="22" ry="5" fill="#000" opacity=".45"/><circle cy="38" r="20" fill="none" stroke="#4cd0ff" stroke-width="1.2" opacity=".7" filter="url(#${p}glow)"/>`;
  s += `<path d="M-14 36 L-12 6 Q-14 -6 -8 -12 L8 -12 Q14 -6 12 6 L14 36 Z" fill="#2a3a6a"/><path d="M-12 6 L12 6 L14 36 L-14 36 Z" fill="#1e2a50"/><path d="M-2 -12 V36" stroke="#c9a24a" stroke-width="1.4"/><path d="M-12 6 H12" stroke="#c9a24a" stroke-width="2"/>`;
  s += `<path d="M-10 -10 Q-12 -32 0 -34 Q12 -32 10 -10 Q0 -14 -10 -10 Z" fill="#1e2a50"/><path d="M-6 -16 Q0 -20 6 -16 L4 -12 H-4 Z" fill="#0a0e1a"/><circle cx="-2.4" cy="-15" r=".9" fill="#8af0ff" filter="url(#${p}glow)"/><circle cx="2.4" cy="-15" r=".9" fill="#8af0ff" filter="url(#${p}glow)"/>`;
  s += `<path d="M10 -6 L22 -2" stroke="#2a3a6a" stroke-width="5" stroke-linecap="round"/><g transform="translate(22 -2) rotate(-50)"><rect x="-1.6" y="-4" width="3.2" height="8" fill="#5a3a1a"/><rect x="-6" y="-5.4" width="12" height="2" fill="#c9a24a"/><path d="M-2.4 -6 L0 -46 L2.4 -6 Z" fill="url(#${p}blade)" filter="url(#${p}glow)"/></g>`;
  s += `<path d="M-10 -6 L-24 -14" stroke="#2a3a6a" stroke-width="5" stroke-linecap="round"/><circle cx="-27" cy="-16" r="6" fill="#8af0ff" filter="url(#${p}glow)"/><path d="M-30 -18 Q-60 -40 -84 -40" stroke="#8af0ff" stroke-width="3" fill="none" opacity=".6" filter="url(#${p}glow)"/></g>`;
  s += `<g filter="url(#${p}glow)">${Array.from({ length: 18 }, () => `<circle cx="${f(bt(r, 10, 190))}" cy="${f(bt(r, 20, 240))}" r="${f(bt(r, 0.5, 1.2))}" fill="${pick(r, ['#8af0ff', '#ffe08a', '#ff8ab0'])}" opacity=".8"/>`).join('')}</g><rect width="200" height="250" fill="none" stroke="#c9a24a" stroke-width="2" opacity=".6"/>`;
  // barre de vie au-dessus du héros
  s += `<rect x="112" y="146" width="36" height="4" fill="#000" stroke="#c9a24a" stroke-width=".5"/><rect x="112.4" y="146.4" width="26" height="3.2" fill="#3ad06a"/><rect x="112.4" y="149" width="20" height=".8" fill="#4c9aff"/>`;
  // l'interface : quatre sorts, l'or, la minicarte
  s += `<rect x="0" y="250" width="200" height="30" fill="url(#${p}hud)"/><path d="M0 250 H200" stroke="#c9a24a" stroke-width="1"/>${['Q', 'W', 'E', 'R'].map((k, i) => `<rect x="${40 + i * 22}" y="255" width="18" height="18" rx="2" fill="${['#1a4a8a', '#4a1a8a', '#1a6a5a', '#8a3a1a'][i]}" stroke="#c9a24a" stroke-width=".8"/><path d="M${44 + i * 22} 269 L${49 + i * 22} 259 L${54 + i * 22} 269" stroke="#fff" stroke-width="1" fill="none" opacity=".5"/><text x="${42 + i * 22}" y="272" font-family="Arial" font-weight="700" font-size="5" fill="#fff">${k}</text>`).join('')}<circle cx="138" cy="264" r="4" fill="#e8c04a"/><text x="145" y="266.6" font-family="Arial" font-weight="700" font-size="7" fill="#e8c04a">1350</text><rect x="172" y="252" width="26" height="26" fill="#0a1a10" stroke="#c9a24a" stroke-width=".6"/><path d="M174 276 L196 254" stroke="#2a7ab8" stroke-width="2"/><circle cx="180" cy="270" r="1.4" fill="#4cd0ff"/><circle cx="190" cy="258" r="1.4" fill="#ff3a6a"/>`;
  return card(p, 8101, s, { grain: 0.1 });
}

/* ───────────── L'évasion : le plan de la prison tatoué dans le dos ───────────── */
export function EVASION(p) {
  const r = rng(8202);
  let s = `<defs>${lin(p, 'bg', ['#5a6064', '#3a3e42'])}${rad(p, 'skin', ['#f0c8a8', '#d8a482', '#9a6a4a'], '45%', '30%', '80%')}${lin(p, 'bar', ['#2a2c30', '#8a8e96', '#2a2c30'], 1, 0)}${rad(p, 'win', ['#fff8e0@.7', '#fff8e0@0'], '80%', '10%', '90%')}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  // le mur de la cellule, les briques peintes, la lumière de la lucarne, les bâtons comptés
  s += Array.from({ length: 16 }, (_, row) => Array.from({ length: 6 }, (_, k) => `<rect x="${k * 36 - (row % 2) * 18}" y="${row * 18}" width="35" height="17" fill="#5c6266" stroke="#4a5054" stroke-width="1"/>`).join('')).join('');
  s += `<rect width="200" height="280" fill="url(#${p}win)"/><g stroke="#2a2a2e" stroke-width="1.2">${[0, 1, 2].map((g) => `<path d="M${20 + g * 22} 40 v14 M${24 + g * 22} 40 v14 M${28 + g * 22} 40 v14 M${32 + g * 22} 40 v14 M${18 + g * 22} 50 l16 -8"/>`).join('')}</g>`;
  // la couchette et la grue en papier
  s += `<rect x="130" y="196" width="80" height="16" fill="#6a6e74"/><rect x="130" y="186" width="80" height="12" fill="#c8c0a8"/><g transform="translate(164 180)"><path d="M0 0 L-12 -4 L-4 2 Z M0 0 L12 -10 L4 2 Z M-4 2 L4 2 L0 -6 Z M-12 -4 L-16 -10 L-10 -4 Z" fill="#f4f0e4" stroke="#b8b0a0" stroke-width=".5"/></g>`;
  // le dos nu, crâne rasé, couvert du plan tatoué
  s += `<g transform="translate(92 128)">`;
  s += `<path d="M-58 152 Q-62 70 -52 40 Q-44 18 -16 12 L16 12 Q44 18 52 40 Q62 70 58 152 Z" fill="url(#${p}skin)"/>`;
  s += `<path d="M-52 40 Q-66 70 -62 120 L-48 122 Q-48 80 -40 52 Z M52 40 Q66 70 62 120 L48 122 Q48 80 40 52 Z" fill="#c8946e"/>`;
  s += `<path d="M-10 14 V-6 Q0 -10 10 -6 V14 Z" fill="#d8a482"/><path d="M-16 -18 Q-18 -46 0 -48 Q18 -46 16 -18 Q16 -4 0 -2 Q-16 -4 -16 -18 Z" fill="url(#${p}skin)"/>${Array.from({ length: 160 }, () => `<circle cx="${f(bt(r, -14, 14))}" cy="${f(bt(r, -46, -18))}" r=".25" fill="#5a3a22" opacity=".5"/>`).join('')}<path d="M-17 -24 Q-21 -20 -18 -14 M17 -24 Q21 -20 18 -14" stroke="#c8946e" stroke-width="3" fill="none"/>`;
  // le tatouage : couloirs, canalisations, ange, rivets, comme un plan d'architecte
  s += `<g stroke="#1e2a4a" fill="none" opacity=".88"><path d="M-40 40 H40 M-44 60 H44 M-46 90 H46 M-48 120 H48" stroke-width=".8"/><path d="M-30 30 V140 M-10 26 V146 M10 26 V146 M30 30 V140" stroke-width=".8"/>`;
  s += `<path d="M-24 46 h12 v10 h-12 Z M14 66 h14 v18 h-14 Z M-26 96 h18 v16 h-18 Z M16 126 h12 v10 h-12 Z" stroke-width="1"/><path d="M-36 76 Q-20 70 -4 76 T28 76 Q38 80 40 100" stroke-width="2.2"/><path d="M-36 76 Q-20 70 -4 76 T28 76 Q38 80 40 100" stroke="#e8c8a8" stroke-width=".8"/>`;
  s += `<path d="M-6 100 Q-24 90 -38 104 Q-26 102 -20 110 Q-12 104 -6 112 Z M6 100 Q24 90 38 104 Q26 102 20 110 Q12 104 6 112 Z" stroke-width="1" fill="#1e2a4a" fill-opacity=".25"/><circle cx="0" cy="98" r="4" stroke-width="1"/>`;
  s += `${Array.from({ length: 14 }, (_, k) => `<circle cx="${-42 + k * 6.4}" cy="50" r=".9" fill="#1e2a4a"/>`).join('')}<path d="M-50 70 Q-56 96 -52 118 M50 70 Q56 96 52 118" stroke-width="1.2" stroke-dasharray="2 2"/></g>`;
  s += `<g stroke="#1a2440" fill="none" opacity=".9">${[-36, -18, 0, 18, 36].map((x) => `<path d="M${x - 7} 46 V30 Q${x} 18 ${x + 7} 30 V46" stroke-width="1.1"/><path d="M${x} 22 V46" stroke-width=".4"/>`).join('')}<circle cx="0" cy="128" r="12" stroke-width="1.2"/><circle cx="0" cy="128" r="5" stroke-width=".8"/>${Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return `<path d="M${f(Math.cos(a) * 5)} ${f(128 + Math.sin(a) * 5)} L${f(Math.cos(a) * 12)} ${f(128 + Math.sin(a) * 12)}" stroke-width=".6"/>`; }).join('')}${Array.from({ length: 24 }, (_, k) => `<path d="M${-46 + k * 4} 142 l3 6" stroke-width=".5"/>`).join('')}<path d="M-44 62 Q-36 58 -32 66 Q-28 74 -20 70 M44 62 Q36 58 32 66 Q28 74 20 70" stroke-width="1.6"/><path d="M-16 66 H16 V86 H-16 Z" stroke-width=".7"/><path d="M-16 70 H16 M-16 74 H16 M-16 78 H16 M-16 82 H16" stroke-width=".3"/></g>`;
  const ink = '#1a2440';
  s += `<g transform="translate(-48 96) scale(.8)"><path d="M0 -8 l2.4 5 5.6 .6 -4.2 3.8 1.2 5.6 -5 -2.8 -5 2.8 1.2 -5.6 -4.2 -3.8 5.6 -.6 Z" fill="#f2c81a" stroke="${ink}" stroke-width=".8"/><circle cx="-1.4" cy="0" r=".7" fill="${ink}"/><circle cx="1.4" cy="0" r=".7" fill="${ink}"/></g>`;
  s += `<g transform="translate(46 98)"><rect x="-6" y="-6" width="12" height="12" fill="#3a8a3a" stroke="${ink}" stroke-width=".6"/><rect x="-4" y="-3" width="3" height="3" fill="${ink}"/><rect x="1" y="-3" width="3" height="3" fill="${ink}"/><path d="M-1 0 h2 v2 h1.5 v3 h-1.5 v-1 h-2 v1 h-1.5 v-3 h1.5 Z" fill="${ink}"/></g>`;
  s += `<text x="-44" y="136" font-family="Georgia,serif" font-weight="900" font-size="9" fill="${ink}" font-style="italic">2004</text>`;
  s += `<g transform="translate(38 136)"><text text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="10" fill="none" stroke="${ink}" stroke-width=".9">OM</text><path d="M-2 -12 l1 2 2 .2 -1.6 1.4 .6 2 -2 -1 -2 1 .6 -2 -1.6 -1.4 2 -.2 Z" fill="${ink}"/></g>`;
  s += `<g transform="translate(-40 60) scale(.7)" fill="none" stroke="${ink}" stroke-width="1"><path d="M-6 0 Q-8 -8 0 -9 Q8 -8 6 0 Z" fill="#e8301a"/><circle cx="-2" cy="-5" r="1.4" fill="#fff"/><circle cx="3" cy="-4" r="1.2" fill="#fff"/><path d="M-3 0 V5 H3 V0"/></g>`;
  s += `<g transform="translate(42 60) scale(.7)"><path d="M0 6 C-10 -2 -8 -8 -3 -8 C-1 -8 0 -6 0 -5 C0 -6 1 -8 3 -8 C8 -8 10 -2 0 6 Z" fill="#c81a1a" stroke="${ink}" stroke-width=".8"/></g>`;
  s += `<g transform="translate(-20 152) scale(.6)"><rect x="-10" y="-5" width="20" height="10" rx="5" fill="none" stroke="${ink}" stroke-width="1.2"/><path d="M-6 -2 v4 M-8 0 h4" stroke="${ink}" stroke-width="1"/><circle cx="5" cy="-1" r="1" fill="${ink}"/><circle cx="7" cy="1" r="1" fill="${ink}"/></g>`;
  s += `<path d="M0 20 V150" stroke="#9a6a4a" stroke-width="1.4" opacity=".35"/><path d="M-30 22 Q-40 34 -42 52 M30 22 Q40 34 42 52" stroke="#9a6a4a" stroke-width="1.2" opacity=".35" fill="none"/></g>`;
  // les barreaux devant
  s += [8, 44, 80, 116, 152, 188].map((x) => `<rect x="${x - 4}" y="0" width="8" height="280" fill="url(#${p}bar)"/>`).join('') + `<rect x="0" y="22" width="200" height="7" fill="url(#${p}bar)"/><rect x="0" y="246" width="200" height="7" fill="url(#${p}bar)"/>`;
  return card(p, 8202, s, { grain: 0.2 });
}

/* ───────────── Le labo dans le désert : camping-car, combinaisons jaunes, cristaux bleus ───────────── */
export function DESERT_LABO(p) {
  const r = rng(8303);
  let s = `<defs>${lin(p, 'sky', ['#3a8ac8', '#9ad0e8', '#f4e0b0'])}${lin(p, 'sand', ['#e0b070', '#b8804a'])}${lin(p, 'suit', ['#ffe24a', '#e8b81a'])}${lin(p, 'rv', ['#f4ecd8', '#c8bca0'])}${rad(p, 'cry', ['#e8ffff', '#6ad8ff', '#1a6aa8'], '40%', '30%', '80%')}</defs><rect width="200" height="280" fill="url(#${p}sky)"/>`;
  // mesas et sol
  s += `<path d="M0 130 L14 130 L20 112 H54 L60 130 H120 L126 102 H170 L176 130 H200 V150 H0 Z" fill="#c8784a"/><path d="M20 112 H54 M126 102 H170" stroke="#e8a070" stroke-width="2"/><path d="M0 140 H200 V280 H0 Z" fill="url(#${p}sand)"/>`;
  s += Array.from({ length: 30 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 150, 280))}" r="${f(bt(r, 0.6, 1.6))}" fill="#8a5a2a" opacity=".5"/>`).join('');
  // le vieux camping-car
  s += `<g transform="translate(14 104)"><ellipse cx="62" cy="64" rx="66" ry="6" fill="#000" opacity=".25"/><path d="M0 60 V14 Q0 4 10 4 H96 Q108 4 112 16 L124 30 V60 Z" fill="url(#${p}rv)"/><path d="M0 36 H124" stroke="#7a6a3a" stroke-width="4"/><path d="M0 42 H124" stroke="#a89a5a" stroke-width="2"/>`;
  s += `<rect x="10" y="12" width="20" height="16" fill="#2a3a48"/><rect x="38" y="12" width="20" height="16" fill="#2a3a48"/><path d="M100 14 L118 30 H100 Z" fill="#2a3a48"/><rect x="66" y="14" width="18" height="44" fill="#d8cca8" stroke="#8a7a5a"/><rect x="69" y="18" width="12" height="10" fill="#2a3a48"/>`;
  s += `<path d="M40 4 V-6 h6 V4" fill="#8a8a8a"/><path d="M43 -8 q-4 -10 2 -16 q-4 -8 4 -14" stroke="#e8e8e8" stroke-width="5" fill="none" opacity=".5" stroke-linecap="round"/>`;
  s += [22, 100].map((x) => `<circle cx="${x}" cy="60" r="9" fill="#1a1a1a"/><circle cx="${x}" cy="60" r="4" fill="#8a8a8a"/>`).join('') + `<path d="M14 30 L22 22 M52 30 L56 20" stroke="#8a5a2a" stroke-width="1" opacity=".5"/></g>`;
  // deux silhouettes en combinaison jaune et masque à gaz
  const suit = (x, y, k, flip) => `<g transform="translate(${x} ${y}) scale(${flip * k} ${k})"><ellipse cy="78" rx="20" ry="4" fill="#000" opacity=".3"/><path d="M-12 30 L-14 76 H-4 L0 44 L4 76 H14 L12 30 Z" fill="url(#${p}suit)"/><path d="M-14 72 H-4 V78 H-16 Z M4 72 H14 L16 78 H4 Z" fill="#1a1a1a"/><path d="M-16 -2 Q-18 -6 -10 -8 H10 Q18 -6 16 -2 L14 34 H-14 Z" fill="url(#${p}suit)"/><path d="M0 -6 V32" stroke="#c89a10" stroke-width="1.2"/><path d="M-16 0 L-22 30 L-16 32 L-12 8 Z M16 0 L24 24 L18 28 L12 8 Z" fill="url(#${p}suit)"/><circle cx="-19" cy="32" r="3" fill="#1a1a1a"/><circle cx="21" cy="27" r="3" fill="#1a1a1a"/><path d="M-11 -6 Q-14 -28 0 -30 Q14 -28 11 -6 Z" fill="url(#${p}suit)"/><path d="M-8 -22 Q0 -26 8 -22 L8 -12 Q0 -8 -8 -12 Z" fill="#1a1a1a"/><circle cx="-4" cy="-18" r="2.6" fill="#4a6a7a"/><circle cx="4" cy="-18" r="2.6" fill="#4a6a7a"/><circle cx="0" cy="-9" r="4" fill="#2a2a2a"/><circle cx="0" cy="-9" r="2" fill="#5a5a5a"/></g>`;
  s += suit(150, 150, 1, -1) + suit(108, 164, 0.86, 1);
  // le plateau de cristaux bleus, la fiole, le chapeau noir posé dans le sable
  s += `<g transform="translate(70 240)"><path d="M-30 0 L-26 -10 H26 L30 0 Z" fill="#9aa0a8"/><path d="M-26 -10 H26" stroke="#e8ecf0" stroke-width="1"/>${Array.from({ length: 16 }, (_, k) => { const x = -22 + (k % 8) * 6 + bt(r, -1, 1), y = -12 - Math.floor(k / 8) * 3; return `<path d="M${f(x)} ${f(y)} l2 -5 l3 1 l1 5 Z" fill="url(#${p}cry)" stroke="#fff" stroke-width=".3"/>`; }).join('')}</g>`;
  s += `<g filter="url(#${p}glow)">${star4(60, 222, 3, '#e8ffff')}${star4(84, 226, 2.4, '#e8ffff')}</g>`;
  s += `<g transform="translate(118 248)"><path d="M-4 -18 V-8 L-10 4 H10 L4 -8 V-18 Z" fill="#e8f4ff" opacity=".7" stroke="#8aa0b0" stroke-width=".6"/><path d="M-8 0 L-5 -6 H5 L8 0 Z" fill="#4ad06a" opacity=".8"/></g>`;
  s += `<g transform="translate(166 252) rotate(-8)"><ellipse rx="20" ry="5" fill="#1a1a1a"/><path d="M-12 -1 Q-12 -14 0 -14 Q12 -14 12 -1 Z" fill="#222"/><path d="M-12 -4 H12" stroke="#3a3a3a" stroke-width="2.4"/><path d="M-8 -12 Q0 -16 8 -12" stroke="#4a4a4a" stroke-width="1" fill="none"/></g>`;
  // un buisson roulant
  s += `<g transform="translate(26 260)" stroke="#8a6a3a" stroke-width=".7" fill="none">${Array.from({ length: 14 }, (_, k) => `<ellipse rx="${8 + (k % 3) * 2}" ry="${6 + (k % 4)}" transform="rotate(${k * 26})"/>`).join('')}</g>`;
  return card(p, 8303, s, { grain: 0.14 });
}

/* ───────────── La bande en chemise blanche, gobelets levés, devant la palissade (d'après une photo) ───────────── */
export function SOIREE(p) {
  const r = rng(8404), G = gens(p);
  let s = `<defs>${lin(p, 'bg', ['#0a0c08', '#14180e'])}${lin(p, 'wood', ['#c8844a', '#9a5a2a'])}${rad(p, 'flash', ['#fff4dc@.55', '#fff4dc@0'], '50%', '55%', '60%')}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  s += Array.from({ length: 40 }, () => `<path d="M${f(bt(r, 0, 200))} ${f(bt(r, 0, 40))} q${f(bt(r, -8, 8))} -10 ${f(bt(r, -4, 10))} -14" stroke="${pick(r, ['#2a3a1a', '#3a4a22', '#1e2a12'])}" stroke-width="${f(bt(r, 2, 5))}" fill="none"/>`).join('');
  s += `<rect y="34" width="200" height="246" fill="url(#${p}wood)"/>${Array.from({ length: 14 }, (_, k) => `<path d="M0 ${34 + k * 18} H200" stroke="#5a3010" stroke-width="1.6"/><path d="M0 ${42 + k * 18} H200" stroke="#e0a066" stroke-width=".5" opacity=".4"/>`).join('')}${Array.from({ length: 10 }, () => `<ellipse cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 40, 270))}" rx="2" ry="1.2" fill="#6a3a14"/>`).join('')}<path d="M160 34 V280" stroke="#e0a066" stroke-width="3" opacity=".5"/>`;
  s += `<rect width="200" height="280" fill="url(#${p}flash)"/><path d="M0 262 H200 V280 H0 Z" fill="#3a1e0a"/>`;
  const cup = (x, y) => `<path d="M${x - 3.4} ${y - 5} L${x - 2.6} ${y + 4} H${x + 2.6} L${x + 3.4} ${y - 5} Z" fill="#f4f0e8" stroke="#b8b0a0" stroke-width=".4"/>`;
  // le rang du fond
  const back = [
    { x: 30, hair: '#3a2418', style: 'court', top: '#1e2a5a', kind: 'costume', beard: 'courte', glasses: 'clair', armL: 'hold', armR: 'down' },
    { x: 62, hair: '#6a4a2a', style: 'meche', top: '#f4f4f4', kind: 'tee', armL: 'down', armR: 'hold', mouth: 'grin' },
    { x: 100, hair: '#2a1a10', style: 'boucles', top: '#f4f4f4', kind: 'tee', armL: 'face', armR: 'down' },
    { x: 140, hair: '#4a3020', style: 'court', top: '#4a4e54', kind: 'costume', glasses: 'clair', beard: 'moustache', armL: 'down', armR: 'hold' },
    { x: 172, hair: '#2a1a10', style: 'mi-long', top: '#1a1a1e', kind: 'sweat', beard: 'courte', mouth: 'smile', armL: 'down', armR: 'hold' },
  ];
  back.forEach((o, i) => { s += G.person({ y: 104, k: 0.46, skin: pick(r, ['#f0c8a8', '#e8b890', '#f2d0b4']), eyes: '#3a2a1a', pants: true, bottoms: '#1a1a20', shoes: '#141414', legs: 'stand', shadow: false, ...o }); });
  s += cup(22, 150) + cup(87, 148) + cup(100, 104) + cup(156, 146) + cup(188, 150);
  // le rang de devant : nœud papillon et poing sur le cœur, sweat noir et pantalon blanc
  s += G.person({ x: 76, y: 128, k: 0.5, skin: '#e8b890', hair: '#1a100a', style: 'court', beard: 'barbe', brows: 'frown', top: '#141418', kind: 'costume', tie: 'noeud', armL: 'chest', armR: 'hold', pants: true, bottoms: '#141418', shoes: '#101010', legs: 'stand' });
  s += `<path d="M70 156 l6 3 l6 -3 l-6 -2 Z" fill="#000"/>` + cup(62, 196);
  s += G.person({ x: 116, y: 130, k: 0.5, skin: '#f2d0b4', hair: '#4a3020', style: 'long', mouth: 'smile', top: '#121216', kind: 'zip', armL: 'down', armR: 'down', pants: true, bottoms: '#f2f0ea', shoes: '#eaeaea', legs: 'stand' });
  s += `<rect x="115" y="168" width="2" height="8" fill="#ff6a1a"/>`;
  return card(p, 8404, s + G.defs(), { grain: 0.2 });
}

/* ───────────── Le petit jongleur au city stade (d'après une photo) ───────────── */
export function JONGLE(p) {
  const r = rng(8505), G = gens(p);
  let s = `<defs>${lin(p, 'bg', ['#8ac8f0', '#c8e8f8'])}${lin(p, 'sol', ['#c8c4b8', '#a8a498'])}${rad(p, 'ball', ['#ffd04a', '#e84a2a', '#8a1a0a'], '35%', '30%', '75%')}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  s += Array.from({ length: 50 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 0, 130))}" r="${f(bt(r, 6, 18))}" fill="${pick(r, ['#5a8a2a', '#7aa83a', '#3a6a1a', '#a8c84a'])}" opacity=".85"/>`).join('');
  s += `<g stroke="#2a6a4a" stroke-width=".5" opacity=".6">${Array.from({ length: 30 }, (_, k) => `<path d="M${k * 7} 0 L${k * 7 + 60} 140 M${k * 7} 0 L${k * 7 - 60} 140"/>`).join('')}</g><path d="M40 0 L48 140 M120 0 L114 140" stroke="#1e5a3a" stroke-width="2"/>`;
  s += `<path d="M0 140 H200 V280 H0 Z" fill="url(#${p}sol)"/><rect x="0" y="120" width="200" height="40" fill="none"/><g stroke="#4a9a6a" stroke-width="1">${Array.from({ length: 34 }, (_, k) => `<path d="M${k * 6} 118 V160"/>`).join('')}<path d="M0 118 H200 M0 132 H200 M0 146 H200 M0 160 H200"/></g><path d="M0 116 H200" stroke="#2a5a8a" stroke-width="3"/><path d="M150 116 V164" stroke="#1e5a3a" stroke-width="4"/><path d="M0 0 V260 L14 250 V0 Z" fill="#3a8a5a" opacity=".85"/>`;
  // les ombres des feuilles sur le sol
  s += Array.from({ length: 24 }, () => `<ellipse cx="${f(bt(r, 60, 200))}" cy="${f(bt(r, 170, 280))}" rx="${f(bt(r, 4, 14))}" ry="${f(bt(r, 2, 6))}" fill="#5a564a" opacity=".35"/>`).join('');
  s += G.person({ x: 96, y: 112, k: 0.6, skin: '#e8b890', hair: '#6a4422', style: 'meche', mouth: 'neutral', brows: 'frown', top: '#5a6a8a', kind: 'tee', armL: 'down', armR: 'hip', pants: false, bottoms: '#7aa0c8', shoes: '#3a9aa8', legs: 'stand' });
  s += `<text x="96" y="150" text-anchor="middle" font-family="Arial Black,Arial" font-size="5" fill="#e8e8f0" opacity=".8">VELO</text>`;
  s += `<g transform="translate(120 194)"><circle r="11" fill="url(#${p}ball)"/><path d="M-4 -4 L3 -6 L6 1 L0 6 L-6 2 Z" fill="#c81a1a" opacity=".7"/><path d="M-8 -6 Q-2 -12 6 -9" stroke="#fff" stroke-width="2" fill="none" opacity=".5"/></g>`;
  s += `<ellipse cx="150" cy="262" rx="14" ry="8" fill="#4a463a" opacity=".55"/>`;
  return card(p, 8505, s + G.defs(), { grain: 0.12 });
}

/* ───────────── Premier dans la file du snack (d'après une story) ───────────── */
export function SNACK(p) {
  const r = rng(8606), G = gens(p);
  let s = `<defs>${lin(p, 'bg', ['#2a2a30', '#5a5a62'])}${lin(p, 'sol', ['#c8a878', '#a88858'])}${lin(p, 'scr', ['#f2a03a', '#e8701a'])}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  s += `<rect y="0" width="200" height="22" fill="#1a1a1e"/>${[30, 90, 150].map((x) => `<rect x="${x}" y="6" width="40" height="5" fill="#fffbe8"/>`).join('')}<rect x="96" y="40" width="80" height="70" fill="#d8e8f4" opacity=".7"/><path d="M136 40 V110" stroke="#2a2a30" stroke-width="2"/><path d="M0 110 L200 120 V280 H0 Z" fill="url(#${p}sol)"/>`;
  // le frigo à boissons rouge, à gauche
  s += `<rect x="0" y="40" width="34" height="200" fill="#c81a1a"/><rect x="6" y="50" width="22" height="170" fill="#8ab0c8" opacity=".5"/>${[70, 100, 130, 160, 190].map((y) => `<path d="M6 ${y} H28" stroke="#5a5a62"/>`).join('')}`;
  // la file et les tabourets
  s += [[140, 80], [158, 82], [176, 86]].map(([x, y], k) => G.person({ x, y, k: 0.28, skin: '#e8b890', hair: pick(r, ['#2a1a10', '#4a3020']), style: 'court', top: pick(r, ['#2a2a30', '#e8c04a', '#3a4a6a']), kind: 'tee', armL: 'down', armR: 'down', pants: true, bottoms: '#1a1a20', legs: 'stand', shadow: false })).join('');
  s += [[150, 196], [182, 206]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="4" fill="#2a8a8a"/><path d="M${x} ${y} V${y + 50}" stroke="#c8a040" stroke-width="2"/>`).join('');
  // le gars, frange blonde, polo kaki, téléphone brandi
  s += G.person({ x: 92, y: 100, k: 0.74, skin: '#f0c8a8', hair: '#c8a060', style: 'mi-long', mouth: 'smile', eyes: '#3a5a7a', top: '#6a6a5a', kind: 'tee', armL: 'down', armR: 'up', pants: true, bottoms: '#2a2a30', legs: 'none', shadow: false });
  s += `<g transform="translate(118 80) scale(.7)"><rect x="-10" y="-20" width="20" height="38" rx="3" fill="#1a1a1e"/><rect x="-8" y="-17" width="16" height="31" fill="url(#${p}scr)"/>${[-12, -6, 0, 6].map((y) => `<rect x="-6" y="${y}" width="12" height="3" fill="#c81a1a"/>`).join('')}<rect x="-6" y="-16" width="12" height="4" fill="#4cc9f0"/></g>`;
  // la caisse au premier plan
  s += `<path d="M90 214 L196 206 L200 260 L96 270 Z" fill="#1a1a1e"/><path d="M98 218 L190 212 L193 254 L102 262 Z" fill="#3a6ac8"/>${Array.from({ length: 9 }, (_, k) => `<rect x="${110 + (k % 3) * 26}" y="${222 + Math.floor(k / 3) * 12}" width="22" height="9" fill="#f2a03a"/>`).join('')}`;
  // le bandeau façon story
  s += `<rect x="0" y="172" width="200" height="16" fill="#e8301a"/><text x="100" y="184" text-anchor="middle" font-family="Courier New,monospace" font-weight="700" font-size="10" fill="#fff">1er sur les 100</text><rect x="20" y="190" width="160" height="16" fill="#e8301a"/><text x="100" y="202" text-anchor="middle" font-family="Courier New,monospace" font-weight="700" font-size="10" fill="#fff">c'est parti les amis</text>`;
  return card(p, 8606, s + G.defs(), { grain: 0.12 });
}

/* ───────────── Le paresseux à casquette (d'après une photo) ───────────── */
export function PARESSEUX(p) {
  const r = rng(8707);
  let s = `<defs>${lin(p, 'bg', ['#1a3a1a', '#3a6a2a', '#1e3a14'])}${rad(p, 'fur', ['#c8b088', '#9a8060', '#5a4a34'], '45%', '40%', '70%')}${rad(p, 'face', ['#f0e4c8', '#d8c8a0'], '50%', '40%', '60%')}${lin(p, 'cap', ['#8a8e96', '#5a5e66'])}${lin(p, 'leaf', ['#5aa83a', '#2a6a1a'])}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  s += Array.from({ length: 30 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 0, 280))}" r="${f(bt(r, 8, 24))}" fill="${pick(r, ['#4a8a2a', '#2a5a1a', '#6aa83a'])}" opacity=".35" filter="url(#${p}b2)"/>`).join('');
  // les bras qui s'étirent sur la branche
  s += `<path d="M-10 120 Q50 100 100 128 Q150 100 210 116 V150 Q150 130 100 160 Q50 130 -10 152 Z" fill="url(#${p}fur)"/>${Array.from({ length: 60 }, () => { const x = bt(r, 0, 200), y = 128 + Math.sin(x / 30) * 4 + bt(r, -10, 10); return `<path d="M${f(x)} ${f(y)} q2 4 1 8" stroke="#5a4a34" stroke-width=".8" fill="none" opacity=".6"/>`; }).join('')}`;
  // la tête
  s += `<ellipse cx="100" cy="156" rx="46" ry="42" fill="url(#${p}fur)"/><ellipse cx="100" cy="164" rx="34" ry="28" fill="url(#${p}face)"/>`;
  s += `<path d="M66 156 Q74 144 88 152 Q86 164 74 166 Q66 164 66 156 Z M134 156 Q126 144 112 152 Q114 164 126 166 Q134 164 134 156 Z" fill="#3a2a1a"/><circle cx="80" cy="156" r="4.4" fill="#1a1008"/><circle cx="120" cy="156" r="4.4" fill="#1a1008"/><circle cx="81.4" cy="154.6" r="1.3" fill="#fff"/><circle cx="121.4" cy="154.6" r="1.3" fill="#fff"/>`;
  s += `<ellipse cx="100" cy="170" rx="9" ry="6.4" fill="#1a1008"/><ellipse cx="98" cy="168" rx="3" ry="1.6" fill="#5a4a3a"/><path d="M84 180 Q100 192 116 180" stroke="#3a2a1a" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  // la casquette grise à visière bleue, sans inscription
  s += `<path d="M58 132 Q56 90 100 88 Q144 90 142 132 Z" fill="url(#${p}cap)"/>${Array.from({ length: 50 }, () => `<circle cx="${f(bt(r, 64, 136))}" cy="${f(bt(r, 94, 128))}" r=".5" fill="#c8ccd4" opacity=".5"/>`).join('')}<path d="M100 88 V132 M78 92 Q74 110 74 132 M122 92 Q126 110 126 132" stroke="#4a4e56" stroke-width="1"/><circle cx="100" cy="89" r="3" fill="#1a2a6a"/><path d="M50 132 Q100 144 150 132 Q148 140 100 146 Q52 140 50 132 Z" fill="#1a2a6a"/><text x="100" y="124" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="26" fill="#1a2a6a" stroke="#fff" stroke-width=".6" letter-spacing="1">DP</text>`;
  // feuilles au premier plan
  s += Array.from({ length: 6 }, (_, k) => `<path d="M${k * 40 - 10} 280 Q${k * 40 + 10} 220 ${k * 40 + 30} 230 Q${k * 40 + 20} 260 ${k * 40 - 10} 280 Z" fill="url(#${p}leaf)"/><path d="M${k * 40 - 6} 276 Q${k * 40 + 12} 240 ${k * 40 + 28} 232" stroke="#8ad06a" stroke-width=".8" fill="none"/>`).join('');
  return card(p, 8707, s, { grain: 0.14 });
}

/* ───────────── Le tifo bleu et blanc sous le toit du stade (d'après une photo) ───────────── */
export function TIFO(p) {
  const r = rng(8808);
  let s = `<defs>${lin(p, 'bg', ['#0a0e1a', '#1a2438'])}${lin(p, 'pel', ['#3aa83a', '#2a8a2a'])}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  // le toit en vague et sa charpente éclairée
  s += `<path d="M-10 0 H210 V30 Q100 54 -10 30 Z" fill="#c8ccd4"/>${Array.from({ length: 16 }, (_, k) => `<path d="M${k * 13} 4 L${k * 13 + 6} ${32 + Math.sin(k / 2.5) * 6}" stroke="#8a8e96" stroke-width="1"/>`).join('')}${Array.from({ length: 12 }, (_, k) => `<circle cx="${10 + k * 17}" cy="${40 - Math.abs(k - 6) * 1.2}" r="2" fill="#fffbe0" filter="url(#${p}glow)"/>`).join('')}`;
  // la tribune en mosaïque : bleu, blanc, et une grande vague avec l'étoile
  for (let row = 0; row < 24; row++) for (let k = 0; k < 40; k++) { const x = k * 5, y = 48 + row * 5, wave = y > 70 + Math.sin(x / 22) * 18 && y < 100 + Math.sin(x / 22) * 18; const c = wave ? '#ffffff' : (k + row) % 7 < 4 ? '#2a7ad8' : '#e8f0ff'; s += `<rect x="${x}" y="${y}" width="4.6" height="4.6" fill="${c}" opacity="${f(bt(r, 0.75, 1))}"/>`; }
  s += `<path d="M160 58 l3.6 8 8.4 .8 -6.4 5.6 2 8.4 -7.6 -4.4 -7.6 4.4 2 -8.4 -6.4 -5.6 8.4 -.8 Z" fill="#f2c81a" filter="url(#${p}glow)"/>`;
  s += `<rect y="166" width="200" height="8" fill="#1a3a8a"/>${Array.from({ length: 10 }, (_, k) => `<rect x="${k * 20 + 2}" y="167.6" width="14" height="4.8" fill="#4cc9f0" opacity=".7"/>`).join('')}`;
  // la pelouse rayée et les joueurs alignés
  s += `<path d="M0 174 H200 V280 H0 Z" fill="url(#${p}pel)"/>${Array.from({ length: 8 }, (_, k) => `<path d="M${k * 28 - 20} 280 L${k * 26} 174 H${k * 26 + 13} L${k * 28 + 6} 280 Z" fill="#fff" opacity=".06"/>`).join('')}<ellipse cx="100" cy="226" rx="34" ry="10" fill="none" stroke="#fff" stroke-width="1" opacity=".8"/><path d="M0 226 H200" stroke="#fff" stroke-width="1" opacity=".8"/>`;
  s += Array.from({ length: 12 }, (_, k) => `<rect x="${78 + k * 4}" y="196" width="2.4" height="7" fill="${k % 2 ? '#fff' : '#1a1a2a'}"/>`).join('');
  // les drapeaux agités au premier plan
  s += `<path d="M-10 280 Q10 200 40 210 Q30 240 50 280 Z" fill="#4cc9f0" opacity=".85"/><path d="M-10 260 Q20 220 30 180 Q50 220 20 270 Z" fill="#fff" opacity=".5"/>`;
  return card(p, 8808, s, { grain: 0.14 });
}

/* ───────────── Les trois du port et leur bateau-pétanque (d'après une photo) ───────────── */
export function PORT(p) {
  const r = rng(8909), G = gens(p);
  let s = `<defs>${lin(p, 'sky', ['#3a8ad8', '#a8d4f4'])}${lin(p, 'sea', ['#2a5a8a', '#1a3a5a'])}${lin(p, 'quai', ['#c8b8a0', '#a8987e'])}${lin(p, 'sand', ['#f0e4c8', '#d8c8a8'])}${rad(p, 'boule', ['#ffffff', '#b8bec8', '#5a606a'], '35%', '30%', '75%')}</defs><rect width="200" height="280" fill="url(#${p}sky)"/>`;
  // la forêt de mâts et les voiliers
  s += Array.from({ length: 22 }, () => { const x = bt(r, 0, 200), h = bt(r, 50, 100); return `<path d="M${f(x)} ${f(110 - h)} V112" stroke="#e8ecf0" stroke-width=".9"/><path d="M${f(x)} ${f(112 - h)} L${f(x + 12)} 108" stroke="#8a9aa8" stroke-width=".3"/>`; }).join('');
  s += `<rect x="150" y="80" width="56" height="34" fill="#e8ecf0"/><path d="M168 40 V80 M168 44 H196 V60" stroke="#c8a83a" stroke-width="2" fill="none"/>`;
  s += `<path d="M0 108 H200 V160 H0 Z" fill="url(#${p}sea)"/>${Array.from({ length: 10 }, (_, k) => `<path d="M${k * 22 - 6} 112 l4 -6 H${k * 22 + 18} l-2 6 Z" fill="#f4f6f8"/>`).join('')}${Array.from({ length: 14 }, () => `<path d="M${f(bt(r, 0, 200))} ${f(bt(r, 120, 158))} h10" stroke="#8ac0e8" stroke-width=".6" opacity=".6"/>`).join('')}`;
  s += `<path d="M10 140 Q30 150 70 146 L74 132 H14 Z" fill="#f4f6f8"/><path d="M20 132 Q40 122 60 132" stroke="#c8c0b0" stroke-width="1.4" fill="#d8d0c0"/>`;
  s += `<path d="M0 158 H200 V280 H0 Z" fill="url(#${p}quai)"/>${Array.from({ length: 8 }, (_, k) => `<path d="M0 ${166 + k * 15} H200" stroke="#9a8a70" stroke-width=".6"/>`).join('')}`;
  // les trois copains, casquettes beiges, t-shirts blancs, shorts rayés, verres de bière
  const amis = [[62, '#8ab0c8', 'courte', 'clair'], [100, '#3a5aa8', null, null], [138, '#e8b0b8', 'courte', null]];
  amis.forEach(([x, sh, beard, gl], i) => { s += G.person({ x, y: 104, k: 0.48, skin: '#e8b890', hair: '#2a1a10', style: 'court', beard, glasses: gl, hat: 'casquette', hatCol: '#d8c4a0', mouth: i === 1 ? 'grin' : 'smile', top: '#f6f6f4', kind: 'tee', armL: i === 0 ? 'hold' : i === 2 ? 'down' : 'up', armR: i === 2 ? 'hold' : i === 0 ? 'shoulder' : 'down', pants: false, bottoms: sh, shoes: '#1a1a1a', legs: 'stand', shadow: false }); });
  s += [[48, 124], [152, 124]].map(([x, y]) => `<path d="M${x - 3} ${y - 4} L${x - 2.4} ${y + 4} H${x + 2.4} L${x + 3} ${y - 4} Z" fill="#e88a3a" opacity=".85" stroke="#fff" stroke-width=".4"/>`).join('');
  // la bannière en tissu au bout du bâton
  s += `<path d="M112 40 V150" stroke="#b8945a" stroke-width="2"/><path d="M104 20 Q100 6 112 4 Q124 6 122 22 Q126 34 118 44 Q108 46 104 38 Q100 30 104 20 Z" fill="#f4f2ec"/><path d="M104 30 Q112 34 120 30 M106 38 Q112 40 118 38" stroke="#a8845a" stroke-width="3" fill="none"/>`;
  // le bateau-pétanque de sable au premier plan, avec ses boules et le cochonnet
  s += `<path d="M4 206 L196 206 L200 280 H0 Z" fill="url(#${p}sand)" stroke="#f4f4f0" stroke-width="2"/>${Array.from({ length: 50 }, () => `<circle cx="${f(bt(r, 8, 192))}" cy="${f(bt(r, 210, 278))}" r=".6" fill="#b8a888"/>`).join('')}<path d="M64 212 H136 L130 246 H70 Z" fill="#f4f4f2" stroke="#c8c0b0"/><text x="88" y="224" font-family="Arial" font-size="8" fill="#2a7ad8">04</text><path d="M78 236 l8 -8 M120 236 l-8 -8" stroke="#6a6a72" stroke-width="3"/>`;
  s += [[40, 256, 8], [52, 262, 8], [120, 262, 8]].map(([x, y, rr]) => `<ellipse cx="${x + 2}" cy="${y + rr - 1}" rx="${rr}" ry="2" fill="#000" opacity=".25"/><circle cx="${x}" cy="${y}" r="${rr}" fill="url(#${p}boule)"/>`).join('') + `<circle cx="78" cy="262" r="2.6" fill="#e8301a"/>`;
  s += `<g transform="translate(176 236) rotate(30)"><path d="M0 -30 V20" stroke="#c8ccd4" stroke-width="2.4"/><path d="M-6 20 Q-8 40 0 46 Q8 40 6 20 Z" fill="#2a7ad8"/></g>`;
  return card(p, 8909, s + G.defs(), { grain: 0.12 });
}

/* ───────────── Trois cadres au mur : la corbeille de fruits, le bouquet, le chat ───────────── */
export function CADRES(p) {
  const r = rng(9010);
  let s = `<defs>${lin(p, 'bg', ['#efe4cc', '#d8c8a8'])}${lin(p, 'or', ['#f4d48a', '#b8862a', '#e8c06a'], 1, 1)}${rad(p, 'lamp', ['#fff6dc@.6', '#fff6dc@0'], '50%', '0%', '90%')}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  s += Array.from({ length: 12 }, (_, k) => `<path d="M${k * 18} 0 V230" stroke="#c8b896" stroke-width="5" opacity=".25"/>`).join('') + `<rect width="200" height="280" fill="url(#${p}lamp)"/><rect y="230" width="200" height="50" fill="#8a5a34"/><rect y="226" width="200" height="6" fill="#f4ecdc"/>`;
  const cadre = (x, y, w, h, inner) => `<g transform="translate(${x} ${y})"><path d="M${w / 2} -18 L0 0 M${w / 2} -18 L${w} 0" stroke="#6a5a4a" stroke-width=".6"/><circle cx="${w / 2}" cy="-18" r="1.4" fill="#6a5a4a"/><rect x="3" y="5" width="${w}" height="${h}" fill="#000" opacity=".2"/><rect width="${w}" height="${h}" fill="url(#${p}or)"/><rect x="6" y="6" width="${w - 12}" height="${h - 12}" fill="#fbf6ea"/><rect x="6" y="6" width="${w - 12}" height="${h - 12}" fill="none" stroke="#8a6a2a" stroke-width="1"/>${inner}</g>`;
  // la corbeille de fruits
  const fr = (id, a, b, c) => `<radialGradient id="${p}${id}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
  s += `<defs>${fr('pom', '#ff8a7a', '#d42a2a', '#7a0e10')}${fr('ora', '#ffd08a', '#f2901a', '#a8500a')}${fr('poi', '#e8f08a', '#a8c83a', '#5a7a1a')}${fr('rai', '#b88ad8', '#6a2a8a', '#2a0a3a')}${lin(p, 'ban', ['#fff08a', '#f2c81a', '#b8860a'])}${lin(p, 'osier', ['#d8a868', '#8a5a2a'])}</defs>`;
  const fruits = `<ellipse cx="34" cy="60" rx="24" ry="3" fill="#000" opacity=".15"/>`
    + `<path d="M28 34 Q38 18 52 28 Q46 26 38 32 Q34 36 30 38 Z" fill="url(#${p}ban)" stroke="#8a6a0a" stroke-width=".5"/><path d="M26 38 Q38 24 50 32" stroke="url(#${p}ban)" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M52 28 l2 -2" stroke="#4a3a0a" stroke-width="1.4"/>`
    + `<circle cx="22" cy="40" r="7.4" fill="url(#${p}pom)"/><path d="M22 33 q1 -3 3 -4" stroke="#5a3a1a" stroke-width="1"/><path d="M23 32 q4 -3 6 0 q-3 2 -6 0" fill="#4a9a2a"/>`
    + `<circle cx="36" cy="40" r="8" fill="url(#${p}ora)"/>${Array.from({ length: 8 }, (_, k) => `<circle cx="${f(32 + (k % 4) * 2.4)}" cy="${f(37 + Math.floor(k / 4) * 3)}" r=".35" fill="#c8601a"/>`).join('')}`
    + `<path d="M47 46 Q42 44 44 38 Q45 33 48 32 Q51 33 52 38 Q54 44 49 46 Z" fill="url(#${p}poi)"/><path d="M48 32 l1 -3" stroke="#5a3a1a" stroke-width=".9"/>`
    + `${[[26, 46], [29, 47], [32, 46], [27.5, 49.5], [30.5, 50], [29, 53]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.1" fill="url(#${p}rai)"/><circle cx="${a - 0.6}" cy="${b - 0.6}" r=".5" fill="#fff" opacity=".6"/>`).join('')}`
    + `<path d="M12 46 Q34 52 56 46 L52 60 Q34 64 16 60 Z" fill="url(#${p}osier)"/>${Array.from({ length: 4 }, (_, k) => `<path d="M${13 + k * 0.8} ${49 + k * 3} Q34 ${54 + k * 3} ${55 - k * 0.8} ${49 + k * 3}" stroke="#6a3a14" stroke-width=".7" fill="none"/>`).join('')}${Array.from({ length: 9 }, (_, k) => `<path d="M${16 + k * 4.4} 48 L${17 + k * 4.2} 61" stroke="#b8844a" stroke-width="1"/>`).join('')}<path d="M12 46 Q34 52 56 46" stroke="#6a3a14" stroke-width="1.6" fill="none"/>`;
  s += cadre(16, 40, 68, 74, fruits);
  // le bouquet de fleurs
  const fleurs = `<path d="M22 66 L20 50 H40 L38 66 Z" fill="#4a8ac8"/>${[[22, 30, '#e63946'], [32, 24, '#ffd166'], [42, 32, '#e86aa8'], [28, 38, '#f4f4f4'], [38, 40, '#8e5fa8']].map(([a, b, c]) => `<path d="M30 50 Q${(a + 30) / 2} ${b + 10} ${a} ${b}" stroke="#3a7a2a" stroke-width="1" fill="none"/>${[0, 72, 144, 216, 288].map((d) => `<ellipse cx="${a}" cy="${b - 3}" rx="2" ry="3.4" fill="${c}" transform="rotate(${d} ${a} ${b})"/>`).join('')}<circle cx="${a}" cy="${b}" r="1.6" fill="#f2b81a"/>`).join('')}`;
  s += cadre(112, 32, 60, 76, fleurs);
  // le chat
  s += `<defs>${rad(p, 'roux', ['#ffc88a', '#e8904a', '#a8541a'], '45%', '35%', '75%')}</defs>`;
  const chat = `<rect x="6" y="6" width="66" height="66" fill="#d8e4ec"/><rect x="6" y="56" width="66" height="16" fill="#c8a880"/>`
    + `<path d="M58 66 Q72 62 66 46 Q64 42 62 46 Q66 58 56 62 Z" fill="url(#${p}roux)"/>`
    + `<path d="M20 70 Q16 50 26 42 H52 Q62 50 58 70 Z" fill="url(#${p}roux)"/><path d="M30 46 Q39 60 48 46 Q48 64 39 70 Q30 64 30 46 Z" fill="#fbf4ea"/>`
    + `<ellipse cx="30" cy="69" rx="5" ry="2.6" fill="#fbf4ea"/><ellipse cx="48" cy="69" rx="5" ry="2.6" fill="#fbf4ea"/><path d="M28 69 v2 M30 69 v2 M46 69 v2 M48 69 v2" stroke="#c8a88a" stroke-width=".5"/>`
    + `<path d="M22 50 q4 2 8 0 M21 56 q4 2 8 0 M50 50 q4 2 8 0 M50 56 q4 2 7 0" stroke="#a8541a" stroke-width="1.2" fill="none"/>`
    + `<path d="M24 28 L22 12 L33 20 Z M54 28 L56 12 L45 20 Z" fill="url(#${p}roux)"/><path d="M25 24 L24 15 L31 21 Z M53 24 L54 15 L47 21 Z" fill="#f2a8b8"/>`
    + `<ellipse cx="39" cy="30" rx="17" ry="14" fill="url(#${p}roux)"/><path d="M33 18 l2 5 M39 16 v6 M45 18 l-2 5" stroke="#a8541a" stroke-width="1.2"/>`
    + `<path d="M30 36 Q39 44 48 36 Q46 30 39 31 Q32 30 30 36 Z" fill="#fbf4ea"/>`
    + `<ellipse cx="32" cy="28" rx="3.2" ry="3.6" fill="#7ab83a"/><ellipse cx="46" cy="28" rx="3.2" ry="3.6" fill="#7ab83a"/><ellipse cx="32" cy="28" rx="1" ry="3" fill="#000"/><ellipse cx="46" cy="28" rx="1" ry="3" fill="#000"/><circle cx="33" cy="26.6" r=".8" fill="#fff"/><circle cx="47" cy="26.6" r=".8" fill="#fff"/>`
    + `<path d="M37.4 33 h3.2 l-1.6 2 Z" fill="#e86a8a"/><path d="M39 35 v1.4 q-2 2 -4 .6 M39 36.4 q2 2 4 .6" stroke="#5a3a2a" stroke-width=".6" fill="none"/>`
    + `<path d="M30 35 h-12 M30 37 l-11 2 M48 35 h12 M48 37 l11 2" stroke="#fff" stroke-width=".5" opacity=".9"/>`;
  s += cadre(60, 142, 78, 78, chat);
  // la commode et la plante
  s += `<rect x="40" y="238" width="120" height="42" fill="#6a4224"/><path d="M40 238 H160" stroke="#8a5a34" stroke-width="3"/><circle cx="80" cy="258" r="2" fill="#c8a040"/><circle cx="120" cy="258" r="2" fill="#c8a040"/>`;
  return card(p, 9010, s, { grain: 0.14 });
}

/* ───────────── Le squelette qui danse, la main en L sur le front ───────────── */
export function SQUELETTE(p) {
  const r = rng(9111);
  let s = `<defs>${lin(p, 'bg', ['#1a0a2a', '#3a1a5a', '#0a0414'])}${rad(p, 'spot', ['#c8f0ff@.45', '#c8f0ff@0'], '50%', '30%', '70%')}</defs><rect width="200" height="280" fill="url(#${p}bg)"/><rect width="200" height="280" fill="url(#${p}spot)"/>`;
  s += `<path d="M0 220 H200 V280 H0 Z" fill="#14081e"/>${Array.from({ length: 6 }, (_, k) => Array.from({ length: 8 }, (_, j) => `<rect x="${j * 25}" y="${220 + k * 10}" width="25" height="10" fill="${pick(r, ['#ff3aa8', '#3ad8ff', '#ffe23a', '#8a3aff', '#14081e', '#14081e'])}" opacity=".35"/>`).join('')).join('')}`;
  s += Array.from({ length: 20 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 0, 200))}" r="${f(bt(r, 0.6, 1.8))}" fill="${pick(r, ['#ff3aa8', '#3ad8ff', '#ffe23a'])}" filter="url(#${p}glow)"/>`).join('');
  const os = '#f4f0e4', st = '#8a8270';
  const bone = (x1, y1, x2, y2, w = 4) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${st}" stroke-width="${w + 1.6}" stroke-linecap="round"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${os}" stroke-width="${w}" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="${w * 0.75}" fill="${os}" stroke="${st}" stroke-width=".6"/><circle cx="${x2}" cy="${y2}" r="${w * 0.75}" fill="${os}" stroke="${st}" stroke-width=".6"/>`;
  s += `<ellipse cx="100" cy="222" rx="40" ry="6" fill="#000" opacity=".5"/>`;
  // jambes : une genou levé, l'autre qui sautille
  s += bone(92, 150, 80, 186) + bone(80, 186, 84, 218) + `<path d="M78 218 h14 l2 4 h-18 Z" fill="${os}" stroke="${st}" stroke-width=".6"/>`;
  s += bone(108, 150, 132, 160) + bone(132, 160, 128, 194) + `<path d="M122 194 h14 l2 4 h-18 Z" fill="${os}" stroke="${st}" stroke-width=".6"/>`;
  // bassin, colonne, côtes
  s += `<path d="M88 146 Q100 140 112 146 L110 156 Q100 152 90 156 Z" fill="${os}" stroke="${st}" stroke-width=".8"/><path d="M100 144 V80" stroke="${st}" stroke-width="5"/>${Array.from({ length: 8 }, (_, k) => `<rect x="97" y="${82 + k * 8}" width="6" height="5" rx="1" fill="${os}"/>`).join('')}`;
  s += Array.from({ length: 5 }, (_, k) => `<path d="M100 ${88 + k * 8} Q${84 - k} ${86 + k * 8} ${86 + k * 2} ${96 + k * 8} M100 ${88 + k * 8} Q${116 + k} ${86 + k * 8} ${114 - k * 2} ${96 + k * 8}" stroke="${os}" stroke-width="2.6" fill="none"/>`).join('') + `<path d="M84 80 Q100 74 116 80" stroke="${os}" stroke-width="3.4" fill="none"/>`;
  // bras : un poing qui balance, l'autre main en L sur le front
  s += bone(84, 80, 66, 104) + bone(66, 104, 58, 82) + `<circle cx="57" cy="78" r="4" fill="${os}" stroke="${st}"/>`;
  s += bone(116, 80, 132, 58) + bone(132, 58, 112, 42, 3.4);
  // la tête de mort
  s += `<path d="M86 50 Q84 26 100 24 Q116 26 114 50 Q114 58 108 60 V66 H92 V60 Q86 58 86 50 Z" fill="${os}" stroke="${st}" stroke-width="1"/><ellipse cx="94" cy="46" rx="4.4" ry="5" fill="#14081e"/><ellipse cx="106" cy="46" rx="4.4" ry="5" fill="#14081e"/><circle cx="94" cy="46" r="1.2" fill="#3ad8ff" filter="url(#${p}glow)"/><circle cx="106" cy="46" r="1.2" fill="#3ad8ff" filter="url(#${p}glow)"/><path d="M98 56 L100 52 L102 56 Z" fill="#14081e"/><path d="M93 62 H107 M96 60 V66 M100 60 V66 M104 60 V66" stroke="#14081e" stroke-width=".8"/>`;
  // la main en L sur le front : pouce à l'horizontale, index tendu vers le haut, autres doigts repliés
  const ph = (pts, w) => pts.slice(1).map((q, k) => `<path d="M${pts[k].join(' ')} L${q.join(' ')}" stroke="${st}" stroke-width="${w + 1}" stroke-linecap="round"/><path d="M${pts[k].join(' ')} L${q.join(' ')}" stroke="${os}" stroke-width="${w}" stroke-linecap="round"/>`).join('') + pts.slice(1).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${w * 0.6}" fill="${os}"/>`).join('');
  s += `<path d="M104 44 L114 42 L114 34 L104 35 Z" fill="${os}" stroke="${st}" stroke-width=".8"/>`;
  s += ph([[104, 36], [103, 28], [102, 20], [101, 13]], 2.4);
  s += ph([[106, 43], [99, 43], [92, 43]], 2.6);
  s += ph([[108, 36], [107, 32], [110, 32]], 2) + ph([[111, 36], [110, 32], [113, 32]], 2) + ph([[113.6, 37], [113, 33.4], [115.4, 33.4]], 1.8);
  s += `<path d="M98 10 q3 -4 6 0 M88 44 q-4 -2 -4 -6" stroke="#ffe23a" stroke-width="1.2" fill="none" filter="url(#${p}glow)"/>`;
  // traits de mouvement
  s += `<path d="M44 110 q-8 -10 0 -20 M140 150 q10 4 12 14 M70 196 q-10 0 -14 8" stroke="#fff" stroke-width="1.4" fill="none" opacity=".6"/>`;
  return card(p, 9111, s, { grain: 0.12 });
}

/* ───────────── Le singe à la mâchoire carrée qui drague au bar, la dame s'en moque ───────────── */
export function SINGE_BAR(p) {
  const r = rng(9212), G = gens(p);
  let s = `<defs>${lin(p, 'bg', ['#2a1a2a', '#4a2a3a', '#1a0e14'])}${rad(p, 'neon', ['#ff5ab8@.5', '#ff5ab8@0'])}${rad(p, 'poil', ['#6a5040', '#3a2a20', '#1e140e'], '45%', '35%', '75%')}${rad(p, 'peau', ['#c8a088', '#9a7058', '#5a3a2a'], '45%', '35%', '75%')}${lin(p, 'biere', ['#ffd04a', '#e89a1a'])}${lin(p, 'comptoir', ['#6a3a1a', '#3a1e0a'])}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  // le bar : étagère de bouteilles, néon
  s += `<circle cx="150" cy="40" r="60" fill="url(#${p}neon)"/><path d="M128 30 q10 -14 20 0 q10 14 20 0" stroke="#ff5ab8" stroke-width="2.4" fill="none" filter="url(#${p}glow)"/>`;
  s += [64, 100].map((y) => `<rect x="0" y="${y}" width="200" height="3" fill="#8a5a34"/>${Array.from({ length: 14 }, (_, k) => `<rect x="${6 + k * 14}" y="${y - 22 + (k % 3) * 2}" width="7" height="${22 - (k % 3) * 2}" rx="2" fill="${pick(r, ['#3a6a3a', '#8a3a1a', '#c8a040', '#3a4a8a', '#d8d8e0'])}" opacity=".8"/>`).join('')}`).join('');
  // la dame, sur son téléphone, l'air totalement ailleurs
  s += G.person({ x: 150, y: 120, k: 0.56, skin: '#f0c8a8', hair: '#2a1a10', style: 'long', eyes: '#3a2a1a', mouth: 'neutral', brows: 'frown', tired: true, turn: 0.4, top: '#c81a4a', kind: 'tee', armL: 'chest', armR: 'chest', pants: true, bottoms: '#1a1a2a', shoes: '#141414', legs: 'stand', shadow: false });
  s += `<g transform="translate(150 158) rotate(-8)"><rect x="-6" y="-10" width="12" height="20" rx="2" fill="#141418"/><rect x="-5" y="-8.6" width="10" height="16" fill="#6ac8ff"/><path d="M-3 -5 h6 M-3 -2 h4 M-3 1 h6" stroke="#fff" stroke-width=".8"/></g><path d="M140 100 L160 100 L156 150 L144 150 Z" fill="#6ac8ff" opacity=".08"/>`;
  s += `<text x="174" y="104" font-family="Arial" font-size="9" fill="#fff" opacity=".85">…</text>`;
  // le singe : épaules massives, mâchoire bien carrée, bière à la main
  s += `<g transform="translate(66 140)">`;
  s += `<path d="M-24 76 L-28 124 H-12 L-8 80 M24 76 L28 124 H12 L8 80" fill="url(#${p}poil)"/><path d="M-30 120 h20 v6 h-22 Z M10 120 h20 l2 6 h-22 Z" fill="#3a2a20"/><ellipse cy="128" rx="40" ry="4" fill="#000" opacity=".3"/>`;
  s += `<path d="M-44 80 Q-50 30 -30 12 Q0 0 30 12 Q48 30 44 80 Z" fill="url(#${p}poil)"/>`;
  s += `<path d="M-36 20 Q-58 40 -52 70 L-40 72 Q-40 48 -28 34 Z" fill="url(#${p}poil)"/>`;
  s += `<path d="M28 24 Q46 30 54 14 L46 6 Q40 18 26 14 Z" fill="url(#${p}poil)"/><ellipse cx="52" cy="10" rx="7" ry="6" fill="url(#${p}peau)"/>`;
  s += `<g transform="translate(56 -6)"><rect x="-6" y="-12" width="12" height="22" rx="2" fill="url(#${p}biere)" opacity=".92"/><rect x="-6.6" y="-16" width="13.2" height="5" rx="2" fill="#fff8e8"/><path d="M6 -6 q6 0 6 6 q0 6 -6 6" stroke="#e8e8f0" stroke-width="2" fill="none"/><path d="M-3 -8 V6" stroke="#fff" stroke-width="1.2" opacity=".5"/></g>`;
  // la tête : crâne bas, arcades lourdes, énorme mâchoire carrée
  s += `<path d="M-22 -10 Q-24 -40 0 -42 Q24 -40 22 -10 Z" fill="url(#${p}poil)"/>`;
  s += `<path d="M-16 -26 Q0 -30 16 -26 L18 -14 H-18 Z" fill="url(#${p}peau)"/><path d="M-18 -26 Q0 -32 18 -26" stroke="#2a1a10" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  s += `<circle cx="-7" cy="-21" r="2.4" fill="#1a0e08"/><circle cx="7" cy="-21" r="2.4" fill="#1a0e08"/><circle cx="-6.2" cy="-21.8" r=".7" fill="#fff"/><circle cx="7.8" cy="-21.8" r=".7" fill="#fff"/>`;
  s += `<path d="M-20 -14 H20 Q22 2 18 10 Q14 15 0 15 Q-14 15 -18 10 Q-22 2 -20 -14 Z" fill="url(#${p}peau)"/><path d="M-14 11 Q0 14 14 11" stroke="#5a3a2a" stroke-width=".8" opacity=".4" fill="none"/>`;
  s += `<ellipse cx="-4" cy="-10" rx="2" ry="1.4" fill="#2a1a10"/><ellipse cx="4" cy="-10" rx="2" ry="1.4" fill="#2a1a10"/>`;
  s += `<path d="M-14 0 Q0 8 14 0 Q0 4 -14 0 Z" fill="#2a0e0a"/><path d="M-10 1.4 H10" stroke="#f4f0e0" stroke-width="1.6"/>`;
  s += `<path d="M-22 -12 Q-27 -8 -23 -2 M22 -12 Q27 -8 23 -2" stroke="#9a7058" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
  // la bulle de drague
  s += `<path d="M76 62 Q76 44 104 44 Q132 44 132 62 Q132 80 104 80 L92 80 L84 90 L86 78 Q76 74 76 62 Z" fill="#fff"/><text x="104" y="60" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="8" fill="#2a1a2a">Tu viens</text><text x="104" y="71" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="8" fill="#2a1a2a">souvent ici ?</text>`;
  // le sol et la table haute entre eux deux
  s += `<path d="M-10 268 H210 V290 H-10 Z" fill="#1a0e14"/><path d="M-10 268 H210" stroke="#4a2a3a" stroke-width="2"/><ellipse cx="116" cy="206" rx="22" ry="5" fill="url(#${p}comptoir)"/><path d="M116 210 V266" stroke="#2a1a0a" stroke-width="4"/><ellipse cx="116" cy="267" rx="12" ry="3" fill="#2a1a0a"/><g transform="translate(124 202)"><path d="M-5 -16 L-4 0 H4 L5 -16 Z" fill="#ff5ab8" opacity=".7"/><path d="M0 -16 V-26" stroke="#fff" stroke-width=".8"/><circle cy="-10" r="1.6" fill="#3ad06a"/></g>`;
  return card(p, 9212, s + G.defs(), { grain: 0.16 });
}

/* ───────────── Le billard : la queue, la bille blanche, le coup qui part ───────────── */
export function BILLARD(p) {
  const r = rng(9313);
  let s = `<defs>${lin(p, 'bg', ['#140c08', '#2a1a10'])}${rad(p, 'lamp', ['#fff4c8@.55', '#fff4c8@0'], '50%', '35%', '65%')}${rad(p, 'tapis', ['#2aa85a', '#1a7a3a', '#0e4a22'], '50%', '45%', '75%')}${lin(p, 'bois', ['#8a4a1e', '#4a220a'])}${lin(p, 'queue', ['#f4e0b0', '#c8945a', '#2a1a10'], 1, 0)}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  // la lampe au-dessus
  s += `<path d="M100 0 V24" stroke="#3a3a3a" stroke-width="1.4"/><path d="M70 40 Q100 18 130 40 Z" fill="#1a5a2a"/><path d="M70 40 H130" stroke="#c8a040" stroke-width="1.6"/><ellipse cx="100" cy="41" rx="18" ry="2" fill="#fff8d8" filter="url(#${p}glow)"/>`;
  // la table en perspective
  s += `<path d="M24 92 H176 L198 250 H2 Z" fill="url(#${p}bois)"/><path d="M34 100 H166 L184 240 H16 Z" fill="url(#${p}tapis)"/><rect width="200" height="280" fill="url(#${p}lamp)"/>`;
  s += [[34, 100], [166, 100], [184, 240], [16, 240], [25, 170], [175, 170]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="4" fill="#050302"/>`).join('');
  s += `<path d="M40 216 H160" stroke="#fff" stroke-width=".5" opacity=".3"/><circle cx="100" cy="216" r="1.2" fill="#fff" opacity=".5"/>${[60, 80, 120, 140].map((x) => `<circle cx="${x}" cy="97" r="1" fill="#f4e0b0"/>`).join('')}`;
  // le triangle de billes
  const bille = (x, y, c, n, R = 6.4) => `<g transform="translate(${f(x)} ${f(y)})"><ellipse cy="${R * 0.8}" rx="${R}" ry="${R * 0.35}" fill="#000" opacity=".35"/><circle r="${R}" fill="${c}"/>${n ? `<circle r="${R * 0.48}" fill="#fff"/><text y="${R * 0.25}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="${R * 0.7}" fill="#111">${n}</text>` : ''}<circle cx="${-R * 0.35}" cy="${-R * 0.4}" r="${R * 0.3}" fill="#fff" opacity=".7"/></g>`;
  const cols = ['#f2c81a', '#1a4ac8', '#d42a2a', '#6a2a8a', '#f2721a', '#1a8a3a', '#8a1a1a', '#111', '#f2c81a', '#1a4ac8', '#d42a2a', '#6a2a8a', '#f2721a', '#1a8a3a', '#8a1a1a'];
  // partie en cours : il ne reste que quelques billes, la noire attend près d'une poche
  s += [[56, 128, cols[0], 1], [142, 118, cols[2], 3], [128, 196, cols[5], 6], [40, 200, cols[9], 10], [150, 160, cols[11], 12], [84, 108, cols[7], 8]].map(([x, y, c, k]) => bille(x, y, c, k, 6)).join('');
  // la blanche, la ligne de visée vers la 12 qui file vers la poche du milieu, et la queue
  s += `${bille(110, 188, '#f8f6ee', 0, 6.6)}`;
  s += `<path d="M98 202 L40 286" stroke="#000" stroke-width="8" opacity=".25"/><path d="M104 196 L36 284" stroke="url(#${p}queue)" stroke-width="5" stroke-linecap="round"/><path d="M104 196 L102 199" stroke="#3a6ac8" stroke-width="5"/>`;
  s += `<path d="M32 248 Q48 238 62 246 L56 262 Q44 258 34 264 Z" fill="#e8b890"/><path d="M40 246 Q44 240 50 244" stroke="#c8906a" stroke-width="1" fill="none"/>`;
  s += `<g transform="translate(176 262) rotate(-20)"><rect x="-6" y="-4" width="12" height="8" fill="#3a6ac8"/><path d="M-6 -4 L-4 -7 H4 L6 -4" fill="#5a8ae8"/></g>`;
  s += Array.from({ length: 6 }, () => `<circle cx="${f(bt(r, 90, 110))}" cy="${f(bt(r, 160, 210))}" r=".6" fill="#fff" opacity=".4"/>`).join('');
  return card(p, 9313, s, { grain: 0.12 });
}

/* ───────────── Le garçon à la coupe au bol vert sombre, tunique blanche, fond rouge (d'après une image) ───────────── */
export function BOL(p) {
  const r = rng(9414);
  let s = `<defs>${lin(p, 'bg', ['#5a1410', '#8a2a1a', '#3a0a08'], 1, 1)}${rad(p, 'peau', ['#fbe8d8', '#f0d0b8', '#c89a80'], '45%', '35%', '75%')}${lin(p, 'cheveux', ['#3a4a3a', '#1e2a22', '#141a16'])}${lin(p, 'tun', ['#fbfaf4', '#d8d8d0'])}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  s += Array.from({ length: 10 }, (_, k) => `<path d="M${k * 22} 0 V280" stroke="#2a0806" stroke-width="2" opacity=".3"/>`).join('') + `<path d="M0 60 H200" stroke="#c8a040" stroke-width="3" opacity=".4"/><rect x="140" y="20" width="50" height="90" fill="#2a0806" opacity=".35"/>`;
  // la tunique blanche à liseré bleu
  s += `<path d="M20 290 Q24 220 60 200 Q100 186 140 200 Q176 220 180 290 Z" fill="url(#${p}tun)"/><path d="M76 196 L100 240 L124 196" stroke="#2a4a9a" stroke-width="5" fill="none"/><path d="M80 196 L100 232 L120 196" fill="url(#${p}tun)"/><path d="M60 220 Q64 250 58 290 M140 220 Q136 250 142 290" stroke="#c8c8c0" stroke-width="1.4" fill="none"/>`;
  // le cou et le visage, de trois quarts, regard en coin
  s += `<path d="M88 168 V202 Q100 208 112 202 V168 Z" fill="#e8c4a8"/><path d="M68 112 Q66 70 100 66 Q134 70 132 112 Q132 150 112 170 Q100 178 88 170 Q68 150 68 112 Z" fill="url(#${p}peau)"/>`;
  s += `<path d="M78 122 Q86 116 96 120 M108 120 Q116 114 124 120" stroke="#2a2a22" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M80 130 Q88 125 96 130 Q88 134 80 130 Z M106 130 Q114 125 122 130 Q114 134 106 130 Z" fill="#fff"/><circle cx="92" cy="130" r="3.4" fill="#3a5a3a"/><circle cx="118" cy="130" r="3.4" fill="#3a5a3a"/><circle cx="92" cy="130" r="1.6" fill="#0a0a0a"/><circle cx="118" cy="130" r="1.6" fill="#0a0a0a"/><circle cx="93" cy="129" r=".8" fill="#fff"/><circle cx="119" cy="129" r=".8" fill="#fff"/><path d="M80 129 Q88 123 96 129 M106 129 Q114 123 122 129" stroke="#2a2a22" stroke-width="1.6" fill="none"/>`;
  s += `<path d="M104 136 L106 148 L102 149" stroke="#c8906a" stroke-width="1" fill="none"/><path d="M94 160 Q101 158 108 160" stroke="#a8604a" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  // la coupe au bol, lisse et droite, frange au ras des sourcils
  s += `<path d="M62 168 L60 104 Q60 56 100 54 Q140 56 140 104 L138 168 L124 168 L124 110 Q100 116 76 110 L76 168 Z" fill="url(#${p}cheveux)"/>`;
  s += `<path d="M74 70 Q100 60 126 70" stroke="#5a6a5a" stroke-width="3" fill="none" opacity=".6"/>${Array.from({ length: 10 }, (_, k) => `<path d="M${70 + k * 6.6} 62 V${110 + (k % 2) * 2}" stroke="#0e140e" stroke-width=".6" opacity=".6"/>`).join('')}`;
  return card(p, 9414, s, { grain: 0.12 });
}

/* ───────────── Le catch : saut depuis la troisième corde, sur le ring ───────────── */
export function CATCH(p) {
  const r = rng(9515);
  let s = `<defs>${lin(p, 'bg', ['#0a0614', '#1e1030', '#0a0614'])}${rad(p, 'spot', ['#fff6dc@.5', '#fff6dc@0'], '50%', '20%', '80%')}${lin(p, 'tapis', ['#e8e4dc', '#b8b4ac'])}${lin(p, 'tablier', ['#c81a2a', '#6a0a14'])}${rad(p, 'peau', ['#f0b890', '#c88460', '#7a4a2e'], '40%', '30%', '75%')}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  // la foule, les flashs
  s += Array.from({ length: 70 }, () => { const x = bt(r, -4, 204), y = bt(r, 120, 170); return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(bt(r, 3, 5))}" fill="${pick(r, ['#1a1028', '#241634', '#140c20'])}"/>`; }).join('') + Array.from({ length: 18 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 116, 168))}" r="1.2" fill="#fff" filter="url(#${p}glow)"/>`).join('');
  s += [30, 100, 170].map((x) => `<path d="M${x} 0 L${x - 40} 200 H${x + 40} Z" fill="url(#${p}spot)" opacity=".5"/>`).join('');
  // le ring en perspective : tapis, tablier, poteaux et cordes
  s += `<path d="M10 176 H190 L200 236 H0 Z" fill="url(#${p}tapis)"/><path d="M0 236 H200 V280 H0 Z" fill="url(#${p}tablier)"/><path d="M0 236 H200" stroke="#3a0408" stroke-width="2"/><text x="100" y="262" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="16" fill="#fff" opacity=".9" letter-spacing="1">SUMMER CLASH</text>`;
  [[10, '#e8c81a'], [190, '#e8c81a']].forEach(([x, c]) => { s += `<rect x="${x - 4}" y="120" width="8" height="${x < 100 ? 116 : 116}" fill="#2a2a32"/><rect x="${x - 5}" y="120" width="10" height="6" fill="${c}"/>`; });
  [140, 156, 172].forEach((y, k) => { const c = ['#c81a2a', '#f4f4f4', '#1a4ac8'][k]; s += `<path d="M10 ${y} Q100 ${y + 6} 190 ${y}" stroke="${c}" stroke-width="2.6" fill="none"/>`; });
  // l'adversaire allongé au tapis
  s += `<g transform="translate(110 200)"><ellipse cy="10" rx="40" ry="5" fill="#000" opacity=".25"/><path d="M-36 4 Q-20 -6 10 -2 L36 2 L36 8 L10 8 Q-20 12 -36 10 Z" fill="url(#${p}peau)"/><path d="M-6 -3 H14 V8 H-6 Z" fill="#1a1a1a"/><circle cx="-38" cy="3" r="7" fill="url(#${p}peau)"/><path d="M-44 0 Q-38 -6 -32 -2" stroke="#3a2a1a" stroke-width="3" fill="none"/><path d="M36 2 L46 0 M36 8 L46 10" stroke="#1a1a1a" stroke-width="4" stroke-linecap="round"/><text x="-48" y="-10" font-family="Arial" font-size="8" fill="#fff">✶</text></g>`;
  // le catcheur masqué qui vole depuis la troisième corde
  s += `<g transform="translate(96 82) rotate(-18)">`;
  s += `<path d="M-30 -4 L-56 -20 M-30 4 L-54 18" stroke="url(#${p}peau)" stroke-width="9" stroke-linecap="round"/><circle cx="-58" cy="-21" r="5" fill="url(#${p}peau)"/><circle cx="-56" cy="19" r="5" fill="url(#${p}peau)"/>`;
  s += `<path d="M-30 -14 Q0 -20 22 -12 Q28 0 22 12 Q0 18 -30 14 Z" fill="url(#${p}peau)"/><path d="M-4 -12 Q2 0 -4 12 M-16 -14 Q-12 0 -16 14" stroke="#7a4a2e" stroke-width="1" opacity=".5" fill="none"/>`;
  s += `<path d="M18 -12 L34 -10 L34 12 L18 12 Z" fill="#1a7ad8"/><path d="M20 -11 L32 -9" stroke="#f2c81a" stroke-width="2"/>`;
  s += `<path d="M34 -8 L60 -16 M34 8 L62 4" stroke="url(#${p}peau)" stroke-width="9" stroke-linecap="round"/><path d="M58 -22 h10 l2 10 h-10 Z M60 -2 h10 l2 10 h-10 Z" fill="#f2c81a"/>`;
  s += `<circle cx="-40" cy="0" r="11" fill="#1a7ad8"/><path d="M-48 -4 Q-44 -8 -40 -4 Q-44 -2 -48 -4 Z M-32 -4 Q-36 -8 -40 -4 Q-36 -2 -32 -4 Z" fill="#fff"/><path d="M-40 -11 V11 M-51 0 Q-40 6 -29 0" stroke="#f2c81a" stroke-width="1.4" fill="none"/><path d="M-44 6 Q-40 8 -36 6" stroke="#c81a2a" stroke-width="1.6" fill="none"/>`;
  s += `</g><path d="M150 40 q14 6 20 20 M160 30 q14 8 18 24" stroke="#fff" stroke-width="1.4" fill="none" opacity=".5"/>`;
  return card(p, 9515, s, { grain: 0.14 });
}

/* ───────────── Les trois sosies masqués qui se pointent du doigt ───────────── */
export function TROIS_MASQUES(p) {
  const r = rng(9616);
  let s = `<defs>${lin(p, 'bg', ['#3a3e48', '#5a5e68'])}${lin(p, 'rouge', ['#e8302a', '#a81a1a'])}${lin(p, 'bleu', ['#2a4ac8', '#142a7a'])}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  // un entrepôt : poutres, caisses
  s += `<path d="M0 60 H200 M0 120 H200" stroke="#2a2e36" stroke-width="4"/>${[20, 80, 140].map((x) => `<path d="M${x} 0 V190" stroke="#2a2e36" stroke-width="3"/>`).join('')}<rect x="120" y="164" width="26" height="26" fill="#8a6a3a"/><path d="M120 164 L146 190 M146 164 L120 190" stroke="#5a4a2a" stroke-width="1.4"/>`;
  const heros = (x, y, k, flip, pt) => {
    let g = `<g transform="translate(${x} ${y}) scale(${flip * k} ${k})"><ellipse cy="118" rx="22" ry="4" fill="#000" opacity=".35"/>`;
    // jambes bleues, bottes rouges
    g += `<path d="M-10 52 L-14 112 H-4 L0 66 L4 112 H14 L10 52 Z" fill="url(#${p}bleu)"/><path d="M-15 96 H-3 V114 H-16 Z M3 96 H15 L16 114 H3 Z" fill="url(#${p}rouge)"/>`;
    // torse rouge, flancs bleus, toile
    g += `<path d="M-16 0 Q-20 30 -12 54 H12 Q20 30 16 0 Q0 -6 -16 0 Z" fill="url(#${p}rouge)"/><path d="M-16 0 Q-20 30 -12 54 L-8 54 Q-14 30 -12 4 Z M16 0 Q20 30 12 54 L8 54 Q14 30 12 4 Z" fill="url(#${p}bleu)"/>`;
    g += `<g stroke="#5a0a0a" stroke-width=".5" fill="none" opacity=".8"><path d="M0 0 V54 M-12 4 L12 40 M12 4 L-12 40"/><path d="M-8 10 Q0 14 8 10 M-10 22 Q0 26 10 22 M-10 34 Q0 38 10 34"/></g><path d="M-4 16 l4 -4 l4 4 l-4 6 Z" fill="#1a1a1a"/>`;
    // bras qui pointe
    g += `<path d="M14 4 L${pt ? 40 : 22} ${pt ? -2 : 30}" stroke="url(#${p}rouge)" stroke-width="7" stroke-linecap="round"/>${pt ? `<path d="M40 -2 L52 -4" stroke="#a81a1a" stroke-width="2.6" stroke-linecap="round"/><circle cx="40" cy="-1" r="4" fill="#c81a1a"/>` : ''}<path d="M-14 4 L-20 30" stroke="url(#${p}rouge)" stroke-width="7" stroke-linecap="round"/>`;
    // la tête masquée, grands yeux blancs
    g += `<path d="M-11 -10 Q-12 -32 0 -32 Q12 -32 11 -10 Q10 0 0 1 Q-10 0 -11 -10 Z" fill="url(#${p}rouge)"/><g stroke="#5a0a0a" stroke-width=".4" fill="none"><path d="M0 -32 V1 M-11 -16 H11 M-10 -24 Q0 -20 10 -24 M-10 -8 Q0 -4 10 -8"/></g>`;
    g += `<path d="M-9 -20 Q-4 -24 -1 -16 Q-6 -14 -9 -20 Z M9 -20 Q4 -24 1 -16 Q6 -14 9 -20 Z" fill="#fff" stroke="#1a1a1a" stroke-width="1"/></g>`;
    return g;
  };
  // sol en perspective : lignes qui fuient vers le fond
  s += `<path d="M0 190 H200 V280 H0 Z" fill="#26282e"/>${[-120, -60, 0, 60, 120, 180, 240, 300].map((x) => `<path d="M100 150 L${x} 280" stroke="#3a3c44" stroke-width="1"/>`).join('')}${[200, 218, 242, 274].map((y) => `<path d="M0 ${y} H200" stroke="#3a3c44" stroke-width="1"/>`).join('')}`;
  // celui du fond, plus petit ; les deux du devant, plus grands et plus bas
  s += heros(100, 108, 0.72, 1, true) + heros(36, 112, 1.3, 1, true) + heros(164, 112, 1.3, -1, true);
  return card(p, 9616, s, { grain: 0.14 });
}

/* ───────────── L'immeuble la nuit : des fenêtres allumées, d'autres éteintes ───────────── */
export function IMMEUBLE(p) {
  const r = rng(9717);
  let s = `<defs>${lin(p, 'bg', ['#0a0e24', '#1a2244', '#2a2a4a'])}${lin(p, 'facade', ['#3a3a4a', '#24242e'])}${lin(p, 'chaud', ['#ffe8a8', '#f2b84a'])}${lin(p, 'tele', ['#a8d8ff', '#4a8ad8'])}</defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  s += Array.from({ length: 40 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 0, 60))}" r="${f(bt(r, 0.3, 0.9))}" fill="#fff" opacity="${f(bt(r, 0.3, 0.9))}"/>`).join('') + `<circle cx="164" cy="26" r="10" fill="#f4f0dc"/><circle cx="168" cy="23" r="9" fill="#1a2244"/>`;
  // l'immeuble et ses voisins
  s += `<rect x="0" y="120" width="26" height="160" fill="#14141c"/><rect x="176" y="100" width="24" height="180" fill="#14141c"/>`;
  s += `<rect x="30" y="40" width="140" height="240" fill="url(#${p}facade)"/><rect x="26" y="34" width="148" height="8" fill="#4a4a5a"/><rect x="90" y="20" width="20" height="14" fill="#2a2a34"/>`;
  for (let row = 0; row < 10; row++) for (let k = 0; k < 6; k++) {
    const x = 40 + k * 21.6, y = 52 + row * 19.6, v = r();
    const fill = v < 0.38 ? `url(#${p}chaud)` : v < 0.46 ? `url(#${p}tele)` : '#14161e';
    s += `<rect x="${f(x)}" y="${f(y)}" width="14" height="12" fill="${fill}"/>`;
    if (v < 0.46) s += `<rect x="${f(x - 2)}" y="${f(y - 2)}" width="18" height="16" fill="${v < 0.38 ? '#ffd87a' : '#7ab8ff'}" opacity=".12"/>`;
    if (v < 0.38 && r() < 0.3) s += `<path d="M${f(x + 4)} ${f(y + 12)} v-5 q2 -3 4 0 v5" fill="#5a3a1a" opacity=".6"/>`;
    if (v >= 0.46 && r() < 0.2) s += `<rect x="${f(x)}" y="${f(y)}" width="7" height="12" fill="#2a2a36"/>`;
    s += `<rect x="${f(x - 1)}" y="${f(y + 12)}" width="16" height="1.6" fill="#4a4a5a"/>`;
  }
  // la porte d'entrée et le trottoir
  s += `<rect x="82" y="250" width="36" height="24" fill="#2a2a34"/><rect x="86" y="254" width="28" height="20" fill="#ffe0a0"/><path d="M100 254 V274" stroke="#3a3a4a" stroke-width="1.6"/><rect x="80" y="246" width="40" height="5" fill="#4a4a5a"/><rect x="0" y="274" width="200" height="6" fill="#2a2a34"/><path d="M12 274 V236" stroke="#3a3a44" stroke-width="2"/><circle cx="12" cy="234" r="4" fill="#ffe8a8" filter="url(#${p}glow)"/>`;
  return card(p, 9717, s, { grain: 0.14 });
}

export const DEMANDES = { COEUR_MAIN, TROIS_POMMES, PIEDS_PLAT, PETANQUE, HALLOWEEN, BILLES, COSTUME, MUR_JAUNE, POSTE, VILLAGE, MAIRIE, ARENE, EVASION, DESERT_LABO, SOIREE, JONGLE, SNACK, PARESSEUX, TIFO, PORT, CADRES, SQUELETTE, SINGE_BAR, BILLARD, BOL, CATCH, TROIS_MASQUES, IMMEUBLE };
