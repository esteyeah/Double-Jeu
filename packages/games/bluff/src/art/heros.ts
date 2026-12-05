// @ts-nocheck
/**
 * Nouveaux sujets du style « conte onirique » (chacun n'apparaît que sur une seule carte).
 * Chaque sujet se dessine autour de (0, 0) : le point posé au sol (g), le centre (s) ou la
 * ligne d'eau (w), à l'échelle k. `K` fournit les petits outils de dessin partagés.
 */
import { f, bt, smooth, lerpHex, star4, pick } from './kit';

export function nouveauxHeros(K) {
  const { fig, birds, glowDot, cloud, crescent, pineTree, roundTree, PAINT } = K;
  const at = (x, y, k, inner) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${inner}</g>`;
  const note = (x, y, col, s = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})" fill="${col}"><ellipse rx="3.2" ry="2.3" transform="rotate(-20)"/><rect x="2.4" y="-12" width="1.1" height="12"/><path d="M3.5 -12 q5 2 4 7" stroke="${col}" stroke-width="1.1" fill="none"/></g>`;
  const H = {};

  H.baignoire = { kind: 'w', draw(c, x, y, k) {
    const { P, p } = c, en = lerpHex('#f4f1ea', P.light, 0.2);
    let t = [30, 46, 60].map((rx, i) => `<ellipse cy="6" rx="${rx}" ry="${f(rx * 0.12)}" fill="none" stroke="${P.light}" stroke-width=".8" opacity="${0.5 - i * 0.12}"/>`).join('');
    t += `<path d="M-2 -30 V-112" stroke="#8a5a3a" stroke-width="2.4"/><path d="M0 -108 L40 -96 L36 -46 L0 -40 Z" fill="#e76f51"/>${[0, 1, 2].map((i) => `<path d="M${f(1 + i * 0.4)} ${-100 + i * 18} L${f(38 - i * 0.6)} ${-89 + i * 16}" stroke="#f4f1de" stroke-width="4"/>`).join('')}<path d="M-2 -112 l-12 3 l12 4 Z" fill="#e9c46a"/>`;
    t += `<path d="M-48 -32 H50 Q54 -32 52 -24 Q48 4 28 6 H-26 Q-46 4 -50 -24 Q-52 -32 -48 -32 Z" fill="${en}"/><path d="M-46 -24 Q0 -14 48 -24" stroke="#000" stroke-width="5" opacity=".06" fill="none"/>`;
    t += `<ellipse cx="0" cy="-31" rx="49" ry="4" fill="#7cc6e6"/>${Array.from({ length: 9 }, (_, i) => `<circle cx="${-40 + i * 10}" cy="${-34 - (i % 3)}" r="${3 + (i % 2) * 2}" fill="#fff" opacity=".9"/>`).join('')}`;
    t += `<circle cx="-22" cy="-40" r="6" fill="${lerpHex('#e8c0a0', P.mid, 0.2)}"/><path d="M-29 -42 Q-22 -52 -15 -42 Z" fill="#ff8fab"/><path d="M-30 -43 H-14" stroke="#fff" stroke-width="1.4" stroke-dasharray="1.5 1.5"/>`;
    t += `<g transform="translate(40 -40)"><ellipse rx="10" ry="6.5" fill="#ffd23f"/><circle cx="7" cy="-8" r="5.5" fill="#ffd23f"/><path d="M11 -8 l6 1 l-6 2 Z" fill="#f77f00"/><circle cx="8" cy="-9.5" r="1" fill="#111"/><path d="M-6 -2 q4 -4 8 0" stroke="#e0a800" stroke-width="1.2" fill="none"/></g>`;
    t += `<path d="M-40 4 q-3 6 -8 6 M38 4 q3 6 8 6" stroke="#c9a24a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    return at(x, y, k, PAINT(c, t));
  } };

  H.puits = { kind: 'g', draw(c, x, y, k) {
    const { P, p, r } = c, st = lerpHex('#9a8f88', P.mid, 0.35), wd = lerpHex('#6b4a32', P.near, 0.3);
    let t = `<ellipse cy="2" rx="34" ry="5" fill="${P.ink}" opacity=".25"/><rect x="-26" y="-30" width="52" height="30" fill="${st}"/>`;
    for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) t += `<rect x="${-26 + i * 11 + (j % 2) * 5}" y="${-29 + j * 10}" width="9" height="8" rx="2" fill="${lerpHex(st, '#ffffff', (i + j) % 3 * 0.06)}" stroke="${lerpHex(st, '#000000', 0.25)}" stroke-width=".6"/>`;
    t += `<ellipse cy="-30" rx="28" ry="7" fill="${lerpHex(st, '#000000', 0.2)}"/><ellipse cy="-30" rx="22" ry="5" fill="#0b0d26"/>${[[-8, -31], [6, -29], [12, -31], [-2, -30]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r=".9" fill="#fff"/>`).join('')}`;
    t += `<path d="M-24 -30 V-78 M24 -30 V-78" stroke="${wd}" stroke-width="3.4"/><path d="M-34 -74 L0 -96 L34 -74 Z" fill="${lerpHex('#a4513b', P.mid, 0.3)}"/><path d="M-22 -64 H22" stroke="${wd}" stroke-width="3"/><path d="M6 -64 V-44" stroke="${P.light}" stroke-width=".7"/><path d="M1 -44 H11 L10 -36 H2 Z" fill="${wd}"/>`;
    const up = Array.from({ length: 9 }, (_, i) => { const tt = i / 8; return `<g filter="url(#${p}glow)">${star4(f(-4 + Math.sin(i * 1.3) * 14 * tt), f(-40 - i * 20), f(1.6 + tt * 3), P.warm)}</g>`; }).join('');
    return at(x, y, k, up + PAINT(c, t) + fig(-38, 0, 1.2, P.ink, { child: true, arm: [6, -10] }));
  } };

  H.velo = { kind: 'g', draw(c, x, y, k) {
    const { P, p } = c, road = lerpHex('#4a4a58', P.near, 0.3), dir = x < 100 ? 1 : -1;
    const pts = [[-30, 6], [10, -10], [40, -60], [10, -120], [-30, -150], [-10, -200], [50, -230]].map(([a, b]) => [a * dir, b]);
    let t = `<path d="${smooth(pts)}" stroke="${lerpHex(road, '#000000', 0.3)}" stroke-width="20" fill="none" stroke-linecap="round" opacity=".5"/><path d="${smooth(pts)}" stroke="${road}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="${smooth(pts)}" stroke="#f4f1de" stroke-width="1.2" fill="none" stroke-dasharray="6 6"/>`;
    const [bx, by] = [36 * dir, -70];
    t += `<g transform="translate(${bx} ${by}) rotate(${dir * -60}) scale(${dir} 1)" stroke="${P.ink}" fill="none" stroke-width="1.4"><circle cx="-9" r="6"/><circle cx="9" r="6"/><path d="M-9 0 L-2 -9 H6 L9 0 M-2 -9 L0 0 L6 -9 M6 -9 L5 -13 H8"/><g fill="${P.ink}" stroke="none"><circle cx="-1" cy="-23" r="2.8"/><path d="M-3 -20 L2 -20 L1 -11 L-3 -11 Z"/></g><path d="M1 -18 L6 -13 M-1 -11 L0 0" stroke-width="1.6"/><path d="M-3 -19 Q-14 -18 -18 -24" stroke="#e63946" stroke-width="2"/></g>`;
    t += cloud(50 * dir, -232, 24, lerpHex(P.mist, '#ffffff', 0.5), 0.95);
    return at(x, y, k, PAINT(c, t)) + birds(x + 10 * dir * k, y - 150 * k, 3, P.ink, k);
  } };

  H.scaphandrier = { kind: 'g', draw(c, x, y, k) {
    const { P, p, r } = c, brass = lerpHex('#c9973e', P.mid, 0.2), suit = lerpHex('#8a7a62', P.mid, 0.3);
    let t = `<path d="M-14 0 L-12 -30 H12 L14 0 Z M-18 0 H-4 V-6 H-18 Z M4 0 H18 V-6 H4 Z" fill="${lerpHex(suit, '#000000', 0.2)}"/><path d="M-16 -30 Q-20 -60 -12 -66 H12 Q20 -60 16 -30 Z" fill="${suit}"/><path d="M-16 -54 Q-26 -40 -22 -28 M16 -54 Q26 -42 24 -30" stroke="${suit}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    t += `<rect x="-16" y="-72" width="32" height="8" rx="2" fill="${brass}"/><circle cy="-88" r="18" fill="${brass}"/><circle cy="-88" r="10" fill="#1b2f3f"/><circle cy="-88" r="10" fill="none" stroke="${lerpHex(brass, '#000000', 0.3)}" stroke-width="2.4"/><path d="M-5 -93 Q-2 -96 2 -95" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>${[-1, 1].map((d) => `<circle cx="${d * 15}" cy="-88" r="4" fill="${lerpHex(brass, '#000000', 0.15)}"/>`).join('')}`;
    t += `<path d="M14 -92 Q50 -110 60 -60 Q66 -20 90 -4" stroke="#3a3a3a" stroke-width="2.4" fill="none"/>`;
    const fish = Array.from({ length: 6 }, () => { const col = pick(r, ['#f4a261', '#e76f51', '#4cc9f0', '#e9c46a']); return `<g transform="translate(${f(bt(r, -70, 70))} ${f(bt(r, -170, -40))}) scale(${pick(r, [1, -1])} 1)"><ellipse rx="6" ry="3" fill="${col}"/><path d="M5 0 l5 -3 v6z" fill="${col}"/></g>`; }).join('');
    const bub = Array.from({ length: 7 }, (_, i) => `<circle cx="${f(Math.sin(i) * 4)}" cy="${-110 - i * 13}" r="${1.5 + i * 0.5}" fill="none" stroke="${P.light}" stroke-width=".8" opacity=".8"/>`).join('');
    return at(x, y, k, fish + PAINT(c, t) + bub);
  } };

  H.carrousel = { kind: 'w', draw(c, x, y, k) {
    const { P, p } = c, gold = '#d4a93a', horse = lerpHex('#f6efe2', P.light, 0.2);
    let t = `<path d="M0 30 V-150" stroke="${gold}" stroke-width="4"/>${Array.from({ length: 18 }, (_, i) => `<path d="M-2 ${26 - i * 10} l4 5" stroke="#c1121f" stroke-width="1.6"/>`).join('')}`;
    t += `<path d="M-60 -150 Q-45 -142 -30 -150 Q-15 -142 0 -150 Q15 -142 30 -150 Q45 -142 60 -150 L50 -170 H-50 Z" fill="${lerpHex('#e76f51', P.mid, 0.2)}"/><path d="M-50 -170 L0 -196 L50 -170 Z" fill="${lerpHex('#f4f1de', P.mid, 0.2)}"/>${[-45, -15, 15, 45].map((xx) => `<circle cx="${xx}" cy="-160" r="2" fill="${P.warm}"/>`).join('')}`;
    t += `<path d="M-34 -56 Q-30 -72 -6 -74 Q20 -76 28 -62 Q34 -50 22 -44 Q0 -40 -24 -44 Q-36 -46 -34 -56 Z" fill="${horse}"/><path d="M22 -66 Q30 -86 40 -96 Q50 -98 52 -90 Q50 -84 42 -82 Q38 -72 30 -60 Z" fill="${horse}"/><path d="M28 -82 Q20 -78 18 -66 M32 -90 Q22 -88 20 -76" stroke="#e9c46a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="45" cy="-91" r="1.2" fill="#111"/>`;
    t += `<path d="M-24 -46 L-40 -26 L-46 -30 M-14 -44 L-20 -20 M14 -44 L28 -26 L34 -30 M22 -46 L40 -40" stroke="${horse}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-12 -74 Q0 -82 12 -74 L10 -62 H-10 Z" fill="#c1121f"/><path d="M-34 -56 Q-52 -50 -50 -30" stroke="#e9c46a" stroke-width="4" fill="none"/>`;
    const splash = Array.from({ length: 7 }, (_, i) => `<circle cx="${-30 + i * 10}" cy="${f(4 - Math.abs(i - 3) * 2)}" r="${2 + (i % 2)}" fill="#fff" opacity=".8"/>`).join('');
    return at(x, y, k, PAINT(c, t) + splash);
  } };

  H.usine = { kind: 'g', draw(c, x, y, k) {
    const { P, p } = c, brick = lerpHex('#a4513b', P.mid, 0.35), dk = lerpHex(brick, '#000000', 0.3);
    let t = `<rect x="-50" y="-36" width="100" height="36" fill="${brick}"/><path d="M-50 -36 L-34 -50 V-36 L-18 -50 V-36 L-2 -50 V-36 L14 -50 V-36 L30 -50 V-36 L50 -50 V-36" fill="${dk}"/>${[-40, -24, -8, 8, 24].map((xx) => `<rect x="${xx}" y="-26" width="9" height="10" fill="${P.warm}" opacity=".9"/>`).join('')}<rect x="36" y="-20" width="9" height="20" fill="${P.ink}"/>`;
    t += [[-36, 50], [-6, 66], [24, 56]].map(([xx, h]) => `<rect x="${xx}" y="${-36 - h}" width="10" height="${h}" fill="${dk}"/><rect x="${xx - 1}" y="${-36 - h}" width="12" height="4" fill="${brick}"/>`).join('');
    const sheep = (sx, sy, s) => `<g transform="translate(${sx} ${sy}) scale(${s})">${cloud(0, 0, 18, '#fbfaf5', 1)}<ellipse cx="18" cy="-8" rx="5" ry="4" fill="#3a3a44"/><path d="M-8 0 v6 M8 0 v6" stroke="#3a3a44" stroke-width="2"/></g>`;
    const puffs = [[-31, -96, 0.5], [-1, -110, 0.6], [29, -100, 0.5]].map(([a, b, s]) => cloud(a, b, 10 * s * 2, '#f4f1ea', 0.9)).join('') + sheep(-40, -150, 0.9) + sheep(26, -176, 1.1) + sheep(-8, -214, 0.8);
    return at(x, y, k, `<g filter="url(#${p}paint)">${puffs}</g>` + PAINT(c, t) + fig(-60, 0, 1.2, P.ink, { arm: [5, -20] }));
  } };

  H.machine = { kind: 'g', draw(c, x, y, k) {
    const { P, p } = c, body = lerpHex('#2f4a3f', P.near, 0.2), dir = x < 100 ? 1 : -1;
    let river = `<path d="M-14 -96 Q${-8 * dir} -130 ${10 * dir} -140 L${30 * dir} -136 Q${8 * dir} -120 14 -96 Z" fill="#f6f1e4"/>`;
    river += `<path d="M18 -10 Q${70 * dir} 0 ${60 * dir} 30 Q${50 * dir} 60 ${110 * dir} 70 L${150 * dir} 70 Q${80 * dir} 50 ${96 * dir} 26 Q${104 * dir} 0 18 -26 Z" fill="#6fb6d8"/><path d="M30 -16 Q${76 * dir} -4 ${70 * dir} 26" stroke="#fff" stroke-width="1" fill="none" opacity=".6"/>`;
    river += `<g transform="translate(${80 * dir} 44)"><path d="M-8 0 Q0 4 8 0 L6 2 H-6 Z" fill="#f6f1e4"/><path d="M0 0 V-10 L6 -2 Z" fill="#f6f1e4"/></g>`;
    let t = `<path d="M-50 0 L-42 -50 H42 L50 0 Z" fill="${body}"/><rect x="-46" y="-70" width="92" height="20" rx="6" fill="${lerpHex(body, '#000000', 0.25)}"/><rect x="-54" y="-74" width="108" height="8" rx="4" fill="#2b2b2b"/><circle cx="-56" cy="-70" r="6" fill="#2b2b2b"/><circle cx="56" cy="-70" r="6" fill="#2b2b2b"/>`;
    t += `<path d="M-16 -70 L-14 -96 H14 L16 -70 Z" fill="#f6f1e4"/>${[0, 1, 2].map((i) => `<path d="M-10 ${-90 + i * 6} H${6 - i * 3}" stroke="#a89878" stroke-width=".8"/>`).join('')}`;
    for (let j = 0; j < 3; j++) for (let i = 0; i < 9 - j; i++) t += `<circle cx="${-36 + j * 4 + i * 9}" cy="${-38 + j * 11}" r="3.4" fill="#f1e4cf" stroke="#111" stroke-width=".8"/>`;
    const letters = ['a', 'z', '?', 'r', 'ê'].map((l, i) => `<text x="${f(-30 + i * 16)}" y="${f(-120 - (i % 2) * 22 - i * 6)}" font-family="Georgia,serif" font-size="${10 + (i % 3) * 3}" fill="${P.light}" opacity=".8">${l}</text>`).join('');
    return at(x, y, k, PAINT(c, river + t) + letters);
  } };

  H.violon = { kind: 'w', draw(c, x, y, k) {
    const { P, p } = c, wood = lerpHex('#a0522d', P.mid, 0.2), dk = lerpHex(wood, '#000000', 0.35);
    let t = `<g transform="rotate(-6)"><path d="M-60 -4 Q-62 -20 -44 -20 Q-30 -20 -26 -14 Q-20 -10 -12 -14 Q-4 -22 14 -20 Q30 -18 34 -10 Q40 -16 50 -14 Q54 -8 50 -2 Q40 2 34 -2 Q28 6 14 6 Q-4 6 -12 0 Q-20 -4 -26 0 Q-32 8 -44 8 Q-62 8 -60 -4 Z" fill="${wood}"/><path d="M50 -8 H72 Q78 -14 84 -8 Q80 -2 72 -6" stroke="${dk}" stroke-width="3" fill="none"/><circle cx="84" cy="-10" r="3" fill="${dk}"/>`;
    t += `<path d="M-28 -12 q2 4 -1 8 M2 -14 q-2 4 1 8" stroke="#1a0f08" stroke-width="1.6" fill="none"/><path d="M-50 -7 H76 M-50 -4 H76 M-50 -1 H76" stroke="#e9d8a6" stroke-width=".4"/></g>`;
    t += fig(-6, -14, 1.4, P.ink) + `<path d="M-2 -28 L-50 18" stroke="#c9a27e" stroke-width="1.4"/><path d="M-50 18 L-56 22" stroke="#f4f1de" stroke-width="2"/>`;
    const notes = [0, 1, 2, 3].map((i) => note(30 + i * 14, -40 - i * 16, P.light, 0.9)).join('');
    const rip = [40, 70].map((rx, i) => `<ellipse cy="8" rx="${rx}" ry="${rx * 0.1}" fill="none" stroke="${P.light}" stroke-width=".8" opacity="${0.5 - i * 0.2}"/>`).join('');
    return at(x, y, k, rip + PAINT(c, t) + notes);
  } };

  H.ruche = { kind: 'g', draw(c, x, y, k) {
    const { P, p, r } = c, hon = lerpHex('#e0a23a', P.mid, 0.2);
    let t = '';
    for (let i = 0; i < 8; i++) { const w = 34 - Math.abs(i - 2.5) * 4 - i * 1.2, yy = -i * 16; t += `<rect x="${f(-w)}" y="${f(yy - 16)}" width="${f(w * 2)}" height="16" rx="8" fill="${lerpHex(hon, '#ffffff', (i % 2) * 0.08)}" stroke="${lerpHex(hon, '#000000', 0.25)}" stroke-width="1"/>`; if (i > 0 && i < 7) t += `<rect x="${f(-6 + (i % 2 ? 10 : -10))}" y="${f(yy - 12)}" width="5" height="7" rx="2" fill="${P.warm}"/>`; }
    t += `<path d="M-8 0 V-12 A8 8 0 0 1 8 -12 V0 Z" fill="#3a2410"/><path d="M-20 -50 q-3 10 0 16 q3 -6 0 -16 M14 -82 q-3 10 0 14" fill="${hon}" stroke="${hon}"/>`;
    t += Array.from({ length: 8 }, () => { const fx = bt(r, -60, 60); return `<path d="M${f(fx)} 0 V-8" stroke="#3f7a4a" stroke-width="1.2"/><circle cx="${f(fx)}" cy="-9" r="3" fill="${pick(r, ['#ff7aa2', '#ffd166', '#ffffff', '#c77dff'])}"/>`; }).join('');
    const bees = Array.from({ length: 7 }, () => { const bx = bt(r, -80, 80), by = bt(r, -170, -30); return `<path d="M${f(bx - 18)} ${f(by + 6)} q8 -14 18 -6" stroke="${P.ink}" stroke-width=".6" stroke-dasharray="1.5 2" fill="none" opacity=".6"/><g transform="translate(${f(bx)} ${f(by)})"><ellipse rx="4" ry="2.8" fill="#ffd23f"/><path d="M-1.5 -2.6 V2.6 M1.2 -2.6 V2.6" stroke="#1a1a1a" stroke-width="1.1"/><ellipse cx="-1" cy="-3.6" rx="2.4" ry="1.6" fill="#fff" opacity=".8"/></g>`; }).join('');
    return at(x, y, k, PAINT(c, t) + bees);
  } };

  H.crayon = { kind: 'g', draw(c, x, y, k) {
    const { P, p } = c, dir = x < 100 ? 1 : -1, graph = lerpHex('#3a3a44', P.ink, 0.3);
    const sketch = `<g stroke="${graph}" fill="none" stroke-width="1.1" opacity=".8"><path d="M${-10 * dir} 0 L${-40 * dir} -40 L${-60 * dir} -20 L${-90 * dir} -70 L${-130 * dir} -10"/><path d="M${-90 * dir} -70 l${-6 * dir} 14 l${8 * dir} -4 l${4 * dir} 8 M${-40 * dir} -40 l${-5 * dir} 10" /><circle cx="${-70 * dir}" cy="-110" r="12"/>${[0, 1, 2, 3].map((i) => `<path d="M${(-20 - i * 28) * dir} ${4 + i} h${-18 * dir}"/>`).join('')}</g>`;
    let t = `<g transform="rotate(${dir * 30})"><path d="M0 0 L-7 -22 H7 Z" fill="#e8c79a"/><path d="M0 0 L-2.4 -7 H2.4 Z" fill="${graph}"/><rect x="-7" y="-140" width="14" height="118" fill="#f2c230"/><rect x="-7" y="-140" width="4.5" height="118" fill="#e0a800"/><rect x="2.5" y="-140" width="4.5" height="118" fill="#ffd95a"/><rect x="-7.5" y="-152" width="15" height="12" fill="#b8b8c0"/><path d="M-7.5 -148 H7.5 M-7.5 -144 H7.5" stroke="#8a8a94" stroke-width=".8"/><rect x="-7" y="-164" width="14" height="12" rx="4" fill="#f28cb1"/></g>`;
    const climber = fig(dir * 44, -78, 1.1, P.ink, { arm: [4, -18] });
    return at(x, y, k, sketch + PAINT(c, t) + climber);
  } };

  H.chateau_sable = { kind: 'g', draw(c, x, y, k) {
    const { P, p, r } = c, sand = '#e6c48a', dk = '#c9a06a';
    let t = `<path d="M-60 0 Q-50 -10 -40 -8 H40 Q52 -10 60 0 Z" fill="${dk}"/>`;
    const tower = (tx, w, h) => `<rect x="${tx - w / 2}" y="${-8 - h}" width="${w}" height="${h}" fill="${sand}"/>${[0, 1, 2].map((i) => `<rect x="${f(tx - w / 2 + i * w / 3)}" y="${-14 - h}" width="${f(w / 5)}" height="6" fill="${sand}"/>`).join('')}<path d="M${tx - w / 2} ${-8 - h * 0.4} H${tx + w / 2}" stroke="${dk}" stroke-width="1"/><rect x="${tx - 2}" y="${-8 - h * 0.7}" width="4" height="6" rx="2" fill="${P.warm}"/>`;
    t += `<rect x="-34" y="-34" width="68" height="26" fill="${sand}"/><path d="M-6 -8 V-20 A6 6 0 0 1 6 -20 V-8 Z" fill="${dk}"/>` + tower(-34, 18, 46) + tower(34, 18, 40) + tower(0, 22, 64);
    t += `<path d="M0 -78 V-100" stroke="#5a3a24" stroke-width="1.2"/><path d="M0 -100 L14 -96 L0 -92 Z" fill="#e63946"/>`;
    t += `<g transform="translate(-58 -4) rotate(-12)"><path d="M-8 -14 H8 L6 0 H-6 Z" fill="#e63946"/><path d="M-8 -14 Q0 -24 8 -14" stroke="#e63946" stroke-width="1.4" fill="none"/></g><g transform="translate(56 -2) rotate(30)"><rect x="-1.5" y="-22" width="3" height="16" fill="#2a9d8f"/><path d="M-6 -6 H6 L4 4 H-4 Z" fill="#2a9d8f"/></g>`;
    t += `<g transform="translate(30 6)" fill="#e76f51"><ellipse rx="6" ry="4"/><path d="M-6 -2 l-4 -4 M6 -2 l4 -4 M-4 3 l-4 3 M4 3 l4 3" stroke="#e76f51" stroke-width="1.4"/><circle cx="-2" cy="-4" r="1" fill="#111"/><circle cx="2" cy="-4" r="1" fill="#111"/></g>`;
    const wave = `<path d="M${-130} 18 Q-100 -8 -70 10 Q-60 14 -54 8 L-50 24 H-130 Z" fill="#7cc6d6" opacity=".9"/><path d="M-130 18 Q-100 -8 -70 10 Q-60 14 -54 8" stroke="#fff" stroke-width="2.4" fill="none"/>`;
    return at(x, y, k, PAINT(c, t + (x < 100 ? '' : wave)) + (x < 100 ? `<g transform="translate(${f(x)} ${f(y)}) scale(${f(-k)} ${f(k)})">${wave}</g>` : ''));
  } };

  H.pomme = { kind: 'g', draw(c, x, y, k) {
    const { P, p } = c, red = lerpHex('#c1121f', P.mid, 0.2);
    let t = `<ellipse cy="2" rx="52" ry="6" fill="${P.ink}" opacity=".25"/><path d="M0 -92 Q40 -116 56 -70 Q66 -20 30 0 Q14 4 0 -2 Q-14 4 -30 0 Q-66 -20 -56 -70 Q-40 -116 0 -92 Z" fill="${red}"/><path d="M-40 -76 Q-46 -50 -34 -30" stroke="#fff" stroke-width="5" opacity=".25" fill="none" stroke-linecap="round"/>`;
    t += `<path d="M0 -92 Q4 -110 10 -118" stroke="#5a3a24" stroke-width="4" fill="none"/><path d="M8 -112 Q30 -128 40 -112 Q26 -100 8 -112 Z" fill="#4f9a4a"/><path d="M10 -118 q4 -10 0 -18 q-4 -8 2 -14" stroke="${P.light}" stroke-width="1.6" fill="none" opacity=".5"/>`;
    t += `<path d="M-9 0 V-22 A9 9 0 0 1 9 -22 V0 Z" fill="#5a3a24"/><circle cx="5" cy="-12" r="1.2" fill="${P.warm}"/><circle cx="-26" cy="-60" r="8" fill="${P.warm}"/><path d="M-34 -60 H-18 M-26 -68 V-52" stroke="#5a3a24" stroke-width="1.6"/><circle cx="26" cy="-50" r="7" fill="#2a1414"/>`;
    t += `<g transform="translate(26 -52)"><path d="M0 0 Q6 -2 10 -8 Q14 -12 18 -8" stroke="#f4a3b4" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="18" cy="-9" r="1" fill="#111"/><path d="M14 -14 H22 V-18 H16 Z" fill="#2b2b2b"/></g>`;
    t += `<path d="M-44 0 L-40 -40 M-36 0 L-32 -40" stroke="#8a5a3a" stroke-width="1.6"/>${[0, 1, 2, 3].map((i) => `<path d="M${-43 + i * 0.9} ${-8 - i * 10} h8" stroke="#8a5a3a" stroke-width="1.3"/>`).join('')}`;
    return at(x, y, k, PAINT(c, t));
  } };

  H.chaises = { kind: 'g', draw(c, x, y, k) {
    const { P, p, r } = c;
    const chair = (cx, cy, rot, col) => `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(rot)})"><path d="M-12 0 V-14 H12 V0 M-12 -14 V-34 M10 -14 V-34 M-12 -30 H10 M-12 -24 H10" stroke="${col}" stroke-width="2.6" fill="none"/><rect x="-14" y="-16" width="28" height="4" fill="${col}"/></g>`;
    let t = '', yy = 0;
    const cols = ['#8a5a3a', '#e63946', '#2a9d8f', '#e9c46a', '#5a4a7a', '#f4a261', '#3d5a80'];
    for (let i = 0; i < 7; i++) { const rot = (i % 2 ? 1 : -1) * bt(r, 8, 22), dx = Math.sin(i * 1.7) * 8; t += chair(dx, yy, rot, lerpHex(cols[i], P.mid, 0.25)); yy -= 22; }
    t += fig(4, yy - 2, 1.2, P.ink) + `<rect x="8" y="${yy - 16}" width="8" height="6" fill="#f4f1de" transform="rotate(-20 12 ${yy - 13})"/>`;
    return at(x, y, k, PAINT(c, t) + glowDot(c.p, x + 14 * k, y + (yy - 22) * k, 2.5, P.warm));
  } };

  H.miroir = { kind: 'g', draw(c, x, y, k) {
    const { P, p, r } = c, gold = '#c9a24a';
    const snowy = c.set === 'neige' || c.set === 'banquise';
    const inside = snowy
      ? `<rect x="-40" y="-150" width="80" height="120" fill="#9fd3f0"/><circle cx="14" cy="-120" r="10" fill="#fff6c4"/><path d="M-40 -60 Q0 -76 40 -56 V-30 H-40 Z" fill="#6fb36a"/>${[-20, 0, 18].map((xx) => `<circle cx="${xx}" cy="-60" r="2.5" fill="#ff7aa2"/>`).join('')}`
      : `<rect x="-40" y="-150" width="80" height="120" fill="#bcd4ea"/><path d="M-40 -64 Q0 -78 40 -60 V-30 H-40 Z" fill="#f4f7fb"/>${Array.from({ length: 16 }, () => `<circle cx="${f(bt(r, -32, 32))}" cy="${f(bt(r, -140, -70))}" r="1.2" fill="#fff"/>`).join('')}${pineTree(-20, -60, 22, '#3d6a6a')}`;
    let t = `<defs><clipPath id="${p}mi"><ellipse cy="-90" rx="30" ry="44"/></clipPath></defs><path d="M-26 0 L-14 -40 M26 0 L14 -40" stroke="${gold}" stroke-width="3"/><g clip-path="url(#${p}mi)">${inside}${fig(-4, -52, 1.3, P.ink)}</g><ellipse cy="-90" rx="30" ry="44" fill="none" stroke="${gold}" stroke-width="5"/><ellipse cy="-90" rx="34" ry="48" fill="none" stroke="${gold}" stroke-width="1.2"/><circle cy="-140" r="5" fill="${gold}"/>`;
    return at(x, y, k, PAINT(c, t) + fig(40, 0, 1.5, P.ink));
  } };

  H.terrier = { kind: 'g', draw(c, x, y, k) {
    const { P, p, r } = c, w = '#f4f1ea';
    let t = `<ellipse cy="0" rx="34" ry="9" fill="#120c08"/><path d="M-34 0 Q-38 -6 -30 -8 M30 -8 Q40 -4 34 2" stroke="#5a3a24" stroke-width="2" fill="none"/>`;
    t += `<g transform="translate(6 -14) rotate(28)"><ellipse rx="9" ry="14" fill="${w}"/><path d="M-4 -12 Q-8 -36 -2 -38 Q2 -32 0 -12 M3 -12 Q4 -34 10 -34 Q12 -26 6 -12" fill="${w}"/><path d="M-2 -30 Q-3 -20 -1 -14" stroke="#f4a3b4" stroke-width="1.4"/><path d="M-9 -2 H9 L7 10 H-7 Z" fill="#c1121f"/><circle cx="-3" cy="-6" r="1.2" fill="#111"/></g>`;
    t += `<g transform="translate(-14 -26)"><circle r="7" fill="#e9c46a"/><circle r="5.5" fill="#fff8e6"/><path d="M0 0 V-4 M0 0 L3 1" stroke="#111" stroke-width=".9"/><path d="M5 -5 Q12 -10 14 -2" stroke="#e9c46a" stroke-width="1" fill="none"/></g>`;
    const cards = Array.from({ length: 6 }, (_, i) => `<g transform="translate(${f(bt(r, -70, 70))} ${f(bt(r, -170, -50))}) rotate(${f(bt(r, -40, 40))})"><rect x="-6" y="-8" width="12" height="16" rx="1.5" fill="#fbfaf5"/><path d="M0 -3 c-3 -4 -6 0 0 5 c6 -5 3 -9 0 -5 Z" fill="${i % 2 ? '#c1121f' : '#141414'}"/></g>`).join('');
    return at(x, y, k, cards + PAINT(c, t));
  } };

  H.sous_marin = { kind: 's', draw(c, x, y, k) {
    const { P, p } = c, yel = '#f2c230';
    let t = `<path d="M-60 0 Q-60 -22 -30 -22 H40 Q64 -22 64 0 Q64 20 40 20 H-30 Q-60 20 -60 0 Z" fill="${yel}"/><path d="M-50 10 Q0 18 56 10" stroke="#000" stroke-width="5" opacity=".08" fill="none"/><path d="M-14 -22 L-10 -40 H18 L22 -22 Z" fill="${yel}"/><path d="M8 -40 V-58 H18" stroke="#8a8a94" stroke-width="3" fill="none"/>`;
    t += [-34, -14, 6, 26, 46].map((xx) => `<circle cx="${xx}" cy="-2" r="6" fill="#2b4a6a"/><circle cx="${xx}" cy="-2" r="6" fill="none" stroke="#b08a2a" stroke-width="2"/><circle cx="${xx - 2}" cy="-4" r="1.6" fill="#fff" opacity=".7"/>`).join('');
    t += `<path d="M-60 0 L-74 -12 V12 Z" fill="#e0a800"/><path d="M-74 -10 L-82 0 L-74 10" stroke="#8a8a94" stroke-width="2" fill="none"/><circle cx="-20" cy="-2" r="2.4" fill="${P.warm}"/>`;
    const puffs = [[-90, 6, 10], [-108, -2, 7], [-124, 4, 5]].map(([a, b, w]) => cloud(a, b, w, lerpHex(P.mist, '#ffffff', 0.5), 0.9)).join('');
    return at(x, y, k, puffs + PAINT(c, t)) + birds(x + 40 * k, y - 50 * k, 3, P.ink, k);
  } };

  H.feu_rouge = { kind: 'g', draw(c, x, y, k) {
    const { P, p } = c, ink = lerpHex(P.ink, P.near, 0.2);
    let t = Array.from({ length: 6 }, (_, i) => `<path d="M${-60 + i * 12} 6 l8 0 l6 -12 l-8 0 Z" fill="#f4f1de" opacity=".85"/>`).join('');
    t += `<path d="M30 6 V-110" stroke="#4a4a52" stroke-width="3.4"/><rect x="22" y="-150" width="16" height="42" rx="4" fill="#2b2b33"/><circle cx="30" cy="-142" r="5" fill="#ff3b3b"/><circle cx="30" cy="-129" r="5" fill="#5a4a1a"/><circle cx="30" cy="-116" r="5" fill="#1f4a2a"/>`;
    t += `<g transform="translate(-50 2)" fill="${ink}"><path d="M-10 0 L-9 -10 Q-9 -14 -3 -14 L6 -14 L9 -21 L8 -27 L10 -27 L12 -21 L14 -27 L15 -22 L13 -18 L15 -16 L12 -14 L9 -13 L8 -9 L9 0 L7 0 L6 -8 L-4 -8 L-5 0 L-7 0 L-7 -7 Z" transform="scale(1.6)"/></g>`;
    t += `<g transform="translate(-6 2)" fill="${ink}"><ellipse cx="0" cy="-5" rx="6" ry="5"/><circle cx="3" cy="-11" r="3.4"/><path d="M2 -14 l-1 -9 l2 0 l1 9 M4 -14 l2 -8 l2 0 l-2 8" /></g>`;
    t += `<g transform="translate(-74 2)" fill="${lerpHex('#d9792b', P.mid, 0.4)}"><path d="M-8 0 Q-10 -8 -2 -10 H6 L8 -16 L10 -12 L12 -16 L12 -10 Q16 -8 12 -4 L8 -4 L8 0 H6 V-4 H-4 V0 Z M-8 -3 Q-18 -2 -20 -8 Q-14 -5 -8 -6 Z"/></g>`;
    return at(x, y, k, PAINT(c, t) + `<circle cx="${f(x + 30 * k)}" cy="${f(y - 142 * k)}" r="${f(9 * k)}" fill="#ff3b3b" opacity=".35" filter="url(#${p}glow)"/>`);
  } };

  H.grande_roue = { kind: 'g', draw(c, x, y, k) {
    const { P, p, r } = c, steel = lerpHex('#e8e2d4', P.light, 0.2), R = 64;
    let t = `<path d="M-36 0 L0 -${R + 10} L36 0 M-30 0 H30" stroke="${steel}" stroke-width="2.6" fill="none"/>`;
    t += `<circle cy="-${R + 10}" r="${R}" fill="none" stroke="${steel}" stroke-width="2.4"/><circle cy="-${R + 10}" r="${R - 6}" fill="none" stroke="${steel}" stroke-width="1"/>`;
    const cols = ['#e63946', '#f4a261', '#2a9d8f', '#e9c46a', '#8e7dbe', '#ff70a6'];
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, cx = Math.cos(a) * R, cy = -(R + 10) + Math.sin(a) * R; t += `<path d="M0 -${R + 10} L${f(cx)} ${f(cy)}" stroke="${steel}" stroke-width=".8"/><path d="M${f(cx)} ${f(cy)} v4" stroke="${steel}" stroke-width="1"/><rect x="${f(cx - 5)}" y="${f(cy + 4)}" width="10" height="8" rx="2.5" fill="${lerpHex(cols[i % 6], P.mid, 0.2)}"/>`; }
    const lights = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return glowDot(p, Math.cos(a) * R, -(R + 10) + Math.sin(a) * R, 1.3, P.warm); }).join('');
    return at(x, y, k, PAINT(c, t) + lights + `<circle cy="-${R + 10}" r="5" fill="${P.warm}"/>`);
  } };

  H.boite_lettres = { kind: 'g', draw(c, x, y, k) {
    const { P, p, r } = c, dir = x < 100 ? 1 : -1, blue = lerpHex('#3d5a80', P.mid, 0.2);
    let t = `<path d="M0 0 V-46" stroke="#6b4a32" stroke-width="5"/><path d="M-20 -46 V-70 Q-20 -84 0 -84 Q20 -84 20 -70 V-46 Z" fill="${blue}"/><path d="M20 -70 V-46 H26 V-70 Q26 -80 20 -82" fill="${lerpHex(blue, '#000000', 0.3)}"/><path d="M-20 -60 H-28 V-76 H-36" stroke="#e63946" stroke-width="3" fill="none"/><path d="M-36 -76 h-8 v-8 h8 z" fill="#e63946"/>`;
    const letters = Array.from({ length: 7 }, (_, i) => { const tt = i / 6, lx = dir * (20 + tt * 120), ly = -64 - tt * 130 + Math.sin(i * 1.3) * 10; if (i < 4) return `<g transform="translate(${f(lx)} ${f(ly)}) rotate(${f(bt(r, -30, 30))})"><rect x="-8" y="-5" width="16" height="11" fill="#fbfaf5"/><path d="M-8 -5 L0 1 L8 -5" stroke="#bfae98" stroke-width=".8" fill="none"/></g>`; return `<g transform="translate(${f(lx)} ${f(ly)}) scale(${dir} 1)"><path d="M-9 0 L-2 -2 L0 -9 L4 -2 L9 -1 L2 1 Z" fill="#fbfaf5"/></g>`; }).join('');
    return at(x, y, k, PAINT(c, t) + letters + `<rect x="${f(x + 18 * dir * k - 8 * k)}" y="${f(y - 66 * k)}" width="${f(16 * k)}" height="${f(10 * k)}" fill="#fbfaf5"/>`);
  } };

  H.iceberg = { kind: 'w', draw(c, x, y, k) {
    const { P, p } = c, ice = '#eef8ff', under = '#7fb8d8';
    let t = `<path d="M-40 0 L-26 -36 L-10 -26 L4 -58 L22 -30 L36 -40 L48 0 Z" fill="${ice}"/><path d="M4 -58 L22 -30 L12 0 L4 -20 Z" fill="#cfe6f4"/>`;
    t += `<g opacity=".75"><path d="M-48 0 H56 L46 40 L58 50 L40 64 L44 110 L24 80 L14 140 L2 90 L-12 150 L-20 96 L-36 120 L-34 62 L-52 50 Z" fill="${under}"/>${[[-26, 70], [-4, 100], [20, 60], [32, 86], [6, 52]].map(([a, b]) => `<rect x="${a}" y="${b}" width="4" height="6" rx="2" fill="${P.warm}"/>`).join('')}</g>`;
    t += `<g transform="translate(-14 -30)" fill="#1a1a22"><ellipse cy="-6" rx="4" ry="6"/><circle cy="-13" r="3"/><ellipse cy="-5" rx="2.4" ry="4" fill="#fff"/><path d="M2 -13 l3 1 l-3 1 Z" fill="#f4a261"/></g>`;
    return at(x, y, k, `<rect x="-120" y="0" width="240" height="200" fill="${P.near}" opacity=".25"/>` + PAINT(c, t));
  } };

  H.petit_prince = { kind: 's', draw(c, x, y, k) {
    const { P, p } = c, pl = lerpHex('#c9a6d8', P.far, 0.3);
    let t = `<circle r="38" fill="${pl}"/><circle cx="-10" cy="10" r="6" fill="${lerpHex(pl, '#000000', 0.15)}"/><circle cx="14" cy="18" r="4" fill="${lerpHex(pl, '#000000', 0.15)}"/><path d="M-30 -14 Q-36 0 -30 16" stroke="#fff" stroke-width="3" opacity=".25" fill="none"/>`;
    t += `<g transform="rotate(-24)"><path d="M-6 -38 L0 -52 L6 -38 Z" fill="#8a5a5a"/><path d="M0 -52 q-2 -6 2 -10" stroke="${P.light}" stroke-width="1.4" fill="none" opacity=".6"/></g>`;
    t += `<g transform="rotate(30)"><path d="M0 -38 V-50" stroke="#3f7a4a" stroke-width="1.4"/><path d="M-3 -52 Q0 -58 3 -52 Q2 -48 0 -48 Q-2 -48 -3 -52 Z" fill="#e63946"/><path d="M-6 -38 V-54 Q0 -64 6 -54 V-38" fill="#dff4ff" opacity=".45" stroke="#fff" stroke-width=".8"/></g>`;
    t += `<g transform="translate(0 -38)"><path d="M-4 0 L-3 -14 H3 L4 0 Z" fill="#4f9a4a"/><circle cy="-18" r="4" fill="#f2d8b8"/><path d="M-4 -21 Q0 -27 4 -21 Q2 -24 0 -23 Q-2 -24 -4 -21 Z" fill="#f2c230"/><path d="M2 -14 Q16 -20 26 -12 Q18 -16 4 -12 Z" fill="#f2c230"/></g>`;
    return at(x, y, k, `<circle r="52" fill="${P.light}" opacity=".08"/>` + PAINT(c, t));
  } };

  H.robot = { kind: 'g', draw(c, x, y, k) {
    const { P, p } = c, rust = lerpHex('#c98b4a', P.mid, 0.2), dir = x < 100 ? 1 : -1;
    let t = `<g transform="scale(${dir} 1)"><rect x="-22" y="-10" width="18" height="10" rx="4" fill="#3a3a3a"/><rect x="4" y="-10" width="18" height="10" rx="4" fill="#3a3a3a"/><rect x="-18" y="-36" width="36" height="26" rx="3" fill="${rust}"/><rect x="-10" y="-30" width="20" height="10" fill="${lerpHex(rust, '#000000', 0.25)}"/><path d="M0 -36 V-44" stroke="#5a5a5a" stroke-width="3"/>`;
    t += `<g transform="translate(0 -52)"><circle cx="-7" r="7" fill="#8a8a94"/><circle cx="7" r="7" fill="#8a8a94"/><circle cx="-7" r="4" fill="#1b2f3f"/><circle cx="7" r="4" fill="#1b2f3f"/><circle cx="-6" cy="-1.5" r="1.2" fill="#fff"/><circle cx="8" cy="-1.5" r="1.2" fill="#fff"/></g>`;
    t += `<path d="M18 -26 L30 -30 L38 -34" stroke="#5a5a5a" stroke-width="3" fill="none"/><path d="M34 -40 H52 L58 -46 M38 -40 V-30 H50 V-40" stroke="#2a9d8f" stroke-width="2.4" fill="#2a9d8f"/>${[0, 1, 2, 3].map((i) => `<path d="M${58 + i} ${-44 + i * 4} q2 4 0 6" stroke="#7cc6e6" stroke-width="1" fill="none"/>`).join('')}`;
    t += `<path d="M58 0 L60 -12 H70 L72 0 Z" fill="#8a5a3a"/><path d="M65 -12 V-24" stroke="#3f7a4a" stroke-width="1.4"/><path d="M65 -18 Q58 -24 60 -28 Q66 -24 65 -18 Z M65 -22 Q72 -28 74 -24 Q70 -20 65 -22 Z" fill="#4f9a4a"/></g>`;
    const tracks = `<path d="M${-40 * dir} 4 H${-140 * dir}" stroke="${P.ink}" stroke-width="5" stroke-dasharray="2 3" opacity=".25"/>`;
    return at(x, y, k, tracks + PAINT(c, t));
  } };

  H.pieuvre = { kind: 'w', draw(c, x, y, k) {
    const { P, p } = c, col = lerpHex('#d1495b', P.mid, 0.2), rock = lerpHex('#4a4a58', P.near, 0.3);
    let t = `<path d="M-50 10 Q-46 -14 -20 -18 H24 Q50 -14 52 10 Z" fill="${rock}"/>`;
    const tent = [[-40, -10, -70, -40], [-30, -14, -64, -80], [-14, -20, -30, -110], [10, -20, 30, -108], [26, -14, 64, -84], [36, -10, 76, -40], [-20, -10, -50, 6], [20, -10, 50, 6]];
    t += tent.map(([a, b, c2, d]) => `<path d="M${a} ${b} Q${(a + c2) / 2 + 6} ${(b + d) / 2 - 10} ${c2} ${d}" stroke="${col}" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('');
    t += `<path d="M-22 -16 Q-28 -60 0 -66 Q28 -60 22 -16 Z" fill="${col}"/><circle cx="-8" cy="-34" r="4" fill="#fff"/><circle cx="8" cy="-34" r="4" fill="#fff"/><circle cx="-7" cy="-33" r="2" fill="#111"/><circle cx="9" cy="-33" r="2" fill="#111"/><path d="M-4 -24 Q0 -20 4 -24" stroke="#111" stroke-width="1.2" fill="none"/>`;
    t += `<g transform="translate(-70 -44) rotate(-30)"><path d="M0 0 H22 L30 -6 V6 L22 0" fill="#e9c46a"/></g><g transform="translate(-30 -112)"><ellipse rx="10" ry="4" fill="#e63946"/><rect x="-10" y="0" width="20" height="10" fill="#e63946"/><ellipse cy="10" rx="10" ry="4" fill="#c1121f"/></g><g transform="translate(66 -88) rotate(30)"><path d="M-6 -12 Q-10 -6 -6 0 Q-10 6 -6 12 H6 Q10 6 6 0 Q10 -6 6 -12 Z" fill="#a0522d"/><path d="M0 -12 V-22" stroke="#5a3a24" stroke-width="2"/></g><path d="M30 -108 L46 -126" stroke="#f4f1de" stroke-width="1.4"/>`;
    return at(x, y, k, PAINT(c, t) + [0, 1, 2].map((i) => note(-10 + i * 20, -130 - i * 14, P.light)).join(''));
  } };

  H.ballon = { kind: 'g', draw(c, x, y, k) {
    const { P, p } = c, R = 56;
    let t = `<defs><clipPath id="${p}bf"><circle cy="-30" r="${R}"/></clipPath><radialGradient id="${p}bg" cx="35%" cy="30%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9c4bc"/></radialGradient></defs><circle cy="-30" r="${R}" fill="url(#${p}bg)"/>`;
    const pent = (cx, cy, s) => `<path d="${Array.from({ length: 5 }, (_, i) => { const a = (-90 + i * 72) * Math.PI / 180; return `${i ? 'L' : 'M'}${f(cx + Math.cos(a) * s)} ${f(cy + Math.sin(a) * s)}`; }).join(' ')} Z" fill="#1d1d24"/>`;
    t += `<g clip-path="url(#${p}bf)">${pent(-4, -40, 14)}${pent(-44, -58, 12)}${pent(36, -66, 12)}${pent(42, -10, 12)}${pent(-38, 4, 12)}${pent(2, 20, 11)}${[[-4, -40, -44, -58], [-4, -40, 36, -66], [-4, -40, 42, -10], [-4, -40, -38, 4]].map(([a, b, c2, d]) => `<path d="M${a} ${b} L${c2} ${d}" stroke="#8a8a8a" stroke-width=".8"/>`).join('')}</g>`;
    t += `<path d="M-${R + 10} 0 Q0 -14 ${R + 10} 0 Z" fill="${c.groundCol || P.near}"/>`;
    t += fig(6, -84, 1.4, P.ink, { arm: [6, -8] }) + `<circle cx="20" cy="-88" r="3" fill="#fff" stroke="#111" stroke-width=".6"/>`;
    t += `<g transform="translate(-80 0)" stroke="#f4f1de" stroke-width="1.6" fill="none"><path d="M0 0 V-18 H24 V0"/><path d="M0 -18 L6 -12 H18 L24 -18" stroke-width=".6"/></g>`;
    return at(x, y, k, PAINT(c, t));
  } };

  H.pinceau = { kind: 's', draw(c, x, y, k) {
    const { P, p } = c, dir = x < 100 ? 1 : -1;
    const rb = ['#e63946', '#f4a261', '#e9c46a', '#2a9d8f', '#3d5a80', '#8e7dbe'];
    let trail = rb.map((col, i) => `<path d="M${-10 * dir} ${-6 + i * 5} Q${-80 * dir} ${-40 + i * 5} ${-150 * dir} ${30 + i * 5}" stroke="${col}" stroke-width="5.5" fill="none" stroke-linecap="round" opacity=".9"/>`).join('');
    trail += rb.slice(0, 4).map((col, i) => `<path d="M${(-60 - i * 22) * dir} ${f(-18 + i * 8)} q-1 8 0 ${10 + i * 4}" stroke="${col}" stroke-width="2.4" stroke-linecap="round"/>`).join('');
    let t = `<g transform="rotate(${dir * -20})"><path d="M0 -10 Q${-14 * dir} 0 0 12 Q${8 * dir} 0 0 -10 Z" fill="#e63946"/><rect x="${dir > 0 ? 2 : -14}" y="-5" width="12" height="10" fill="#b8b8c0"/><rect x="${dir > 0 ? 14 : -94}" y="-3" width="80" height="6" rx="3" fill="#8a5a3a"/></g>`;
    t += fig(36 * dir, -14, 1.2, P.ink);
    return at(x, y, k, `<g filter="url(#${p}paint)">${trail}</g>` + PAINT(c, t));
  } };

  H.cactus = { kind: 'g', draw(c, x, y, k) {
    const { P, p } = c, g = lerpHex('#4f9a4a', P.mid, 0.25);
    let t = `<path d="M-10 0 V-90 Q-10 -102 0 -102 Q10 -102 10 -90 V0 Z" fill="${g}"/><path d="M-10 -40 H-24 Q-32 -40 -32 -50 V-72 Q-32 -78 -26 -78 Q-20 -78 -20 -72 V-52 H-10 Z M10 -56 H22 Q30 -56 30 -66 V-80 Q30 -86 24 -86 Q18 -86 18 -80 V-68 H10 Z" fill="${g}"/>`;
    t += `<path d="M-14 -102 Q0 -116 14 -102 Z" fill="#e63946"/><circle cy="-114" r="4" fill="#fff"/><path d="M-12 -80 H12 L14 -72 H-14 Z" fill="#2a9d8f"/><path d="M8 -74 L16 -50 L10 -50 L4 -72" fill="#2a9d8f"/>${[-8, -2, 4].map((xx) => `<path d="M${xx} -80 v8" stroke="#f4f1de" stroke-width="1.2"/>`).join('')}`;
    t += `<path d="M-34 -78 Q-26 -84 -18 -78 M16 -86 Q24 -92 32 -86 M-12 -104 Q0 -108 12 -104" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cy="0" rx="20" ry="4" fill="#fff" opacity=".8"/>`;
    t += `<g transform="translate(-36 -2)"><path d="M-5 0 L-6 -10 H6 L5 0 Z" fill="#f4f1de"/><path d="M6 -8 q5 0 4 4 q-1 3 -5 2" stroke="#f4f1de" stroke-width="1.4" fill="none"/><path d="M-2 -12 q2 -5 0 -9 M2 -12 q2 -5 0 -9" stroke="#fff" stroke-width="1" fill="none" opacity=".6"/></g>`;
    return at(x, y, k, PAINT(c, t));
  } };

  H.moai = { kind: 'g', draw(c, x, y, k) {
    const { P, p } = c, st = lerpHex('#8a7f76', P.mid, 0.3), dk = lerpHex(st, '#000000', 0.25);
    const head = (hx, s, phones) => { let h = `<g transform="translate(${hx} 0) scale(${s})"><path d="M-14 0 V-60 Q-16 -84 -2 -86 Q14 -86 14 -66 L16 -50 L12 -46 L12 -34 Q12 -20 8 0 Z" fill="${st}"/><path d="M-10 -62 H10" stroke="${dk}" stroke-width="3"/><path d="M8 -60 L16 -50" stroke="${dk}" stroke-width="2"/><path d="M-4 -30 H10" stroke="${dk}" stroke-width="2"/>`; if (phones) h += `<path d="M-16 -66 Q-2 -100 18 -64" stroke="#e63946" stroke-width="3.4" fill="none"/><rect x="-20" y="-70" width="8" height="14" rx="3" fill="#e63946"/><rect x="14" y="-68" width="8" height="14" rx="3" fill="#e63946"/><path d="M-16 -56 Q-24 -30 -40 0" stroke="#1a1a1a" stroke-width="1" fill="none"/>`; return h + `</g>`; };
    let t = head(-44, 0.8, false) + head(0, 1.1, true) + head(42, 0.9, false);
    t += `<g transform="translate(44 -76)" fill="${P.ink}"><ellipse rx="5" ry="3"/><circle cx="4" cy="-3" r="2.4"/><path d="M6 -3 l3 1 l-3 1 Z"/></g>`;
    return at(x, y, k, PAINT(c, t) + note(x + 20 * k, y - 110 * k, P.light) + note(x + 34 * k, y - 130 * k, P.light, 0.8));
  } };

  H.bus = { kind: 'g', draw(c, x, y, k) {
    const { P, p, r } = c, body = lerpHex('#e9c46a', P.mid, 0.15), dir = x < 100 ? 1 : -1;
    let t = `<g transform="scale(${dir} 1)"><rect x="-62" y="-50" width="124" height="44" rx="10" fill="${body}"/><rect x="-62" y="-22" width="124" height="6" fill="${lerpHex(body, '#000000', 0.2)}"/>`;
    t += `<rect x="-54" y="-44" width="100" height="18" rx="3" fill="#3a8fc4"/><path d="M-54 -36 q6 -4 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" stroke="#bfe6ff" stroke-width="1" fill="none"/>${[-30, -2, 26].map((xx, i) => `<g transform="translate(${xx} -36) scale(${i % 2 ? -1 : 1} 1)"><ellipse rx="5" ry="2.6" fill="#ff8c1a"/><path d="M4 0 l4 -3 v6z" fill="#ff8c1a"/></g>`).join('')}${[-40, 12].map((xx) => `<path d="M${xx} -28 q-3 -6 0 -12" stroke="#2e9e4f" stroke-width="2" fill="none"/>`).join('')}`;
    t += `<rect x="48" y="-44" width="10" height="24" rx="2" fill="#3a8fc4"/><circle cx="-38" cy="-6" r="9" fill="#2b2b33"/><circle cx="38" cy="-6" r="9" fill="#2b2b33"/><circle cx="-38" cy="-6" r="3" fill="#8a8a94"/><circle cx="38" cy="-6" r="3" fill="#8a8a94"/><circle cx="60" cy="-14" r="3" fill="#fff6c4"/></g>`;
    const bub = Array.from({ length: 6 }, (_, i) => `<circle cx="${f(-30 + i * 12)}" cy="${f(-60 - i * 7 - (i % 2) * 6)}" r="${1.4 + (i % 3)}" fill="none" stroke="#bfe6ff" stroke-width=".8"/>`).join('');
    return at(x, y, k, PAINT(c, t) + bub);
  } };

  H.pyramide = { kind: 's', draw(c, x, y, k) {
    const { P, p, r } = c, st = lerpHex('#d9a86a', P.mid, 0.2);
    let t = `<path d="M-50 -40 H50 L0 40 Z" fill="${st}"/><path d="M0 -40 H50 L0 40 Z" fill="#000" opacity=".15"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${-46 + i * 9.2} ${-32 + i * 14.6} H${46 - i * 9.2}" stroke="${lerpHex(st, '#000000', 0.15)}" stroke-width=".8"/>`).join('')}`;
    t += `<path d="M-50 -40 Q0 -50 50 -40" stroke="#4f9a4a" stroke-width="4" fill="none"/>${[-30, -10, 20, 36].map((xx) => `<path d="M${xx} -42 q-2 -10 2 -16" stroke="#3f7a4a" stroke-width="2" fill="none"/>`).join('')}`;
    const rocks = Array.from({ length: 5 }, (_, i) => `<rect x="${f(bt(r, -20, 20))}" y="${f(50 + i * 14)}" width="${f(bt(r, 3, 6))}" height="${f(bt(r, 3, 5))}" fill="${st}" transform="rotate(${f(bt(r, 0, 90))} 0 ${f(50 + i * 14)})"/>`).join('');
    const shadow = `<ellipse cy="${f((c.gy ? c.gy(x) - y : 120) / k)}" rx="54" ry="7" fill="#000" opacity=".22"/>`;
    return at(x, y, k, shadow + PAINT(c, t) + rocks);
  } };

  H.plongeoir = { kind: 'g', draw(c, x, y, k) {
    const { P, p } = c, steel = lerpHex('#f4f1ea', P.light, 0.1), dir = x < 100 ? 1 : -1;
    let t = `<rect x="-34" y="-12" width="68" height="14" rx="3" fill="#3a9fd8"/><rect x="-34" y="-12" width="68" height="14" rx="3" fill="none" stroke="#f4f1de" stroke-width="3"/><path d="M-26 -6 q6 -3 12 0 t12 0 t12 0 t12 0" stroke="#bfe6ff" stroke-width="1.2" fill="none"/>`;
    t += `<g stroke="${steel}" fill="none"><path d="M${44 * dir} 2 L${50 * dir} -150 M${76 * dir} 2 L${70 * dir} -150" stroke-width="3"/>${Array.from({ length: 7 }, (_, i) => `<path d="M${(44 + i * 0.85) * dir} ${-i * 21.5} L${(76 - i * 0.85) * dir} ${-i * 21.5 - 21.5} M${(76 - i * 0.85) * dir} ${-i * 21.5} L${(44 + i * 0.85) * dir} ${-i * 21.5 - 21.5}" stroke-width="1.4"/>`).join('')}</g>`;
    t += `<path d="M${72 * dir} -150 H${6 * dir}" stroke="#2a9d8f" stroke-width="5" stroke-linecap="round"/><path d="M${66 * dir} -150 V-166 M${74 * dir} -150 V-166 M${66 * dir} -160 H${74 * dir}" stroke="${steel}" stroke-width="1.6"/>`;
    t += `<g transform="translate(${2 * dir} -170) rotate(${dir * -30}) scale(1.5)" fill="${P.ink}"><circle cy="-10" r="2.6"/><path d="M-2 -7 L2 -7 L3 4 L-3 4 Z"/><path d="M-1 -6 L-6 -15 M1 -6 L6 -15" stroke="${P.ink}" stroke-width="1.4"/></g>`;
    t += `<path d="M${-2 * dir} -150 Q${-20 * dir} -100 0 -30" stroke="${P.light}" stroke-width="1" fill="none" stroke-dasharray="3 4" opacity=".7"/>`;
    return at(x, y, k, PAINT(c, t));
  } };

  H.cabine = { kind: 'g', draw(c, x, y, k) {
    const { P, p } = c, red = '#c1121f';
    let t = `<rect x="-18" y="-96" width="36" height="96" fill="${red}"/><path d="M-20 -96 Q0 -108 20 -96 Z" fill="${red}"/><rect x="-14" y="-90" width="28" height="7" fill="#1a1a1a"/><text x="0" y="-84.5" font-size="4.2" text-anchor="middle" fill="#f4f1de" font-family="Georgia,serif" textLength="26" lengthAdjust="spacingAndGlyphs">TÉLÉPHONE</text>`;
    for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) t += `<rect x="${-12 + i * 8.5}" y="${-78 + j * 12}" width="7" height="10" fill="${P.warm}" opacity=".85"/>`;
    t += `<path d="M-14 -16 H14" stroke="${red}" stroke-width="2"/><rect x="-14" y="-14" width="28" height="12" fill="${lerpHex(red, '#000000', 0.2)}"/>`;
    const ring = [0, 1, 2].map((i) => `<path d="M${24 + i * 6} ${-70 - i * 4} q6 10 0 20 M${-24 - i * 6} ${-70 - i * 4} q-6 10 0 20" stroke="${P.light}" stroke-width="1.4" fill="none" opacity="${0.8 - i * 0.2}"/>`).join('');
    return at(x, y, k, `<path d="M-14 0 L-60 14 H60 L14 0 Z" fill="${P.warm}" opacity=".18"/>` + PAINT(c, t) + ring + `<g transform="translate(${f(x)} ${f(y - 106 * k)}) scale(${f(k)})" fill="#f4f1de"><ellipse rx="6" ry="3.4"/><circle cx="5" cy="-3" r="2.6"/><path d="M7 -3 l4 1 l-4 1 Z" fill="#f4a261"/></g>`);
  } };

  H.tricot = { kind: 'g', draw(c, x, y, k) {
    const { P, p } = c, dir = x < 100 ? 1 : -1, wood = lerpHex('#6b4a32', P.near, 0.2), wool = '#6fa8dc';
    let river = `<path d="M${10 * dir} -30 Q${50 * dir} -20 ${60 * dir} 0 Q${70 * dir} 30 ${130 * dir} 40 L${170 * dir} 60 L${170 * dir} 90 Q${80 * dir} 70 ${40 * dir} 30 Q${20 * dir} 6 ${10 * dir} -26 Z" fill="${wool}"/>`;
    river += Array.from({ length: 10 }, (_, i) => { const tt = i / 9; return `<path d="M${f((20 + tt * 120) * dir)} ${f(-14 + tt * 70)} l3 4 l3 -4" stroke="#bfe0ff" stroke-width="1" fill="none"/>`; }).join('') + `<g transform="translate(${110 * dir} 50)"><path d="M-8 0 Q0 4 8 0 L6 2 H-6 Z" fill="#f6f1e4"/><path d="M0 0 V-10 L6 -2 Z" fill="#f6f1e4"/></g>`;
    let t = `<g transform="scale(${dir} 1)"><path d="M-30 0 Q-10 8 14 0" stroke="${wood}" stroke-width="3" fill="none"/><path d="M-22 -2 V-30 M8 -2 V-30 M-26 -30 H10 M-26 -30 V-70 Q-26 -76 -20 -76" stroke="${wood}" stroke-width="3" fill="none"/>`;
    t += `<g fill="${P.ink}"><circle cx="-8" cy="-60" r="5"/><circle cx="-11" cy="-66" r="3"/><path d="M-16 -54 Q-8 -58 0 -54 L4 -30 H-18 Z"/><path d="M0 -32 L18 -32 L18 -4 H14 V-28 H0 Z"/></g><path d="M2 -44 L16 -54 M4 -40 L18 -46" stroke="#c9a24a" stroke-width="1.2"/><path d="M8 -44 Q12 -42 10 -36" fill="${wool}" stroke="${wool}" stroke-width="3"/></g>`;
    t += `<circle cx="${-40 * dir}" cy="-6" r="7" fill="#e76f51"/><path d="M${-46 * dir} -8 q4 -4 10 0 M${-44 * dir} -3 q6 -3 9 2" stroke="#c1121f" stroke-width=".8" fill="none"/>`;
    t += `<g transform="translate(${-58 * dir} 0) scale(${-dir} 1)" fill="${P.ink}"><path d="M-6 0 Q-7 -8 -3 -10 L-4 -15 L-1 -12 H2 L5 -15 L4 -10 Q8 -8 6 0 Z"/><path d="M6 -2 Q14 -4 12 -14" stroke="${P.ink}" stroke-width="2" fill="none"/></g>`;
    return at(x, y, k, PAINT(c, river + t));
  } };

  H.drakkar = { kind: 's', draw(c, x, y, k) {
    const { P, p } = c, wood = lerpHex('#7a4a2a', P.near, 0.2);
    let t = `<path d="M-64 -6 Q-50 14 0 14 Q50 14 64 -6 L56 -4 Q40 4 0 4 Q-40 4 -56 -4 Z" fill="${wood}"/><path d="M60 -6 Q72 -30 62 -44 Q70 -46 74 -40 Q80 -30 70 -24 Q76 -10 64 -4 Z" fill="${wood}"/><circle cx="70" cy="-38" r="1.3" fill="#e9c46a"/><path d="M-60 -6 Q-72 -26 -66 -36 Q-62 -26 -56 -8" fill="${wood}"/>`;
    t += [-44, -30, -16, -2, 12, 26, 40].map((xx, i) => `<circle cx="${xx}" cy="2" r="5.4" fill="${['#c1121f', '#e9c46a', '#3d5a80'][i % 3]}"/><circle cx="${xx}" cy="2" r="1.6" fill="#8a8a94"/>`).join('');
    t += `<path d="M0 2 V-70" stroke="${wood}" stroke-width="3"/><path d="M-30 -66 H30 Q34 -40 30 -16 H-30 Q-34 -40 -30 -66 Z" fill="#f4ecd8"/>${[0, 1, 2].map((i) => `<path d="M${-30 + i * 20 + 6} -66 V-16" stroke="#c1121f" stroke-width="8" opacity=".9"/>`).join('')}`;
    t += [-40, -20, 20, 40].map((xx) => `<path d="M${xx} 8 L${xx - 10} 24" stroke="${wood}" stroke-width="1.4"/>`).join('');
    return at(x, y, k, PAINT(c, t) + cloud(x - 10 * k, y + 30 * k, 50 * k, lerpHex(P.mist, '#ffffff', 0.4), 0.85));
  } };

  H.panneau = { kind: 'g', draw(c, x, y, k) {
    const { P, p } = c, wood = lerpHex('#b08a5a', P.mid, 0.2);
    const signs = [['HIER', -1, -120, -10], ['DEMAIN', 1, -108, 8], ['NULLE PART', -1, -94, 6], ['LA LUNE', 1, -80, -14], ['ICI', -1, -66, 4], ['?', 1, -52, -6]];
    let t = `<path d="M0 0 V-130" stroke="${lerpHex(wood, '#000000', 0.3)}" stroke-width="5"/>`;
    t += signs.map(([w, d, yy, rot]) => { const len = 14 + w.length * 5.6; return `<g transform="translate(0 ${yy}) rotate(${rot})"><path d="M0 -6 H${d * len} L${d * (len + 8)} 0 L${d * len} 6 H0 Z" fill="${wood}" stroke="${lerpHex(wood, '#000000', 0.3)}" stroke-width=".8"/><text x="${d * (len / 2 + 2)}" y="2.6" text-anchor="middle" font-size="7.4" font-family="Georgia,serif" font-weight="700" fill="${lerpHex(wood, '#000000', 0.6)}">${w}</text></g>`; }).join('');
    t += `<path d="M-8 0 Q-60 10 -120 40 M8 0 Q60 14 120 30 M0 2 Q4 40 -10 80" stroke="${lerpHex(P.near, '#c9a46a', 0.35)}" stroke-width="10" fill="none" opacity=".6"/>`;
    t += fig(-26, 4, 1.5, P.ink) + `<rect x="-20" y="-4" width="10" height="8" rx="1" fill="#8a5a3a"/>`;
    return at(x, y, k, PAINT(c, t));
  } };

  H.nid = { kind: 'g', draw(c, x, y, k) {
    const { P, p, r } = c, twig = lerpHex('#8a6a4a', P.mid, 0.3);
    let t = `<ellipse cy="-26" rx="58" ry="14" fill="${lerpHex(twig, '#000000', 0.35)}"/>`;
    t += `<ellipse cx="-18" cy="-36" rx="13" ry="17" fill="#e8f4f8"/><ellipse cx="10" cy="-38" rx="14" ry="18" fill="#d8ecf2"/><path d="M28 -50 L32 -44 L28 -38 L34 -32" stroke="#8a8a8a" stroke-width="1" fill="none"/><ellipse cx="34" cy="-36" rx="12" ry="16" fill="#e8f4f8"/>`;
    t += `<path d="M24 -44 L30 -52 L36 -44" fill="${P.warm}" opacity=".8" filter="url(#${p}glow)"/>`;
    t += `<path d="M-60 -24 Q0 4 60 -24 Q50 0 0 4 Q-50 0 -60 -24 Z" fill="${twig}"/>${Array.from({ length: 16 }, () => { const a = bt(r, -56, 56), b = bt(r, -24, 0); return `<path d="M${f(a)} ${f(b)} l${f(bt(r, -14, 14))} ${f(bt(r, -6, 6))}" stroke="${lerpHex(twig, '#000000', bt(r, 0, 0.4))}" stroke-width="1.6"/>`; }).join('')}`;
    t += `<g transform="translate(-36 -38)" fill="${P.ink}"><circle r="3"/><path d="M2 -1 Q10 -6 16 -2 Q10 2 2 1 Z"/></g><text x="-46" y="-50" font-size="8" fill="${P.light}" font-family="Georgia,serif" opacity=".7">z</text>`;
    const feather = `<g transform="translate(60 -110) rotate(30)"><path d="M0 0 Q-6 -14 0 -28 Q6 -14 0 0 Z" fill="#f4f1de"/><path d="M0 2 V-28" stroke="#bfae98" stroke-width=".8"/></g>`;
    return at(x, y, k, PAINT(c, t) + feather);
  } };

  H.lampe = { kind: 'g', draw(c, x, y, k) {
    const { P, p } = c, gold = '#d4a93a';
    let t = `<ellipse cy="0" rx="30" ry="5" fill="${P.ink}" opacity=".25"/><path d="M-26 -10 Q-26 -24 0 -24 Q26 -24 28 -12 Q40 -14 50 -24 L54 -22 Q44 -6 26 -2 Q0 4 -18 -2 Z" fill="${gold}"/><path d="M-26 -12 Q-40 -14 -38 -4 Q-36 2 -24 -2" stroke="${gold}" stroke-width="3" fill="none"/><ellipse cy="-24" rx="12" ry="3" fill="${lerpHex(gold, '#000000', 0.2)}"/><circle cy="-30" r="4" fill="${gold}"/><path d="M-18 -8 Q0 -2 20 -8" stroke="#fff" stroke-width="1.6" opacity=".4" fill="none"/>`;
    const smoke = `<path d="M52 -26 Q70 -60 40 -80 Q10 -100 30 -130 Q46 -150 20 -170" stroke="${lerpHex(P.mist, '#c9a6ff', 0.4)}" stroke-width="16" fill="none" opacity=".55" filter="url(#${p}b2)" stroke-linecap="round"/>`;
    const city = `<g fill="${lerpHex(P.mist, '#c9a6ff', 0.3)}" opacity=".85"><path d="M-10 -170 V-196 H-2 V-210 Q4 -222 10 -210 V-196 H18 V-170 Z"/><path d="M18 -170 V-200 Q26 -214 34 -200 V-170 Z"/><path d="M-28 -170 V-188 Q-21 -200 -14 -188 V-170 Z"/><path d="M4 -222 V-232" stroke="${P.light}" stroke-width="1"/></g>`;
    return at(x, y, k, smoke + city + PAINT(c, t));
  } };

  H.chapeau = { kind: 'g', draw(c, x, y, k) {
    const { P, p, r } = c;
    let t = `<ellipse cy="-4" rx="34" ry="8" fill="#16141c"/><path d="M-22 -4 L-24 -62 Q0 -68 24 -62 L22 -4 Z" fill="#1f1c28"/><path d="M-23 -20 Q0 -16 23 -20 L23 -12 Q0 -8 -23 -12 Z" fill="#c1121f"/><ellipse cy="-62" rx="24" ry="6" fill="#0c0a10"/>`;
    t += `<path d="M-6 -66 Q-10 -84 -4 -88 Q0 -80 -2 -66 M4 -66 Q4 -86 10 -88 Q14 -80 8 -66" fill="#f4f1ea"/>`;
    t += `<path d="M40 2 L80 -14" stroke="#16141c" stroke-width="3"/><path d="M76 -12 L82 -15" stroke="#fff" stroke-width="3"/>`;
    const fly = Array.from({ length: 9 }, (_, i) => { const tt = i / 8, ax = -60 + tt * 120, ay = -90 - Math.sin(tt * Math.PI) * 120; if (i % 3 === 0) return `<g transform="translate(${f(ax)} ${f(ay)})"><path d="M-9 0 Q-4 -7 0 -1 Q4 -7 9 0 Q4 -3 0 2 Q-4 -3 -9 0 Z" fill="#fbfaf5"/></g>`; if (i % 3 === 1) return `<g transform="translate(${f(ax)} ${f(ay)}) rotate(${f(bt(r, -40, 40))})"><rect x="-6" y="-8" width="12" height="16" rx="1.5" fill="#fbfaf5"/><path d="M0 -3 c-3 -4 -6 0 0 5 c6 -5 3 -9 0 -5 Z" fill="#c1121f"/></g>`; return `<g filter="url(#${p}glow)">${star4(f(ax), f(ay), 4, P.warm)}</g>`; }).join('');
    const scarf = `<path d="M0 -66 Q-30 -100 -60 -90" stroke="#e9c46a" stroke-width="5" fill="none"/><path d="M0 -66 Q30 -110 60 -90" stroke="#2a9d8f" stroke-width="5" fill="none"/>`;
    return at(x, y, k, scarf + fly + PAINT(c, t));
  } };

  H.gramophone = { kind: 'g', draw(c, x, y, k) {
    const { P, p, r } = c, wood = lerpHex('#7a4a2a', P.near, 0.2), brass = '#d4a93a', dir = x < 100 ? 1 : -1;
    let t = `<rect x="-28" y="-24" width="56" height="24" rx="2" fill="${wood}"/><ellipse cy="-24" rx="26" ry="5" fill="#111"/><ellipse cy="-24" rx="8" ry="1.6" fill="#c1121f"/>`;
    t += `<path d="M14 -24 Q16 -40 ${10 * dir} -52" stroke="${brass}" stroke-width="3" fill="none"/><g transform="translate(${10 * dir} -52) rotate(${dir * -35})"><path d="M0 0 L-12 -60 Q0 -76 12 -60 Z" fill="${brass}"/><ellipse cy="-62" rx="16" ry="8" fill="${lerpHex(brass, '#000000', 0.35)}"/></g>`;
    const out = Array.from({ length: 12 }, (_, i) => { const tt = i / 11, ox = dir * (40 + tt * 90) + bt(r, -10, 10), oy = -110 - tt * 60 + bt(r, -20, 20); return i % 3 === 0 ? note(ox, oy, P.light) : i % 3 === 1 ? `<g transform="translate(${f(ox)} ${f(oy)})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-3" rx="2" ry="3.4" fill="${pick(r, ['#ff7aa2', '#ffd166', '#ffffff'])}" transform="rotate(${a})"/>`).join('')}<circle r="1.6" fill="#e9c46a"/></g>` : `<g transform="translate(${f(ox)} ${f(oy)}) rotate(${f(bt(r, -30, 30))})"><path d="M0 0 Q-6 -6 -5 1 Q-3 4 0 0 Z M0 0 Q6 -6 5 1 Q3 4 0 0 Z" fill="${pick(r, ['#4cc9f0', '#ff70a6', '#ffd166'])}"/></g>`; }).join('');
    return at(x, y, k, PAINT(c, t) + out);
  } };

  // la girafe danseuse en tutu et le zèbre maquillé en clown, sous un petit feu d'artifice
  const spiky = (cx, cy, rx, ry, n, rot, col, depth = 0.35) => `<path d="${Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2, m = i % 2 ? 1 : 1 - depth; return `${i ? 'L' : 'M'}${f(Math.cos(a) * rx * m)} ${f(Math.sin(a) * ry * m)}`; }).join(' ')} Z" fill="${col}" transform="translate(${f(cx)} ${f(cy)}) rotate(${f(rot)})"/>`;
  H.girafe_tutu = { kind: 'g', draw(c, x, y, k) {
    const { P, p, r } = c, fur = '#e6ad4e', spot = '#9a5a28', hoof = '#3a2414';
    // feu d'artifice
    const burst = (bx, by, R, col) => `<g filter="url(#${p}glow)">${Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2, x1 = Math.cos(a) * R * 0.3, y1 = Math.sin(a) * R * 0.3, x2 = Math.cos(a) * R, y2 = Math.sin(a) * R; return `<path d="M${f(bx + x1)} ${f(by + y1)} L${f(bx + x2)} ${f(by + y2)}" stroke="${col}" stroke-width="1.3" stroke-linecap="round"/><circle cx="${f(bx + x2 * 1.12)}" cy="${f(by + y2 * 1.12)}" r="1.3" fill="${col}"/>`; }).join('')}</g>`;
    let fw = [[-70, -214, 26, '#ff70a6'], [62, -236, 30, '#ffd166'], [-6, -262, 18, '#4cc9f0'], [86, -172, 15, '#c77dff'], [-96, -158, 12, '#7bf1a8']].map(([a, b, R, col]) => burst(a, b, R, col) + `<path d="M${f(a * 0.6)} -120 Q${f(a * 0.8)} ${f((b - 120) / 2)} ${a} ${f(b + R)}" stroke="${col}" stroke-width=".8" fill="none" opacity=".45" stroke-dasharray="2 3"/>`).join('');
    fw += Array.from({ length: 14 }, () => `<rect x="${f(bt(r, -90, 90))}" y="${f(bt(r, -150, -30))}" width="3" height="1.8" fill="${pick(r, ['#ff70a6', '#ffd166', '#4cc9f0', '#7bf1a8', '#ffffff'])}" transform="rotate(${f(bt(r, 0, 180))})" opacity=".9"/>`).join('');
    // la girafe (debout sur une patte, en pointe)
    const G = -34;
    let g = `<g transform="translate(${G} 0)">`;
    g += `<path d="M-3 -58 L-1 -6" stroke="${fur}" stroke-width="6" stroke-linecap="round"/><path d="M-4 -6 L2 -6 L0 0 Z" fill="${hoof}"/>`;
    g += `<path d="M5 -58 L22 -38 L4 -28" stroke="${fur}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="4" cy="-28" r="3" fill="${hoof}"/>`;
    g += `<path d="M-9 -104 Q-30 -118 -40 -150" stroke="${fur}" stroke-width="5.5" fill="none" stroke-linecap="round"/><circle cx="-40" cy="-152" r="3" fill="${hoof}"/><path d="M9 -104 Q32 -100 50 -116" stroke="${fur}" stroke-width="5.5" fill="none" stroke-linecap="round"/><circle cx="51" cy="-117" r="3" fill="${hoof}"/>`;
    g += `<ellipse cx="0" cy="-84" rx="15" ry="30" fill="${fur}"/><ellipse cx="3" cy="-80" rx="7" ry="20" fill="#f6d79a" opacity=".7"/>`;
    g += `<path d="M-7 -106 L-5 -168 L5 -168 L8 -106 Z" fill="${fur}"/><path d="M-6 -110 L-4 -166" stroke="#7a4a20" stroke-width="2.4" stroke-dasharray="3 2"/>`;
    g += [[-8, -92, 4], [5, -98, 3.4], [-4, -74, 3.6], [8, -68, 3], [-9, -60, 2.6], [0, -120, 2.6], [1, -138, 2.4], [-1, -154, 2.2], [9, -82, 2.4]].map(([a, b, s]) => `<path d="M${a - s} ${b} l${s} ${-s * 0.9} l${s} ${s * 0.4} l${-s * 0.3} ${s} l${-s * 1.2} ${s * 0.2} Z" fill="${spot}" opacity=".85"/>`).join('');
    g += spiky(0, -58, 38, 10, 22, -4, '#ff8fb8', 0.4) + spiky(0, -60, 30, 8, 18, -4, '#ffc2d9', 0.35) + `<rect x="-15" y="-66" width="30" height="5" rx="2" fill="#ff5c9a"/>`;
    g += `<g transform="translate(6 -174) rotate(18)"><ellipse rx="13" ry="7.5" fill="${fur}"/><ellipse cx="9" cy="1.5" rx="6" ry="5" fill="#f6d79a"/><circle cx="12" cy="0" r="1" fill="${hoof}"/><path d="M-1 -2 q3 -3 6 0" stroke="${hoof}" stroke-width="1.2" fill="none"/><path d="M0 -3 l-1 -3 M3 -4 l0 -3 M6 -3 l1 -3" stroke="${hoof}" stroke-width=".7"/><path d="M6 4 q4 2 7 -1" stroke="#c1121f" stroke-width="1.2" fill="none"/><path d="M-8 -6 L-10 -16 M-3 -7 L-4 -17" stroke="${fur}" stroke-width="2.2" stroke-linecap="round"/><circle cx="-10" cy="-17" r="2" fill="${hoof}"/><circle cx="-4" cy="-18" r="2" fill="${hoof}"/><path d="M-11 -2 l-7 -4 l2 6 Z" fill="${fur}"/></g>`;
    g += `<g transform="translate(-6 -190)"><path d="M-6 0 L0 -10 L6 0 Z" fill="#ffd166"/><circle cy="-11" r="2" fill="#ff5c9a"/></g></g>`;
    // le zèbre clown (à quatre pattes)
    const Z = 46;
    let z = `<defs><clipPath id="${p}zb"><ellipse cx="0" cy="-46" rx="26" ry="14"/><path d="M-16 -52 L-30 -86 L-18 -90 L-4 -56 Z"/><path d="M-22 -94 Q-36 -98 -46 -86 Q-50 -76 -42 -72 Q-32 -72 -26 -80 Q-20 -88 -22 -94 Z"/></clipPath></defs><g transform="translate(${Z} 0)">`;
    z += [-18, -9, 12, 20].map((lx, i) => `<path d="M${lx} -38 L${lx + (i % 2 ? 2 : -1)} -3" stroke="#f4f1ea" stroke-width="5" stroke-linecap="round"/><path d="M${lx - 2.5} -26 h5 M${lx - 2.5} -16 h5" stroke="#1a1a1a" stroke-width="2.4"/><rect x="${lx - 3}" y="-4" width="6" height="4" fill="#1a1a1a"/>`).join('');
    z += `<path d="M25 -48 Q36 -40 33 -24" stroke="#f4f1ea" stroke-width="2" fill="none"/><path d="M31 -26 l4 8 l-6 -2 Z" fill="#1a1a1a"/>`;
    z += `<g clip-path="url(#${p}zb)"><rect x="-60" y="-110" width="100" height="80" fill="#f4f1ea"/>${Array.from({ length: 16 }, (_, i) => `<path d="M${-52 + i * 6} -106 Q${-48 + i * 6} -70 ${-54 + i * 6} -30" stroke="#1a1a1a" stroke-width="2.6" fill="none"/>`).join('')}</g>`;
    z += `<path d="M-14 -56 L-26 -88" stroke="#1a1a1a" stroke-width="4" stroke-dasharray="2.5 1.5"/><path d="M-22 -94 l-1 -9 l5 6 Z M-26 -94 l-5 -8 l7 4 Z" fill="#f4f1ea" stroke="#1a1a1a" stroke-width=".6"/>`;
    z += `<ellipse cx="-38" cy="-82" rx="9" ry="7.5" fill="#ffffff"/><path d="M-30 -92 l3 4 l-3 4 l-3 -4 Z" fill="#4cc9f0"/><circle cx="-30" cy="-88" r="1.3" fill="#111"/><circle cx="-46" cy="-78" r="3.6" fill="#e63946"/><path d="M-44 -73 Q-38 -68 -33 -74" stroke="#e63946" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    z += spiky(-19, -72, 15, 6, 10, -24, '#ffd166', 0.45) + spiky(-19, -72, 11, 4.5, 10, -24, '#4cc9f0', 0.45) + `<circle cx="-19" cy="-72" r="2" fill="#e63946"/>`;
    z += `<g transform="translate(-24 -96) rotate(-18)"><path d="M-6 0 L0 -18 L6 0 Z" fill="#e63946"/><path d="M-4 -5 H4 M-2.4 -11 H2.4" stroke="#ffd166" stroke-width="2"/><circle cy="-19" r="2.6" fill="#ffffff"/></g></g>`;
    const stage = `<ellipse cx="6" cy="2" rx="96" ry="9" fill="${P.warm}" opacity=".18"/>`;
    return at(x, y, k, fw + stage + PAINT(c, g + z));
  } };

  return H;
}
