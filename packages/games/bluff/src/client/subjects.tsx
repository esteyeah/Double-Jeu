import type { ReactNode } from 'react';
import type { Subject } from '../cards';

/**
 * Les « sujets » des cartes : 54 petites illustrations qui évoquent un pan de culture
 * générale (sport, séries, télé, rap, cinéma, contes, cuisine…), sans jamais reprendre un
 * logo ou un personnage existant. Dessinées dans un carré d'environ 90 × 90 centré sur 0.
 * En mode silhouette, tout est peint d'une seule couleur : l'objet devient une ombre
 * énigmatique.
 */
export interface Paint {
  /** Couleur naturelle, ou couleur de silhouette. */
  k: (c: string) => string;
}

const f = (n: number) => Math.round(n * 10) / 10;
const poly = (n: number, r: number, cx = 0, cy = 0, rot = -90) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((rot + (i * 360) / n) * Math.PI) / 180;
    return `${f(cx + Math.cos(a) * r)},${f(cy + Math.sin(a) * r)}`;
  }).join(' ');
const star = (r1: number, r2: number, cx = 0, cy = 0, n = 5) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = ((-90 + (i * 180) / n) * Math.PI) / 180;
    const r = i % 2 ? r2 : r1;
    return `${f(cx + Math.cos(a) * r)},${f(cy + Math.sin(a) * r)}`;
  }).join(' ');
const SPIRAL = (() => {
  let d = '';
  for (let i = 0; i <= 60; i++) {
    const t = (i / 60) * Math.PI * 5;
    const r = 21 - (i / 60) * 19;
    d += `${i ? 'L' : 'M'}${f(4 + Math.cos(t) * r)} ${f(Math.sin(t) * r)} `;
  }
  return d;
})();
const thick = (k: Paint['k'], c: string, w: number) => ({ stroke: k(c), strokeWidth: w, fill: 'none' });

