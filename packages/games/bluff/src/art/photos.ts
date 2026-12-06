// @ts-nocheck
/**
 * Cartes « illustration » inspirées de photos envoyées par le propriétaire du site : un garçon
 * dans le vent face à un oiseau d'or, un homme fatigué en bonnet au comptoir, deux équipes de
 * foot à cinq (maillots blancs à damier, maillots violets), une bande d'amis dans un salon,
 * une nuit masquée et un tournoi d'échecs perdu contre un enfant.
 * Évocations libres : pas de visage reproduit, pas de logo, pas de nom.
 */
import { f, rng, bt, card, pick, lerpHex } from './kit';
import { gens } from './gens';

const lin = (p, id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${p}${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c, k) => { const [col, op = 1] = c.split('@'); return `<stop offset="${f(k / (stops.length - 1))}" stop-color="${col}" stop-opacity="${op}"/>`; }).join('')}</linearGradient>`;
const cloud = (x, y, w, op = 0.95, col = '#ffffff') => `<g opacity="${op}">${[[0, 0, 1], [-0.32, 0.12, 0.7], [0.34, 0.1, 0.74], [0.12, -0.18, 0.66], [-0.14, -0.1, 0.6]].map(([dx, dy, k]) => `<ellipse cx="${f(x + dx * w)}" cy="${f(y + dy * w)}" rx="${f(w * 0.42 * k)}" ry="${f(w * 0.26 * k)}" fill="${col}"/>`).join('')}<ellipse cx="${f(x)}" cy="${f(y + w * 0.16)}" rx="${f(w * 0.5)}" ry="${f(w * 0.08)}" fill="#c9d6e6" opacity=".55"/></g>`;
const pine = (x, y, h, col = '#24452a') => `<g fill="${col}"><path d="M${f(x)} ${f(y)} V${f(y - h * 0.4)}" stroke="#3a2a1a" stroke-width="${f(h * 0.05)}"/>${[0, 1, 2].map((k) => `<ellipse cx="${f(x + (k - 1) * h * 0.18)}" cy="${f(y - h * (0.6 + k * 0.1))}" rx="${f(h * 0.3)}" ry="${f(h * 0.2)}"/>`).join('')}<ellipse cx="${f(x)}" cy="${f(y - h * 0.86)}" rx="${f(h * 0.26)}" ry="${f(h * 0.16)}"/></g>`;
const turf = (p, y, top, bot) => `<rect y="${y}" width="200" height="${290 - y}" fill="url(#${p}turf)"/>${Array.from({ length: 7 }, (_, k) => `<path d="M${-40 + k * 50} 290 L${60 + k * 22} ${y}" stroke="#fff" stroke-width="${12 + k}" opacity=".035"/>`).join('')}<defs>${lin(p, 'turf', [top, bot])}</defs>`;

/* ───────────── Le garçon dans le vent et l'oiseau d'or ───────────── */
export function CONDOR(p) {
  const r = rng(5101), G = gens(p);
  let s = `<defs>${lin(p, 'sk', ['#3f78c0', '#7fb2de', '#cfe2ee'])}${lin(p, 'gold', ['#fff4b8', '#e6b43a', '#8a5a10'], 1, 1)}${lin(p, 'st', ['#d9b25a', '#9a7a3a'])}</defs><rect width="200" height="280" fill="url(#${p}sk)"/>`;
  s += `<g filter="url(#${p}b2)">${cloud(40, 60, 90, 0.9)}${cloud(150, 92, 70, 0.8)}${cloud(80, 128, 110, 0.6, '#eef3f8')}</g>`;
  // montagnes au loin et cité d'or
  s += `<path d="M-10 176 L18 150 L30 156 L56 128 L74 146 L92 140 L118 160 L150 132 L170 142 L210 128 V200 H-10 Z" fill="#4a4a5e" opacity=".85"/><path d="M-10 186 L30 168 L70 176 L110 164 L160 176 L210 166 V210 H-10 Z" fill="#2e2e3a"/>`;
  s += `<g transform="translate(148 132)"><path d="M-10 0 L-6 -14 H6 L10 0 Z M-4 -14 L-2 -22 H2 L4 -14 Z" fill="url(#${p}gold)"/><path d="M-14 0 H14" stroke="#ffe9a0" stroke-width="1"/><circle cy="-23" r="1.6" fill="#fff6c8" filter="url(#${p}glow)"/></g>`;
  // steppe dorée
  s += `<rect y="196" width="200" height="90" fill="url(#${p}st)"/>${Array.from({ length: 140 }, () => { const x = bt(r, 0, 200), y = bt(r, 196, 282), h = 2 + (y - 196) * 0.08; return `<path d="M${f(x)} ${f(y)} q${f(bt(r, 1, 3))} ${f(-h)} ${f(bt(r, 2, 5))} ${f(-h * 1.3)}" stroke="${pick(r, ['#f0d080', '#b8903a', '#7a5a22', '#e8c46a'])}" stroke-width=".8" fill="none" opacity=".8"/>`; }).join('')}`;
  // l'oiseau d'or mécanique, ailes déployées
  s += `<g transform="translate(138 52) rotate(-8)"><path d="M0 0 Q-26 -12 -54 -4 Q-30 -2 -18 6 Q-34 8 -46 16 Q-20 12 -6 10 Z" fill="url(#${p}gold)"/><path d="M0 0 Q26 -14 52 -10 Q30 -4 18 4 Q32 8 42 14 Q18 12 6 10 Z" fill="url(#${p}gold)"/><path d="M-8 4 Q0 -4 10 2 Q14 8 6 12 Q-4 14 -8 4 Z" fill="#c8962a"/><path d="M10 2 Q16 -2 20 2 L14 5 Z" fill="#8a5a10"/><circle cx="12" cy="1.6" r=".9" fill="#2a1a08"/>${[-40, -30, -20, 20, 30, 40].map((x) => `<path d="M${x} ${Math.abs(x) * -0.14} l${x < 0 ? 3 : -3} 9" stroke="#8a5a10" stroke-width=".6"/>`).join('')}<path d="M-46 -3 Q-20 -10 0 0" stroke="#fff6c8" stroke-width="1" fill="none" opacity=".8"/></g>`;
  s += `<g filter="url(#${p}glow)"><path d="M100 46 l1.4 4 l4 1.4 l-4 1.4 l-1.4 4 l-1.4 -4 l-4 -1.4 l4 -1.4 Z" fill="#fff"/></g>`;
  // le garçon, de trois quarts, cheveux au vent
  const hair = '#22160f';
  s += `<g transform="translate(78 142) scale(2.3)">`;
  // masse arrière : cheveux épais qui volent vers la droite, ondulés
  s += `<defs><linearGradient id="${p}hairG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a3222"/><stop offset=".45" stop-color="#26180f"/><stop offset="1" stop-color="#0e0805"/></linearGradient></defs>`;
  s += `<path transform="translate(-1 2) scale(.82 .76)" d="M-12 -4 C-16 -26 6 -34 24 -30 C34 -28 40 -22 44 -14 C38 -16 36 -12 40 -6 C44 0 40 6 34 8 C30 2 26 0 20 2 C16 -6 6 -8 -12 -4 Z" fill="url(#${p}hairG)"/>`;
  s += G.torso({ top: '#f3efe6', kind: 'tee', trim: '#c9c2b2' }).replace('<path d="M-7.6 28.6', '<path d="M-6 28 L0 44 L6 28 Z" fill="#d9a87e"/><path d="M-7.6 28.6');
  s += G.arm({ top: '#f3efe6', kind: 'tee', skin: '#d9a87e' }, -1, 'down') + G.arm({ top: '#f3efe6', kind: 'tee', skin: '#d9a87e' }, 1, 'down');
  s += G.head({ skin: '#dcaa80', hair, style: 'mi-long', eyes: '#2a1a10', brows: 'frown', mouth: 'neutral', turn: -0.35 });
  // le dessus : volume arrondi, mèches souples rabattues vers l'arrière, reflets
  s += `<g transform="translate(0 7) scale(.88 .74)">`;
  s += `<path d="M-16 4 C-24 -16 -14 -36 4 -40 C18 -42 32 -36 40 -24 C34 -22 34 -18 36 -14 C28 -14 24 -12 22 -10 C16 -15 8 -15 0 -12 C-8 -12 -12 -6 -16 4 Z" fill="url(#${p}hairG)"/>`;
  s += `<clipPath id="${p}hairC"><path d="M-16 4 C-24 -16 -14 -36 4 -40 C18 -42 32 -36 40 -24 C34 -22 34 -18 36 -14 C28 -14 24 -12 22 -10 C16 -15 8 -15 0 -12 C-8 -12 -12 -6 -16 4 Z"/></clipPath><g clip-path="url(#${p}hairC)">` + Array.from({ length: 34 }, (_, k) => { const t = k / 33, x0 = -16 + t * 16, y0 = -4 - t * 34, l = 30 + (k % 4) * 4, w = 1.6 + (k % 3) * 0.6; return `<path d="M${f(x0)} ${f(y0)} C${f(x0 + l * 0.35)} ${f(y0 - 4 - w)} ${f(x0 + l * 0.65)} ${f(y0 - 2 + w)} ${f(x0 + l)} ${f(y0 + 2 + t * 6)}" stroke="${k % 3 ? '#0e0805' : '#7a5a40'}" stroke-width="${k % 3 ? 0.45 : 0.7}" fill="none" stroke-linecap="round" opacity="${k % 3 ? 0.5 : 0.75}"/>`; }).join('') + '</g>';
  s += `<path d="M-6 -28 Q8 -34 24 -28" stroke="#9a7458" stroke-width="1.4" fill="none" opacity=".55"/><path d="M-12 -10 Q-10 -20 -2 -24" stroke="#8a6a50" stroke-width=".9" fill="none" opacity=".5"/>`;
  // mèches qui retombent sur le front
  s += `<path d="M-16 0 Q-20 -14 -12 -21 Q-4 -25 6 -21 Q2 -17 0 -14 Q-4 -15 -8 -13 Q-12 -9 -13 -2 Z" fill="url(#${p}hairG)"/><path d="M-11 -14 Q-16 -8 -15 -2 Q-12 -8 -7 -11 Z M-4 -16 Q-8 -11 -7 -7 Q-4 -11 0 -13 Z M2 -15 Q0 -11 2 -8 Q4 -11 7 -13 Z" fill="#1a110a"/>`;
  s += `<path d="M-10 -14 Q-16 -6 -14 2 Q-12 -6 -8 -10 Z M-4 -16 Q-8 -8 -6 -2 Q-4 -8 -1 -12 Z" fill="${hair}"/>`;
  s += `</g>`;
  s += `<path d="M-24 92 Q0 98 24 92 L24 100 Q0 106 -24 100 Z" fill="#5a3a22"/><rect x="-4" y="93" width="8" height="7" fill="#c9a24a"/>`;
  s += `</g>`;
  s += Array.from({ length: 10 }, (_, k) => { const y = bt(r, 60, 230), x = k % 2 ? bt(r, 0, 30) : bt(r, 150, 180); return `<path d="M${f(x)} ${f(y)} q8 -6 16 -2 t16 -2" stroke="#fff" stroke-width=".6" opacity=".35" fill="none"/>`; }).join('');
  return card(p, 5101, s + G.defs(), { grain: 0.12 });
}

/* ───────────── L'homme au bonnet, au comptoir ───────────── */
export function BONNET(p) {
  const r = rng(5202), G = gens(p);
  let s = `<defs>${lin(p, 'bg', ['#3a2218', '#20120c'])}<radialGradient id="${p}red"><stop offset="0" stop-color="#ff3a2a"/><stop offset=".4" stop-color="#b8180e" stop-opacity=".6"/><stop offset="1" stop-color="#b8180e" stop-opacity="0"/></radialGradient></defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  // le bar flou derrière
  s += `<g filter="url(#${p}b6)"><rect x="-10" y="40" width="80" height="120" fill="#4a2a1a"/><rect x="130" y="60" width="90" height="160" fill="#2a1a12"/><rect x="0" y="150" width="200" height="20" fill="#5a3420"/>${Array.from({ length: 10 }, () => `<rect x="${f(bt(r, 10, 60))}" y="${f(bt(r, 60, 140))}" width="6" height="16" fill="${pick(r, ['#7a5a2a', '#3a5a3a', '#8a3a1a'])}"/>`).join('')}<ellipse cx="34" cy="230" rx="24" ry="60" fill="#1a120c"/><ellipse cx="176" cy="210" rx="34" ry="80" fill="#9a8a72"/><ellipse cx="176" cy="160" rx="16" ry="18" fill="#4a3424"/></g>`;
  s += `<circle cx="122" cy="34" r="30" fill="url(#${p}red)"/><rect x="112" y="26" width="20" height="14" rx="3" fill="#ff5a3a"/>`;
  s += Array.from({ length: 14 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 10, 140))}" r="${f(bt(r, 2, 6))}" fill="${pick(r, ['#ffcf8a', '#ff8a5a', '#ffe9c0'])}" opacity="${f(bt(r, 0.1, 0.3))}" filter="url(#${p}b2)"/>`).join('');
  // le personnage, en buste
  const o = { skin: '#e6b496', hair: '#9a7a50', style: 'mi-long', eyes: '#5a7a9a', beard: 'courte', beardCol: '#a8987a', tired: true, wrinkles: true, brows: 'up', mouth: 'open', hat: 'bonnet', hatCol: '#a49a86', hatBand: '#4a3a2a', top: '#26314a', kind: 'zip', inner: '#7a7a58' };
  s += `<g transform="translate(100 104) scale(2.85)">`;
  s += G.torso(o) + G.arm(o, -1, 'down') + G.arm(o, 1, 'down');
  s += `<path d="M-6 30 Q0 40 6 30 L4 72 H-4 Z" fill="#7a7a58"/><path d="M0 34 V60" stroke="#5a5a3e" stroke-width=".7"/>${[40, 47, 54].map((y) => `<circle cx="0" cy="${y}" r=".9" fill="#c9c2a8"/>`).join('')}<path d="M-6 30 Q0 37 6 30" stroke="#5a5a3e" stroke-width="1.4" fill="none"/>`;
  s += `<path d="M-12 29 Q-6 50 -4 104 M12 29 Q6 50 4 104" stroke="#1a2236" stroke-width="2.4" fill="none"/><path d="M-1.4 34 V104" stroke="#9aa0aa" stroke-width=".6"/>`;
  s += G.head(o);
  s += `<path d="M-15 0 Q-18 10 -16 22 M15 0 Q18 10 16 22 M-13 4 Q-15 14 -12 22" stroke="#7a5a36" stroke-width="1" fill="none" opacity=".8"/>`;
  s += `</g>`;
  return card(p, 5202, s + G.defs(), { grain: 0.2 });
}

