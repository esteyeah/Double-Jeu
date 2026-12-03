'use client';

import { memo, type ReactNode } from 'react';
import { cardArt, prng, type CardArt, type Motif } from '../cards';
import { SubjectShape } from './subjects';

/** Toutes les cartes font 200 × 280 (unités SVG). */
const W = 200;
const H = 280;

type Rand = () => number;
const between = (r: Rand, a: number, b: number) => a + r() * (b - a);
const pick = <T,>(r: Rand, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
const f = (n: number) => Math.round(n * 10) / 10;

/** Chemin lissé passant par des points (courbe de Catmull-Rom convertie en Bézier). */
function smooth(pts: [number, number][], close = false): string {
  if (pts.length < 2) return '';
  const p = close ? [pts[pts.length - 1]!, ...pts, pts[0]!, pts[1]!] : [pts[0]!, ...pts, pts[pts.length - 1]!];
  let d = `M${f(p[1]![0])} ${f(p[1]![1])}`;
  for (let i = 1; i < p.length - 2; i++) {
    const [p0, p1, p2, p3] = [p[i - 1]!, p[i]!, p[i + 1]!, p[i + 2]!];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f(c1[0]!)} ${f(c1[1]!)} ${f(c2[0]!)} ${f(c2[1]!)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return close ? `${d} Z` : d;
}

/** Bruit doux (somme de sinus) : suffisant pour des reliefs et des champs de flux. */
const wave = (x: number, s: number, k = 1) => Math.sin(x * 0.031 * k + s) * 0.6 + Math.sin(x * 0.073 * k + s * 2.1) * 0.3 + Math.sin(x * 0.17 * k + s * 3.7) * 0.1;

/** Motif central : petites silhouettes énigmatiques, dessinées dans un carré de 40 × 40 centré. */
function MotifShape({ m, fill, stroke }: { m: Motif; fill: string; stroke: string }) {
  const sw = { stroke, strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (m) {
    case 'cle':
      return (
        <g fill="none" {...sw}>
          <circle cx="-10" cy="0" r="8" />
          <path d="M-2 0 H20 M14 0 V7 M19 0 V5" />
        </g>
      );
    case 'porte':
      return (
        <g>
          <path d="M-12 20 V-6 a12 12 0 0 1 24 0 V20 Z" fill={fill} />
          <circle cx="6" cy="6" r="1.6" fill={stroke} />
        </g>
      );
    case 'oeil':
      return (
        <g>
          <path d="M-20 0 Q0 -16 20 0 Q0 16 -20 0 Z" fill={fill} />
          <circle r="7" fill={stroke} />
          <circle r="3" fill={fill} />
        </g>
      );
    case 'echelle':
      return (
        <g fill="none" {...sw}>
          <path d="M-7 22 L-5 -22 M7 22 L5 -22" />
          {[-14, -5, 4, 13].map((y) => (
            <path key={y} d={`M-6 ${y} H6`} />
          ))}
        </g>
      );
    case 'ballon':
      return (
        <g>
          <ellipse cy="-8" rx="12" ry="14" fill={fill} />
          <path d="M0 6 q-4 8 2 16" fill="none" {...sw} />
        </g>
      );
    case 'bateau':
      return (
        <g fill={fill}>
          <path d="M-20 6 H20 L13 16 H-13 Z" />
          <path d="M0 4 V-20 L14 2 Z" />
        </g>
      );
    case 'maison':
      return (
        <g fill={fill}>
          <path d="M-14 18 V-2 L0 -16 L14 -2 V18 Z" />
          <rect x="-4" y="4" width="8" height="8" fill={stroke} />
        </g>
      );
    case 'silhouette':
      return (
        <g fill={fill}>
          <circle cy="-14" r="6" />
          <path d="M-8 22 L-6 -4 Q0 -8 6 -4 L8 22 Z" />
        </g>
      );
    case 'oiseau':
      return <path d="M-20 0 Q-10 -12 0 0 Q10 -12 20 0 Q10 -5 0 4 Q-10 -5 -20 0 Z" fill={fill} />;
    case 'poisson':
      return (
        <g fill={fill}>
          <ellipse rx="14" ry="8" />
          <path d="M12 0 L22 -8 V8 Z" />
          <circle cx="-7" cy="-2" r="1.6" fill={stroke} />
        </g>
      );
    case 'sablier':
      return (
        <g>
          <path d="M-11 -18 H11 L0 0 L11 18 H-11 L0 0 Z" fill={fill} />
          <path d="M-13 -19 H13 M-13 19 H13" fill="none" {...sw} />
        </g>
      );
    case 'parapluie':
      return (
        <g>
          <path d="M-18 0 a18 16 0 0 1 36 0 Z" fill={fill} />
          <path d="M0 0 V16 a3 3 0 0 1 -6 0" fill="none" {...sw} />
        </g>
      );
    case 'phare':
      return (
        <g fill={fill}>
          <path d="M-7 22 L-4 -12 H4 L7 22 Z" />
          <rect x="-6" y="-20" width="12" height="7" fill={stroke} />
          <path d="M6 -17 L40 -26 V-8 Z" fill={stroke} opacity=".35" />
        </g>
      );
    case 'serrure':
      return (
        <g fill={fill}>
          <circle cy="-6" r="9" />
          <path d="M-5 -2 L-9 18 H9 L5 -2 Z" />
        </g>
      );
    case 'lune':
      return <path d="M4 -18 A18 18 0 1 0 4 18 A14 14 0 1 1 4 -18 Z" fill={fill} />;
    case 'main':
      return (
        <g fill={fill}>
          <rect x="-10" y="-2" width="20" height="20" rx="6" />
          {[-8, -3, 2, 7].map((x, i) => (
            <rect key={x} x={x - 2} y={-14 - (i === 1 || i === 2 ? 4 : 0)} width="5" height="18" rx="2.5" />
          ))}
          <rect x="8" y="2" width="5" height="12" rx="2.5" transform="rotate(-35 10 8)" />
        </g>
      );
    case 'plume':
      return (
        <g>
          <path d="M-14 20 Q-10 -6 14 -22 Q10 4 -14 20 Z" fill={fill} />
          <path d="M-16 22 L10 -16" fill="none" {...sw} strokeWidth={1.2} />
        </g>
      );
    case 'cage':
      return (
        <g fill="none" {...sw}>
          <path d="M-12 18 V-4 a12 12 0 0 1 24 0 V18 Z" />
          {[-6, 0, 6].map((x) => (
            <path key={x} d={`M${x} 18 V-12`} strokeWidth={1.2} />
          ))}
          <path d="M0 -16 V-21" />
        </g>
      );
  }
}

/** Le décor : chaque style compose une scène différente à partir de la graine. */
function compose(a: CardArt, r: Rand, uid: string): { defs: ReactNode; body: ReactNode; motif: { x: number; y: number; s: number; fill: string; stroke: string; glow: boolean } } {
  const [deep, mid, c1, c2, light] = a.palette;
  const s = a.seed % 1000;
  switch (a.style) {
    case 'dunes': {
      const sun = { x: between(r, 45, 155), y: between(r, 55, 110), r: between(r, 20, 38) };
      const layers = 5;
      const ridges = Array.from({ length: layers }, (_, i) => {
        const base = 140 + i * 30;
        const amp = 18 - i * 2;
        const pts: [number, number][] = [];
        for (let x = -10; x <= W + 10; x += 14) pts.push([x, base + wave(x, s + i * 1.7, 1 + i * 0.2) * amp]);
        return { d: `${smooth(pts)} L${W + 10} ${H} L-10 ${H} Z`, i };
      });
      const cols = [mid, c1, c2, c1, deep];
      const front = 140 + (layers - 1) * 30;
      const mx = between(r, 40, 160);
      return {
        defs: (
          <linearGradient id={`${uid}sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={deep} />
            <stop offset=".55" stopColor={mid} />
            <stop offset="1" stopColor={c2} />
          </linearGradient>
        ),
        body: (
          <>
            <rect width={W} height={H} fill={`url(#${uid}sky)`} />
            {Array.from({ length: 30 }, (_, k) => (
              <circle key={k} cx={f(r() * W)} cy={f(r() * 120)} r={f(0.4 + r() * 1.1)} fill={light} opacity={f(0.3 + r() * 0.6)} />
            ))}
            <circle cx={f(sun.x)} cy={f(sun.y)} r={f(sun.r * 2.2)} fill={light} opacity=".08" />
            <circle cx={f(sun.x)} cy={f(sun.y)} r={f(sun.r)} fill={light} opacity=".92" filter={`url(#${uid}glow)`} />
            {ridges.map(({ d, i }) => (
              <path key={i} d={d} fill={cols[i]} opacity={f(0.55 + i * 0.11)} />
            ))}
          </>
        ),
        motif: { x: mx, y: front + wave(mx, s + (layers - 1) * 1.7, 1.8) * 10 - 16, s: 0.8, fill: deep, stroke: light, glow: false },
      };
    }
    case 'flux': {
      const lines: ReactNode[] = [];
      const k1 = between(r, 0.012, 0.03);
      const k2 = between(r, 0.012, 0.03);
      for (let i = 0; i < 170; i++) {
        let x = r() * W;
        let y = r() * H;
        const pts: [number, number][] = [[x, y]];
        for (let j = 0; j < 22; j++) {
          const ang = (Math.sin(x * k1 + s) + Math.cos(y * k2 + s * 0.7)) * Math.PI;
          x += Math.cos(ang) * 4;
          y += Math.sin(ang) * 4;
          pts.push([x, y]);
        }
        lines.push(<path key={i} d={smooth(pts)} fill="none" stroke={pick(r, [c1, c2, light, c2])} strokeWidth={f(0.5 + r() * 1.5)} strokeLinecap="round" opacity={f(0.35 + r() * 0.6)} />);
      }
      const cx = between(r, 60, 140);
      const cy = between(r, 90, 190);
      return {
        defs: (
          <radialGradient id={`${uid}bg`} cx="50%" cy="45%" r="75%">
            <stop offset="0" stopColor={mid} />
            <stop offset="1" stopColor={deep} />
          </radialGradient>
        ),
        body: (
          <>
            <rect width={W} height={H} fill={`url(#${uid}bg)`} />
            {lines}
            <circle cx={f(cx)} cy={f(cy)} r="34" fill={deep} opacity=".85" />
            <circle cx={f(cx)} cy={f(cy)} r="34" fill="none" stroke={light} strokeWidth="1.2" opacity=".7" />
          </>
        ),
        motif: { x: cx, y: cy, s: 1, fill: light, stroke: deep, glow: true },
      };
    }
    case 'nebuleuse': {
      const blobs = Array.from({ length: 7 }, (_, i) => ({ x: r() * W, y: r() * H, rr: between(r, 40, 110), c: [c1, c2, mid, light, c1, c2, mid][i]! }));
      return {
        defs: (
          <>
            {blobs.map((b, i) => (
              <radialGradient key={i} id={`${uid}b${i}`}>
                <stop offset="0" stopColor={b.c} stopOpacity=".95" />
                <stop offset="1" stopColor={b.c} stopOpacity="0" />
              </radialGradient>
            ))}
            <filter id={`${uid}cloud`} x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="3" seed={s} />
              <feDisplacementMap in="SourceGraphic" scale="45" />
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </>
        ),
        body: (
          <>
            <rect width={W} height={H} fill={deep} />
            <g filter={`url(#${uid}cloud)`} style={{ mixBlendMode: 'screen' }}>
              {blobs.map((b, i) => (
                <circle key={i} cx={f(b.x)} cy={f(b.y)} r={f(b.rr)} fill={`url(#${uid}b${i})`} />
              ))}
            </g>
            {Array.from({ length: 45 }, (_, k) => (
              <circle key={k} cx={f(r() * W)} cy={f(r() * H)} r={f(0.3 + r() * 1.2)} fill="#fff" opacity={f(0.3 + r() * 0.7)} />
            ))}
          </>
        ),
        motif: { x: between(r, 70, 130), y: between(r, 110, 170), s: 1.15, fill: light, stroke: deep, glow: true },
      };
    }
    case 'orbites': {
      const n = 8;
      const tilt = between(r, -40, 40);
      const k = between(r, 0.3, 0.6);
      return {
        defs: (
          <radialGradient id={`${uid}bg`} cx="50%" cy="50%" r="70%">
            <stop offset="0" stopColor={mid} />
            <stop offset="1" stopColor={deep} />
          </radialGradient>
        ),
        body: (
          <>
            <rect width={W} height={H} fill={`url(#${uid}bg)`} />
            <g transform={`rotate(${f(tilt)} 100 140)`}>
              {Array.from({ length: n }, (_, i) => {
                const rx = 26 + i * 15;
                const a = r() * Math.PI * 2;
                return (
                  <g key={i}>
                    <ellipse cx="100" cy="140" rx={rx} ry={f(rx * k)} fill="none" stroke={i % 2 ? c1 : c2} strokeWidth={f(0.6 + r())} opacity=".7" strokeDasharray={i % 3 === 2 ? '2 5' : undefined} />
                    <circle cx={f(100 + Math.cos(a) * rx)} cy={f(140 + Math.sin(a) * rx * k)} r={f(2 + r() * 5)} fill={pick(r, [light, c2, c1])} />
                  </g>
                );
              })}
            </g>
            <circle cx="100" cy="140" r="24" fill={light} opacity=".12" />
          </>
        ),
        motif: { x: 100, y: 140, s: 1, fill: light, stroke: deep, glow: true },
      };
    }
    case 'arcades': {
      const hz = between(r, 150, 185);
      const vx = between(r, 60, 140);
      const sx = between(r, 40, 160);
      const sy = between(r, 40, 90);
      const count = 2 + Math.floor(r() * 3);
      const lift = r() < 0.35 ? between(r, 20, 50) : 0;
      const arches = Array.from({ length: count }, (_, i) => {
        const sc = 1 - i * 0.2;
        const w = 46 * sc;
        const h = 90 * sc;
        const x = 24 + i * (40 * sc);
        return { x, w, h, y: hz - (i === count - 1 ? lift : 0) };
      });
      const spheres = 1 + Math.floor(r() * 2);
      const lines = Array.from({ length: 11 }, (_, i) => -100 + i * 40);
      return {
        defs: (
          <>
            <linearGradient id={`${uid}sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={c1} />
              <stop offset="1" stopColor={light} />
            </linearGradient>
            <radialGradient id={`${uid}sph`} cx="35%" cy="30%" r="75%">
              <stop offset="0" stopColor={light} />
              <stop offset=".6" stopColor={c2} />
              <stop offset="1" stopColor={deep} />
            </radialGradient>
          </>
        ),
        body: (
          <>
            <rect width={W} height={hz} fill={`url(#${uid}sky)`} />
            <rect y={f(hz)} width={W} height={f(H - hz)} fill={mid} />
            {lines.map((x) => (
              <path key={x} d={`M${f(vx)} ${f(hz)} L${x} ${H}`} stroke={deep} strokeWidth=".8" opacity=".5" />
            ))}
            {[0, 1, 2, 3, 4].map((i) => (
              <path key={i} d={`M0 ${f(hz + 6 + i * i * 6)} H${W}`} stroke={deep} strokeWidth=".8" opacity=".4" />
            ))}
            {arches.map((ar, i) => (
              <g key={i}>
                <path d={`M${f(ar.x)} ${f(ar.y)} L${f(ar.x + 70)} ${f(ar.y + 40 - i * 6)} L${f(ar.x + ar.w + 70)} ${f(ar.y + 40 - i * 6)} L${f(ar.x + ar.w)} ${f(ar.y)} Z`} fill={deep} opacity=".35" />
                <path d={`M${f(ar.x)} ${f(ar.y)} V${f(ar.y - ar.h)} H${f(ar.x + ar.w)} V${f(ar.y)} H${f(ar.x + ar.w - 8 * (1 - i * 0.2))} V${f(ar.y - ar.h + ar.w / 2)} a${f(ar.w / 2 - 8 * (1 - i * 0.2))} ${f(ar.w / 2 - 8 * (1 - i * 0.2))} 0 0 0 ${f(-(ar.w - 16 * (1 - i * 0.2)))} 0 V${f(ar.y)} Z`} fill={c2} />
              </g>
            ))}
            {Array.from({ length: spheres }, (_, i) => {
              const x = i ? between(r, 30, 170) : sx;
              const y = i ? between(r, 30, 120) : sy;
              const rr = i ? between(r, 6, 12) : 18;
              return (
                <g key={i}>
                  <ellipse cx={f(x + 10)} cy={f(hz + 10)} rx={f(rr * 1.1)} ry={f(rr * 0.22)} fill={deep} opacity=".3" />
                  <circle cx={f(x)} cy={f(y)} r={f(rr)} fill={`url(#${uid}sph)`} />
                </g>
              );
            })}
          </>
        ),
        motif: { x: between(r, 120, 175), y: hz + 22, s: 0.7, fill: deep, stroke: light, glow: false },
      };
    }
    case 'arbre': {
      const ground = 205;
      const segs: ReactNode[] = [];
      const tips: [number, number][] = [];
      const grow = (x: number, y: number, ang: number, len: number, depth: number, key: string) => {
        const x2 = x + Math.cos(ang) * len;
        const y2 = y + Math.sin(ang) * len;
        segs.push(<path key={key} d={`M${f(x)} ${f(y)} L${f(x2)} ${f(y2)}`} stroke={deep} strokeWidth={f(Math.max(0.6, depth * 1.3))} strokeLinecap="round" />);
        if (depth <= 1) {
          tips.push([x2, y2]);
          return;
        }
        const spread = between(r, 0.3, 0.6);
        grow(x2, y2, ang - spread, len * between(r, 0.68, 0.8), depth - 1, `${key}a`);
        grow(x2, y2, ang + spread, len * between(r, 0.68, 0.8), depth - 1, `${key}b`);
      };
      const floating = r() < 0.5;
      const base = floating ? 170 : ground;
      grow(100, base, -Math.PI / 2 + between(r, -0.1, 0.1), floating ? 34 : 44, floating ? 6 : 7, 't');
      const lanterns = tips.filter(() => r() < 0.3);
      const tree = (
        <g>
          {segs}
          {lanterns.map(([x, y], i) => (
            <circle key={i} cx={f(x)} cy={f(y)} r={f(1.6 + r() * 2.2)} fill={light} filter={`url(#${uid}glow)`} />
          ))}
        </g>
      );
      return {
        defs: (
          <linearGradient id={`${uid}sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mid} />
            <stop offset="1" stopColor={c2} />
          </linearGradient>
        ),
        body: (
          <>
            <rect width={W} height={ground} fill={`url(#${uid}sky)`} />
            <circle cx={f(between(r, 30, 170))} cy="50" r="16" fill={light} opacity=".85" />
            {floating ? (
              <>
                <rect y={ground} width={W} height={H - ground} fill={`url(#${uid}sky)`} />
                <path d={`M40 ${base} Q100 ${base - 8} 160 ${base} L118 ${base + 34} L100 ${base + 58} L84 ${base + 30} Z`} fill={deep} />
                {[60, 80, 100, 120, 140].map((x, i) => (
                  <path key={x} d={`M${x} ${base + 6} q${i % 2 ? 6 : -6} 30 ${i % 2 ? -2 : 2} ${40 + i * 6}`} stroke={deep} strokeWidth=".9" fill="none" opacity=".8" />
                ))}
                {tree}
              </>
            ) : (
              <>
                {tree}
                <rect y={ground} width={W} height={H - ground} fill={deep} />
                <g transform={`translate(0 ${ground * 2}) scale(1 -1)`} opacity=".28">
                  {tree}
                </g>
                {[0, 1, 2, 3].map((i) => (
                  <path key={i} d={`M${20 + i * 30} ${ground + 12 + i * 14} h${40 + i * 10}`} stroke={light} strokeWidth=".8" opacity=".4" />
                ))}
              </>
            )}
          </>
        ),
        motif: floating ? { x: between(r, 40, 160), y: between(r, 225, 255), s: 0.9, fill: light, stroke: deep, glow: true } : { x: between(r, 140, 175), y: ground - 16, s: 0.75, fill: deep, stroke: light, glow: false },
      };
    }
    case 'ondes': {
      const rows = 30;
      const amp = between(r, 4, 9);
      const path = (i: number, sh: number) => {
        const y0 = (i / rows) * (H + 20) - 10;
        const pts: [number, number][] = [];
        for (let x = -10; x <= W + 10; x += 10) pts.push([x, y0 + Math.sin(x * 0.06 + i * 0.5 + sh) * amp]);
        return smooth(pts);
      };
      const cx = between(r, 60, 140);
      const cy = between(r, 90, 190);
      return {
        defs: null,
        body: (
          <>
            <rect width={W} height={H} fill={deep} />
            {Array.from({ length: rows }, (_, i) => (
              <path key={i} d={path(i, s)} fill="none" stroke={i % 2 ? c1 : c2} strokeWidth="4.2" />
            ))}
          </>
        ),
        motif: { x: cx, y: cy, s: 1.2, fill: deep, stroke: light, glow: false },
      };
    }
    case 'vitrail': {
      const cols = 5;
      const rows = 7;
      const pts: [number, number][][] = Array.from({ length: rows + 1 }, (_, j) =>
        Array.from({ length: cols + 1 }, (_, i) => {
          const edge = i === 0 || j === 0 || i === cols || j === rows;
          return [(i / cols) * W + (edge ? 0 : between(r, -14, 14)), (j / rows) * H + (edge ? 0 : between(r, -14, 14))];
        }),
      );
      const tris: ReactNode[] = [];
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const [a, b, c, d] = [pts[j]![i]!, pts[j]![i + 1]!, pts[j + 1]![i + 1]!, pts[j + 1]![i]!];
          const flip = r() < 0.5;
          const t1 = flip ? [a, b, c] : [a, b, d];
          const t2 = flip ? [a, c, d] : [b, c, d];
          for (const [k, t] of [t1, t2].entries())
            tris.push(<path key={`${i}-${j}-${k}`} d={`M${t.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L')} Z`} fill={pick(r, [deep, mid, c1, c2, c1, mid, light])} opacity={f(0.65 + r() * 0.35)} stroke={deep} strokeWidth="2" strokeLinejoin="round" />);
        }
      const cx = between(r, 70, 130);
      const cy = between(r, 100, 170);
      return {
        defs: (
          <radialGradient id={`${uid}halo`}>
            <stop offset="0" stopColor={light} stopOpacity=".9" />
            <stop offset="1" stopColor={light} stopOpacity="0" />
          </radialGradient>
        ),
        body: (
          <>
            {tris}
            <circle cx={f(cx)} cy={f(cy)} r="46" fill={`url(#${uid}halo)`} style={{ mixBlendMode: 'screen' }} />
          </>
        ),
        motif: { x: cx, y: cy, s: 1.3, fill: deep, stroke: light, glow: false },
      };
    }
    case 'escalier': {
      const steps = 11;
      const dir = r() < 0.5 ? 1 : -1;
      const zig = r() < 0.5;
      const st = Array.from({ length: steps }, (_, i) => ({ x: zig ? 30 + ((i * 23 * dir + 400) % 140) : 100 + dir * (Math.sin(i * 0.55) * 46) - 12, y: 240 - i * 17, w: 26 - i * 0.9 }));
      const top = st[steps - 1]!;
      return {
        defs: (
          <>
            <linearGradient id={`${uid}sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={deep} />
              <stop offset=".7" stopColor={mid} />
              <stop offset="1" stopColor={c1} />
            </linearGradient>
            <filter id={`${uid}fog`}>
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </>
        ),
        body: (
          <>
            <rect width={W} height={H} fill={`url(#${uid}sky)`} />
            {Array.from({ length: 22 }, (_, k) => (
              <circle key={k} cx={f(r() * W)} cy={f(r() * 110)} r={f(0.4 + r())} fill={light} opacity=".7" />
            ))}
            <g filter={`url(#${uid}fog)`} fill={light} opacity=".55">
              {Array.from({ length: 9 }, (_, k) => (
                <ellipse key={k} cx={f(r() * W)} cy={f(between(r, 225, 285))} rx={f(between(r, 30, 60))} ry={f(between(r, 12, 22))} />
              ))}
            </g>
            {st.map((p, i) => (
              <g key={i}>
                <rect x={f(p.x)} y={f(p.y + 4)} width={f(p.w)} height="6" fill={deep} opacity=".5" />
                <rect x={f(p.x)} y={f(p.y)} width={f(p.w)} height="5" rx="1" fill={c2} />
              </g>
            ))}
            <rect x={f(top.x + top.w / 2 - 9)} y={f(top.y - 30)} width="18" height="30" rx="2" fill={light} filter={`url(#${uid}glow)`} />
          </>
        ),
        motif: { x: between(r, 30, 60), y: between(r, 70, 120), s: 0.8, fill: light, stroke: deep, glow: true },
      };
    }
    case 'marbre': {
      const bands = 14;
      return {
        defs: (
          <filter id={`${uid}marble`} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="turbulence" baseFrequency={`${f(between(r, 0.006, 0.012) * 1000) / 1000} ${f(between(r, 0.02, 0.04) * 1000) / 1000}`} numOctaves="3" seed={s} />
            <feDisplacementMap in="SourceGraphic" scale="70" />
          </filter>
        ),
        body: (
          <>
            <rect width={W} height={H} fill={deep} />
            <g filter={`url(#${uid}marble)`} transform={`rotate(${f(between(r, -30, 30))} 100 140)`}>
              {Array.from({ length: bands }, (_, i) => (
                <rect key={i} x="-60" y={-60 + i * 30} width={W + 120} height={f(between(r, 10, 30))} fill={[c1, light, c2, mid, deep][i % 5]} />
              ))}
            </g>
          </>
        ),
        motif: { x: between(r, 70, 130), y: between(r, 100, 180), s: 1.2, fill: deep, stroke: light, glow: false },
      };
    }
    case 'abysses': {
      const rays = 7;
      return {
        defs: (
          <>
            <linearGradient id={`${uid}sea`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={c1} />
              <stop offset=".4" stopColor={mid} />
              <stop offset="1" stopColor={deep} />
            </linearGradient>
            <filter id={`${uid}soft`}>
              <feGaussianBlur stdDeviation="4" />
            </filter>
          </>
        ),
        body: (
          <>
            <rect width={W} height={H} fill={`url(#${uid}sea)`} />
            <g filter={`url(#${uid}soft)`} fill={light}>
              {Array.from({ length: rays }, (_, i) => {
                const x = between(r, -20, 200);
                return <path key={i} d={`M${f(x)} -10 L${f(x + 14)} -10 L${f(x + 60)} 290 L${f(x + 20)} 290 Z`} opacity={f(0.07 + r() * 0.1)} />;
              })}
            </g>
            {Array.from({ length: 34 }, (_, k) => {
              const x = r() * W;
              const y = r() * H;
              return <circle key={k} cx={f(x)} cy={f(y)} r={f(0.8 + r() * 3)} fill="none" stroke={light} strokeWidth=".7" opacity={f(0.3 + r() * 0.5)} />;
            })}
            {Array.from({ length: 6 }, (_, i) => {
              const x = 10 + i * 36 + between(r, -8, 8);
              const pts: [number, number][] = [];
              for (let y = 290; y > 180 + r() * 40; y -= 12) pts.push([x + Math.sin(y * 0.08 + i) * 6, y]);
              return <path key={i} d={smooth(pts)} fill="none" stroke={c2} strokeWidth="3" strokeLinecap="round" opacity=".8" />;
            })}
          </>
        ),
        motif: { x: between(r, 60, 140), y: between(r, 90, 160), s: 1.15, fill: light, stroke: deep, glow: true },
      };
    }
    default: {
      // cristaux
      const hz = between(r, 175, 215);
      const shards = Array.from({ length: 15 }, () => {
        const x = between(r, -10, W + 10);
        const h = between(r, 30, 130);
        const w = between(r, 10, 28);
        const lean = between(r, -18, 18);
        return { x, h, w, lean, c: pick(r, [c1, c2, mid, light]) };
      }).sort((a, b) => b.h - a.h);
      const floating = Array.from({ length: 4 + Math.floor(r() * 4) }, () => ({ x: between(r, 10, 190), y: between(r, 30, 150), h: between(r, 10, 26), a: between(r, -40, 40), c: pick(r, [c2, light, c1]) }));
      const moon = { x: between(r, 40, 160), y: between(r, 50, 100), rr: between(r, 22, 40) };
      const crystals = (
        <g>
          {shards.map((sh, i) => (
            <g key={i}>
              <path d={`M${f(sh.x - sh.w / 2)} ${f(hz)} L${f(sh.x + sh.lean)} ${f(hz - sh.h)} L${f(sh.x + sh.w / 2)} ${f(hz)} Z`} fill={sh.c} opacity=".88" />
              <path d={`M${f(sh.x + sh.lean)} ${f(hz - sh.h)} L${f(sh.x + sh.w / 2)} ${f(hz)} L${f(sh.x)} ${f(hz)} Z`} fill={deep} opacity=".32" />
            </g>
          ))}
        </g>
      );
      return {
        defs: (
          <>
            <linearGradient id={`${uid}sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={deep} />
              <stop offset="1" stopColor={mid} />
            </linearGradient>
            <radialGradient id={`${uid}moon`} cx="40%" cy="35%" r="70%">
              <stop offset="0" stopColor={light} />
              <stop offset="1" stopColor={c2} />
            </radialGradient>
          </>
        ),
        body: (
          <>
            <rect width={W} height={H} fill={`url(#${uid}sky)`} />
            <circle cx={f(moon.x)} cy={f(moon.y)} r={f(moon.rr * 1.8)} fill={light} opacity=".07" />
            <circle cx={f(moon.x)} cy={f(moon.y)} r={f(moon.rr)} fill={`url(#${uid}moon)`} opacity=".9" />
            {floating.map((c, i) => (
              <path key={i} d={`M0 ${f(-c.h)} L${f(c.h * 0.35)} 0 L0 ${f(c.h)} L${f(-c.h * 0.35)} 0 Z`} transform={`translate(${f(c.x)} ${f(c.y)}) rotate(${f(c.a)})`} fill={c.c} opacity=".8" filter={`url(#${uid}glow)`} />
            ))}
            {crystals}
            <rect y={f(hz)} width={W} height={f(H - hz)} fill={deep} />
            <g transform={`translate(0 ${f(hz * 2)}) scale(1 -1)`} opacity=".3">
              {crystals}
            </g>
          </>
        ),
        motif: { x: between(r, 50, 150), y: hz - between(r, 10, 20), s: 0.8, fill: light, stroke: deep, glow: true },
      };
    }
  }
}

const ACCENTS = ['aucun', 'vol', 'ruban', 'bulles', 'pluie', 'ile', 'aucun'] as const;

/** Une touche en plus, posée par-dessus le décor pour varier les cartes d'un même style. */
function Accent({ a, r, uid }: { a: CardArt; r: Rand; uid: string }) {
  const [deep, , c1, c2, light] = a.palette;
  const kind = ACCENTS[(a.id * 5 + 2) % ACCENTS.length]!;
  switch (kind) {
    case 'vol': {
      const x0 = between(r, 20, 140);
      const y0 = between(r, 30, 90);
      const col = r() < 0.5 ? deep : light;
      return (
        <g fill="none" stroke={col} strokeWidth="1.3" strokeLinecap="round" opacity=".85">
          {Array.from({ length: 5 + Math.floor(r() * 6) }, (_, i) => {
            const x = x0 + i * between(r, 6, 12);
            const y = y0 + Math.sin(i * 1.3) * 10 + between(r, -4, 4);
            const w = between(r, 3, 6);
            return <path key={i} d={`M${f(x - w)} ${f(y - w / 2)} Q${f(x - w / 2)} ${f(y - w)} ${f(x)} ${f(y)} Q${f(x + w / 2)} ${f(y - w)} ${f(x + w)} ${f(y - w / 2)}`} />;
          })}
        </g>
      );
    }
    case 'ruban': {
      const pts: [number, number][] = Array.from({ length: 6 }, (_, i) => [-10 + i * 44, between(r, 40, 240)]);
      return (
        <>
          <defs>
            <linearGradient id={`${uid}rib`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={c2} stopOpacity="0" />
              <stop offset=".5" stopColor={light} />
              <stop offset="1" stopColor={c1} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={smooth(pts)} fill="none" stroke={`url(#${uid}rib)`} strokeWidth="7" strokeLinecap="round" opacity=".75" />
          <path d={smooth(pts.map(([x, y]) => [x, y + 9]))} fill="none" stroke={`url(#${uid}rib)`} strokeWidth="1.5" opacity=".6" />
        </>
      );
    }
    case 'bulles':
      return (
        <g>
          {Array.from({ length: 3 + Math.floor(r() * 4) }, (_, i) => {
            const x = between(r, 15, 185);
            const y = between(r, 20, 260);
            const rr = between(r, 5, 18);
            return (
              <g key={i}>
                <circle cx={f(x)} cy={f(y)} r={f(rr)} fill={light} fillOpacity=".08" stroke={light} strokeOpacity=".55" strokeWidth=".8" />
                <ellipse cx={f(x - rr * 0.35)} cy={f(y - rr * 0.4)} rx={f(rr * 0.3)} ry={f(rr * 0.15)} fill="#fff" opacity=".6" transform={`rotate(-30 ${f(x)} ${f(y)})`} />
              </g>
            );
          })}
        </g>
      );
    case 'pluie': {
      const ang = between(r, -0.5, 0.5);
      return (
        <g stroke={light} strokeLinecap="round">
          {Array.from({ length: 26 }, (_, i) => {
            const x = r() * W;
            const y = r() * H;
            const len = between(r, 6, 22);
            return <path key={i} d={`M${f(x)} ${f(y)} l${f(Math.sin(ang) * len)} ${f(Math.cos(ang) * len)}`} strokeWidth={f(0.4 + r())} opacity={f(0.2 + r() * 0.5)} />;
          })}
        </g>
      );
    }
    case 'ile': {
      const x = between(r, 30, 170);
      const y = between(r, 40, 110);
      const w = between(r, 16, 30);
      return (
        <g>
          <path d={`M${f(x - w)} ${f(y)} Q${f(x)} ${f(y - 6)} ${f(x + w)} ${f(y)} L${f(x + w * 0.3)} ${f(y + w * 0.9)} L${f(x - w * 0.2)} ${f(y + w * 1.2)} Z`} fill={deep} opacity=".9" />
          <path d={`M${f(x - w)} ${f(y)} Q${f(x)} ${f(y - 6)} ${f(x + w)} ${f(y)}`} fill="none" stroke={c2} strokeWidth="2.5" />
          <path d={`M${f(x - w * 0.2)} ${f(y + w * 1.2)} v${f(between(r, 10, 30))}`} stroke={light} strokeWidth=".7" opacity=".6" strokeDasharray="1 3" />
        </g>
      );
    }
    default:
      return null;
  }
}

/** Mise en scène du sujet vedette de la carte. */
function staging(a: CardArt, r: Rand, uid: string): { x: number; y: number; s: number; rot: number; ink: string | null; back: ReactNode; front: ReactNode } {
  const [deep, , c1, c2, light] = a.palette;
  switch (a.stage) {
    case 'geant': {
      const y = between(r, 148, 168);
      return { x: 100, y, s: 1.3, rot: between(r, -6, 6), ink: null, back: <ellipse cx="100" cy={f(y + 58)} rx="54" ry="8" fill={deep} opacity=".45" />, front: null };
    }
    case 'bulle': {
      const x = between(r, 72, 128);
      const y = between(r, 112, 150);
      return {
        x,
        y,
        s: 0.8,
        rot: between(r, -10, 10),
        ink: null,
        back: (
          <>
            <ellipse cx={f(x)} cy={f(y + 74)} rx="30" ry="5" fill={deep} opacity=".35" />
            <circle cx={f(x)} cy={f(y)} r="55" fill={light} opacity=".14" />
          </>
        ),
        front: (
          <>
            <circle cx={f(x)} cy={f(y)} r="55" fill="none" stroke={light} strokeOpacity=".8" strokeWidth="1.6" />
            <path d={`M${f(x - 40)} ${f(y - 18)} A44 44 0 0 1 ${f(x - 12)} ${f(y - 44)}`} fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="4" strokeLinecap="round" />
          </>
        ),
      };
    }
    case 'socle':
      return {
        x: 100,
        y: 144,
        s: 1.05,
        rot: 0,
        ink: null,
        back: (
          <>
            <rect x="66" y="198" width="68" height="90" fill={c2} />
            <rect x="66" y="198" width="20" height="90" fill={deep} opacity=".25" />
            {[94, 106, 118].map((x) => (
              <path key={x} d={`M${x} 204 V290`} stroke={deep} strokeOpacity=".3" strokeWidth="1.5" />
            ))}
            <rect x="56" y="190" width="88" height="11" rx="2" fill={light} />
            <rect x="56" y="198" width="88" height="3" fill={deep} opacity=".3" />
          </>
        ),
        front: null,
      };
    case 'fenetre':
      return {
        x: 100,
        y: 152,
        s: 0.9,
        rot: 0,
        ink: null,
        back: (
          <>
            <defs>
              <linearGradient id={`${uid}win`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={light} />
                <stop offset="1" stopColor={c1} />
              </linearGradient>
            </defs>
            <path d="M54 230 L60 236 H150 L146 230 Z" fill={deep} opacity=".4" />
            <path d="M48 230 V102 A52 52 0 0 1 152 102 V230 Z" fill={`url(#${uid}win)`} stroke={deep} strokeWidth="6" />
            <circle cx={f(between(r, 70, 130))} cy="96" r="9" fill="#fff" opacity=".55" />
          </>
        ),
        front: null,
      };
    case 'eclipse': {
      const y = between(r, 118, 148);
      return {
        x: 100,
        y,
        s: 1.05,
        rot: between(r, -8, 8),
        ink: deep,
        back: (
          <>
            <circle cx="100" cy={f(y)} r="84" fill={light} opacity=".12" />
            <circle cx="100" cy={f(y)} r="62" fill={light} filter={`url(#${uid}glow)`} />
            <circle cx="100" cy={f(y)} r="50" fill={c2} opacity=".25" />
          </>
        ),
        front: null,
      };
    }
    default: {
      const x = between(r, 74, 126);
      const y = between(r, 108, 140);
      return {
        x,
        y,
        s: 1.05,
        rot: between(r, -18, 18),
        ink: null,
        back: (
          <>
            <ellipse cx={f(x)} cy="248" rx="34" ry="5" fill={deep} opacity=".35" />
            <path d={`M${f(x - 14)} ${f(y + 58)} v10 M${f(x)} ${f(y + 62)} v14 M${f(x + 14)} ${f(y + 58)} v10`} stroke={light} strokeOpacity=".6" strokeWidth="2" strokeLinecap="round" />
          </>
        ),
        front: null,
      };
    }
  }
}

/** Une carte « rêve » : décor abstrait + sujet mis en scène, générés à partir du numéro. */
export const DreamCard = memo(function DreamCard({ id, label }: { id: number; label?: string }) {
  const a = cardArt(id);
  const r = prng(a.seed);
  const uid = `fs${a.id}-`;
  const { defs, body, motif } = compose(a, r, uid);
  const light = a.palette[4];
  const mirror = a.seed % 7 < 3;
  const mx = mirror ? W - motif.x : motif.x;
  const st = staging(a, r, uid);
  const showMotif = Math.hypot(mx - st.x, motif.y - st.y) > 78;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="fs-dream" role="img" aria-label={label ?? `Image ${a.id + 1}`}>
      <defs>
        <filter id={`${uid}glow`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="3.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={`${uid}grain`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed={a.seed % 97} />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0" />
        </filter>
        <filter id={`${uid}drop`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#000" floodOpacity=".45" />
        </filter>
        <radialGradient id={`${uid}vig`} cx="50%" cy="50%" r="75%">
          <stop offset=".55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".55" />
        </radialGradient>
        <clipPath id={`${uid}frame`}>
          <rect width={W} height={H} rx="12" />
        </clipPath>
        {defs}
      </defs>
      <g clipPath={`url(#${uid}frame)`}>
        <g transform={mirror ? `translate(${W} 0) scale(-1 1)` : undefined}>
          {body}
          <Accent a={a} r={r} uid={uid} />
        </g>
        {showMotif && (
          <g transform={`translate(${f(mx)} ${f(motif.y)}) scale(${f(motif.s * 0.85)})`} filter={motif.glow ? `url(#${uid}glow)` : undefined}>
            <MotifShape m={a.motif} fill={motif.fill} stroke={motif.stroke} />
          </g>
        )}
        {st.back}
        <g transform={`translate(${f(st.x)} ${f(st.y)}) rotate(${f(st.rot)}) scale(${st.s})`} filter={`url(#${uid}drop)`}>
          <SubjectShape s={a.subject} outline="#1d1a26" ink={st.ink} />
        </g>
        {st.front}
        <rect width={W} height={H} filter={`url(#${uid}grain)`} opacity=".16" style={{ mixBlendMode: 'overlay' }} />
        <rect width={W} height={H} fill={`url(#${uid}vig)`} />
        <rect x="5" y="5" width={W - 10} height={H - 10} rx="9" fill="none" stroke={light} strokeOpacity=".22" />
      </g>
    </svg>
  );
});
