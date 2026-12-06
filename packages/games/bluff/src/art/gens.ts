// @ts-nocheck
/**
 * Petite boîte à outils pour dessiner des personnages un peu plus réalistes que des silhouettes :
 * visage ombré, yeux, sourcils, nez, bouche, coiffures, barbes, lunettes, casquettes, maillots,
 * bras dans quelques poses et jambes (debout, à genoux, assis par terre).
 *
 * Repère local d'un personnage (avant mise à l'échelle) : centre du visage en (0, 0), menton à
 * y = 23, épaules à y ≈ 34, taille à y ≈ 102, pieds à y ≈ 200. Les dégradés nécessaires sont
 * créés à la demande, avec des identifiants préfixés par la carte, et rendus par `defs()`.
 */
import { f, lerpHex } from './kit';

export function gens(p) {
  const defs = [];
  const cache = new Map();
  let n = 0;
  const uid = (t) => `${p}g${t}${n++}`;
  const dark = (c, k = 0.3) => (String(c).startsWith('#') ? lerpHex(c, '#1a0c06', k) : '#14141a');
  const light = (c, k = 0.25) => (String(c).startsWith('#') ? lerpHex(c, '#ffffff', k) : '#d8d8de');
  const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

  const radial = (c0, c1, c2, cx = '40%', cy = '36%', r = '72%') => once(`r${c0}${c1}${c2}${cx}${cy}${r}`, () => { const i = uid('r'); defs.push(`<radialGradient id="${i}" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${c0}"/><stop offset=".62" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>`); return `url(#${i})`; });
  const linear = (stops, x2 = 0, y2 = 1) => once(`l${stops.join()}${x2}${y2}`, () => { const i = uid('l'); defs.push(`<linearGradient id="${i}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c, k) => { const [col, op = 1] = String(c).split('@'); return `<stop offset="${f(k / (stops.length - 1))}" stop-color="${col}" stop-opacity="${op}"/>`; }).join('')}</linearGradient>`); return `url(#${i})`; });
  const skinFill = (c) => radial(light(c, 0.22), c, dark(c, 0.28));
  const clothFill = (c) => (String(c).startsWith('url') ? c : linear([light(c, 0.12), c, dark(c, 0.22)], 0.6, 1));
  const fold = () => linear(['#000@.32', '#000@0', '#000@0', '#000@.06', '#000@.34'], 1, 0);
  const sheen = () => linear(['#fff@.22', '#fff@0'], 0, 1);
  /** motif damier (épaules de maillot) */
  const damier = (a = '#111', b = '#f4f4f4', s = 2.4) => once(`d${a}${b}${s}`, () => { const i = uid('d'); defs.push(`<pattern id="${i}" width="${s * 2}" height="${s * 2}" patternUnits="userSpaceOnUse"><rect width="${s * 2}" height="${s * 2}" fill="${b}"/><rect width="${s}" height="${s}" fill="${a}"/><rect x="${s}" y="${s}" width="${s}" height="${s}" fill="${a}"/></pattern>`); return `url(#${i})`; });
  /** motif camouflage */
  const camo = () => once('camo', () => {
    const i = uid('c');
    const blobs = [[4, 6, '#5d6a3a'], [18, 4, '#3d3a26'], [10, 18, '#8a8a5a'], [26, 20, '#4a5530'], [2, 28, '#3d3a26'], [20, 30, '#7a6a48'], [30, 10, '#8a8a5a']];
    defs.push(`<pattern id="${i}" width="34" height="36" patternUnits="userSpaceOnUse"><rect width="34" height="36" fill="#7d8456"/>${blobs.map(([x, y, c]) => `<path d="M${x} ${y} q4 -4 9 -1 q4 3 1 7 q-3 4 -8 2 q-5 -3 -2 -8 Z" fill="${c}"/>`).join('')}</pattern>`);
    return `url(#${i})`;
  });

  /** motif libre, créé une fois par clé */
  const pattern = (key, w, h, body) => once(`p${key}`, () => { const i = uid('p'); defs.push(`<pattern id="${i}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${body}</pattern>`); return `url(#${i})`; });

  /* ───── la tête ───── */
  const FACE = 'M-13 -3 Q-13.5 -21 0 -21 Q13.5 -21 13 -3 Q13 9 9.5 15.5 Q5 23 0 23 Q-5 23 -9.5 15.5 Q-13 9 -13 -3 Z';
  function hairBack(o) {
    const h = o.hair, st = o.style;
    if (st === 'long') return `<path d="M-16 -4 Q-20 -28 0 -29 Q20 -28 16 -4 L19 30 Q14 34 9 30 L9 12 L-9 12 L-9 30 Q-14 34 -19 30 Z" fill="${h}"/><path d="M-15 4 L-17 28 M15 4 L17 28 M-12 10 L-13 30 M12 10 L13 30" stroke="${dark(h, 0.4)}" stroke-width=".8" fill="none" opacity=".6"/>`;
    if (st === 'mi-long') return `<path d="M-16 -4 Q-19 -27 0 -28 Q19 -27 16 -4 L17 16 Q12 20 10 14 L10 6 L-10 6 L-10 14 Q-12 20 -17 16 Z" fill="${h}"/>`;
    if (st === 'attache') return `<ellipse cx="2" cy="-25" rx="7" ry="5" fill="${h}"/>`;
    return '';
  }
  function hairTop(o) {
    const h = o.hair, st = o.style, d = dark(h, 0.45), l = light(h, 0.3);
    if (!st || st === 'aucun') return '';
    if (st === 'rase') return `<path d="M-13.4 -3 Q-14 -22 0 -22 Q14 -22 13.4 -3 Q12 -14 0 -15.5 Q-12 -14 -13.4 -3 Z" fill="${h}" opacity=".55"/>`;
    if (st === 'boucles') {
      let s = `<path d="M-14.5 0 Q-17 -25 0 -26 Q17 -25 14.5 0 Q13 -12 7 -14 Q0 -12 -7 -14 Q-13 -12 -14.5 0 Z" fill="${h}"/>`;
      const pts = [[-13, -12], [-10, -19], [-4, -23], [3, -24], [9, -21], [13, -15], [-14, -5], [14, -6], [-6, -17], [5, -18], [0, -20]];
      s += pts.map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="${4.4 + (k % 3) * 0.6}" fill="${h}"/><path d="M${x - 2.4} ${y + 0.6} q2.4 -3 4.8 0" stroke="${d}" stroke-width=".8" fill="none"/><path d="M${x - 1.6} ${y - 1.8} q1.4 -1 2.6 0" stroke="${l}" stroke-width=".6" fill="none" opacity=".6"/>`).join('');
      return s;
    }
    if (st === 'meche') return `<path d="M-14.6 1 Q-20 -24 -3 -29 Q15 -32 18 -16 Q19 -7 14.4 0 Q13.6 -11 7 -15 Q2 -10 -6 -14 Q-12 -13 -14.6 1 Z" fill="${h}"/><path d="M-10 -20 q8 -8 22 -2 M-12 -12 q6 -8 18 -6 M-2 -26 q10 -2 16 8" stroke="${d}" stroke-width="1" fill="none" opacity=".7"/><path d="M-6 -24 q8 -4 16 1" stroke="${l}" stroke-width="1.1" fill="none" opacity=".7"/>`;
    if (st === 'frange') return `<path d="M-14.4 0 Q-16.6 -26 0 -26.6 Q16.6 -26 14.4 0 Q13 -9 10 -11 Q4 -8 -2 -11 Q-8 -8 -12 -10 Q-13.6 -6 -14.4 0 Z" fill="${h}"/><path d="M-8 -20 l-3 9 M-2 -21 l-2 10 M4 -21 l0 10 M10 -19 l2 9" stroke="${d}" stroke-width=".8" opacity=".6"/>`;
    if (st === 'long' || st === 'mi-long') return `<path d="M-14.6 2 Q-16 -25 0 -26 Q16 -25 14.6 2 Q12 -12 3 -15 Q1 -13 0 -16 Q-1 -13 -3 -15 Q-12 -12 -14.6 2 Z" fill="${h}"/><path d="M0 -25 V-16 M-6 -23 q-6 6 -7 18 M6 -23 q6 6 7 18" stroke="${d}" stroke-width=".8" fill="none" opacity=".6"/><path d="M-4 -24 q-6 4 -8 12" stroke="${l}" stroke-width=".8" fill="none" opacity=".6"/>`;
    if (st === 'attache') return `<path d="M-14 -1 Q-15.6 -25 0 -25.6 Q15.6 -25 14 -1 Q13 -13 0 -15 Q-13 -13 -14 -1 Z" fill="${h}"/><path d="M-10 -18 q10 -6 20 0 M-12 -12 q12 -8 24 0" stroke="${d}" stroke-width=".7" fill="none" opacity=".6"/>`;
    // court (par défaut)
    return `<path d="M-14 -1 Q-16 -25.6 0 -26.4 Q16 -25.6 14 -1 Q13 -12 8 -15 Q2 -12 -4 -14.6 Q-11 -13 -14 -1 Z" fill="${h}"/><path d="M-9 -20 q6 -4 14 -2 M-11 -14 q4 -6 10 -6 M2 -24 q8 2 10 8" stroke="${d}" stroke-width=".8" fill="none" opacity=".7"/><path d="M-4 -23 q6 -2 10 0" stroke="${l}" stroke-width=".8" fill="none" opacity=".55"/>`;
  }
  function hat(o) {
    const c = o.hatCol ?? '#1a1a1a', d = dark(c, 0.35), l = light(c, 0.2);
    if (o.hat === 'casquette') return `<path d="M-15 -6 Q-16.4 -29 0 -29 Q16.4 -29 15 -6 Z" fill="${radial(l, c, d, '35%', '25%')}"/><path d="M0 -29 V-7 M-8 -27 Q-11 -16 -11 -6 M8 -27 Q11 -16 11 -6" stroke="${d}" stroke-width=".6" fill="none"/><circle cy="-28.6" r="1.2" fill="${d}"/><path d="M-17 -6 Q0 -1 17 -6 Q16 -10 0 -10 Q-16 -10 -17 -6 Z" fill="${d}"/><path d="M-15 -7.6 Q0 -4 15 -7.6" stroke="${l}" stroke-width=".6" fill="none" opacity=".6"/>`;
    if (o.hat === 'casquette-arriere') return `<path d="M-15 -5 Q-16.4 -29 0 -29 Q16.4 -29 15 -5 Q0 -8 -15 -5 Z" fill="${radial(l, c, d, '35%', '25%')}"/><path d="M-6 -6 Q0 -11 6 -6" fill="${dark(o.hair ?? '#3a2414', 0.1)}"/><path d="M-6 -6.6 H6" stroke="${d}" stroke-width="1.2"/><path d="M-14 -24 Q0 -36 14 -24 L12 -27 Q0 -34 -12 -27 Z" fill="${d}"/>`;
    if (o.hat === 'bob') return `<path d="M-12.5 -12 Q-13 -29 0 -29 Q13 -29 12.5 -12 Z" fill="${radial(l, c, d, '35%', '20%')}"/><path d="M-20 -6 L-13 -14 H13 L20 -6 Q0 -2 -20 -6 Z" fill="${c}"/><path d="M-20 -6 Q0 -2 20 -6" stroke="${d}" stroke-width=".8" fill="none"/><path d="M-12.5 -13 H12.5" stroke="${d}" stroke-width="1.6"/><path d="M-8 -26 q8 -3 14 0" stroke="${l}" stroke-width=".8" fill="none" opacity=".6"/>`;
    if (o.hat === 'bonnet') return `<path d="M-15 -6 Q-16.6 -35 0 -35.6 Q16.6 -35 15 -6 Z" fill="${radial(l, c, d, '40%', '20%')}"/>${Array.from({ length: 9 }, (_, k) => `<path d="M${-12 + k * 3} -12 Q${-11 + k * 2.6} -26 ${-6 + k * 1.4} -33" stroke="${d}" stroke-width=".5" fill="none" opacity=".6"/>`).join('')}<path d="M-16 -4 Q0 -1 16 -4 L15.6 -12 Q0 -15 -15.6 -12 Z" fill="${o.hatBand ?? dark(c, 0.15)}"/><path d="M-16 -4 Q0 -1 16 -4" stroke="${dark(c, 0.6)}" stroke-width="1.6" fill="none"/>${Array.from({ length: 16 }, (_, k) => `<path d="M${-15 + k * 2} -12.6 v8.6" stroke="${d}" stroke-width=".45" opacity=".55"/>`).join('')}`;
    return '';
  }
  /**
   * o : skin, hair, style, eyes, beard, glasses, hat, hatCol, mouth, turn (−1…1), tired, brows
   */
  function head(o) {
    const sk = o.skin ?? '#e2ae86', sd = dark(sk, 0.32), t = (o.turn ?? 0) * 2.6, eye = o.eyes ?? '#4a2c1a';
    let s = hairBack(o);
    s += `<path d="M-6.4 14 L-6.6 33 Q0 36 6.6 33 L6.4 14 Z" fill="${dark(sk, 0.12)}"/><path d="M-6.4 22 Q0 28 6.4 22 L6.4 18 Q0 24 -6.4 18 Z" fill="${sd}" opacity=".5"/>`;
    s += [-1, 1].map((d) => `<ellipse cx="${f(d * 13.4 + t * 0.3)}" cy="2" rx="2.6" ry="4.6" fill="${dark(sk, 0.08)}"/><path d="M${f(d * 13.4 + t * 0.3)} -.6 q${-d * 1.2} 2.2 0 4.6" stroke="${sd}" stroke-width=".7" fill="none"/>`).join('');
    s += `<path d="${FACE}" fill="${skinFill(sk)}"/>`;
    s += `<path d="M13 -3 Q13 9 9.5 15.5 Q5 23 0 23 Q6 17 9 9 Q11.4 2 13 -3 Z" fill="${sd}" opacity=".22"/><path d="M-12.6 -6 Q-12 6 -9 13" stroke="${sd}" stroke-width="2.4" fill="none" opacity=".14"/>`;
    s += `<ellipse cx="${f(-7 + t)}" cy="8.4" rx="3.6" ry="2.2" fill="#e0706a" opacity=".14"/><ellipse cx="${f(7 + t)}" cy="8.4" rx="3.6" ry="2.2" fill="#e0706a" opacity=".14"/>`;
    // yeux
    s += [-1, 1].map((d) => {
      const x = d * 5.4 + t;
      let e = `<path d="M${f(x - 3.4)} 1 Q${f(x)} -1.2 ${f(x + 3.4)} 1 Q${f(x)} 2.9 ${f(x - 3.4)} 1 Z" fill="#fbf6ef"/><circle cx="${f(x + t * 0.12)}" cy="1.05" r="1.45" fill="${eye}"/><circle cx="${f(x + t * 0.12)}" cy="1.05" r=".62" fill="#0e0806"/><circle cx="${f(x + t * 0.12 - 0.5)}" cy=".5" r=".35" fill="#fff"/><path d="M${f(x - 3.7)} .9 Q${f(x)} -1.5 ${f(x + 3.7)} .9" stroke="${dark(sk, 0.62)}" stroke-width=".85" fill="none"/>`;
      e += `<path d="M${f(x - 3)} 2.9 q3 1.1 6 0" stroke="${sd}" stroke-width=".5" fill="none" opacity=".7"/>`;
      if (o.tired) e += `<path d="M${f(x - 3.2)} 3.8 q3.2 2.2 6.4 0 M${f(x - 2.6)} 5.2 q2.6 1.4 5.2 0" stroke="${sd}" stroke-width=".6" fill="none" opacity=".65"/>`;
      const bw = o.brows === 'up' ? -1.4 : o.brows === 'frown' ? 1 : 0;
      e += `<path d="M${f(x - 4)} ${f(-3.2 + (o.brows === 'frown' ? -d * 0.6 : 0))} Q${f(x)} ${f(-5.4 + bw)} ${f(x + 4)} ${f(-3.4 + (o.brows === 'frown' ? d * 0.8 : 0))}" stroke="${o.browCol ?? dark(o.hair ?? '#3a2414', 0.1)}" stroke-width="1.35" fill="none" stroke-linecap="round"/>`;
      return e;
    }).join('');
    if (o.wrinkles) s += `<g stroke="${sd}" fill="none" opacity=".5" stroke-width=".55"><path d="M-8 -9.6 q8 -2 16 0 M-6 -12 q6 -1.6 12 0"/><path d="M${f(t - 4.6)} 9 Q${f(t - 6.6)} 13 ${f(t - 6)} 16.4 M${f(t + 5.4)} 9 Q${f(t + 7.2)} 13 ${f(t + 6.4)} 16.4"/><path d="M-9.6 1 l-2 -.6 M-9.4 2.4 l-2.2 .4 M9.6 1 l2 -.6 M9.4 2.4 l2.2 .4"/></g>`;
    // nez
    s += `<path d="M${f(t + 0.8)} 1.6 Q${f(t + 0.4)} 6.4 ${f(t - 1.8)} 8.8 Q${f(t - 0.2)} 10.6 ${f(t + 2.8)} 9.2" stroke="${sd}" stroke-width=".9" fill="none"/><path d="M${f(t - 2)} 9.4 q.6 .8 1.4 .6 M${f(t + 1.6)} 9.6 q.6 .2 1.2 -.4" stroke="${dark(sk, 0.5)}" stroke-width=".6" fill="none"/><path d="M${f(t + 1.6)} 2.4 Q${f(t + 2)} 6 ${f(t + 2)} 7.6" stroke="#fff" stroke-width=".7" opacity=".3" fill="none"/>`;
    // bouche
    const m = o.mouth ?? 'neutral', mx = t * 0.9, lip = o.lip ?? lerpHex(sk, '#a0403a', 0.45);
    if (m === 'smile') s += `<path d="M${f(mx - 5)} 13.4 Q${f(mx)} 18.6 ${f(mx + 5)} 13.4 Q${f(mx)} 15 ${f(mx - 5)} 13.4 Z" fill="#fff"/><path d="M${f(mx - 5.4)} 13.2 Q${f(mx)} 19 ${f(mx + 5.4)} 13.2" stroke="${lip}" stroke-width="1" fill="none"/><path d="M${f(mx - 6.4)} 12.4 q.8 .6 1 1.4 M${f(mx + 6.4)} 12.4 q-.8 .6 -1 1.4" stroke="${sd}" stroke-width=".6" fill="none"/>`;
    else if (m === 'grin') s += `<path d="M${f(mx - 6)} 12.8 Q${f(mx)} 21 ${f(mx + 6)} 12.8 Z" fill="#3a1414"/><path d="M${f(mx - 5.4)} 13.2 Q${f(mx)} 15.2 ${f(mx + 5.4)} 13.2 L${f(mx + 4.6)} 14.6 Q${f(mx)} 16 ${f(mx - 4.6)} 14.6 Z" fill="#fff"/><path d="M${f(mx - 6.4)} 12.6 Q${f(mx)} 21.4 ${f(mx + 6.4)} 12.6" stroke="${lip}" stroke-width=".9" fill="none"/>`;
    else if (m === 'open') s += `<ellipse cx="${f(mx)}" cy="15" rx="3" ry="2.2" fill="#3a1414"/><path d="M${f(mx - 3.4)} 14.6 Q${f(mx)} 12 ${f(mx + 3.4)} 14.6" stroke="${lip}" stroke-width="1" fill="none"/>`;
    else if (m === 'pout') s += `<path d="M${f(mx - 4)} 15 Q${f(mx)} 13.4 ${f(mx + 4)} 15" stroke="${lip}" stroke-width="1.2" fill="none"/><path d="M${f(mx - 2.4)} 16.6 q2.4 .8 4.8 0" stroke="${sd}" stroke-width=".6" fill="none"/>`;
    else s += `<path d="M${f(mx - 4.2)} 14.4 Q${f(mx)} 15.6 ${f(mx + 4.2)} 14.4" stroke="${lip}" stroke-width="1.15" fill="none"/><path d="M${f(mx - 2.4)} 16.4 q2.4 .8 4.8 0" stroke="${sd}" stroke-width=".5" fill="none" opacity=".7"/>`;
    // barbe
    const bc = o.beardCol ?? o.hair ?? '#3a2414';
    if (o.beard === 'barbe') s += `<path d="M-13 1 Q-12.5 13 -7 19 Q0 25.4 7 19 Q12.5 13 13 1 Q11 9 7 10.4 Q3.5 9 0 10.2 Q-3.5 9 -7 10.4 Q-11 9 -13 1 Z" fill="${bc}" opacity=".92"/><path d="M${f(mx - 4.6)} 14 Q${f(mx)} 15.4 ${f(mx + 4.6)} 14" stroke="${lip}" stroke-width="1" fill="none"/>`;
    if (o.beard === 'barbe' || o.beard === 'moustache') s += `<path d="M${f(mx - 5)} 12.2 Q${f(mx)} 10 ${f(mx + 5)} 12.2 Q${f(mx + 2.6)} 13.2 ${f(mx)} 12.6 Q${f(mx - 2.6)} 13.2 ${f(mx - 5)} 12.2 Z" fill="${bc}"/>`;
    if (o.beard === 'courte') s += `<path d="M-13 1 Q-12.5 13 -7 19 Q0 25.4 7 19 Q12.5 13 13 1 Q11 9 7 10.4 Q3.5 9 0 10.2 Q-3.5 9 -7 10.4 Q-11 9 -13 1 Z" fill="${bc}" opacity=".32"/>${Array.from({ length: 34 }, (_, k) => { const a = 0.2 + (k / 34) * 2.74, rr = 9 + (k % 4) * 1.4; return `<circle cx="${f(Math.cos(a) * rr * 1.15)}" cy="${f(9 + Math.sin(a) * rr)}" r=".35" fill="${bc}" opacity=".7"/>`; }).join('')}<path d="M${f(mx - 4.6)} 12.2 Q${f(mx)} 10.6 ${f(mx + 4.6)} 12.2" stroke="${bc}" stroke-width="1.2" fill="none" opacity=".55"/>`;
    s += hairTop(o);
    // lunettes
    if (o.glasses === 'clair') s += [-1, 1].map((d) => `<rect x="${f(d * 5.4 + t - 4.4)}" y="-2.6" width="8.8" height="6.6" rx="2.6" fill="#ffffff" fill-opacity=".14" stroke="${o.glassCol ?? '#c9b9a0'}" stroke-width=".7"/>`).join('') + `<path d="M${f(t - 1)} .2 Q${f(t)} -.8 ${f(t + 1)} .2 M${f(t - 9.8)} -.6 L-13.6 -1.4 M${f(t + 9.8)} -.6 L13.6 -1.4" stroke="${o.glassCol ?? '#c9b9a0'}" stroke-width=".7" fill="none"/><path d="M${f(t - 8)} -1.6 l2 -.6 M${f(t + 3)} -1.6 l2 -.6" stroke="#fff" stroke-width=".6" opacity=".7"/>`;
    if (o.glasses === 'aviateur') s += [-1, 1].map((d) => { const x = d * 5.6 + t; return `<path d="M${f(x - 5)} -2.4 Q${f(x)} -3.6 ${f(x + 5)} -2.4 Q${f(x + 5.4)} 4.4 ${f(x + d * 1)} 5.6 Q${f(x - 4.4)} 5.4 ${f(x - 5)} -2.4 Z" fill="${linear(['#1a2430', '#55606e'], 0, 1)}" stroke="#c9b27a" stroke-width=".55"/><path d="M${f(x - 3.4)} -1.4 l2.2 -.6" stroke="#fff" stroke-width=".6" opacity=".55"/>`; }).join('') + `<path d="M${f(t - 0.6)} -2.6 H${f(t + 0.6)} M${f(t - 1.2)} -1.4 Q${f(t)} -2.4 ${f(t + 1.2)} -1.4 M${f(t - 10.6)} -2 L-13.6 -2.4 M${f(t + 10.6)} -2 L13.6 -2.4" stroke="#c9b27a" stroke-width=".55" fill="none"/>`;
    s += hat(o);
    return s;
  }

  /* masques */
  function masqueCheval(o = {}) {
    const c = o.col ?? '#7a4022', d = dark(c, 0.4), l = light(c, 0.25);
    return `<path d="M-6.4 14 L-6.6 33 Q0 36 6.6 33 L6.4 14 Z" fill="${d}"/><path d="M-12 -18 L-15 -34 L-7 -24 Z M10 -20 L14 -36 L5 -25 Z" fill="${c}" stroke="${d}" stroke-width=".6"/><path d="M-14 -6 Q-16 -26 -2 -28 Q14 -28 15 -10 Q17 6 20 18 Q22 30 12 34 Q2 36 -2 30 Q-8 22 -10 12 Q-15 6 -14 -6 Z" fill="${radial(l, c, d, '35%', '30%')}"/><path d="M-2 -28 Q-12 -18 -14 -4" stroke="#2a140a" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="-8" cy="-6" rx="2" ry="2.8" fill="#111"/><circle cx="-8.6" cy="-7" r=".6" fill="#fff"/><ellipse cx="9" cy="-8" rx="1.6" ry="2.4" fill="#111"/><path d="M2 24 Q10 30 18 24 Q20 34 10 35 Q2 34 2 24 Z" fill="#1d0e08"/><path d="M5 26 l2 3 l2 -3 l2 3 l2 -3 l2 3" stroke="#e8e0c8" stroke-width="1.2" fill="none"/><ellipse cx="14" cy="18" rx="2" ry="1.2" fill="#140804"/><path d="M-2 4 Q4 0 10 6" stroke="${l}" stroke-width="1.4" fill="none" opacity=".5"/>`;
  }
  function masqueAraignee() {
    const c = '#c8182a', d = dark(c, 0.4);
    let s = `<path d="M-6.4 14 L-6.6 33 Q0 36 6.6 33 L6.4 14 Z" fill="${d}"/><path d="M-14 -4 Q-15 -26 0 -26.6 Q15 -26 14 -4 Q14 10 10 17 Q5 24 0 24 Q-5 24 -10 17 Q-14 10 -14 -4 Z" fill="${radial(light(c, 0.22), c, d, '40%', '30%')}"/>`;
    s += `<g stroke="#5a0a10" stroke-width=".45" fill="none" opacity=".85">${Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return `<path d="M0 2 L${f(Math.cos(a) * 26)} ${f(2 + Math.sin(a) * 28)}"/>`; }).join('')}${[6, 11, 16, 21].map((rr) => `<path d="${Array.from({ length: 13 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return `${k ? 'Q' + f(Math.cos(a - 0.26) * rr * 0.86) + ' ' + f(2 + Math.sin(a - 0.26) * rr * 0.92) + ' ' : 'M'}${f(Math.cos(a) * rr)} ${f(2 + Math.sin(a) * rr * 1.05)}`; }).join(' ')}"/>`).join('')}</g>`;
    s += [-1, 1].map((d2) => `<path d="M${d2 * 2} -1 Q${d2 * 7} -9 ${d2 * 13} -6 Q${d2 * 12} 4 ${d2 * 2.6} 3.6 Z" fill="#f4f6fa" stroke="#111" stroke-width="1.3"/>`).join('');
    return s;
  }

  /* ───── le corps ───── */
  const TORSO = 'M-25 38 Q-24 31 -14 30 L-7 28 Q0 33 7 28 L14 30 Q24 31 25 38 L23.4 103 Q0 107 -23.4 103 Z';
  const ARMS = {
    down: [[27, 68], [28, 99]], hip: [[36, 66], [24, 95]], flex: [[42, 58], [33, 34]], hold: [[29, 72], [12, 99]],
    chest: [[30, 70], [7, 52]], shoulder: [[42, 38], [58, 40]], up: [[33, 8], [35, -22]], peace: [[34, 60], [26, 28]],
    face: [[24, 64], [6, -6]], table: [[34, 70], [14, 84]], selfie: [[40, 70], [70, 110]], wave: [[42, 30], [46, 0]],
    front: [[30, 66], [16, 82]],
  };
  function arm(o, side, pose) {
    const sk = o.skin ?? '#e2ae86', top = o.top ?? '#fff', long = o.kind !== 'tee' && o.kind !== 'jersey' && o.kind !== 'debardeur';
    const S = [side * 22.5, 37], [E0, H0] = ARMS[pose] ?? ARMS.down, E = [side * E0[0], E0[1]], H = [side * H0[0], H0[1]];
    const sleeve = String(top).startsWith('url') ? (o.sleeveCol ?? '#333') : top;
    let s = '';
    if (long) {
      s += `<path d="M${f(S[0])} ${f(S[1])} L${f(E[0])} ${f(E[1])} L${f(H[0])} ${f(H[1])}" stroke="${o.sleeveFill ?? sleeve}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${f(S[0])} ${f(S[1])} L${f(E[0])} ${f(E[1])} L${f(H[0])} ${f(H[1])}" stroke="${dark(sleeve, 0.35)}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".25" transform="translate(${side * 1.6} 0)"/>`;
      if (o.kind === 'camo') s += `<path d="M${f(S[0])} ${f(S[1])} L${f(E[0])} ${f(E[1])} L${f(H[0])} ${f(H[1])}" stroke="${camo()}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    } else {
      const m = [S[0] + (E[0] - S[0]) * 0.5, S[1] + (E[1] - S[1]) * 0.5];
      s += `<path d="M${f(S[0])} ${f(S[1])} L${f(E[0])} ${f(E[1])} L${f(H[0])} ${f(H[1])}" stroke="${sk}" stroke-width="8.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${f(S[0])} ${f(S[1])} L${f(E[0])} ${f(E[1])} L${f(H[0])} ${f(H[1])}" stroke="${dark(sk, 0.3)}" stroke-width="8.4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".3" transform="translate(${side * 1.8} 0) scale(1)"/>`;
      s += `<path d="M${f(S[0])} ${f(S[1])} L${f(m[0])} ${f(m[1])}" stroke="${o.sleeveFill ?? sleeve}" stroke-width="12.4" stroke-linecap="round"/>`;
      if (o.damier) s += `<path d="M${f(S[0])} ${f(S[1])} L${f(m[0])} ${f(m[1])}" stroke="${damier()}" stroke-width="11" stroke-linecap="round" opacity=".9"/>`;
    }
    // la main
    const ang = Math.atan2(H[1] - E[1], H[0] - E[0]);
    if (pose === 'peace') s += `<g transform="translate(${f(H[0])} ${f(H[1])})"><ellipse rx="4.4" ry="4.8" fill="${sk}"/><path d="M-1.6 -3 L-4 -13 M1.6 -3 L3.6 -13" stroke="${sk}" stroke-width="2.6" stroke-linecap="round"/><path d="M-3 -1 h6" stroke="${dark(sk, 0.35)}" stroke-width=".5"/></g>`;
    else if (pose === 'face') s += `<g transform="translate(${f(H[0])} ${f(H[1])}) rotate(${side > 0 ? -18 : 18})"><path d="M-9 -4 Q-9 -9 -4 -9 L8 -8 Q12 -7 11 -3 L10 5 Q4 8 -4 6 Q-9 4 -9 -4 Z" fill="${sk}"/><path d="M-4 -8 L-5 4 M0 -8.6 L-.6 5.6 M4 -8.4 L4 6 M7.6 -7.6 L8 4" stroke="${dark(sk, 0.35)}" stroke-width=".55"/><path d="M-9 -2 Q-10 4 -6 8" stroke="${dark(sk, 0.25)}" stroke-width=".7" fill="none"/></g>`;
    else s += `<g transform="translate(${f(H[0])} ${f(H[1])}) rotate(${f((ang * 180) / Math.PI - 90)})"><ellipse rx="4.6" ry="5.4" fill="${sk}"/><path d="M-3 2.4 h6 M-3 .4 h6" stroke="${dark(sk, 0.35)}" stroke-width=".45"/><ellipse cx="-.6" cy="-1.6" rx="2" ry="1.4" fill="#fff" opacity=".15"/></g>`;
    return s;
  }
  function torso(o) {
    const top = o.top ?? '#fff', kind = o.kind ?? 'tee';
    let s = `<path d="${TORSO}" fill="${kind === 'camo' ? camo() : clothFill(top)}"/>`;
    if (o.damier) s += `<path d="M-25 38 Q-24 31 -14 30 L-7 28 L-9 44 Q-18 46 -24.6 52 Z M25 38 Q24 31 14 30 L7 28 L9 44 Q18 46 24.6 52 Z" fill="${damier()}"/><path d="M-9 44 Q-18 46 -24.6 52 M9 44 Q18 46 24.6 52" stroke="${o.trim ?? '#111'}" stroke-width="1" fill="none"/>`;
    if (o.txt) s += `<text x="0" y="${o.numY ? o.numY - 22 : 52}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="5" textLength="${o.txtW ?? 34}" lengthAdjust="spacingAndGlyphs" fill="${o.numCol ?? '#111'}">${o.txt}</text>`;
    if (o.num != null) s += `<text x="0" y="${o.numY ?? 80}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${o.numSize ?? 28}" fill="${o.numCol ?? '#111'}" letter-spacing="-1">${o.num}</text>`;
    if (kind === 'hoodie') s += `<path d="M-16 30 Q-20 18 -12 14 Q0 22 12 14 Q20 18 16 30 Q8 34 0 34 Q-8 34 -16 30 Z" fill="${dark(top, 0.2)}"/><path d="M-3 34 L-4 52 M3 34 L4 50" stroke="${light(top, 0.4)}" stroke-width=".9"/><path d="M-14 74 Q0 70 14 74 L16 94 H-16 Z" fill="${dark(top, 0.12)}" stroke="${dark(top, 0.3)}" stroke-width=".6"/>`;
    if (kind === 'zip') s += `<path d="M-12 29 Q-18 18 -11 14 L-4 30 Z M12 29 Q18 18 11 14 L4 30 Z" fill="${dark(top, 0.25)}"/><path d="M0 32 V104" stroke="${light(top, 0.5)}" stroke-width="1"/><path d="M-6 30 Q0 40 6 30 L4 104 H-4 Z" fill="${o.inner ?? '#8a8a6a'}"/>`;
    if (kind === 'costume') s += `<path d="M-9 29 L0 60 L9 29 Q0 33 -9 29 Z" fill="${o.shirt ?? '#f4f4f6'}"/><path d="M-1.8 31 H1.8 L2.6 37 L1.4 60 L0 63 L-1.4 60 L-2.6 37 Z" fill="${o.tie ?? '#111'}"/><path d="M-9 29 L-15 36 L-8 48 L0 64 L-3 48 Z M9 29 L15 36 L8 48 L0 64 L3 48 Z" fill="${dark(top, 0.25)}"/><path d="M-15 36 L-8 48 M15 36 L8 48" stroke="${light(top, 0.25)}" stroke-width=".6"/><circle cx="1" cy="74" r="1.2" fill="${dark(top, 0.5)}"/><circle cx="1" cy="86" r="1.2" fill="${dark(top, 0.5)}"/><path d="M-19 54 h8 l-1 2 h-6 Z" fill="#fff"/><path d="M-18 54 l1.6 -2.4 l1.6 2.4 l1.6 -2.4 l1.6 2.4" stroke="#fff" stroke-width=".8" fill="none"/>`;
    if (kind === 'sweat') s += `<path d="M-8 28.4 Q0 35.6 8 28.4" stroke="${dark(top, 0.25)}" stroke-width="2.6" fill="none"/><path d="M-23 98 Q0 103 23 98 L23.4 103 Q0 107 -23.4 103 Z" fill="${dark(top, 0.18)}"/>`;
    if (kind === 'camo') s += `<path d="M-8 28 L-2 40 L-10 44 Z M8 28 L2 40 L10 44 Z" fill="${dark('#7d8456', 0.15)}"/><path d="M0 34 V104" stroke="#3d3a26" stroke-width=".8"/>${[44, 60, 76, 92].map((y) => `<circle cx="1.6" cy="${y}" r="1" fill="#3a3a22"/>`).join('')}<rect x="-18" y="48" width="12" height="12" rx="1" fill="none" stroke="#3d3a26" stroke-width=".7"/><rect x="6" y="48" width="12" height="12" rx="1" fill="none" stroke="#3d3a26" stroke-width=".7"/>`;
    if (kind === 'tee' || kind === 'jersey') s += `<path d="M-7.6 28.6 Q0 36 7.6 28.6" stroke="${o.trim ?? dark(top, 0.25)}" stroke-width="1.8" fill="none"/>`;
    s += `<path d="${TORSO}" fill="${fold()}"/><path d="M-14 60 Q-10 72 -14 92 M12 58 Q8 74 12 94 M-4 96 Q0 100 4 96" stroke="#000" stroke-width="2.4" opacity=".07" fill="none"/>`;
    return s;
  }
  function legs(o) {
    const sk = o.skin ?? '#e2ae86', b = o.bottoms ?? '#16161a', sock = o.socks ?? '#111', shoe = o.shoes ?? '#e9e9ee', long = o.pants;
    const pose = o.legs ?? 'stand';
    if (pose === 'none') return '';
    const leg = (pts, w = 10) => `<path d="M${pts.map((q) => `${f(q[0])} ${f(q[1])}`).join(' L')}" stroke="${long ? b : sk}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${pts.map((q) => `${f(q[0] + 2)} ${f(q[1])}`).join(' L')}" stroke="#000" stroke-width="${w - 4}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".12"/>`;
    const foot = (x, y, k = 1, dir = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k * dir)} ${f(k)})"><path d="M-6 -4 L-6 2 Q-6 5 0 5 L10 5 Q13 5 12 1 Q10 -2 3 -3 L2 -6 L-5 -6 Z" fill="${shoe}"/><path d="M-6 4 H12" stroke="${dark(shoe, 0.35)}" stroke-width="1.4"/></g>`;
    let s = '';
    if (pose === 'stand') {
      s += leg([[-11, 120], [-12, 158], [-12, 190]]) + leg([[11, 120], [12, 158], [12, 190]]);
      if (!long) s += `<path d="M-12 180 V192 M12 180 V192" stroke="${sock}" stroke-width="10.4"/>`;
      s += foot(-14, 196, 1, -1) + foot(14, 196);
    } else if (pose === 'kneel') {
      s += `<ellipse cx="-14" cy="160" rx="10" ry="3.4" fill="#000" opacity=".25"/><ellipse cx="14" cy="160" rx="10" ry="3.4" fill="#000" opacity=".25"/>`;
      s += leg([[-11, 120], [-14, 154]], 12) + leg([[11, 120], [14, 154]], 12);
      s += `<ellipse cx="-14" cy="155" rx="6.4" ry="4.4" fill="${long ? dark(b, 0.1) : dark(sk, 0.08)}"/><ellipse cx="14" cy="155" rx="6.4" ry="4.4" fill="${long ? dark(b, 0.1) : dark(sk, 0.08)}"/>`;
    } else if (pose === 'sit') {
      s += leg([[-10, 112], [-22, 128], [-28, 170]], 11.6) + leg([[10, 112], [24, 124], [34, 168]], 11.6);
      if (!long) s += `<path d="M-28 160 L-29 172 M34 158 L35 170" stroke="${sock}" stroke-width="11"/>`;
      s += foot(-30, 178, 1.3, -1) + foot(37, 175, 1.3);
    } else if (pose === 'cross') {
      s += leg([[-10, 112], [10, 128], [22, 132]], 11) + leg([[10, 112], [-10, 128], [-22, 132]], 11);
    }
    const sh = long ? '' : `<path d="M-23.6 101 L-25 ${pose === 'sit' ? 122 : 128} Q-12 132 -1 128 L0 114 L1 128 Q12 132 25 ${pose === 'sit' ? 122 : 128} L23.6 101 Z" fill="${clothFill(b)}"/><path d="M-23.6 101 L-25 128 Q-12 132 -1 128 L0 114 L1 128 Q12 132 25 128 L23.6 101 Z" fill="${fold()}"/>`;
    const pt = long ? `<path d="M-23.6 101 L-24 116 Q-12 122 0 118 Q12 122 24 116 L23.6 101 Z" fill="${clothFill(b)}"/>` : '';
    return s + sh + pt;
  }
  /**
   * Personnage complet. o : head(), torso() et legs() options + x, y, k, armL, armR, mask, flip.
   */
  function person(o) {
    const L = o.armL ?? 'down', R = o.armR ?? 'down';
    const late = ['face', 'peace', 'chest', 'hold', 'table', 'front'];
    let s = `<g transform="translate(${f(o.x)} ${f(o.y)}) scale(${f((o.flip ? -1 : 1) * (o.k ?? 1))} ${f(o.k ?? 1)})">`;
    if (o.shadow !== false) s += `<ellipse cx="0" cy="${o.legs === 'sit' ? 182 : o.legs === 'kneel' ? 160 : 202}" rx="${o.legs === 'sit' ? 46 : 30}" ry="5" fill="#000" opacity=".28"/>`;
    s += legs(o);
    if (!late.includes(L)) s += arm(o, -1, L);
    if (!late.includes(R)) s += arm(o, 1, R);
    s += torso(o);
    s += o.mask === 'cheval' ? masqueCheval(o.maskOpt) : o.mask === 'araignee' ? masqueAraignee() : head(o);
    if (late.includes(L)) s += arm(o, -1, L);
    if (late.includes(R)) s += arm(o, 1, R);
    return s + `</g>`;
  }

  return { pattern, head, torso, legs, arm, person, masqueCheval, masqueAraignee, radial, linear, skinFill, clothFill, fold, sheen, damier, camo, dark, light, defs: () => `<defs>${defs.join('')}</defs>` };
}