/* ───────────── L'équipe en blanc ───────────── */
export function EQUIPE_BLANCHE(p) {
  const r = rng(5303), G = gens(p);
  let s = `<defs>${lin(p, 'sk', ['#2f7fd6', '#6fb0ec', '#bcdcf4'])}</defs><rect width="200" height="280" fill="url(#${p}sk)"/>`;
  s += `<g filter="url(#${p}b2)">${cloud(30, 30, 90)}${cloud(150, 22, 80, 0.9)}${cloud(176, 92, 50, 0.85)}</g>`;
  s += `<path d="M62 120 V30" stroke="#9aa2aa" stroke-width="1.6"/><rect x="58" y="24" width="8" height="10" fill="#c9ccd2"/><circle cx="62" cy="40" r="1.4" fill="#e6e8ec"/>`;
  s += Array.from({ length: 16 }, (_, k) => pine(k * 14 - 4, 124, 20 + ((k * 7) % 9), k % 2 ? '#23472a' : '#2c5631')).join('');
  s += turf(p, 120, '#4fa23a', '#2f7a2a');
  s += `<path d="M-10 132 H210 M0 196 L120 132 M-10 250 L60 290" stroke="#fff" stroke-width="1" opacity=".7"/><path d="M-10 214 L80 290 M150 150 L210 160" stroke="#f2d22a" stroke-width="1.6"/><path d="M4 124 h20 v-10 h-20 Z" stroke="#fff" stroke-width="1" fill="none"/>`;
  const J = { top: '#ffffff', kind: 'jersey', damier: true, txt: 'RALLUMER LES BOULES', numCol: '#111' };
  const back = [
    { x: 24, num: 10, hair: '#c9a070', style: 'court', hat: 'casquette', hatCol: '#1d1d22', armL: 'flex', armR: 'down', mouth: 'neutral', skin: '#f0c8a8' },
    { x: 56, num: 46, hair: '#3a2416', style: 'attache', beard: 'barbe', armL: 'flex', armR: 'shoulder', mouth: 'smile', skin: '#dca882' },
    { x: 88, num: 11, hair: '#2a1a10', style: 'boucles', armL: 'hold', armR: 'hold', mouth: 'grin', beard: 'courte', skin: '#d9a07a' },
    { x: 118, num: 99, hair: '#3a2416', style: 'attache', armL: 'hold', armR: 'hold', mouth: 'smile', skin: '#d9a07a' },
    { x: 148, num: 44, hair: '#24160e', style: 'mi-long', armL: 'hold', armR: 'hold', mouth: 'smile', skin: '#d6a07c' },
    { x: 178, num: 29, hair: '#c98a5a', style: 'court', hat: 'casquette', hatCol: '#2a2a2e', armL: 'down', armR: 'down', mouth: 'neutral', skin: '#f2cbb0' },
  ];
  s += back.map((o) => G.person({ ...J, ...o, y: 112, k: 0.4, shoes: '#e8e8ee', socks: '#111' })).join('');
  const front = [
    { x: 30, y: 158, num: 17, hair: '#5a3a22', style: 'long', hat: 'casquette-arriere', hatCol: '#151518', beard: 'moustache', legs: 'kneel', armL: 'down', armR: 'shoulder', mouth: 'neutral' },
    { x: 72, y: 160, num: 13, hair: '#c9a070', style: 'court', hat: 'bob', hatCol: '#e2d4b4', legs: 'kneel', armL: 'chest', armR: 'chest', mouth: 'neutral', skin: '#f0c8a8' },
    { x: 124, y: 186, num: 67, hair: '#3a2416', style: 'attache', beard: 'courte', legs: 'sit', armL: 'hold', armR: 'hold', mouth: 'grin', numY: 70 },
    { x: 168, y: 186, num: 71, hair: '#5a3a22', style: 'court', beard: 'courte', legs: 'sit', armL: 'flex', armR: 'flex', mouth: 'neutral' },
  ];
  s += front.map((o) => G.person({ ...J, ...o, k: 0.46, shoes: pick(r, ['#5a5a60', '#e8e8ee']), socks: '#111' })).join('');
  return card(p, 5303, s + G.defs(), { grain: 0.1 });
}