const DRAW: Record<Subject, (p: Paint) => ReactNode> = {
  foot: ({ k }) => (
    <g>
      <circle r="34" fill={k('#f7f7f2')} />
      <polygon points={poly(5, 11)} fill={k('#1c1c22')} />
      {[0, 1, 2, 3, 4].map((i) => {
        const deg = -54 + i * 72;
        const a = (deg * Math.PI) / 180;
        const b = ((-90 + i * 72) * Math.PI) / 180;
        return (
          <g key={i}>
            <path d={`M${f(Math.cos(b) * 11)} ${f(Math.sin(b) * 11)} L${f(Math.cos(b) * 21)} ${f(Math.sin(b) * 21)}`} />
            <polygon points={poly(5, 8, Math.cos(a) * 26, Math.sin(a) * 26, deg + 180)} fill={k('#1c1c22')} />
          </g>
        );
      })}
    </g>
  ),
  maillot: ({ k }) => (
    <g>
      <path d="M-14 -38 Q0 -30 14 -38 L32 -30 L44 -10 L31 -3 L28 -9 V38 H-28 V-9 L-31 -3 L-44 -10 L-32 -30 Z" fill={k('#fafafa')} />
      {[-20, -4, 12].map((x) => (
        <rect key={x} x={x} y="-33" width="8" height="70" fill={k('#74acdf')} stroke="none" />
      ))}
      <path d="M-14 -38 Q0 -30 14 -38 L32 -30 L44 -10 L31 -3 L28 -9 V38 H-28 V-9 L-31 -3 L-44 -10 L-32 -30 Z" fill="none" />
      <path d="M-14 -38 Q0 -24 14 -38" fill="none" />
      <text x="0" y="24" textAnchor="middle" fontSize="32" fontWeight="900" fontFamily="'Arial Black',Arial,sans-serif" fill={k('#1d2b53')} stroke={k('#fafafa')} strokeWidth="2" paintOrder="stroke">
        10
      </text>
    </g>
  ),
  chevre: ({ k }) => (
    <g>
      <path d="M30 -6 l9 -9 l-2 12 Z" fill={k('#efeadf')} />
      {[-14, -4, 14, 24].map((x) => (
        <g key={x}>
          <rect x={x} y="12" width="6" height="22" fill={k('#efeadf')} />
          <rect x={x} y="32" width="6" height="5" fill={k('#3a3330')} />
        </g>
      ))}
      <ellipse cx="6" cy="4" rx="27" ry="15" fill={k('#efeadf')} />
      <path d="M-12 -4 L-22 -26 L-10 -30 L0 -6 Z" fill={k('#efeadf')} />
      <path d="M-20 -38 Q-10 -54 4 -44" {...thick(k, '#8b7355', 4.5)} />
      <path d="M-25 -38 Q-20 -52 -6 -50" {...thick(k, '#8b7355', 4)} />
      <ellipse cx="-11" cy="-33" rx="8" ry="3" transform="rotate(20 -11 -33)" fill={k('#e2dccd')} />
      <ellipse cx="-24" cy="-27" rx="9" ry="13" transform="rotate(35 -24 -27)" fill={k('#efeadf')} />
      <path d="M-32 -18 L-33 -4 L-26 -15 Z" fill={k('#d8d0c0')} />
      <circle cx="-23" cy="-31" r="1.8" fill={k('#1c1c22')} stroke="none" />
    </g>
  ),
  barreaux: ({ k }) => (
    <g>
      <rect x="-40" y="-40" width="80" height="80" rx="4" fill={k('#8e8a85')} />
      <g stroke={k('#6c6863')} strokeWidth="1.5">
        <path d="M-40 -20 H40 M-40 0 H40 M-40 20 H40 M-20 -40 V-20 M20 -40 V-20 M0 -20 V0 M-30 0 V20 M30 0 V20 M-10 20 V40 M14 20 V40" />
      </g>
      <path d="M-22 32 V-8 a22 22 0 0 1 44 0 V32 Z" fill={k('#1b2a4a')} />
      <circle cx="9" cy="-10" r="7" fill={k('#f5e6a8')} stroke="none" />
      <g {...thick(k, '#2b2b2b', 3.5)}>
        <path d="M-12 -26 V32 M-4 -29 V32 M12 -26 V32 M4 -29 V-2 M7 8 V32" />
      </g>
      <path d="M-22 32 H22" />
    </g>
  ),
  torche: ({ k }) => (
    <g transform="rotate(12)">
      <path d="M-5 -6 L5 -6 L3 42 H-3 Z" fill={k('#8a5a2b')} />
      <rect x="-5" y="2" width="10" height="4" fill={k('#c9a36b')} />
      <rect x="-4.5" y="14" width="9" height="4" fill={k('#c9a36b')} />
      <path d="M-13 -8 Q-18 -28 -4 -46 Q-4 -32 2 -36 Q4 -48 12 -42 Q20 -26 11 -8 Z" fill={k('#ff6a1a')} />
      <path d="M-7 -8 Q-9 -22 0 -32 Q2 -22 6 -24 Q10 -16 6 -8 Z" fill={k('#ffd23f')} stroke="none" />
      <path d="M-13 -8 H13 L8 -1 H-8 Z" fill={k('#5b3a1e')} />
    </g>
  ),
  totem: ({ k }) => (
    <g>
      <path d="M-13 -30 L-42 -38 L-36 -24 L-13 -20 Z M13 -30 L42 -38 L36 -24 L13 -20 Z" fill={k('#d1495b')} />
      <rect x="-14" y="-42" width="28" height="27" fill={k('#a0522d')} />
      <rect x="-14" y="-15" width="28" height="27" fill={k('#2a9d8f')} />
      <rect x="-14" y="12" width="28" height="30" fill={k('#e9c46a')} />
      {[-34, -7, 20].map((y, i) => (
        <g key={y}>
          <circle cx="-6" cy={y} r="4" fill={k('#fff')} />
          <circle cx="6" cy={y} r="4" fill={k('#fff')} />
          <circle cx="-6" cy={y} r="1.6" fill={k('#111')} stroke="none" />
          <circle cx="6" cy={y} r="1.6" fill={k('#111')} stroke="none" />
          {i === 0 ? <path d={`M-4 ${y + 6} L0 ${y + 14} L4 ${y + 6} Z`} fill={k('#e9c46a')} /> : <rect x="-7" y={y + 9} width="14" height={i === 2 ? 8 : 4} rx="2" fill={k('#3b2416')} />}
        </g>
      ))}
    </g>
  ),
  ile: ({ k }) => (
    <g>
      <ellipse cy="32" rx="44" ry="8" fill={k('#3fa7d6')} />
      <path d="M-32 32 Q0 6 32 32 Z" fill={k('#f2d091')} />
      <path d="M2 26 Q-4 0 8 -22" {...thick(k, '#7a4f2a', 5)} />
      {[-170, -135, -55, -15, 25].map((a) => (
        <path key={a} d="M0 0 Q13 -10 30 3 Q13 1 0 0 Z" transform={`translate(8 -22) rotate(${a})`} fill={k('#2e9e4f')} />
      ))}
      <circle cx="4" cy="-18" r="3.5" fill={k('#6b3e1f')} />
      <circle cx="11" cy="-17" r="3.5" fill={k('#6b3e1f')} />
    </g>
  ),
  capuches: ({ k }) => (
    <g>
      {[
        { x: -15, c: '#2b2d33', s: 0.92 },
        { x: 15, c: '#3d4048', s: 1 },
      ].map(({ x, c, s }) => (
        <g key={x} transform={`translate(${x} ${f((1 - s) * 40)}) scale(${s})`}>
          <path d="M-17 42 L-15 2 Q-17 -32 0 -34 Q17 -32 15 2 L17 42 Z" fill={k(c)} />
          <ellipse cy="-12" rx="8.5" ry="11" fill={k('#0d0d10')} />
          <path d="M-6 42 L-4 18 M6 42 L4 18" stroke={k('#15161a')} />
        </g>
      ))}
      <path d="M-4 -46 a7 7 0 1 0 8 8 a5.5 5.5 0 1 1 -8 -8 Z" fill={k('#f6e7a8')} stroke="none" />
    </g>
  ),
  couronne: ({ k }) => (
    <g>
      <path d="M-34 16 L-40 -20 L-18 -2 L0 -32 L18 -2 L40 -20 L34 16 Z" fill={k('#f4c430')} />
      <rect x="-34" y="16" width="68" height="13" rx="2" fill={k('#e0a800')} />
      {[
        [-40, -20],
        [0, -32],
        [40, -20],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="4.5" fill={k('#e63946')} />
      ))}
      {[-18, 0, 18].map((x, i) => (
        <circle key={x} cx={x} cy="22.5" r="3.5" fill={k(i === 1 ? '#e63946' : '#2a9df4')} />
      ))}
    </g>
  ),
  trone: ({ k }) => (
    <g>
      {Array.from({ length: 11 }, (_, i) => {
        const x = (i - 5) * 4.6;
        const tx = (i - 5) * 7.5;
        const ty = -46 + Math.abs(i - 5) * 3;
        return <path key={i} d={`M${f(x - 2.5)} -14 L${f(tx)} ${f(ty)} L${f(x + 2.5)} -14 Z`} fill={k('#aab2bc')} strokeWidth="1.2" />;
      })}
      <rect x="-22" y="-20" width="44" height="30" fill={k('#5b5f66')} />
      <rect x="-26" y="18" width="6" height="22" fill={k('#4a4e55')} />
      <rect x="20" y="18" width="6" height="22" fill={k('#4a4e55')} />
      <rect x="-30" y="8" width="60" height="11" fill={k('#6c717a')} />
      <rect x="-36" y="-4" width="10" height="13" fill={k('#7c818a')} />
      <rect x="26" y="-4" width="10" height="13" fill={k('#7c818a')} />
    </g>
  ),
  dragon: ({ k }) => (
    <g>
      <circle cx="48" cy="-14" r="4" fill={k('#cfcfcf')} strokeWidth="1" />
      <circle cx="53" cy="-23" r="3" fill={k('#cfcfcf')} strokeWidth="1" />
      <path d="M-14 -20 l2 -10 l5 8 M-26 -14 l0 -10 l6 7 M-34 -4 l-3 -9 l7 5" fill={k('#2e7d4f')} />
      <path d="M-38 12 Q-32 -18 -4 -24 L8 -40 L12 -22 Q30 -18 42 -6 L28 -1 L40 8 Q20 16 4 14 L-10 32 L-14 16 Q-28 22 -38 12 Z" fill={k('#3c9d5d')} />
      <path d="M28 -1 l3 5 l3 -4 M34 2 l2 4 l2 -3" fill={k('#fff')} strokeWidth="1" />
      <ellipse cx="9" cy="-11" rx="4.5" ry="2.8" fill={k('#ffd23f')} />
      <ellipse cx="10" cy="-11" rx="1" ry="2.4" fill={k('#111')} stroke="none" />
    </g>
  ),
  eiffel: ({ k }) => (
    <g>
      <path d="M0 -40 V-50" />
      <path d="M-30 42 Q-12 10 -6 -10 L-3 -40 H3 L6 -10 Q12 10 30 42 H17 Q8 24 0 22 Q-8 24 -17 42 Z" fill={k('#8a6e4b')} />
      <rect x="-11" y="-12" width="22" height="4" fill={k('#6d553a')} />
      <rect x="-18" y="8" width="36" height="5" fill={k('#6d553a')} />
      <path d="M-4 -8 L4 6 M4 -8 L-4 6 M-3 -36 L3 -14 M3 -36 L-3 -14" stroke={k('#5a4630')} strokeWidth="1" />
    </g>
  ),
  beret: ({ k }) => (
    <g>
      <g transform="rotate(-30 0 12)">
        <rect x="-46" y="5" width="92" height="15" rx="7.5" fill={k('#d9a05b')} />
        {[-30, -14, 2, 18].map((x) => (
          <path key={x} d={`M${x} 9 l7 7`} stroke={k('#f3d29b')} strokeWidth="2.2" />
        ))}
      </g>
      <ellipse cy="-22" rx="30" ry="12" fill={k('#1c1c22')} />
      <path d="M0 -34 l2 -7" strokeWidth="3" />
    </g>
  ),
  croissant: ({ k }) => (
    <g>
      {[
        [-32, 8, 9, -65],
        [32, 8, 9, 65],
        [-19, -8, 12, -35],
        [19, -8, 12, 35],
        [0, -14, 15, 0],
      ].map(([x, y, s, a]) => (
        <ellipse key={x} cx={x} cy={y} rx={s} ry={f(s! * 1.5)} transform={`rotate(${a} ${x} ${y})`} fill={k('#e3a14a')} />
      ))}
      <path d="M-6 -22 Q0 -26 6 -22" stroke={k('#f6cf8a')} strokeWidth="2" />
    </g>
  ),
  coq: ({ k }) => (
    <g>
      <path d="M-18 6 Q-44 -10 -34 -38 Q-30 -14 -14 -4 Z" fill={k('#d62828')} />
      <path d="M-18 10 Q-48 6 -46 -20 Q-34 0 -16 4 Z" fill={k('#f5f5f5')} />
      <path d="M-16 14 Q-40 24 -48 4 Q-30 14 -14 10 Z" fill={k('#2a4d9b')} />
      <path d="M-6 26 V40 l-5 2 M-6 40 l4 2 M5 26 V40 l-5 2 M5 40 l4 2" {...thick(k, '#f4b400', 2.6)} />
      <path d="M-20 8 Q-22 -10 -6 -14 L-4 -28 Q2 -38 10 -30 L11 -20 Q20 -12 18 6 Q16 24 -4 26 Q-18 26 -20 8 Z" fill={k('#2a4d9b')} />
      <path d="M-4 -34 q2 -9 5 -2 q2 -9 5 -1 q4 -6 4 2 Z" fill={k('#d62828')} />
      <path d="M10 -30 l9 3 l-9 3 Z" fill={k('#f4b400')} />
      <ellipse cx="9" cy="-21" rx="2.5" ry="4.5" fill={k('#d62828')} />
      <circle cx="4" cy="-29" r="1.6" fill={k('#fff')} stroke="none" />
    </g>
  ),
  escargot: ({ k }) => (
    <g>
      <path d="M-34 22 L-42 4 M-29 22 L-32 2" {...thick(k, '#8f7a63', 2.2)} />
      <circle cx="-42" cy="3" r="2.5" fill={k('#8f7a63')} />
      <circle cx="-32" cy="1" r="2.5" fill={k('#8f7a63')} />
      <path d="M-42 32 Q-44 18 -30 20 H30 Q42 22 44 32 Z" fill={k('#c7b39b')} />
      <circle cx="4" cy="0" r="24" fill={k('#c06c34')} />
      <path d={SPIRAL} {...thick(k, '#7a3f17', 2.5)} />
    </g>
  ),
  pizza: ({ k }) => (
    <g>
      <path d="M0 40 L-32 -26 Q0 -42 32 -26 Z" fill={k('#f7c948')} />
      <path d="M-32 -26 Q0 -42 32 -26 L28 -18 Q0 -32 -28 -18 Z" fill={k('#d4893b')} />
      {[
        [-9, -12],
        [11, -10],
        [0, 10],
        [3, 26],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="6" fill={k('#c0392b')} strokeWidth="1.2" />
      ))}
      <path d="M-14 4 q4 -6 8 0 q-4 4 -8 0 Z" fill={k('#2e9e4f')} strokeWidth="1" />
    </g>
  ),
  dino: ({ k }) => (
    <g>
      <path d="M-44 18 Q-22 10 -12 -4 Q-8 -24 6 -30 L30 -30 Q40 -28 40 -20 L40 -13 L26 -11 L30 -7 L16 -5 Q12 6 8 14 L12 36 H3 L-1 19 L-8 20 L-5 36 H-14 L-15 18 Q-30 24 -44 18 Z" fill={k('#4caf50')} />
      <path d="M12 2 l7 4 l-1 3" {...thick(k, '#2e7d32', 2.5)} />
      <path d="M26 -11 l2 3 l2 -3 l2 3 l2 -3" stroke={k('#fff')} strokeWidth="1.2" fill="none" />
      <circle cx="27" cy="-23" r="2" fill={k('#111')} stroke="none" />
    </g>
  ),
  requin: ({ k }) => (
    <g>
      <path d="M-14 24 Q-4 -12 20 -32 Q10 0 22 24 Z" fill={k('#5b6c7d')} />
      <path d="M-46 22 q11 -8 23 0 t23 0 t23 0 t23 0 V42 H-46 Z" fill={k('#2a6fdb')} />
      <path d="M-46 32 q11 -6 23 0 t23 0 t23 0 t23 0" {...thick(k, '#9fd3ff', 2)} />
    </g>
  ),
  licorne: ({ k }) => (
    <g>
      {['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'].map((c, i) => (
        <ellipse key={c} cx={f(10 + i * 3)} cy={f(-14 + i * 11)} rx="8" ry="10" fill={k(c)} strokeWidth="1.2" />
      ))}
      <path d="M14 42 L10 6 Q4 -16 -14 -16 Q-30 -14 -36 -2 Q-38 8 -28 9 Q-16 7 -8 12 L-6 42 Z" fill={k('#fdfdfd')} />
      <path d="M-14 -16 L-4 -48 L-4 -14 Z" fill={k('#f4c430')} />
      <path d="M-11 -24 l5 -2 M-9 -32 l4 -2" stroke={k('#c99700')} strokeWidth="1.2" />
      <path d="M0 -14 l4 -12 l4 12 Z" fill={k('#fdfdfd')} />
      <circle cx="-14" cy="-6" r="2" fill={k('#111')} stroke="none" />
      <circle cx="-32" cy="2" r="1.3" fill={k('#111')} stroke="none" />
    </g>
  ),
  fusee: ({ k }) => (
    <g>
      <path d="M-9 16 Q0 48 9 16 Z" fill={k('#ff9f1c')} />
      <path d="M-5 16 Q0 34 5 16 Z" fill={k('#ffe066')} stroke="none" />
      <path d="M-14 2 L-28 24 L-14 18 Z M14 2 L28 24 L14 18 Z" fill={k('#e63946')} />
      <path d="M0 -46 Q17 -24 14 18 H-14 Q-17 -24 0 -46 Z" fill={k('#e8eef5')} />
      <path d="M0 -46 Q9 -35 11 -28 H-11 Q-9 -35 0 -46 Z" fill={k('#e63946')} />
      <circle cy="-8" r="7" fill={k('#4cc9f0')} />
    </g>
  ),
  astronaute: ({ k }) => (
    <g>
      <rect x="-22" y="26" width="44" height="12" rx="4" fill={k('#cfd4da')} />
      <path d="M22 -20 L32 -36" />
      <circle cx="32" cy="-37" r="3" fill={k('#e63946')} />
      <circle r="33" fill={k('#f1f1f1')} />
      <ellipse cy="2" rx="23" ry="19" fill={k('#1b2a4a')} />
      <path d="M-14 -6 Q-8 -14 2 -14" stroke={k('#cfe8ff')} strokeWidth="3" fill="none" />
    </g>
  ),
  manette: ({ k }) => (
    <g>
      <path d="M-42 0 Q-44 -18 -25 -18 H25 Q44 -18 42 0 L38 18 Q33 30 22 22 L14 12 H-14 L-22 22 Q-33 30 -38 18 Z" fill={k('#3b3f4a')} />
      <path d="M-26 -9 h6 v6 h6 v6 h-6 v6 h-6 v-6 h-6 v-6 h6 Z" fill={k('#22252c')} strokeWidth="1" />
      {[
        [21, -8, '#e63946'],
        [29, 0, '#2a9df4'],
        [13, 0, '#2bb24c'],
        [21, 8, '#ffd23f'],
      ].map(([x, y, c]) => (
        <circle key={c as string} cx={x} cy={y} r="3.6" fill={k(c as string)} strokeWidth="1" />
      ))}
    </g>
  ),
  champignon: ({ k }) => (
    <g>
      <path d="M-14 4 Q-17 30 -12 38 H12 Q17 30 14 4 Z" fill={k('#f6ead2')} />
      <path d="M-40 6 Q-38 -38 0 -40 Q38 -38 40 6 Z" fill={k('#e63946')} />
      {[
        [-20, -14, 7],
        [6, -26, 8],
        [22, -6, 6],
        [-2, -6, 5],
      ].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} fill={k('#fff')} stroke="none" />
      ))}
    </g>
  ),
  lunettes: ({ k }) => (
    <g>
      <path d="M4 -46 L-10 -20 H0 L-6 -4 L12 -30 H2 Z" fill={k('#ffd23f')} />
      <path d="M-29 10 L-42 4 M29 10 L42 4" {...thick(k, '#222', 3)} />
      <circle cx="-16" cy="12" r="13" fill={k('#dbeeff')} stroke={k('#222')} strokeWidth="4" />
      <circle cx="16" cy="12" r="13" fill={k('#dbeeff')} stroke={k('#222')} strokeWidth="4" />
      <path d="M-3 10 Q0 6 3 10" {...thick(k, '#222', 3)} />
    </g>
  ),
  sorcier: ({ k }) => (
    <g>
      <ellipse cy="16" rx="42" ry="9" fill={k('#3a2066')} />
      <path d="M-4 -48 Q12 -22 26 14 H-26 Q-14 -18 -4 -48 Z" fill={k('#4b2c83')} />
      <path d="M-23 6 H23 L25 14 H-25 Z" fill={k('#f4c430')} />
      <polygon points={star(6, 2.5, 4, -14)} fill={k('#ffd23f')} stroke="none" />
      <polygon points={star(4, 1.6, -8, -2)} fill={k('#ffd23f')} stroke="none" />
    </g>
  ),
  sabre: ({ k }) => (
    <g transform="rotate(-30)">
      <rect x="-7.5" y="-52" width="15" height="64" rx="7.5" fill={k('#7df9ff')} opacity=".35" stroke="none" />
      <rect x="-3.5" y="-50" width="7" height="60" rx="3.5" fill={k('#e8fdff')} stroke={k('#7df9ff')} />
      <rect x="-5.5" y="10" width="11" height="32" rx="2" fill={k('#9aa0a6')} />
      <rect x="-5.5" y="22" width="11" height="12" fill={k('#333')} />
      <circle cx="0" cy="15" r="2" fill={k('#e63946')} stroke="none" />
    </g>
  ),
  masque: ({ k }) => (
    <g>
      <path d="M-28 -16 Q-44 -12 -46 -2 M28 -16 Q44 -12 46 -2" {...thick(k, '#e63946', 2.5)} />
      <path d="M-28 -30 Q0 -42 28 -30 Q32 6 0 36 Q-32 6 -28 -30 Z" fill={k('#f5f5f5')} />
      <path d="M-18 -12 Q-11 -21 -4 -12 Q-11 -8 -18 -12 Z M18 -12 Q11 -21 4 -12 Q11 -8 18 -12 Z" fill={k('#1b1b1f')} />
      <path d="M-14 10 Q0 26 14 10 Q0 17 -14 10 Z" fill={k('#1b1b1f')} />
      <circle cx="-17" cy="2" r="4" fill={k('#ffb3c1')} stroke="none" />
      <circle cx="17" cy="2" r="4" fill={k('#ffb3c1')} stroke="none" />
    </g>
  ),
  trophee: ({ k }) => (
    <g>
      <path d="M-24 -30 Q-42 -30 -36 -14 Q-32 -6 -18 -8 M24 -30 Q42 -30 36 -14 Q32 -6 18 -8" {...thick(k, '#e0a800', 5)} />
      <path d="M-24 -38 H24 Q24 -4 0 4 Q-24 -4 -24 -38 Z" fill={k('#f4c430')} />
      <polygon points={star(8, 3.5, 0, -20)} fill={k('#fff3a3')} stroke="none" />
      <rect x="-4" y="4" width="8" height="16" fill={k('#e0a800')} />
      <rect x="-18" y="20" width="36" height="8" fill={k('#e0a800')} />
      <rect x="-22" y="28" width="44" height="11" fill={k('#3d2b1f')} />
    </g>
  ),
  micro: ({ k }) => (
    <g>
      <ellipse cy="38" rx="20" ry="5" fill={k('#333')} />
      <rect x="-3" y="6" width="6" height="30" fill={k('#333')} />
      <path d="M-21 -22 V-14 Q-21 6 0 6 Q21 6 21 -14 V-22" {...thick(k, '#333', 4)} />
      <rect x="-14" y="-46" width="28" height="42" rx="14" fill={k('#c0c4c9')} />
      <path d="M-13 -34 H13 M-14 -26 H14 M-13 -18 H13" stroke={k('#8a8f96')} strokeWidth="1.5" />
    </g>
  ),
  vinyle: ({ k }) => (
    <g>
      <circle r="38" fill={k('#141414')} />
      {[32, 26, 20].map((r) => (
        <circle key={r} r={r} fill="none" stroke={k('#3a3a3a')} strokeWidth="1" />
      ))}
      <path d="M-24 -20 A31 31 0 0 1 4 -31" stroke={k('#fff')} strokeOpacity=".35" strokeWidth="2.5" fill="none" />
      <circle r="12" fill={k('#e63946')} />
      <circle r="2.2" fill={k('#f0f0f0')} stroke="none" />
    </g>
  ),
  pyramide: ({ k }) => (
    <g>
      <circle cx="26" cy="-28" r="10" fill={k('#ffb703')} />
      <path d="M12 36 L30 4 L48 36 Z" fill={k('#e9c46a')} />
      <path d="M-42 36 L-6 -28 L30 36 Z" fill={k('#e9c46a')} />
      <path d="M-6 -28 L30 36 L4 36 Z" fill={k('#cf9f45')} />
      <path d="M-46 38 Q0 32 48 38" strokeWidth="2.5" />
    </g>
  ),
  pingouin: ({ k }) => (
    <g>
      <ellipse cx="-9" cy="36" rx="8" ry="4" fill={k('#f4a261')} />
      <ellipse cx="9" cy="36" rx="8" ry="4" fill={k('#f4a261')} />
      <path d="M-22 -4 Q-36 10 -30 24 M22 -4 Q36 10 30 24" {...thick(k, '#1f2430', 6)} />
      <ellipse rx="24" ry="35" fill={k('#1f2430')} />
      <ellipse cy="7" rx="16" ry="26" fill={k('#fafafa')} stroke="none" />
      <circle cx="-7" cy="-20" r="4" fill={k('#fff')} stroke="none" />
      <circle cx="7" cy="-20" r="4" fill={k('#fff')} stroke="none" />
      <circle cx="-6" cy="-20" r="2" fill={k('#111')} stroke="none" />
      <circle cx="6" cy="-20" r="2" fill={k('#111')} stroke="none" />
      <path d="M-5 -13 L0 -6 L5 -13 Z" fill={k('#f4a261')} strokeWidth="1.2" />
    </g>
  ),
  panda: ({ k }) => (
    <g>
      <circle cx="-22" cy="-24" r="11" fill={k('#1c1c22')} />
      <circle cx="22" cy="-24" r="11" fill={k('#1c1c22')} />
      <circle r="31" fill={k('#fafafa')} />
      <ellipse cx="-12" cy="-3" rx="7.5" ry="10.5" transform="rotate(25 -12 -3)" fill={k('#1c1c22')} stroke="none" />
      <ellipse cx="12" cy="-3" rx="7.5" ry="10.5" transform="rotate(-25 12 -3)" fill={k('#1c1c22')} stroke="none" />
      <circle cx="-11" cy="-5" r="2.4" fill={k('#fff')} stroke="none" />
      <circle cx="11" cy="-5" r="2.4" fill={k('#fff')} stroke="none" />
      <ellipse cy="10" rx="5" ry="3.5" fill={k('#1c1c22')} stroke="none" />
      <path d="M0 13 V17 M-6 18 Q0 23 6 18" fill="none" strokeWidth="1.8" />
    </g>
  ),
  chat: ({ k }) => (
    <g>
      <path d="M18 36 Q44 30 36 4" {...thick(k, '#1d1d24', 7)} />
      <path d="M-21 40 Q-27 10 -12 -6 L-17 -38 L-6 -23 Q0 -25 6 -23 L17 -38 L12 -6 Q27 10 21 40 Z" fill={k('#1d1d24')} />
      <ellipse cx="-6" cy="-12" rx="3.8" ry="4.8" fill={k('#c6f432')} stroke="none" />
      <ellipse cx="6" cy="-12" rx="3.8" ry="4.8" fill={k('#c6f432')} stroke="none" />
      <path d="M-6 -16 V-8 M6 -16 V-8" stroke={k('#111')} strokeWidth="1.6" />
    </g>
  ),
  bocal: ({ k }) => (
    <g>
      <path d="M-22 -28 H22 Q44 0 29 32 H-29 Q-44 0 -22 -28 Z" fill={k('#d9f3ff')} />
      <path d="M-35 -6 H35 Q40 12 29 32 H-29 Q-40 12 -35 -6 Z" fill={k('#7cc6f0')} strokeWidth="1.2" />
      <path d="M8 8 L18 1 V15 Z" fill={k('#ff8c1a')} strokeWidth="1.4" />
      <ellipse cx="0" cy="8" rx="11" ry="7" fill={k('#ff8c1a')} strokeWidth="1.4" />
      <circle cx="-5" cy="6" r="1.4" fill={k('#111')} stroke="none" />
      <circle cx="-10" cy="-2" r="2" fill="none" strokeWidth="1" />
      <circle cx="-14" cy="-12" r="2.6" fill="none" strokeWidth="1" />
      <ellipse cy="-28" rx="22" ry="4" fill={k('#bfe7fb')} />
    </g>
  ),
  crane: ({ k }) => (
    <g>
      <path d="M-27 -6 Q-29 -42 0 -42 Q29 -42 27 -6 Q27 9 17 13 V26 H-17 V13 Q-27 9 -27 -6 Z" fill={k('#f1ece0')} />
      <ellipse cx="-11" cy="-8" rx="8" ry="9" fill={k('#1c1c22')} />
      <ellipse cx="11" cy="-8" rx="8" ry="9" fill={k('#1c1c22')} />
      <path d="M0 4 L-4 11 H4 Z" fill={k('#1c1c22')} />
      <path d="M-9 15 V26 M-3 15 V26 M3 15 V26 M9 15 V26" strokeWidth="1.5" />
    </g>
  ),
  ampoule: ({ k }) => (
    <g>
      <path d="M-34 -30 l-8 -6 M34 -30 l8 -6 M-38 -10 h-9 M38 -10 h9 M0 -50 v-0" {...thick(k, '#ffd23f', 3)} />
      <path d="M0 -44 Q27 -44 27 -17 Q27 -3 12 9 V18 H-12 V9 Q-27 -3 -27 -17 Q-27 -44 0 -44 Z" fill={k('#fff3a3')} />
      <path d="M-7 9 V-6 L-3 -14 L0 -6 L3 -14 L7 -6 V9" {...thick(k, '#e09f3e', 2)} />
      <rect x="-12" y="18" width="24" height="7" rx="2" fill={k('#9aa0a6')} />
      <rect x="-11" y="25" width="22" height="7" rx="2" fill={k('#7f858c')} />
      <path d="M-6 32 H6 L3 38 H-3 Z" fill={k('#555')} />
    </g>
  ),
  montre: ({ k }) => (
    <g>
      <path d="M-46 -4 L42 -16" {...thick(k, '#6b4a2b', 5)} />
      <path d="M-32 -12 Q-10 -26 14 -18 Q30 -12 26 4 Q22 22 10 38 Q4 46 0 32 Q-4 16 -18 12 Q-36 8 -32 -12 Z" fill={k('#f4c430')} />
      <path d="M-25 -10 Q-8 -20 12 -14 Q23 -8 19 4 Q15 18 7 30 Q4 34 2 25 Q-2 11 -16 7 Q-28 3 -25 -10 Z" fill={k('#fffaf0')} strokeWidth="1.2" />
      <path d="M-1 -2 L8 -10 M-1 -2 L-9 2" strokeWidth="2" />
      <circle cx="-1" cy="-2" r="1.6" fill={k('#111')} stroke="none" />
    </g>
  ),
  melon: ({ k }) => (
    <g>
      <path d="M28 4 V42 M28 4 Q28 -4 20 -4" {...thick(k, '#6b4a2b', 3.5)} />
      <path d="M-20 -8 Q-22 -40 0 -40 Q22 -40 20 -8 Z" fill={k('#1c1c22')} />
      <path d="M-36 -6 Q0 -16 36 -6 Q0 3 -36 -6 Z" fill={k('#1c1c22')} />
      <path d="M-19 -14 Q0 -19 19 -14" stroke={k('#444')} strokeWidth="2.5" />
      <path d="M0 16 Q-10 9 -24 18 Q-12 24 0 20 Q12 24 24 18 Q10 9 0 16 Z" fill={k('#1c1c22')} />
    </g>
  ),
  banane: ({ k }) => (
    <g>
      <path d="M-36 -20 Q-30 32 36 18 Q40 16 38 11 Q-14 18 -26 -22 Z" fill={k('#ffd23f')} />
      <path d="M-36 -20 l-3 -7 l7 3 Z" fill={k('#6b4a2b')} />
      <path d="M-28 -8 Q-18 14 20 16" stroke={k('#e0b000')} strokeWidth="1.5" fill="none" />
    </g>
  ),
  ananas: ({ k }) => (
    <g>
      {[-14, -6, 2, 10].map((x, i) => (
        <path key={x} d={`M0 -16 L${x - 6} ${-46 + Math.abs(i - 1.5) * 6} L${x + 6} -18 Z`} fill={k('#2e9e4f')} strokeWidth="1.5" />
      ))}
      <ellipse cy="12" rx="21" ry="29" fill={k('#e9a23b')} />
      <g stroke={k('#a8681c')} strokeWidth="1.5">
        <path d="M-16 -4 L10 34 M-20 12 L-2 38 M-8 -14 L18 24 M6 -16 L20 6 M16 -4 L-10 34 M20 12 L2 38 M8 -14 L-18 24 M-6 -16 L-20 6" />
      </g>
    </g>
  ),
  de: ({ k }) => (
    <g>
      <path d="M0 -38 L34 -19 L0 0 L-34 -19 Z" fill={k('#fafafa')} />
      <path d="M-34 -19 L0 0 V40 L-34 21 Z" fill={k('#e4e4e4')} />
      <path d="M34 -19 L0 0 V40 L34 21 Z" fill={k('#cfcfcf')} />
      <ellipse cy="-19" rx="6" ry="3.5" fill={k('#e63946')} stroke="none" />
      {[
        [-26, -6],
        [-17, 10],
        [-8, 26],
        [10, -2],
        [24, 26],
        [10, 26],
        [24, -2],
      ].map(([x, y]) => (
        <ellipse key={`${x}${y}`} cx={x} cy={y} rx="3" ry="4" fill={k('#1c1c22')} stroke="none" />
      ))}
    </g>
  ),
  pique: ({ k }) => (
    <g transform="rotate(-8)">
      <rect x="-27" y="-39" width="54" height="78" rx="5" fill={k('#fafafa')} />
      <path d="M0 -20 Q-24 0 -17 12 Q-10 20 -2 12 L-6 26 H6 L2 12 Q10 20 17 12 Q24 0 0 -20 Z" fill={k('#111')} />
      <text x="-19" y="-24" textAnchor="middle" fontSize="12" fontWeight="800" fontFamily="Georgia,serif" fill={k('#111')} stroke="none">
        A
      </text>
    </g>
  ),
  pomme: ({ k }) => (
    <g>
      <path d="M0 -16 Q-2 -26 4 -32" {...thick(k, '#6b4a2b', 3)} />
      <path d="M4 -26 Q16 -34 22 -24 Q12 -18 4 -26 Z" fill={k('#2e9e4f')} />
      <path d="M0 -14 Q-10 -24 -24 -16 Q-36 -2 -26 20 Q-16 36 0 28 Q16 36 26 20 Q36 -2 24 -16 Q10 -24 0 -14 Z" fill={k('#d62828')} />
      <path d="M-46 0 H40" {...thick(k, '#8a5a2b', 3)} />
      <path d="M40 -6 L50 0 L40 6 Z" fill={k('#9aa0a6')} />
      <path d="M-46 0 l-6 -7 M-46 0 l-6 7 M-40 0 l-6 -7 M-40 0 l-6 7" {...thick(k, '#e63946', 2)} />
    </g>
  ),
  escarpin: ({ k }) => (
    <g>
      <path d="M-40 -6 Q-30 -12 -18 -6 Q2 4 16 18 Q30 22 42 24 Q44 32 36 33 H4 Q-6 24 -18 24 L-26 40 H-31 L-31 16 Q-42 8 -40 -6 Z" fill={k('#a8e0ff')} />
      <path d="M-34 -2 Q-24 -6 -14 0" stroke={k('#fff')} strokeWidth="2.5" fill="none" />
      <polygon points={star(5, 2, 30, 6, 4)} fill={k('#fff')} stroke="none" />
    </g>
  ),
  citrouille: ({ k }) => (
    <g>
      <path d="M2 -24 Q0 -36 8 -40" {...thick(k, '#5b7a2b', 5)} />
      <path d="M8 -36 Q22 -42 18 -28" {...thick(k, '#5b7a2b', 2)} />
      <ellipse cx="-15" cy="4" rx="17" ry="27" fill={k('#e8781c')} />
      <ellipse cx="15" cy="4" rx="17" ry="27" fill={k('#e8781c')} />
      <ellipse cy="4" rx="16" ry="29" fill={k('#f79d3a')} />
    </g>
  ),
  lampe: ({ k }) => (
    <g>
      <path d="M44 -22 Q52 -34 42 -40 Q34 -46 44 -54" {...thick(k, '#b8a1ff', 3)} />
      <path d="M-36 2 Q-50 -6 -40 -16 Q-34 -14 -34 -6" {...thick(k, '#e0a800', 4)} />
      <ellipse cy="18" rx="14" ry="4" fill={k('#e0a800')} />
      <path d="M-36 6 Q-30 -6 -10 -6 H10 Q24 -6 30 -16 L44 -22 Q36 -12 34 -4 Q30 10 12 14 H-14 Q-30 14 -36 6 Z" fill={k('#f4c430')} />
      <path d="M-10 -6 Q0 -22 10 -6 Z" fill={k('#e0a800')} />
      <circle cy="-17" r="3" fill={k('#e0a800')} />
    </g>
  ),
  tasse: ({ k }) => (
    <g>
      {[-14, -2, 10].map((x) => (
        <path key={x} d={`M${x} -18 q-5 -8 0 -14 t0 -14`} {...thick(k, '#e6e6e6', 2.5)} />
      ))}
      <ellipse cy="32" rx="40" ry="6" fill={k('#e6e6e6')} />
      <path d="M24 -6 Q40 -6 38 6 Q36 16 22 16" {...thick(k, '#fafafa', 5)} />
      <path d="M-28 -12 H24 V8 Q24 30 -2 30 Q-28 30 -28 8 Z" fill={k('#fafafa')} />
      <ellipse cx="-2" cy="-12" rx="26" ry="5" fill={k('#6f4e37')} />
    </g>
  ),
  tele: ({ k }) => (
    <g>
      <path d="M0 -26 L-18 -48 M0 -26 L16 -50" strokeWidth="2.5" />
      <path d="M-28 28 L-32 40 M28 28 L32 40" strokeWidth="3" />
      <rect x="-38" y="-26" width="76" height="56" rx="8" fill={k('#b5651d')} />
      <rect x="-30" y="-18" width="46" height="40" rx="8" fill={k('#9bd1c6')} />
      <path d="M-24 -6 H10 M-24 2 H4 M-24 10 H12" stroke={k('#d8f3ee')} strokeWidth="2" />
      <circle cx="27" cy="-8" r="4" fill={k('#333')} />
      <circle cx="27" cy="7" r="4" fill={k('#333')} />
    </g>
  ),
  coeur: ({ k }) => (
    <g>
      <path d="M0 34 Q-42 6 -35 -16 Q-28 -36 0 -22 Q28 -36 35 -16 Q42 6 0 34 Z" fill={k('#e63946')} />
      <path d="M-44 26 L42 -26" {...thick(k, '#8a5a2b', 3)} />
      <path d="M36 -28 L48 -30 L42 -18 Z" fill={k('#9aa0a6')} />
      <path d="M-44 26 l-2 -9 M-44 26 l-9 2 M-39 23 l-2 -9 M-39 23 l-9 2" {...thick(k, '#f4f1de', 2)} />
    </g>
  ),
  velo: ({ k }) => (
    <g>
      <circle cx="-23" cy="14" r="17" fill="none" stroke={k('#222')} strokeWidth="3.5" />
      <circle cx="24" cy="14" r="17" fill="none" stroke={k('#222')} strokeWidth="3.5" />
      <path d="M-23 14 L0 14 L-9 -9 Z M-9 -9 L16 -11 L0 14 M16 -11 L24 14" stroke={k('#f4c430')} strokeWidth="3.5" fill="none" />
      <path d="M16 -11 L20 -20 H28 M-15 -12 H-2" stroke={k('#222')} strokeWidth="3.5" fill="none" />
    </g>
  ),
  gants: ({ k }) => (
    <g>
      {[
        [-15, -2, -15],
        [16, 4, 15],
      ].map(([x, y, a]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${a}) scale(.92)`}>
          <rect x="-13" y="8" width="22" height="16" rx="2" fill={k('#fafafa')} />
          <path d="M-14 -24 Q-16 -38 0 -38 Q19 -38 19 -14 Q19 4 8 8 H-12 Q-21 0 -14 -24 Z" fill={k('#d62828')} />
          <path d="M-14 -10 Q-24 -10 -20 2 Q-16 6 -10 2" fill={k('#b71c1c')} />
          <path d="M-6 12 l8 8 M2 12 l-8 8" stroke={k('#bbb')} strokeWidth="1.2" />
        </g>
      ))}
    </g>
  ),
  cactus: ({ k }) => (
    <g>
      <rect x="-25" y="-26" width="9" height="26" rx="4.5" fill={k('#3a9d5d')} />
      <rect x="-24" y="-6" width="18" height="8" rx="4" fill={k('#3a9d5d')} />
      <rect x="16" y="-38" width="9" height="24" rx="4.5" fill={k('#3a9d5d')} />
      <rect x="6" y="-20" width="18" height="8" rx="4" fill={k('#3a9d5d')} />
      <rect x="-9" y="-40" width="18" height="62" rx="9" fill={k('#3a9d5d')} />
      <path d="M-3 -28 v4 M3 -16 v4 M-3 -4 v4 M3 8 v4" stroke={k('#bde5c8')} strokeWidth="1.2" />
      <circle cy="-42" r="5" fill={k('#ff70a6')} />
      <path d="M-20 20 H20 L15 42 H-15 Z" fill={k('#c8553d')} />
      <rect x="-22" y="16" width="44" height="7" rx="2" fill={k('#a8432f')} />
    </g>
  ),
  petanque: ({ k }) => (
    <g>
      <circle cx="32" cy="-26" r="6" fill={k('#e9a23b')} />
      {[
        [-18, 12],
        [16, 16],
        [-2, -16],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="16" fill={k('#b8bec6')} />
          <path d={`M${x! - 14} ${y! - 6} Q${x} ${y! + 2} ${x! + 14} ${y! - 6} M${x! - 13} ${y! + 4} Q${x} ${y! + 12} ${x! + 13} ${y! + 4}`} stroke={k('#7d848c')} strokeWidth="1.5" />
          <circle cx={x! - 6} cy={y! - 7} r="3" fill={k('#fff')} opacity=".7" stroke="none" />
        </g>
      ))}
    </g>
  ),
  horloge: ({ k }) => (
    <g>
      <path d="M-22 26 L-30 40 M22 26 L30 40" strokeWidth="4" />
      <path d="M-34 -24 a14 14 0 0 1 20 -16 Z M34 -24 a14 14 0 0 0 -20 -16 Z" fill={k('#d62828')} />
      <path d="M-6 -42 H6" strokeWidth="4" />
      <circle cy="2" r="33" fill={k('#d62828')} />
      <circle cy="2" r="26" fill={k('#fdfaf2')} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return <path key={i} d={`M${f(Math.sin(a) * 21)} ${f(2 - Math.cos(a) * 21)} L${f(Math.sin(a) * 24)} ${f(2 - Math.cos(a) * 24)}`} strokeWidth={i % 3 ? 1.2 : 2.4} />;
      })}
      <path d="M0 2 L-11 -6 M0 2 L12 -10" strokeWidth="3" />
      <circle cy="2" r="2" fill={k('#111')} stroke="none" />
    </g>
  ),
  tennis: ({ k }) => (
    <g>
      <g transform="rotate(-35 -6 -6)">
        <rect x="-10" y="20" width="8" height="30" rx="3" fill={k('#333')} />
        <path d="M-6 20 L-6 14" strokeWidth="5" />
        <ellipse cx="-6" cy="-14" rx="20" ry="27" fill={k('#f2f2f2')} fillOpacity=".25" stroke={k('#e63946')} strokeWidth="4.5" />
        <g stroke={k('#ccc')} strokeWidth="1">
          {[-12, -6, 0, 6, 12].map((x) => {
            const h = 27 * Math.sqrt(1 - (x / 20) ** 2);
            return <path key={x} d={`M${x - 6} ${f(-14 - h)} V${f(-14 + h)}`} />;
          })}
          {[-30, -22, -14, -6, 2].map((y) => {
            const w = 20 * Math.sqrt(1 - ((y + 14) / 27) ** 2);
            return <path key={y} d={`M${f(-6 - w)} ${y} H${f(-6 + w)}`} />;
          })}
        </g>
      </g>
      <circle cx="26" cy="22" r="13" fill={k('#d4f03c')} />
      <path d="M15 15 Q26 22 15 30 M37 15 Q26 22 37 30" stroke={k('#fff')} strokeWidth="2" />
    </g>
  ),
  ordi: ({ k }) => (
    <g>
      <rect x="-34" y="-42" width="64" height="52" rx="5" fill={k('#e8dfc8')} />
      <rect x="-27" y="-35" width="50" height="36" rx="3" fill={k('#1f3b73')} />
      <path d="M-22 -28 H0 M-22 -22 H10 M-22 -16 H-6" stroke={k('#7cf5a6')} strokeWidth="2" />
      <rect x="-18" y="-11" width="5" height="4" fill={k('#7cf5a6')} stroke="none" />
      <rect x="-12" y="10" width="20" height="6" fill={k('#d4cab0')} />
      <path d="M-40 22 H34 L40 36 H-44 Z" fill={k('#e8dfc8')} />
      <path d="M-34 27 H32 M-36 32 H34" stroke={k('#b8ad92')} strokeWidth="1.5" />
      <ellipse cx="46" cy="30" rx="5" ry="7" fill={k('#e8dfc8')} />
    </g>
  ),
  guitare: ({ k }) => (
    <g transform="rotate(30)">
      <rect x="-4" y="-50" width="8" height="40" fill={k('#6b4a2b')} />
      <rect x="-6" y="-56" width="12" height="9" rx="2" fill={k('#3b2416')} />
      <path d="M0 -14 Q-16 -16 -16 0 Q-16 8 -10 12 Q-22 18 -20 32 Q-16 46 0 46 Q16 46 20 32 Q22 18 10 12 Q16 8 16 0 Q16 -16 0 -14 Z" fill={k('#d2691e')} />
      <circle cy="10" r="6" fill={k('#2b1a10')} />
      <rect x="-8" y="30" width="16" height="4" fill={k('#2b1a10')} />
      <path d="M-2 -50 V32 M2 -50 V32" stroke={k('#eee')} strokeWidth=".8" />
    </g>
  ),
  photo: ({ k }) => (
    <g>
      <path d="M-14 -24 L-8 -32 H8 L14 -24 Z" fill={k('#2b2d33')} />
      <rect x="-40" y="-24" width="80" height="52" rx="7" fill={k('#2b2d33')} />
      <rect x="-40" y="-10" width="80" height="26" fill={k('#8a6e4b')} />
      <circle cy="2" r="19" fill={k('#cfd4da')} />
      <circle cy="2" r="13" fill={k('#1b2a4a')} />
      <circle cx="-4" cy="-2" r="4" fill={k('#fff')} opacity=".6" stroke="none" />
      <rect x="22" y="-20" width="12" height="6" rx="1" fill={k('#fff3a3')} />
      <rect x="-34" y="-30" width="10" height="6" rx="1" fill={k('#e63946')} />
    </g>
  ),
};

/** Dessine un sujet (contour sombre façon autocollant ; ou silhouette d'une seule couleur). */
export function SubjectShape({ s, outline, ink }: { s: Subject; outline: string; ink: string | null }) {
  const k = ink ? () => ink : (c: string) => c;
  return (
    <g stroke={ink ?? outline} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" fill="none">
      {DRAW[s]({ k })}
    </g>
  );
}
