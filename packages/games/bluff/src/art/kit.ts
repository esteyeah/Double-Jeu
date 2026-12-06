// @ts-nocheck
/** Boîte à outils commune aux illustrations des cartes (SVG en texte, 200 × 280). */
export const f = (n) => Math.round(n * 10) / 10;
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const bt = (r, a, b) => a + r() * (b - a);
export function smooth(pts, close = false) {
  const p = close ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M${f(p[1][0])} ${f(p[1][1])}`;
  for (let i = 1; i < p.length - 2; i++) {
    const [p0, p1, p2, p3] = [p[i - 1], p[i], p[i + 1], p[i + 2]];
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return close ? d + ' Z' : d;
}
export const wave = (x, s, k = 1) => Math.sin(x * 0.031 * k + s) * 0.6 + Math.sin(x * 0.073 * k + s * 2.1) * 0.3 + Math.sin(x * 0.17 * k + s * 3.7) * 0.1;
const hex6 = (c) => (/^#[0-9a-f]{3}$/i.test(c) ? `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}` : c);
export const lerpHex = (a, b, t) => {
  a = hex6(a); b = hex6(b);
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
export const stars = (r, n, ymax, col = '#fff', op = 0.8) => Array.from({ length: n }, () => `<circle cx="${f(r() * 200)}" cy="${f(r() * ymax)}" r="${f(0.3 + r() * 1.1)}" fill="${col}" opacity="${f(0.3 + r() * op)}"/>`).join('');
export const star4 = (x, y, s, col) => `<path d="M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z" fill="${col}"/>`;

export function card(p, seed, body, { grain = 0.2, paper = false } = {}) {
  return `<defs>
  <filter id="${p}paint" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="3" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="${p}torn" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="4" seed="${seed + 3}"/><feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="${p}b2"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="${p}b6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="${p}glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="${p}layer" x="-10%" y="-20%" width="120%" height="140%"><feDropShadow dx="0" dy="-2.5" stdDeviation="2.5" flood-color="#12081c" flood-opacity=".45"/></filter>
  <filter id="${p}drop" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="1.5" dy="2.5" stdDeviation="1.8" flood-color="#1a1208" flood-opacity=".4"/></filter>
  <filter id="${p}grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${seed}"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .4  0 0 0 .7 0"/></filter>
  <filter id="${p}mottle" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="4" seed="${seed + 7}"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0" intercept=".55"/></feComponentTransfer></filter>
  <pattern id="${p}dots" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="2.5" cy="2.5" r="1.3" fill="#000"/></pattern>
  <radialGradient id="${p}vig" cx="50%" cy="48%" r="75%"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>
  <clipPath id="${p}c"><rect width="200" height="280" rx="12"/></clipPath>
  </defs><g clip-path="url(#${p}c)">${body}
  <rect width="200" height="280" filter="url(#${p}mottle)" opacity="${paper ? 0.5 : 0.28}" style="mix-blend-mode:soft-light"/>
  <rect width="200" height="280" filter="url(#${p}grain)" opacity="${grain}" style="mix-blend-mode:overlay"/>
  <rect width="200" height="280" fill="url(#${p}vig)"/>
  </g>`;
}

export const pick = (r, xs) => xs[Math.floor(r() * xs.length)];
export const clamp = (v) => Math.max(0, Math.min(1, v));