/* ───────────── La bande dans le salon ───────────── */
export function SALON(p) {
  const r = rng(5404), G = gens(p);
  let s = `<defs>${lin(p, 'w', ['#f4f2ee', '#d8d4cc'])}${lin(p, 'fl', ['#c8b49a', '#a8906e'])}<radialGradient id="${p}flash" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient></defs>`;
  s += `<rect width="200" height="280" fill="url(#${p}w)"/><path d="M60 0 V140 M140 0 V140" stroke="#c4c0b8" stroke-width="1"/><rect x="104" y="60" width="34" height="44" fill="#e8e6e2" stroke="#b8b4ac" stroke-width="1.4"/><rect x="0" y="40" width="22" height="100" fill="#5a6a8a" opacity=".5"/><path d="M-4 22 Q20 8 30 30" stroke="#2a2a2a" stroke-width="3" fill="none"/>`;
  // sol carrelé en perspective
  s += `<path d="M0 170 H200 V280 H0 Z" fill="url(#${p}fl)"/>${Array.from({ length: 9 }, (_, k) => `<path d="M${-60 + k * 40} 280 L${40 + k * 15} 170" stroke="#8a7458" stroke-width=".7"/>`).join('')}${[178, 190, 206, 228, 258].map((y) => `<path d="M0 ${y} H200" stroke="#8a7458" stroke-width=".7"/>`).join('')}`;
  s += `<rect x="40" y="118" width="130" height="56" rx="6" fill="#2a2420"/><rect x="40" y="112" width="130" height="18" rx="6" fill="#3a322c"/>`;
  // celui qui est monté sur le canapé, bras levé
  s += G.person({ x: 150, y: 40, k: 0.44, hair: '#8a6a44', style: 'mi-long', top: '#7d7a78', kind: 'sweat', armL: 'down', armR: 'up', mouth: 'smile', pants: true, bottoms: '#2a2a2a', legs: 'none' });
  const crew = [
    { x: 12, hair: '#5a3a22', style: 'court', top: '#16161a', kind: 'hoodie', bottoms: '#16161a', pants: true, socks: '#eee', shoes: '#eee' },
    { x: 34, hair: '#1a1210', style: 'long', top: '#1a1a20', kind: 'sweat', skin: '#c8906a', bottoms: '#16161a', pants: true },
    { x: 56, hair: '#3a2414', style: 'court', top: '#101418', kind: 'jersey', stripes: true, bottoms: '#121214', pants: true },
    { x: 78, hair: '#2a1a12', style: 'boucles', top: '#141416', kind: 'sweat', inner: '#fff', bottoms: '#16161a', pants: true, armL: 'shoulder' },
    { x: 100, hair: '#b08a5a', style: 'court', top: '#141418', kind: 'hoodie', bottoms: '#8a8a88', pants: true, skin: '#f0c8a8' },
    { x: 122, hair: '#1a1210', style: 'court', top: '#2a3350', kind: 'sweat', skin: '#b07a52', bottoms: '#5a6a8a', pants: true, graphic: true, armL: 'shoulder', armR: 'shoulder' },
    { x: 144, hair: '#7a5a36', style: 'frange', top: '#1d2a5a', kind: 'sweat', band: true, bottoms: '#9a9a96', pants: true },
    { x: 166, hair: '#c9a070', style: 'court', top: '#111114', kind: 'sweat', bottoms: '#111114', pants: true, skin: '#f2cbb0' },
    { x: 186, hair: '#c98a5a', style: 'court', top: '#121214', kind: 'sweat', bottoms: '#9a8a62', pants: true, armL: 'shoulder', skin: '#f2cbb0' },
  ];
  s += crew.map((o, i) => {
    const yy = 88 + (i % 2) * 5;
    let g = G.person({ armL: 'down', armR: 'down', mouth: pick(r, ['smile', 'neutral', 'grin']), shoes: '#1a1a1a', ...o, y: yy, k: 0.47 });
    if (o.stripes) g += `<g transform="translate(${o.x} ${yy}) scale(.47)">${[-16, -6, 4, 14].map((x) => `<rect x="${x}" y="34" width="5" height="68" fill="#1f4aa8" opacity=".85"/>`).join('')}</g>`;
    if (o.graphic) g += `<g transform="translate(${o.x} ${yy}) scale(.47)"><path d="M-12 50 Q0 38 12 50 Q10 64 0 66 Q-10 64 -12 50 Z" fill="#e07a3a" opacity=".9"/><path d="M-6 52 l3 4 M6 52 l-3 4 M-4 60 h8" stroke="#1a1a1a" stroke-width="1.4"/></g>`;
    if (o.band) g += `<rect x="${o.x - 11}" y="${yy + 26}" width="22" height="2.6" fill="#3aa86a"/>`;
    return g;
  }).join('');
  // les bouteilles de soda au premier plan
  s += [64, 84, 112, 134].map((x, k) => `<g transform="translate(${x} 244)"><ellipse cy="20" rx="8" ry="2.4" fill="#000" opacity=".25"/><path d="M-6 20 V-2 Q-6 -8 -2.4 -12 V-18 H2.4 V-12 Q6 -8 6 -2 V20 Z" fill="${['#5a2a14', '#e8eef4', '#5a2a14', '#e8eef4'][k]}" opacity=".85"/><rect x="-6" y="0" width="12" height="8" fill="${['#d42a2a', '#2a9d4a', '#d42a2a', '#2a9d4a'][k]}"/><rect x="-2.6" y="-21" width="5.2" height="3.4" fill="#e63946"/><path d="M-4 -6 V16" stroke="#fff" stroke-width="1.4" opacity=".5"/></g>`).join('');
  s += `<rect width="200" height="280" fill="url(#${p}flash)"/>`;
  return card(p, 5404, s + G.defs(), { grain: 0.18 });
}

/* ───────────── L'équipe en violet ───────────── */
export function EQUIPE_VIOLETTE(p) {
  const r = rng(5505), G = gens(p);
  let s = `<defs>${lin(p, 'sk', ['#5a9ad8', '#a8cceb', '#e2eef6'])}${lin(p, 'jer', ['#9a7ae8', '#7650c8', '#5a38a6'], 0.4, 1)}</defs><rect width="200" height="280" fill="url(#${p}sk)"/>`;
  s += `<path d="M-10 108 Q30 80 70 92 Q110 74 150 86 Q180 78 210 90 V130 H-10 Z" fill="#5a7a8a" opacity=".7"/><path d="M-10 118 Q40 98 90 108 Q140 96 210 106 V134 H-10 Z" fill="#3f6a5a"/>`;
  s += Array.from({ length: 40 }, () => `<rect x="${f(bt(r, 60, 200))}" y="${f(bt(r, 98, 118))}" width="2" height="1.6" fill="#f2ece2" opacity=".8"/>`).join('');
  s += [[-4, 132, 34], [10, 132, 28], [190, 132, 40], [176, 134, 26]].map(([x, y, h]) => pine(x, y, h, '#28462e')).join('');
  s += `<g>${[[8, 'F4F4F4'], [24, 'FFFFFF'], [38, 'F0F0F0']].map(([x, c]) => `<path d="M${x - 8} 132 L${x} 122 L${x + 8} 132 Z" fill="#${c}"/>`).join('')}<rect x="-2" y="126" width="12" height="8" fill="#e8892a" opacity=".7"/></g><path d="M50 132 H210" stroke="#f4f4f4" stroke-width="1.4"/>${Array.from({ length: 22 }, (_, k) => `<path d="M${50 + k * 7} 132 V124" stroke="#f4f4f4" stroke-width=".7"/>`).join('')}`;
  s += turf(p, 132, '#3aa23a', '#2a8a2a');
  s += `<path d="M150 214 L210 260 M-10 156 H210" stroke="#f2d22a" stroke-width="1.6" opacity=".9"/><path d="M-10 146 H210" stroke="#fff" stroke-width=".8" opacity=".6"/>`;
  // joueur en rouge au loin
  s += G.person({ x: 186, y: 112, k: 0.12, top: '#d42a2a', kind: 'jersey', bottoms: '#d42a2a', socks: '#d42a2a', hair: '#1a1210', style: 'court', shadow: false });
  const J = { top: `url(#${p}jer)`, sleeveCol: '#7650c8', kind: 'jersey', trim: '#e6dcff', bottoms: '#121214', socks: '#111' };
  const back = [
    { x: 24, hair: '#3a2414', style: 'court', beard: 'courte', mouth: 'neutral', armL: 'down', armR: 'shoulder' },
    { x: 54, hair: '#2a1a10', style: 'boucles', mouth: 'smile', armL: 'shoulder', armR: 'shoulder' },
    { x: 84, hair: '#1a1210', style: 'court', beard: 'courte', skin: '#d29a72', mouth: 'smile', armL: 'shoulder', armR: 'shoulder' },
    { x: 114, hair: '#2a1a10', style: 'boucles', mouth: 'grin', armL: 'shoulder', armR: 'shoulder' },
    { x: 144, hair: '#2a1a10', style: 'mi-long', beard: 'moustache', mouth: 'neutral', armL: 'shoulder', armR: 'shoulder' },
    { x: 174, hair: '#b0946a', style: 'rase', beard: 'barbe', beardCol: '#8a6a44', mouth: 'smile', armL: 'shoulder', armR: 'flex', skin: '#f0c8a8' },
  ];
  s += back.map((o) => G.person({ ...J, ...o, y: 120, k: 0.4, shoes: pick(r, ['#2a6ad8', '#1a1a1a', '#e8e8ee']) })).join('');
  s += G.person({ ...J, x: 100, y: 168, k: 0.42, hair: '#8a6a44', style: 'court', mouth: 'grin', legs: 'kneel', armL: 'front', armR: 'front', skin: '#f0c8a8' });
  const lying = [
    { x: 52, y: 198, hair: '#7a5a36', style: 'court', mouth: 'neutral', armL: 'down', armR: 'down', num: 24, numY: 74, numCol: '#fff', skin: '#f0c8a8', socks: '#4a7ac8', shoes: '#e8e8ee' },
    { x: 100, y: 204, hair: '#8a6a44', style: 'court', mouth: 'smile', armL: 'down', armR: 'down', bottoms: '#f2f2f2', skin: '#f0c8a8', shoes: '#c9b89a' },
    { x: 146, y: 198, hair: '#2a1a10', style: 'court', mouth: 'smile', armL: 'hold', armR: 'hold', socks: '#7650c8', shoes: '#2a2a2e' },
  ];
  s += lying.map((o) => G.person({ ...J, ...o, k: 0.46, legs: 'sit' })).join('');
  // le maillot tenu à bout de bras
  s += `<g transform="translate(150 236) rotate(-6)"><path d="M-20 -26 L-10 -30 Q0 -26 10 -30 L20 -26 L26 -16 L18 -12 L16 16 H-16 L-18 -12 L-26 -16 Z" fill="url(#${p}jer)"/><path d="M-10 -30 Q0 -24 10 -30" stroke="#e6dcff" stroke-width="1.2" fill="none"/><text y="10" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="20" fill="#fff" letter-spacing="-1">91</text><path d="M-16 16 V-12 M16 16 V-12" stroke="#000" stroke-width="2" opacity=".12"/></g>`;
  s += `<g transform="translate(150 236) rotate(-6)">${[-20, 20].map((x) => `<ellipse cx="${x}" cy="0" rx="3.6" ry="4.2" fill="#e2ae86"/>`).join('')}</g>`;
  return card(p, 5505, s + G.defs(), { grain: 0.1 });
}

/* ───────────── La nuit masquée ───────────── */
export function NUIT(p) {
  const r = rng(5606), G = gens(p);
  const santa = G.pattern('santa', 14, 14, `<rect width="14" height="14" fill="#151a2a"/><circle cx="5" cy="6" r="3" fill="#f2c8a8"/><path d="M2 5 Q5 0 8 5 Z" fill="#d42a2a"/><circle cx="8.6" cy="2.4" r=".9" fill="#fff"/><path d="M2.4 7 Q5 12 7.6 7 Z" fill="#fff"/><circle cx="12" cy="12" r=".6" fill="#fff" opacity=".6"/>`);
  const hoho = G.pattern('hoho', 22, 10, `<rect width="22" height="10" fill="#141824"/><text x="1" y="7" font-family="Arial" font-weight="700" font-size="5" fill="#e8e8e8">HO HO</text><path d="M0 9 H22" stroke="#d42a2a" stroke-width=".8"/>`);
  let s = `<defs><radialGradient id="${p}lamp" cx="56%" cy="38%" r="40%"><stop offset="0" stop-color="#ffb04a" stop-opacity=".7"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient><radialGradient id="${p}flash" cx="30%" cy="70%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".08"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient></defs><rect width="200" height="280" fill="#07070a"/>`;
  s += `<circle cx="112" cy="104" r="60" fill="url(#${p}lamp)"/><circle cx="112" cy="102" r="3" fill="#fff0c0" filter="url(#${p}glow)"/><rect x="74" y="112" width="40" height="20" fill="#6a4a22" opacity=".6"/>`;
  // l'arbre
  s += `<g stroke="#1e1a16" fill="none" stroke-linecap="round"><path d="M96 230 Q92 160 100 100 Q104 60 90 10" stroke-width="7"/><path d="M98 120 Q70 80 60 20 M100 90 Q120 60 140 30 M96 60 Q80 40 82 0 M88 40 Q60 30 44 0" stroke-width="3"/></g>`;
  s += `<path d="M0 220 Q100 200 200 214 V280 H0 Z" fill="#3a3632"/>${Array.from({ length: 60 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 214, 280))}" r=".7" fill="#8a847c" opacity=".5"/>`).join('')}`;
  // le gars en pyjama de Noël et cagoule rouge, penché
  s += `<g transform="rotate(10 160 150)">` + G.person({ x: 158, y: 84, k: 0.62, mask: 'araignee', top: santa, sleeveFill: santa, sleeveCol: '#151a2a', kind: 'sweat', pants: true, bottoms: hoho, armL: 'front', armR: 'front', shoes: '#2a2a2a', legs: 'stand' }) + `</g>`;
  // le cheval assis, en t-shirt bleu, qui fait un V
  s += G.person({ x: 116, y: 156, k: 0.7, mask: 'cheval', top: '#2a7ad8', kind: 'tee', armL: 'peace', armR: 'front', legs: 'sit', bottoms: '#141418', shoes: '#141418', socks: '#141418' });
  s += `<g transform="translate(132 222) rotate(-20)"><rect x="-4" y="-7" width="8" height="14" rx="1.6" fill="#f07ab0"/><rect x="-3" y="-6" width="6" height="2" fill="#ffd0e6" opacity=".7"/></g>`;
  // au premier plan, le selfie : lunettes d'aviateur et chemise de camouflage
  const o = { skin: '#f0c4a2', hair: '#c9a874', style: 'court', glasses: 'aviateur', mouth: 'pout', kind: 'camo', top: '#7d8456', sleeveCol: '#6a7046', brows: 'flat', eyes: '#4a5a6a' };
  s += `<g transform="translate(74 150) scale(2.05)">${G.torso(o)}${G.arm(o, 1, 'down')}${G.head(o)}</g>`;
  s += `<path d="M30 230 Q10 250 -10 300 L40 300 Q50 270 60 240 Z" fill="${G.camo()}"/><path d="M-10 300 Q20 240 52 210" stroke="#f0c4a2" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M-6 296 Q22 244 50 214" stroke="#c99a7a" stroke-width="8" fill="none" opacity=".35"/>`;
  s += `<rect width="200" height="280" fill="url(#${p}flash)"/>`;
  return card(p, 5606, s + G.defs(), { grain: 0.24 });
}

/* ───────────── Le tournoi d'échecs (perdu contre un enfant) ───────────── */
export function TOURNOI(p) {
  const r = rng(5707), G = gens(p);
  let s = `<defs>${lin(p, 'wall', ['#e8e8e6', '#cfd0ce'])}${lin(p, 'tab', ['#f4f4f2', '#dcdcd8'])}</defs><rect width="200" height="280" fill="url(#${p}wall)"/>`;
  // plafond à dalles et néons en perspective
  s += `<path d="M0 0 H200 V60 Q100 80 0 56 Z" fill="#ecedee"/>${Array.from({ length: 10 }, (_, k) => `<path d="M${-60 + k * 36} 0 L${60 + k * 10} 70" stroke="#c9cacc" stroke-width=".6"/>`).join('')}${[10, 26, 40, 52, 62].map((y) => `<path d="M0 ${y} H200" stroke="#c9cacc" stroke-width=".6"/>`).join('')}`;
  s += [[30, 14, 22], [100, 8, 26], [160, 16, 22], [70, 34, 14], [130, 36, 14], [100, 48, 10]].map(([x, y, w]) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${w * 0.4}" fill="#fff" filter="url(#${p}glow)"/>`).join('');
  s += `<rect x="150" y="70" width="50" height="40" fill="#cfe4f2"/><path d="M162 70 V110 M176 70 V110 M190 70 V110" stroke="#b8bcc0" stroke-width="1.4"/>`;
  // rangées de tables et joueurs flous au fond
  s += `<g filter="url(#${p}b2)">${[0, 1, 2].map((k) => { const y = 100 + k * 16, sc = 0.4 + k * 0.2; return `<rect x="${20 + k * 4}" y="${y}" width="${160 - k * 8}" height="${6 * sc + 4}" fill="#f6f6f4"/>${Array.from({ length: 5 + k }, (_, j) => `<circle cx="${30 + j * (150 / (5 + k))}" cy="${y - 6 * sc}" r="${5 * sc + 2}" fill="${pick(r, ['#1d4fb8', '#2a5ac8', '#5a4a3a', '#2a2a2e'])}"/><circle cx="${30 + j * (150 / (5 + k))}" cy="${y - 14 * sc}" r="${3 * sc + 1.6}" fill="${pick(r, ['#e2ae86', '#f0c8a8', '#c8906a'])}"/>`).join('')}`; }).join('')}</g>`;
  // l'enfant en bleu, de l'autre côté de la table, qui joue tranquillement
  const kid = { x: 146, y: 150, k: 0.95, skin: '#f2cbb0', hair: '#d8b878', style: 'frange', top: '#1d4fd0', kind: 'sweat', armL: 'table', armR: 'down', mouth: 'neutral', eyes: '#4a6a8a', legs: 'none', shadow: false };
  s += G.person(kid);
  // la grande table blanche et l'échiquier
  s += `<path d="M0 186 L200 176 V280 H0 Z" fill="url(#${p}tab)"/><path d="M0 186 L200 176" stroke="#b8b8b4" stroke-width="1"/>`;
  const B = [[66, 192], [160, 188], [186, 250], [52, 258]];
  const P = (u, v) => { const top = [B[0][0] + (B[1][0] - B[0][0]) * u, B[0][1] + (B[1][1] - B[0][1]) * u], bot = [B[3][0] + (B[2][0] - B[3][0]) * u, B[3][1] + (B[2][1] - B[3][1]) * u]; return [top[0] + (bot[0] - top[0]) * v, top[1] + (bot[1] - top[1]) * v]; };
  s += `<path d="M${B.map(([x, y]) => `${x - 3} ${y}`).join(' L')} Z" fill="#efe6d2" transform="translate(0 0)"/>`;
  for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { const q = [P(a / 8, b / 8), P((a + 1) / 8, b / 8), P((a + 1) / 8, (b + 1) / 8), P(a / 8, (b + 1) / 8)]; s += `<path d="M${q.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L')} Z" fill="${(a + b) % 2 ? '#7a4e30' : '#f2e6cc'}"/>`; }
  const piece = (u, v, white, kind) => { const [x, y] = P(u, v), k = 1 + v * 0.5, col = white ? '#f6f2e8' : '#1c1816', st = white ? '#9a8e78' : '#000'; let top = `<circle cy="-8" r="2.6" fill="${col}" stroke="${st}" stroke-width=".4"/>`; if (kind === 'roi') top = `<rect x="-2.2" y="-12" width="4.4" height="6" fill="${col}" stroke="${st}" stroke-width=".4"/><path d="M0 -17 V-12 M-1.8 -15 H1.8" stroke="${st}" stroke-width="1"/>`; if (kind === 'dame') top = `<path d="M-3 -6 L-3.6 -12 L-1.6 -9 L0 -13 L1.6 -9 L3.6 -12 L3 -6 Z" fill="${col}" stroke="${st}" stroke-width=".4"/>`; if (kind === 'tour') top = `<path d="M-2.6 -6 V-12 H-1.4 V-11 H-.4 V-12 H.6 V-11 H1.6 V-12 H2.6 V-6 Z" fill="${col}" stroke="${st}" stroke-width=".4"/>`; return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})"><ellipse rx="4.4" ry="1.5" fill="${col}" stroke="${st}" stroke-width=".4"/><path d="M-3.2 0 L-1.6 -6.4 H1.6 L3.2 0 Z" fill="${col}" stroke="${st}" stroke-width=".4"/>${top}</g>`; };
  // position : le roi blanc est seul, les noirs l'encerclent
  s += [[0.19, 0.19, 0, 'tour'], [0.44, 0.06, 0, 'roi'], [0.56, 0.31, 0, 'pion'], [0.31, 0.44, 0, 'pion'], [0.69, 0.44, 0, 'dame'], [0.81, 0.19, 0, 'pion'], [0.81, 0.69, 1, 'roi'], [0.19, 0.81, 1, 'pion'], [0.94, 0.56, 0, 'tour']].map(([u, v, w, k]) => piece(u, v, w, k)).join('');
  s += `<g transform="translate(184 202) rotate(90)"><g transform="scale(1.2)"><ellipse rx="4.4" ry="1.5" fill="#f6f2e8" stroke="#9a8e78" stroke-width=".4"/></g></g>`;
  // la pendule d'échecs et la bouteille d'eau
  s += `<g transform="translate(178 226)"><ellipse cy="12" rx="22" ry="3" fill="#000" opacity=".18"/><path d="M-18 -6 Q-18 -12 -12 -12 H12 Q18 -12 18 -6 L19 10 H-19 Z" fill="#1a1a1e"/><rect x="-14" y="-10" width="28" height="7" rx="2" fill="#e8e8ec"/><rect x="-14" y="-10" width="14" height="3" rx="1" fill="#d42a2a"/><rect x="-14" y="-2" width="28" height="7" fill="#a8b89a"/><text x="0" y="3.6" text-anchor="middle" font-family="Courier New,monospace" font-size="5" fill="#1a1a1a">0:00 4:52</text></g>`;
  s += `<g transform="translate(26 234)"><path d="M-6 30 V-4 Q-6 -10 -2.4 -14 V-20 H2.4 V-14 Q6 -10 6 -4 V30 Z" fill="#dff0fa" opacity=".75"/><rect x="-6" y="2" width="12" height="9" fill="#2a6ad8" opacity=".8"/><rect x="-2.6" y="-23" width="5.2" height="3.4" fill="#2a6ad8"/><path d="M-3.6 -6 V26" stroke="#fff" stroke-width="1.4" opacity=".7"/></g>`;
  // le grand roux à lunettes, au premier plan, la tête dans la main
  const man = { skin: '#f3c9a8', hair: '#cf7a3e', style: 'meche', glasses: 'clair', top: '#7a5a48', kind: 'sweat', mouth: 'pout', brows: 'frown', eyes: '#4a7a6a', turn: 0.3 };
  s += `<g transform="translate(40 128) scale(1.9)">${G.torso(man)}${G.arm(man, -1, 'table')}${G.head(man)}${G.arm(man, 1, 'face')}</g>`;
  s += `<path d="M0 240 Q30 236 60 244 L60 280 H0 Z" fill="#6a4a3a" opacity=".9"/>`;
  return card(p, 5707, s + G.defs(), { grain: 0.12 });
}

/* ───────────── Un peu de tout ça : la grande partie sur le terrain ───────────── */
export function MELANGE(p) {
  const r = rng(5808), G = gens(p);
  const santa = G.pattern('santa', 14, 14, `<rect width="14" height="14" fill="#151a2a"/><circle cx="5" cy="6" r="3" fill="#f2c8a8"/><path d="M2 5 Q5 0 8 5 Z" fill="#d42a2a"/><circle cx="8.6" cy="2.4" r=".9" fill="#fff"/><path d="M2.4 7 Q5 12 7.6 7 Z" fill="#fff"/>`);
  let s = `<defs>${lin(p, 'sk', ['#1d2350', '#7a4a7a', '#f0965a'])}${lin(p, 'jer', ['#9a7ae8', '#7650c8', '#5a38a6'], 0.4, 1)}${lin(p, 'gold', ['#fff4b8', '#e6b43a', '#8a5a10'], 1, 1)}${lin(p, 'beam', ['#fffbe6@.5', '#fffbe6@0'])}</defs><rect width="200" height="280" fill="url(#${p}sk)"/>`;
  s += Array.from({ length: 30 }, () => `<circle cx="${f(bt(r, 0, 200))}" cy="${f(bt(r, 0, 60))}" r=".6" fill="#fff" opacity=".7"/>`).join('');
  // l'oiseau d'or passe au-dessus du stade
  s += `<g transform="translate(150 36) rotate(-6) scale(.7)"><path d="M0 0 Q-26 -12 -54 -4 Q-30 -2 -18 6 Q-34 8 -46 16 Q-20 12 -6 10 Z" fill="url(#${p}gold)"/><path d="M0 0 Q26 -14 52 -10 Q30 -4 18 4 Q32 8 42 14 Q18 12 6 10 Z" fill="url(#${p}gold)"/><path d="M-8 4 Q0 -4 10 2 Q14 8 6 12 Q-4 14 -8 4 Z" fill="#c8962a"/></g>`;
  s += [[14, 1], [186, -1]].map(([x, d]) => `<path d="M${x} 40 L${x - d * 4} 280 L${x + d * 110} 280 Z" fill="url(#${p}beam)" opacity=".5"/><path d="M${x} 130 V44" stroke="#5a6280" stroke-width="2.4"/><rect x="${x - 9}" y="34" width="18" height="10" rx="1.6" fill="#2a3150"/>${[0, 1, 2].map((k) => `<circle cx="${x - 5 + k * 5}" cy="39" r="1.8" fill="#fffbe6" filter="url(#${p}glow)"/>`).join('')}`).join('');
  s += Array.from({ length: 10 }, (_, k) => pine(k * 22 - 4, 132, 22, '#1a2a22')).join('');
  s += turf(p, 128, '#3a8a3a', '#1f5a26');
  s += `<path d="M-10 150 H210" stroke="#fff" stroke-width="1" opacity=".5"/><path d="M130 280 L210 200" stroke="#f2d22a" stroke-width="1.6" opacity=".8"/>`;
  // l'homme au bonnet, au fond, avec un soda
  s += G.person({ x: 26, y: 104, k: 0.42, skin: '#e6b496', hair: '#9a7a50', style: 'mi-long', beard: 'courte', beardCol: '#a8987a', tired: true, brows: 'up', mouth: 'open', hat: 'bonnet', hatCol: '#a49a86', hatBand: '#4a3a2a', top: '#26314a', kind: 'zip', inner: '#7a7a58', pants: true, bottoms: '#3a3a40', armR: 'chest', shoes: '#3a3026' });
  // l'arbitre en pyjama de Noël et cagoule rouge
  s += G.person({ x: 174, y: 102, k: 0.44, mask: 'araignee', top: santa, sleeveFill: santa, sleeveCol: '#151a2a', kind: 'sweat', pants: true, bottoms: '#141824', armL: 'down', armR: 'up', shoes: '#2a2a2a' });
  s += `<rect x="186" y="78" width="6" height="8" rx="1" fill="#f2d22a" transform="rotate(12 189 82)"/>`;
  // le n°10 en blanc qui encourage
  s += G.person({ x: 140, y: 112, k: 0.4, top: '#ffffff', kind: 'jersey', damier: true, num: 10, txt: 'RALLUMER LES BOULES', hair: '#c9a070', style: 'court', hat: 'casquette', hatCol: '#1d1d22', armL: 'flex', armR: 'flex', mouth: 'grin', skin: '#f0c8a8' });
  // la table d'échecs au milieu du terrain
  s += `<ellipse cx="96" cy="250" rx="70" ry="8" fill="#000" opacity=".3"/><path d="M40 196 H152 L164 222 H28 Z" fill="#f2f2ee"/><path d="M28 222 H164 V228 H28 Z" fill="#cfcfca"/><path d="M36 228 V256 M156 228 V256" stroke="#9a9a96" stroke-width="3"/>`;
  const B = [[62, 198], [130, 198], [140, 220], [52, 220]];
  const P = (u, v) => [B[0][0] + (B[1][0] - B[0][0]) * u + ((B[3][0] + (B[2][0] - B[3][0]) * u) - (B[0][0] + (B[1][0] - B[0][0]) * u)) * v, B[0][1] + (B[3][1] - B[0][1]) * v];
  for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { const q = [P(a / 8, b / 8), P((a + 1) / 8, b / 8), P((a + 1) / 8, (b + 1) / 8), P(a / 8, (b + 1) / 8)]; s += `<path d="M${q.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L')} Z" fill="${(a + b) % 2 ? '#7a4e30' : '#f2e6cc'}"/>`; }
  s += [[0.3, 0.2, 1], [0.6, 0.4, 0], [0.45, 0.7, 1], [0.8, 0.8, 0], [0.2, 0.6, 0]].map(([u, v, w]) => { const [x, y] = P(u, v); return `<g transform="translate(${f(x)} ${f(y)})"><path d="M-2.4 0 L-1.2 -5 H1.2 L2.4 0 Z" fill="${w ? '#f6f2e8' : '#1c1816'}"/><circle cy="-6.4" r="1.8" fill="${w ? '#f6f2e8' : '#1c1816'}"/></g>`; }).join('');
  s += `<g transform="translate(150 210)"><path d="M-10 -4 Q-10 -8 -6 -8 H6 Q10 -8 10 -4 L11 6 H-11 Z" fill="#1a1a1e"/><rect x="-8" y="-6" width="8" height="2" fill="#d42a2a"/><rect x="-8" y="-2" width="16" height="4" fill="#a8b89a"/></g>`;
  // le cheval en violet (91) contre l'enfant en bleu
  s += G.person({ x: 40, y: 150, k: 0.56, mask: 'cheval', top: `url(#${p}jer)`, sleeveCol: '#7650c8', kind: 'jersey', armL: 'down', armR: 'table', legs: 'none', shadow: false });
  s += `<text x="40" y="178" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="11" fill="#fff" opacity=".9">91</text>`;
  s += G.person({ x: 158, y: 160, k: 0.5, skin: '#f2cbb0', hair: '#d8b878', style: 'frange', top: '#1d4fd0', kind: 'sweat', armL: 'table', armR: 'down', mouth: 'smile', eyes: '#4a6a8a', legs: 'none', shadow: false });
  // le gars aux lunettes d'aviateur prend le selfie, et le grand roux se prend la tête
  s += `<g transform="translate(96 242) scale(.9)">${G.head({ skin: '#f0c4a2', hair: '#c9a874', style: 'court', glasses: 'aviateur', mouth: 'pout', turn: -0.4 })}</g><path d="M78 280 Q82 264 96 262 Q110 264 114 280 Z" fill="${G.camo()}"/><path d="M110 270 L150 250" stroke="#f0c4a2" stroke-width="7" stroke-linecap="round"/><rect x="146" y="240" width="10" height="16" rx="2" fill="#1a1a1e" transform="rotate(-25 151 248)"/>`;
  return card(p, 5808, s + G.defs(), { grain: 0.14 });
}

export const PHOTOS = { CONDOR, BONNET, EQUIPE_BLANCHE, SALON, EQUIPE_VIOLETTE, NUIT, TOURNOI, MELANGE };
