// @ts-nocheck
/** Cartes « signature » dessinées une à une (validées sur maquette). */
import { f, rng, bt, smooth, wave, lerpHex, stars, star4, card, clamp } from './kit';

/* ───────────── A. Conte onirique (peint) ───────────── */
function A1(p) {
  const r = rng(11);
  let s = `<defs><linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141c42"/><stop offset=".5" stop-color="#4b3f7d"/><stop offset=".82" stop-color="#c07a99"/><stop offset="1" stop-color="#f2b38f"/></linearGradient>
  <linearGradient id="${p}sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#43407a"/><stop offset="1" stop-color="#11142e"/></linearGradient>
  <linearGradient id="${p}wh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f3f78"/><stop offset=".55" stop-color="#5b70a8"/><stop offset="1" stop-color="#d9c3d6"/></linearGradient>
  <radialGradient id="${p}halo"><stop offset="0" stop-color="#fff4d6" stop-opacity=".55"/><stop offset="1" stop-color="#fff4d6" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect width="200" height="210" fill="url(#${p}sky)"/>${stars(r, 50, 150)}`;
  s += `<circle cx="152" cy="50" r="55" fill="url(#${p}halo)"/><circle cx="152" cy="50" r="15" fill="#fff3d3" filter="url(#${p}glow)"/>`;
  s += `<g filter="url(#${p}b6)">${Array.from({ length: 14 }, () => `<ellipse cx="${f(bt(r, -10, 210))}" cy="${f(bt(r, 160, 205))}" rx="${f(bt(r, 18, 40))}" ry="${f(bt(r, 6, 12))}" fill="#eaa8b8" opacity=".55"/>`).join('')}</g>`;
  s += `<rect y="205" width="200" height="75" fill="url(#${p}sea)"/><path d="M0 205 H200" stroke="#f7c6a8" stroke-width="1.2" opacity=".6"/>`;
  s += Array.from({ length: 12 }, (_, i) => `<path d="M${f(152 - bt(r, 4, 14) + i)} ${210 + i * 5.5} h${f(bt(r, 8, 22))}" stroke="#fff3d3" stroke-width="1.4" opacity="${f(0.7 - i * 0.05)}" stroke-linecap="round"/>`).join('');
  // petits poissons lumineux qui nagent dans le ciel
  s += [[30, 70, 10], [44, 96, -8], [176, 120, 165], [62, 52, 20]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})" filter="url(#${p}glow)" opacity=".85"><ellipse rx="5" ry="2.4" fill="#ffd1a6"/><path d="M4 0 l4 -3 v6z" fill="#ffd1a6"/></g>`).join('');
  // baleine + maison
  s += `<g filter="url(#${p}paint)">
    <path d="M36 128 Q42 96 84 92 Q128 88 150 106 Q160 94 174 80 Q170 99 178 113 Q166 110 158 118 Q150 142 108 147 Q58 152 36 128 Z" fill="url(#${p}wh)"/>
    <path d="M48 134 Q90 150 142 130 M52 139 Q92 154 136 137 M58 144 Q94 156 126 143" stroke="#efe4f0" stroke-width=".9" fill="none" opacity=".5"/>
    <path d="M94 140 Q90 160 74 163 Q86 152 86 139" fill="#3c4e86"/>
    <circle cx="56" cy="119" r="2" fill="#151a33"/>
    <path d="M70 95 Q90 88 128 94" stroke="#6f8f6a" stroke-width="3" fill="none"/>
    <rect x="90" y="80" width="17" height="13" fill="#ead6b6"/><path d="M88 81 L98.5 70 L109 81 Z" fill="#b5475a"/>
    <rect x="103" y="70" width="3.5" height="7" fill="#8a3a48"/>
    <rect x="94" y="84" width="5" height="5" fill="#ffd98a" filter="url(#${p}glow)"/><rect x="101" y="86" width="3.5" height="7" fill="#6b4a3a"/>
    <path d="M115 92 V82" stroke="#5b3b2b" stroke-width="1.6"/><circle cx="115" cy="78" r="6" fill="#3f6e5a"/><circle cx="119" cy="81" r="4" fill="#4e8068"/>
  </g>`;
  s += `<path d="M105 68 C100 58 112 52 106 42 C102 34 110 30 108 22" stroke="#ead6b6" stroke-width="2" fill="none" opacity=".5" filter="url(#${p}b2)"/>`;
  // échelle de corde vers la barque
  s += `<g stroke="#d8b28a" stroke-width="1" fill="none" opacity=".9"><path d="M110 146 Q114 180 122 214 M114 146 Q118 180 126 214"/>${Array.from({ length: 9 }, (_, i) => { const t = (i + 1) / 10; const x = 110 + t * 12 + t * t * 0; const y = 146 + t * 68; return `<path d="M${f(x)} ${f(y)} h4"/>`; }).join('')}</g>`;
  s += `<path d="M106 216 Q124 228 144 216 Z" fill="#4a2f2a" filter="url(#${p}paint)"/><path d="M124 216 l-2 -9 h4z" fill="#1c1630"/><circle cx="124" cy="205" r="2.2" fill="#1c1630"/><path d="M128 214 V200" stroke="#1c1630" stroke-width=".8"/><circle cx="128" cy="199" r="2.2" fill="#ffd98a" filter="url(#${p}glow)"/>`;
  s += `<g filter="url(#${p}b6)">${Array.from({ length: 6 }, () => `<ellipse cx="${f(bt(r, -20, 80))}" cy="${f(bt(r, 195, 230))}" rx="${f(bt(r, 25, 45))}" ry="${f(bt(r, 7, 14))}" fill="#f4c1b5" opacity=".45"/>`).join('')}</g>`;
  s += `<g stroke="#1c1630" stroke-width="1" fill="none" opacity=".7">${[[120, 40], [128, 34], [112, 30]].map(([x, y]) => `<path d="M${x - 4} ${y} q2 -2 4 0 q2 -2 4 0"/>`).join('')}</g>`;
  return card(p, 11, s);
}

function A2(p) {
  const r = rng(23);
  let s = `<defs><linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f1640"/><stop offset=".45" stop-color="#6b3a6b"/><stop offset=".75" stop-color="#e0826f"/><stop offset="1" stop-color="#f7c58a"/></linearGradient>
  <linearGradient id="${p}cup" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b8a28e"/><stop offset=".4" stop-color="#f6ead6"/><stop offset="1" stop-color="#a48b7c"/></linearGradient></defs>`;
  s += `<rect width="200" height="280" fill="url(#${p}sky)"/>${stars(r, 40, 110)}`;
  s += `<g transform="translate(36 86)"><ellipse rx="9" ry="11" fill="#e07a5f"/><path d="M-9 0 Q0 6 9 0" stroke="#f4d1a6" stroke-width="1.2" fill="none"/><path d="M-5 9 L-3 16 M5 9 L3 16" stroke="#3b2a3a" stroke-width=".7"/><rect x="-3.5" y="16" width="7" height="4" fill="#5b3b2b"/></g>`;
  const cols = ['#a56785', '#82507a', '#5e3c69', '#3c2752'];
  cols.forEach((c, i) => {
    const base = 172 + i * 26, amp = 14 - i * 2, pts = [];
    for (let x = -10; x <= 210; x += 14) pts.push([x, base + wave(x, 3 + i * 1.7, 1 + i * 0.2) * amp]);
    s += `<path d="${smooth(pts)} L210 280 L-10 280 Z" fill="${c}"/>`;
    if (i === 2) {
      s += `<path d="M120 226 L200 214 L200 236 L130 232 Z" fill="#2a1a3b" opacity=".45" filter="url(#${p}b2)"/>`;
      // tasse géante
      s += `<g filter="url(#${p}paint)"><ellipse cx="95" cy="228" rx="40" ry="7" fill="#d9c8b2"/><ellipse cx="95" cy="227" rx="30" ry="4.5" fill="#bfae98"/>
      <path d="M124 198 Q142 198 139 210 Q136 219 121 217" stroke="#e8dcc6" stroke-width="5" fill="none"/>
      <path d="M64 192 Q65 226 95 228 Q125 226 126 192 Z" fill="url(#${p}cup)"/>
      <path d="M66 203 Q95 213 124 203" stroke="#5a7fb5" stroke-width="3.5" fill="none" opacity=".85"/>
      <path d="M68 209 Q95 218 122 209" stroke="#5a7fb5" stroke-width="1" fill="none" stroke-dasharray="2 3"/>
      <ellipse cx="95" cy="192" rx="31" ry="6" fill="#efe2cc"/><ellipse cx="95" cy="192.5" rx="28" ry="4.6" fill="#5e3426"/></g>`;
      // échelle + silhouette
      s += `<g stroke="#2a1a2e" stroke-width="1.3"><path d="M52 236 L66 190 M58 238 L72 192"/>${[0, 1, 2, 3, 4, 5].map((k) => `<path d="M${f(54 + k * 2.4)} ${f(230 - k * 7.6)} l6 1.6"/>`).join('')}</g>`;
      s += `<g fill="#1d1226"><circle cx="65" cy="203" r="2.6"/><path d="M62.5 205 L67.5 205 L67 214 L63 214 Z"/><path d="M63 214 l-2 5 M67 214 l1 5" stroke="#1d1226" stroke-width="1.2"/></g>`;
    }
  });
  // vapeur qui devient la lune
  const steam = smooth([[93, 188], [84, 160], [101, 135], [88, 110], [107, 86], [120, 64]]);
  s += `<path d="${steam}" stroke="#fff1d6" stroke-width="9" fill="none" opacity=".35" filter="url(#${p}b2)"/><path d="${steam}" stroke="#fff6e4" stroke-width="1.6" fill="none" opacity=".8"/>`;
  s += `<path d="M126 34 A20 20 0 1 0 140 66 A16 16 0 1 1 126 34 Z" fill="#fff1c9" filter="url(#${p}glow)"/>`;
  s += [[98, 150, 2.6], [90, 120, 2], [104, 98, 3], [84, 140, 1.6], [112, 78, 2]].map(([x, y, k]) => star4(x, y, k, '#fff6d8')).join('');
  // petit voilier échoué
  s += `<g transform="translate(165 248)" filter="url(#${p}paint)"><path d="M-12 0 Q0 7 12 0 Z" fill="#c9a27e"/><path d="M0 -1 V-20 L10 -4 Z" fill="#f1e2c6"/><path d="M-1 -2 V-16 L-8 -3 Z" fill="#e0c9a6"/></g>`;
  s += `<g stroke="#2a1a2e" stroke-width=".9" fill="none" opacity=".75">${[[150, 120], [158, 112], [143, 108]].map(([x, y]) => `<path d="M${x - 4} ${y} q2 -2 4 0 q2 -2 4 0"/>`).join('')}</g>`;
  return card(p, 23, s);
}

/* ───────────── B. Abstrait pictural ───────────── */
function B1(p) {
  const r = rng(31);
  let s = `<defs><filter id="${p}marble" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="turbulence" baseFrequency=".007 .028" numOctaves="4" seed="9"/><feDisplacementMap in="SourceGraphic" scale="80"/></filter>
  <filter id="${p}marble2" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="turbulence" baseFrequency=".02" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="40"/></filter>
  <clipPath id="${p}portal"><circle cx="100" cy="118" r="54"/></clipPath>
  <radialGradient id="${p}moon" cx="35%" cy="30%"><stop offset="0" stop-color="#fff8e6"/><stop offset="1" stop-color="#d6a86a"/></radialGradient></defs>`;
  s += `<rect width="200" height="280" fill="#0f2a2e"/>`;
  s += `<g filter="url(#${p}marble)" transform="rotate(-18 100 140)">${Array.from({ length: 16 }, (_, i) => `<rect x="-80" y="${-80 + i * 28}" width="360" height="${f(bt(r, 8, 26))}" fill="${['#1f4e4a', '#2f6f63', '#e7d8b8', '#183a3c', '#c98b5a', '#0b1d20'][i % 6]}"/>`).join('')}</g>`;
  s += `<g filter="url(#${p}marble)" transform="rotate(-18 100 140)" stroke="#e9c46a" fill="none" stroke-width="1.3" opacity=".9">${Array.from({ length: 7 }, (_, i) => `<path d="M-60 ${-40 + i * 50} H260"/>`).join('')}</g>`;
  s += `<circle cx="100" cy="118" r="60" fill="#071416" opacity=".55" filter="url(#${p}b6)"/>`;
  s += `<g clip-path="url(#${p}portal)"><rect width="200" height="280" fill="#f2a65a"/><g filter="url(#${p}marble2)">${Array.from({ length: 14 }, (_, i) => `<circle cx="96" cy="128" r="${74 - i * 5}" fill="${['#f2a65a', '#e76f51', '#7a2e3a', '#f6d6a8', '#2a9d8f', '#e9c46a', '#3d1f3a'][i % 7]}"/>`).join('')}</g></g>`;
  s += `<circle cx="100" cy="118" r="54" fill="none" stroke="#e9c46a" stroke-width="2.4"/><circle cx="100" cy="118" r="58" fill="none" stroke="#e9c46a" stroke-width=".6" opacity=".7"/>`;
  s += `<circle cx="146" cy="206" r="17" fill="url(#${p}moon)"/><circle cx="146" cy="206" r="17" fill="url(#${p}dots)" opacity=".18"/>`;
  s += `<circle cx="52" cy="216" r="6" fill="#e9c46a" opacity=".85"/><circle cx="64" cy="232" r="2.5" fill="#e9c46a"/>`;
  s += Array.from({ length: 22 }, () => { const x = bt(r, 10, 190), y = bt(r, 10, 270), k = bt(r, 1.5, 4); return `<path d="M${f(x)} ${f(y)} l${f(k)} ${f(-k * 0.6)} l${f(k * 0.5)} ${f(k)} l${f(-k)} ${f(k * 0.4)} z" fill="#f0d27a" opacity="${f(bt(r, 0.5, 1))}"/>`; }).join('');
  return card(p, 31, s);
}

function B2(p) {
  const r = rng(41);
  let s = `<rect width="200" height="280" fill="#ece0c6"/>`;
  s += `<g filter="url(#${p}paint)">`;
  s += `<path d="M0 280 L200 280 L200 196 Q120 226 0 210 Z" fill="#d9c49e" opacity=".7"/>`;
  s += `<g filter="url(#${p}drop)">`;
  s += `<path d="M118 40 L196 150 L96 136 Z" fill="#f1c453" opacity=".92"/>`;
  s += `<circle cx="70" cy="96" r="48" fill="#e6b8a2" opacity=".5"/><circle cx="70" cy="96" r="40" fill="#1d3557"/><circle cx="74" cy="92" r="27" fill="#e63946"/><circle cx="70" cy="95" r="12" fill="#f1c453"/><circle cx="68" cy="97" r="4" fill="#141414"/>`;
  s += `<path d="M30 252 A32 32 0 0 1 94 252 Z" fill="#457b9d"/>`;
  s += `<g transform="translate(118 168) rotate(14)">${Array.from({ length: 16 }, (_, i) => `<rect x="${(i % 4) * 9}" y="${Math.floor(i / 4) * 9}" width="9" height="9" fill="${(i + Math.floor(i / 4)) % 2 ? '#141414' : '#f6efe0'}"/>`).join('')}</g>`;
  s += `<circle cx="160" cy="96" r="7" fill="#141414"/><circle cx="34" cy="176" r="11" fill="#2a9d8f"/><rect x="138" y="228" width="40" height="10" fill="#e63946" transform="rotate(-24 158 233)"/>`;
  s += `</g>`;
  s += `<path d="M6 256 L194 38" stroke="#141414" stroke-width="2"/><path d="M20 30 L180 250" stroke="#141414" stroke-width=".8"/><path d="M0 150 H200" stroke="#141414" stroke-width=".6" opacity=".6"/>`;
  s += `<path d="${smooth([[10, 190], [40, 172], [70, 196], [100, 170], [130, 196], [160, 172], [190, 190]])}" stroke="#e63946" stroke-width="2.4" fill="none"/>`;
  s += [0, 1, 2, 3, 4].map((i) => `<path d="M${120 + i * 6} 270 A${44 - i * 6} ${44 - i * 6} 0 0 1 ${208 - i * 6} 270" stroke="${['#1d3557', '#e63946', '#f1c453', '#2a9d8f', '#141414'][i]}" stroke-width="2" fill="none"/>`).join('');
  s += Array.from({ length: 18 }, () => `<circle cx="${f(bt(r, 120, 190))}" cy="${f(bt(r, 10, 60))}" r="${f(bt(r, 1, 3))}" fill="#141414"/>`).join('');
  s += `<path d="M20 60 q10 -14 20 0 t20 0" stroke="#1d3557" stroke-width="1.6" fill="none"/><path d="M150 120 l12 -22 l12 22 z" fill="none" stroke="#141414" stroke-width="1.3"/>`;
  s += `</g>`;
  return card(p, 41, s, { paper: true, grain: 0.25 });
}

/* ───────────── C. Collage surréaliste ───────────── */
const PROFILE = 'M38 290 C36 236 20 172 32 130 C44 82 90 60 122 80 C131 87 134 100 132 111 L147 129 Q142 135 135 136 L138 143 Q135 147 134 150 L136 157 Q134 169 125 173 C117 177 109 183 111 201 C113 232 119 258 121 290 Z';
function C1(p) {
  const r = rng(51);
  let s = `<defs><clipPath id="${p}head"><path d="${PROFILE}"/></clipPath><linearGradient id="${p}night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e1838"/><stop offset=".7" stop-color="#2c3f7a"/><stop offset="1" stop-color="#4b5f9a"/></linearGradient></defs>`;
  s += `<rect width="200" height="280" fill="#e9dcc3"/>`;
  s += `<g filter="url(#${p}torn)"><circle cx="128" cy="92" r="64" fill="#e0703e"/><circle cx="128" cy="92" r="64" fill="url(#${p}dots)" opacity=".22"/></g>`;
  s += `<g filter="url(#${p}torn)"><rect x="-20" y="196" width="240" height="44" fill="#2a6f73" transform="rotate(-7 100 218)"/><rect x="-20" y="236" width="240" height="14" fill="#c9b48a" transform="rotate(4 100 243)"/></g>`;
  s += `<g filter="url(#${p}torn)"><path d="${PROFILE}" fill="#f6efe0" transform="translate(-2 -2) scale(1.02)"/></g>`;
  s += `<g clip-path="url(#${p}head)"><rect width="200" height="290" fill="url(#${p}night)"/>${stars(r, 60, 200, '#fff6dd')}
    <path d="M70 70 A16 16 0 1 0 86 92 A12 12 0 1 1 70 70 Z" fill="#fff1c9" filter="url(#${p}glow)"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M0 ${206 + i * 12} q12 -6 25 0 t25 0 t25 0 t25 0 t25 0 t25 0" stroke="#9fb7e6" stroke-width="1.4" fill="none" opacity="${0.8 - i * 0.15}"/>`).join('')}
    <g transform="translate(78 204)"><path d="M-12 0 Q0 6 12 0 Z" fill="#c9a27e"/><path d="M0 -1 V-18 L9 -3 Z" fill="#f1e2c6"/></g>
    <path d="M40 160 L40 120 L46 116 L46 160 Z" fill="#e8dcc0"/><path d="M43 118 L110 96 L110 110 Z" fill="#fff1c9" opacity=".25"/>
  </g>`;
  s += `<g filter="url(#${p}drop)"><g transform="translate(92 46) rotate(-30)"><ellipse rx="15" ry="6.5" fill="#e07a5f"/><path d="M13 0 L24 -8 V8 Z" fill="#c4553b"/><path d="M-3 -6 Q3 -12 8 -5" fill="#c4553b"/><circle cx="-8" cy="-1.5" r="1.4" fill="#141414"/><ellipse rx="15" ry="6.5" fill="url(#${p}dots)" opacity=".2"/></g>
    <g transform="translate(120 22) rotate(-40) scale(.55)"><ellipse rx="15" ry="6.5" fill="#f1c453"/><path d="M13 0 L24 -8 V8 Z" fill="#e0a800"/></g>
    <g transform="translate(66 28) rotate(-15) scale(.45)"><ellipse rx="15" ry="6.5" fill="#f1c453"/><path d="M13 0 L24 -8 V8 Z" fill="#e0a800"/></g></g>`;
  s += `<path d="M86 58 C70 40 60 30 40 0" stroke="#b5303a" stroke-width="1" fill="none"/>`;
  s += `<g fill="#f6efe0" filter="url(#${p}drop)">${[[168, 170], [178, 150], [160, 140]].map(([x, y]) => `<path d="M${x} ${y} l9 -4 l-3 4 l3 4 z"/>`).join('')}</g>`;
  s += `<g filter="url(#${p}torn)"><rect x="150" y="238" width="34" height="24" fill="#f6efe0" transform="rotate(8 167 250)"/></g><path d="M156 246 h20 M156 251 h14 M156 256 h18" stroke="#8a7a62" stroke-width="1" transform="rotate(8 167 250)"/>`;
  return card(p, 51, s, { paper: true, grain: 0.3 });
}

function C2(p) {
  const r = rng(61);
  let s = `<defs><clipPath id="${p}moon"><circle cx="108" cy="70" r="34"/></clipPath></defs>`;
  s += `<rect width="200" height="280" fill="#1f4f5c"/>`;
  s += `<g filter="url(#${p}torn)"><path d="M-10 0 H210 V60 Q150 40 100 70 Q40 96 -10 70 Z" fill="#163b46"/></g>`;
  s += Array.from({ length: 16 }, () => { const x = bt(r, 8, 192), y = bt(r, 8, 170); return `<path d="M${f(x - 2.5)} ${f(y)} h5 M${f(x)} ${f(y - 2.5)} v5" stroke="#e9c46a" stroke-width="1.2"/>`; }).join('');
  s += `<g filter="url(#${p}torn)"><circle cx="108" cy="70" r="34" fill="#f3e6c8"/></g><g clip-path="url(#${p}moon)"><circle cx="128" cy="62" r="34" fill="url(#${p}dots)" opacity=".35"/></g>`;
  s += `<circle cx="96" cy="60" r="5" fill="#d9c6a0"/><circle cx="114" cy="84" r="3.5" fill="#d9c6a0"/>`;
  s += `<path d="${smooth([[108, 104], [118, 130], [104, 158], [126, 186], [136, 212]])}" stroke="#c0392b" stroke-width="1.2" fill="none"/>`;
  // escalier flottant
  s += `<g filter="url(#${p}drop)">${Array.from({ length: 7 }, (_, i) => `<rect x="${30 + i * 9}" y="${168 - i * 11}" width="12" height="5" fill="#e9c46a"/>`).join('')}</g>`;
  // ville d'arcades
  const layers = [['#d98e4a', 210, 0.9], ['#b5543c', 226, 1], ['#7a2e3a', 246, 1.1]];
  layers.forEach(([c, y, k], li) => {
    let d = '';
    let x = -6 + li * 7;
    while (x < 206) {
      const w = bt(r, 18, 30) * k, h = bt(r, 20, 50) * k;
      d += `M${f(x)} 290 V${f(y - h)} H${f(x + w)} V290 Z `;
      x += w - 1;
    }
    s += `<g filter="url(#${p}drop)"><g filter="url(#${p}torn)"><path d="${d}" fill="${c}"/></g>`;
    for (let i = 0; i < 9; i++) { const ax = bt(r, 0, 196), ay = bt(r, y - 26 * k, y + 10); s += `<path d="M${f(ax)} ${f(ay + 10)} V${f(ay + 3)} a3 3 0 0 1 6 0 V${f(ay + 10)} Z" fill="#2a1520" opacity=".75"/>`; }
    s += `</g>`;
  });
  // main qui tient le fil
  s += `<g filter="url(#${p}drop)"><g filter="url(#${p}torn)"><path d="M150 290 L146 246 Q144 232 150 226 L140 214 Q136 208 142 207 L154 218 L156 206 Q158 200 162 205 L162 222 Q170 230 168 246 L170 290 Z" fill="#f0d2b4"/></g><path d="M150 290 L146 246 Q144 232 150 226" fill="none" stroke="url(#${p}dots)" stroke-width="6" opacity=".25"/></g>`;
  s += `<g fill="#f3e6c8" filter="url(#${p}drop)">${[[150, 40], [162, 52], [58, 34], [44, 48]].map(([x, y], i) => `<path d="M${x} ${y} l${i % 2 ? 10 : -10} -4 l${i % 2 ? -3 : 3} 4 l${i % 2 ? 3 : -3} 4 z"/>`).join('')}</g>`;
  return card(p, 61, s, { paper: true, grain: 0.3 });
}

/* ───────────── D. Papier découpé (calques) ───────────── */
function pines(r, ridge, y0, n, hmin, hmax) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const x = bt(r, -5, 205), y = ridge(x) + 2, h = bt(r, hmin, hmax), w = h * 0.38;
    for (let t = 0; t < 3; t++) { const yy = y - t * h * 0.28; const ww = w * (1 - t * 0.25); d += `M${f(x - ww)} ${f(yy)} L${f(x)} ${f(yy - h * 0.5)} L${f(x + ww)} ${f(yy)} Z `; }
    d += `M${f(x - 1)} ${f(y)} h2 v4 h-2 Z `;
  }
  return d;
}
function D1(p) {
  const r = rng(71);
  let s = `<defs><linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6c9b4"/><stop offset="1" stop-color="#f09ea1"/></linearGradient></defs>`;
  s += `<rect width="200" height="280" fill="url(#${p}sky)"/><circle cx="128" cy="70" r="28" fill="#fff3e2"/><circle cx="128" cy="70" r="40" fill="#fff3e2" opacity=".25"/>`;
  s += `<g stroke="#7a4a6a" stroke-width=".9" fill="none" opacity=".6">${[[60, 50], [68, 44], [52, 42], [74, 56]].map(([x, y]) => `<path d="M${x - 3} ${y} q1.5 -1.5 3 0 q1.5 -1.5 3 0"/>`).join('')}</g>`;
  const cols = ['#e7a1a8', '#c9849c', '#9d6a92', '#6f4f80', '#4a3566', '#2a1838'];
  cols.forEach((c, i) => {
    const base = 118 + i * 28, amp = 12 + i * 1.5, s0 = 5 + i * 2.3;
    const ridge = (x) => base + wave(x, s0, 0.8 + i * 0.1) * amp;
    const pts = []; for (let x = -10; x <= 210; x += 10) pts.push([x, ridge(x)]);
    let d = `${smooth(pts)} L210 290 L-10 290 Z ` + pines(r, ridge, base, 6 + i * 2, 10 + i * 4, 18 + i * 6);
    s += `<path d="${d}" fill="${c}" filter="url(#${p}layer)"/>`;
    if (i === 3) {
      const x = 58, y = ridge(x);
      s += `<path transform="translate(${x} ${f(y)})" d="M-9 0 L-8 -9 Q-8 -13 -3 -13 L6 -13 L9 -20 L8 -26 L10 -26 L12 -20 L14 -26 L15 -21 L13 -17 L15 -15 L12 -13 L9 -12 L8 -8 L9 0 L7 0 L6 -7 L-4 -7 L-5 0 L-7 0 L-7 -6 Z" fill="${c}"/>`;
    }
    if (i >= 1 && i <= 4) s += Array.from({ length: 2 }, () => { const x = bt(r, 20, 180), y = base - bt(r, 18, 40); return `<g filter="url(#${p}glow)"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(2 + i * 0.5)}" ry="${f(3 + i * 0.6)}" fill="#ffd27a"/></g>`; }).join('');
    if (i === 5) {
      const x = 140, y = ridge(x);
      s += `<g transform="translate(${x} ${f(y)})" fill="#2a1838"><circle cy="-15" r="2.6"/><path d="M-3 -12 L3 -12 L4 0 L-4 0 Z"/><path d="M3 -10 L8 -14" stroke="#2a1838" stroke-width="1"/></g><circle cx="${x + 8}" cy="${f(y - 15)}" r="2.4" fill="#ffd27a" filter="url(#${p}glow)"/>`;
    }
  });
  return card(p, 71, s, { grain: 0.22 });
}

function D2(p) {
  const r = rng(81);
  let s = `<defs><linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2d5c"/><stop offset=".55" stop-color="#e58f8f"/><stop offset="1" stop-color="#f7d29c"/></linearGradient></defs>`;
  s += `<rect width="200" height="280" fill="url(#${p}sky)"/>${stars(r, 30, 80)}<circle cx="70" cy="150" r="42" fill="#ffe2b0" opacity=".95"/>`;
  const cols = ['#e3a3a5', '#c47f95', '#8f5f86', '#5e4472', '#352a55', '#1c1735'];
  const balloon = (x, y, k, c1, c2) => `<g transform="translate(${f(x)} ${f(y)}) scale(${k})" filter="url(#${p}drop)"><path d="M0 -14 C12 -14 14 -2 7 8 L3 13 H-3 L-7 8 C-14 -2 -12 -14 0 -14 Z" fill="${c1}"/><path d="M0 -14 C5 -14 6 -2 3 8 L1.5 13 H-1.5 L-3 8 C-6 -2 -5 -14 0 -14 Z" fill="${c2}"/><path d="M-3 13 L-2.5 18 M3 13 L2.5 18" stroke="#3a2a3a" stroke-width=".6"/><rect x="-2.5" y="18" width="5" height="3.5" fill="#6b4a3a"/></g>`;
  const cloud = (x, y, k, c) => `<path transform="translate(${f(x)} ${f(y)}) scale(${k})" d="M-20 6 Q-22 -2 -14 -3 Q-12 -12 -2 -10 Q4 -18 12 -10 Q22 -10 20 0 Q26 2 22 6 Z" fill="${c}" filter="url(#${p}layer)"/>`;
  cols.forEach((c, i) => {
    const base = 130 + i * 26;
    const pts = []; let x = -10;
    while (x <= 215) { pts.push([x, base - bt(r, 0, 26 + i * 4) * (pts.length % 2 ? 1 : 0.35)]); x += bt(r, 14, 26); }
    let d = 'M-10 290 ' + pts.map(([a, b]) => `L${f(a)} ${f(b)}`).join(' ') + ' L215 290 Z';
    s += `<path d="${d}" fill="${c}" filter="url(#${p}layer)" stroke="${c}" stroke-linejoin="round" stroke-width="3"/>`;
    if (i === 1) {
      const peak = pts.filter((_, k) => k % 2).sort((a, b) => a[1] - b[1])[0];
      const [px, py] = peak;
      s += `<g fill="${c}" filter="url(#${p}layer)"><rect x="${f(px - 8)}" y="${f(py - 14)}" width="16" height="16"/><rect x="${f(px - 11)}" y="${f(py - 22)}" width="5" height="20"/><path d="M${f(px - 12)} ${f(py - 22)} L${f(px - 8.5)} ${f(py - 30)} L${f(px - 5)} ${f(py - 22)} Z"/><rect x="${f(px + 4)}" y="${f(py - 26)}" width="6" height="24"/><path d="M${f(px + 3)} ${f(py - 26)} L${f(px + 7)} ${f(py - 36)} L${f(px + 11)} ${f(py - 26)} Z"/></g><rect x="${f(px + 6)}" y="${f(py - 20)}" width="2" height="3" fill="#ffd27a"/>`;
    }
    if (i === 0) s += cloud(150, 116, 1.1, '#f6dccf') + balloon(150, 80, 0.7, '#e07a5f', '#f2cc8f');
    if (i === 2) s += cloud(40, 150, 1.3, '#f3cfc6') + balloon(46, 112, 1, '#3d5a80', '#98c1d9');
    if (i === 4) s += balloon(150, 168, 1.6, '#e9c46a', '#e76f51') + cloud(170, 205, 1.6, '#e8b9b8');
  });
  return card(p, 81, s, { grain: 0.22 });
}


/* ═════════ Cartes thématiques : Loup-Garou + une série par style ═════════ */
const WOLF = 'M-14 0 L-16 -10 Q-18 -22 -10 -28 L-5 -33 L-2 -44 L-1 -51 L3 -46 L11 -56 L10 -50 L5 -43 L7 -37 Q9 -30 7 -23 L9 -10 L11 0 L7 0 L5 -11 L1 -7 L0 0 Z M-14 -3 Q-25 -2 -27 5 Q-20 2 -12 1 Z';
const moon = (p, x, y, rr, col = '#fbefd0') => `<circle cx="${x}" cy="${y}" r="${rr * 1.9}" fill="${col}" opacity=".12"/><circle cx="${x}" cy="${y}" r="${rr}" fill="${col}" filter="url(#${p}glow)"/>` +
  [[-0.3, -0.2, 0.22], [0.25, 0.15, 0.16], [-0.05, 0.35, 0.12], [0.35, -0.3, 0.1]].map(([a, b, k]) => `<circle cx="${f(x + a * rr)}" cy="${f(y + b * rr)}" r="${f(k * rr)}" fill="#d9c7a6" opacity=".45"/>`).join('');
const house = (x, y, w, h, roof, wall, lit, r) => {
  let s = `<rect x="${f(x)}" y="${f(y - h)}" width="${f(w)}" height="${f(h)}" fill="${wall}"/><path d="M${f(x - 2)} ${f(y - h)} L${f(x + w / 2)} ${f(y - h - w * 0.75)} L${f(x + w + 2)} ${f(y - h)} Z" fill="${roof}"/>`;
  s += `<path d="M${f(x)} ${f(y - h * 0.5)} H${f(x + w)} M${f(x + w * 0.5)} ${f(y - h)} V${f(y)}" stroke="${roof}" stroke-width=".8" opacity=".6"/>`;
  const n = Math.max(1, Math.floor(w / 9));
  for (let k = 0; k < n; k++) if (r() < 0.6) s += `<rect x="${f(x + 2 + k * (w - 4) / n)}" y="${f(y - h * 0.8)}" width="3" height="4" fill="${lit}"/>`;
  return s;
};

function AW(p) {
  const r = rng(101);
  let s = `<defs><linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f1033"/><stop offset=".6" stop-color="#3b2d63"/><stop offset="1" stop-color="#7a4f7f"/></linearGradient>
  <linearGradient id="${p}snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9b3d6"/><stop offset="1" stop-color="#6e6898"/></linearGradient></defs>`;
  s += `<rect width="200" height="280" fill="url(#${p}sky)"/>${stars(r, 45, 140)}${moon(p, 112, 78, 38)}`;
  s += `<g filter="url(#${p}b6)">${[[70, 92, 50], [150, 70, 40], [100, 112, 60]].map(([x, y, w]) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="5" fill="#2a2150" opacity=".6"/>`).join('')}</g>`;
  // loup qui hurle sur le rocher, devant la lune
  s += `<path d="M78 132 Q96 112 132 118 Q150 124 160 140 L70 142 Z" fill="#241a3d" filter="url(#${p}paint)"/>`;
  s += `<path transform="translate(118 121) scale(.95)" d="${WOLF}" fill="#1a1230"/>`;
  // village
  s += `<g filter="url(#${p}paint)"><path d="M-10 170 Q50 150 110 160 Q160 168 210 156 V200 H-10 Z" fill="#2e2448"/>`;
  s += `<rect x="40" y="128" width="12" height="40" fill="#3a2f55"/><path d="M38 128 L46 106 L54 128 Z" fill="#4a2f45"/><path d="M46 106 V98 M43 101 H49" stroke="#3a2f55" stroke-width="1.4"/><rect x="44" y="136" width="4" height="6" fill="#ffcf7a" filter="url(#${p}glow)"/>`;
  s += house(8, 172, 26, 18, '#5a3348', '#4b3d66', '#ffcf7a', r) + house(58, 170, 22, 16, '#6b3a4a', '#54467a', '#ffcf7a', r) + house(130, 170, 30, 20, '#5a3348', '#4b3d66', '#ffcf7a', r) + house(168, 166, 20, 15, '#6b3a4a', '#54467a', '#ffcf7a', r);
  s += `</g>`;
  // fenêtre de la voyante (boule de cristal) au premier plan
  s += `<g filter="url(#${p}paint)"><rect x="84" y="148" width="40" height="44" fill="#56406e"/><path d="M80 150 L104 128 L128 150 Z" fill="#7a3d52"/><rect x="92" y="156" width="22" height="20" rx="2" fill="#ffcf7a"/>
    <circle cx="103" cy="168" r="5" fill="#bfe3ff" filter="url(#${p}glow)"/><rect x="99" y="172" width="8" height="3" fill="#6b4a3a"/>
    <path d="M94 176 V160 Q96 156 98 160 V176 Z" fill="#3a2440"/>
    <path d="M112 162 v-4 h2 v4 M109 163 v-3 h2 v3" stroke="#7bd389" stroke-width="1.4"/></g>`;
  // chouette sur une branche
  s += `<path d="M-4 96 Q20 100 40 92" stroke="#1a1230" stroke-width="3" fill="none"/><g transform="translate(22 90)" fill="#1a1230"><ellipse rx="5" ry="7" cy="-5"/><path d="M-4 -11 L-3 -14 L-1 -11 M4 -11 L3 -14 L1 -11"/><circle cx="-2" cy="-7" r="1.2" fill="#ffcf7a"/><circle cx="2" cy="-7" r="1.2" fill="#ffcf7a"/></g>`;
  // neige et traces : des pas qui deviennent des empreintes de loup
  s += `<path d="M-10 200 Q60 186 120 196 Q170 204 210 192 V290 H-10 Z" fill="url(#${p}snow)" filter="url(#${p}paint)"/>`;
  const steps = [[28, 266], [42, 254], [56, 246], [72, 238], [88, 232], [104, 226], [120, 220], [136, 214]];
  s += steps.map(([x, y], i) => i < 4 ? `<ellipse cx="${x + (i % 2) * 5}" cy="${y}" rx="2.6" ry="4.8" fill="#4d4775" transform="rotate(-50 ${x} ${y})"/>` : `<g transform="translate(${x + (i % 2) * 5} ${y}) scale(${1 - i * 0.05})" fill="#4d4775"><ellipse rx="2.6" ry="2.2" cy="1.5"/><circle cx="-2.6" cy="-2" r="1"/><circle cx="-0.8" cy="-3.2" r="1"/><circle cx="1.2" cy="-3.2" r="1"/><circle cx="3" cy="-2" r="1"/></g>`).join('');
  s += Array.from({ length: 30 }, () => `<circle cx="${f(r() * 200)}" cy="${f(r() * 280)}" r="${f(0.5 + r())}" fill="#fff" opacity="${f(0.3 + r() * 0.5)}"/>`).join('');
  return card(p, 101, s);
}

function AS(p) {
  const r = rng(111);
  let top = `<rect width="200" height="150" fill="url(#${p}sky)"/>${stars(r, 30, 70)}${moon(p, 160, 34, 12)}`;
  top += `<path d="M-10 150 Q60 140 120 146 Q170 150 210 142 V150 H-10 Z" fill="#2a3b2e"/>`;
  top += `<g filter="url(#${p}paint)"><rect x="40" y="96" width="76" height="50" fill="#5d5470"/><path d="M34 98 L78 66 L122 98 Z" fill="#3d3550"/><rect x="88" y="72" width="8" height="14" fill="#3d3550"/>
    <rect x="52" y="110" width="16" height="14" fill="#2b2238"/><rect x="88" y="116" width="12" height="30" fill="#2b2238"/><rect x="34" y="138" width="88" height="5" fill="#4a4260"/></g>`;
  const bulbs = ['#ff5c5c', '#ffd166', '#6be08a', '#5cc8ff', '#ff8fd1'];
  top += `<path d="M42 100 Q60 108 78 100 Q96 108 114 100" stroke="#1a1a1a" stroke-width=".7" fill="none"/>` + Array.from({ length: 9 }, (_, i) => { const x = 44 + i * 8.7; const y = 101 + Math.abs(Math.sin(i * 0.78)) * 5; return `<circle cx="${f(x)}" cy="${f(y + 2)}" r="1.8" fill="${bulbs[i % 5]}" filter="url(#${p}glow)"/>`; }).join('');
  top += `<g transform="translate(148 142)" stroke="#20202a" stroke-width="1.6" fill="none"><circle cx="-9" cy="-2" r="6"/><circle cx="9" cy="-2" r="6"/><path d="M-9 -2 L-2 -11 L6 -11 L9 -2 M-2 -11 L1 -2 L6 -11 M5 -14 H9"/></g>`;
  top += `<path d="M156 128 L200 108 L200 140 Z" fill="#fff6c2" opacity=".35" filter="url(#${p}b2)"/><rect x="152" y="127" width="6" height="3" fill="#ddd" transform="rotate(-20 155 128)"/>`;
  top += `<g transform="translate(24 144)" fill="#191622"><circle cy="-15" r="2.8"/><path d="M-3 -12 H3 L4 0 H-4 Z"/></g><path d="M27 133 L60 124 L60 140 Z" fill="#fff6c2" opacity=".3"/>`;
  let s = `<defs><linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1530"/><stop offset="1" stop-color="#3a4c72"/></linearGradient>
  <linearGradient id="${p}red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3202f"/><stop offset="1" stop-color="#2a0710"/></linearGradient></defs>`;
  s += top;
  s += `<g transform="translate(0 300) scale(1 -1)">${top.replace(new RegExp(p + 'sky', 'g'), p + 'red')}</g>`;
  s += `<rect y="150" width="200" height="130" fill="#6b0f1f" opacity=".55" style="mix-blend-mode:multiply"/><rect y="150" width="200" height="130" fill="#0a0208" opacity=".35"/>`;
  s += Array.from({ length: 50 }, () => `<circle cx="${f(r() * 200)}" cy="${f(bt(r, 152, 280))}" r="${f(0.5 + r() * 1.4)}" fill="#f3d9d0" opacity="${f(0.25 + r() * 0.5)}"/>`).join('');
  s += Array.from({ length: 5 }, (_, i) => { const x = 10 + i * 45; return `<path d="${smooth([[x, 280], [x + 8, 250], [x - 6, 220], [x + 10, 190], [x + 2, 160]])}" stroke="#1a0508" stroke-width="2.4" fill="none" opacity=".7"/>`; }).join('');
  s += `<path d="M0 150 H200" stroke="#ffd1c4" stroke-width="1" opacity=".5" filter="url(#${p}b2)"/>`;
  return card(p, 111, s);
}

function BW(p) {
  const r = rng(121);
  let s = `<defs><filter id="${p}m" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="turbulence" baseFrequency=".01 .03" numOctaves="4" seed="3"/><feDisplacementMap in="SourceGraphic" scale="60"/></filter>
  <radialGradient id="${p}mo" cx="40%" cy="35%"><stop offset="0" stop-color="#fff7e0"/><stop offset="1" stop-color="#d8b981"/></radialGradient></defs>`;
  s += `<rect width="200" height="280" fill="#0b1030"/>`;
  s += `<g filter="url(#${p}m)" transform="rotate(12 100 140)">${Array.from({ length: 16 }, (_, i) => `<rect x="-80" y="${-80 + i * 28}" width="360" height="${f(bt(r, 8, 24))}" fill="${['#141c4a', '#26346e', '#0b1030', '#3b2d63', '#1c2a5e'][i % 5]}"/>`).join('')}</g>`;
  s += `<circle cx="104" cy="96" r="58" fill="#fff3d0" opacity=".1"/><circle cx="104" cy="96" r="46" fill="url(#${p}mo)"/><circle cx="104" cy="96" r="46" fill="url(#${p}dots)" opacity=".12"/>`;
  s += [0, 1, 2, 3].map((i) => `<circle cx="104" cy="96" r="${62 + i * 12}" fill="none" stroke="#c9b6ff" stroke-width=".6" opacity="${0.5 - i * 0.1}"/>`).join('');
  s += `<g filter="url(#${p}paint)">${[0, 1, 2].map((i) => `<path d="M${50 + i * 22} ${40 + i * 6} Q${90 + i * 22} ${130 + i * 4} ${118 + i * 22} ${226 + i * 4} Q${96 + i * 22} ${134} ${50 + i * 22} ${40 + i * 6} Z" fill="#c1121f" opacity=".9"/>`).join('')}</g>`;
  s += `<g filter="url(#${p}glow)"><path d="M54 222 Q63 214 72 222 Q63 226 54 222 Z" fill="#ffd23f"/><path d="M84 222 Q93 214 102 222 Q93 226 84 222 Z" fill="#ffd23f"/></g><ellipse cx="63" cy="221.5" rx="1" ry="3" fill="#111"/><ellipse cx="93" cy="221.5" rx="1" ry="3" fill="#111"/>`;
  s += stars(r, 40, 280, '#e9e4ff');
  return card(p, 121, s);
}

function BS(p) {
  const r = rng(131);
  let s = `<rect width="200" height="280" fill="#0f6e64"/>`;
  s += `<g filter="url(#${p}paint)">`;
  s += `<path d="M0 280 V200 Q100 180 200 210 V280 Z" fill="#0b544c"/>`;
  const st = ['#f28cb1', '#f6d77a', '#8fd3f4', '#f28cb1', '#b8f2c8'];
  s += `<g filter="url(#${p}drop)">` + Array.from({ length: 12 }, (_, i) => { const x = 14 + i * 14, y = 250 - i * 16; return `<rect x="${x}" y="${y}" width="20" height="8" fill="${st[i % 5]}"/><rect x="${x}" y="${y + 8}" width="20" height="16" fill="#e8dccb"/><rect x="${x}" y="${y + 8}" width="6" height="16" fill="#000" opacity=".12"/>`; }).join('') + `</g>`;
  s += `<g filter="url(#${p}drop)" fill="none" stroke="#fdf6ec" stroke-width="5"><circle cx="54" cy="70" r="24"/><path d="M118 40 L146 88 L90 88 Z"/><rect x="150" y="122" width="38" height="38"/></g>`;
  s += `<g filter="url(#${p}drop)"><circle cx="58" cy="150" r="22" fill="#d9a35f"/><circle cx="58" cy="150" r="22" fill="url(#${p}dots)" opacity=".12"/><path d="M58 138 L68 156 H48 Z" fill="none" stroke="#9b6a32" stroke-width="2"/></g>`;
  s += `<path d="M12 120 Q40 112 70 124 T130 120" stroke="#f28cb1" stroke-width="2" fill="none" stroke-dasharray="3 5"/>`;
  s += Array.from({ length: 14 }, (_, i) => { const x = 104 + (i % 7) * 12, y = 214 + Math.floor(i / 7) * 14; return `<g transform="translate(${x} ${y})"><circle cy="-6" r="2.4" fill="#e9e3d6"/><rect x="-3" y="-4" width="6" height="9" rx="2" fill="#3fbf9b"/></g>`; }).join('');
  s += `<circle cx="168" cy="40" r="10" fill="#f6d77a"/><circle cx="168" cy="40" r="16" fill="none" stroke="#f6d77a" stroke-width="1" opacity=".6"/>`;
  s += `</g>`;
  return card(p, 131, s, { paper: true, grain: 0.25 });
}

const WOLFHEAD = 'M168 290 L162 206 Q170 168 152 140 L160 84 L138 112 L126 74 L114 114 Q86 116 64 134 L32 144 Q24 152 34 158 L58 160 Q70 170 86 172 Q98 200 82 290 Z';
function CW(p) {
  const r = rng(141);
  let s = `<defs><clipPath id="${p}h"><path d="${WOLFHEAD}"/></clipPath><linearGradient id="${p}n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121a3f"/><stop offset="1" stop-color="#3b4a85"/></linearGradient></defs>`;
  s += `<rect width="200" height="280" fill="#e6d8bd"/>`;
  s += `<g filter="url(#${p}torn)"><circle cx="70" cy="70" r="48" fill="#f3e3b5"/><circle cx="70" cy="70" r="48" fill="url(#${p}dots)" opacity=".22"/></g>`;
  s += `<g filter="url(#${p}torn)"><rect x="-20" y="214" width="240" height="30" fill="#7a2e3a" transform="rotate(-5 100 229)"/></g>`;
  s += `<g filter="url(#${p}torn)"><path d="${WOLFHEAD}" fill="#f6efe0" transform="translate(-3 -3) scale(1.02)"/></g>`;
  s += `<g clip-path="url(#${p}h)"><rect width="200" height="290" fill="url(#${p}n)"/>${stars(r, 40, 180, '#fff6dd')}
    <path d="M20 230 Q90 206 200 222 V290 H20 Z" fill="#1d1838"/>`;
  s += house(70, 236, 22, 18, '#2a1f3f', '#3e3462', '#ffcf7a', r) + house(96, 232, 18, 22, '#2a1f3f', '#463b6c', '#ffcf7a', r) + house(118, 236, 26, 16, '#2a1f3f', '#3e3462', '#ffcf7a', r) + house(146, 230, 18, 20, '#2a1f3f', '#463b6c', '#ffcf7a', r);
  s += `<rect x="130" y="168" width="8" height="40" fill="#3e3462"/><path d="M128 168 L134 150 L140 168 Z" fill="#2a1f3f"/><rect x="132" y="176" width="3" height="5" fill="#ffcf7a"/>`;
  s += `</g>`;
  s += `<g filter="url(#${p}glow)"><path d="M100 128 Q108 120 118 126 Q108 132 100 128 Z" fill="#ffd23f"/></g><ellipse cx="109" cy="127" rx="1.2" ry="3" fill="#111"/>`;
  s += `<g fill="#2b2238" filter="url(#${p}drop)">${[[20, 262], [34, 258], [178, 264]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle cy="-12" r="3"/><path d="M-4 -9 H4 L5 4 H-5 Z"/></g>`).join('')}<path d="M37 249 L37 236" stroke="#2b2238" stroke-width="1.2"/><path d="M33 238 L41 238 L37 231 Z"/></g>`;
  s += `<path d="M70 118 C60 90 74 70 70 30" stroke="#b5303a" stroke-width="1" fill="none"/>`;
  return card(p, 141, s, { paper: true, grain: 0.3 });
}

function CS(p) {
  const r = rng(151);
  let s = `<rect width="200" height="280" fill="#e8dcc4"/>`;
  s += `<g filter="url(#${p}torn)"><path d="M-10 -10 H140 L110 120 L-10 160 Z" fill="#b51f2a"/><path d="M120 -10 H210 V90 Z" fill="#7a1018"/></g>`;
  // porte de coffre-fort tramée
  s += `<g filter="url(#${p}torn)" transform="translate(146 92)"><circle r="44" fill="#8f949c"/><circle r="44" fill="url(#${p}dots)" opacity=".3"/><circle r="30" fill="#b7bcc3"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0 0 L${f(Math.cos(i * 0.785) * 26)} ${f(Math.sin(i * 0.785) * 26)}" stroke="#5f646b" stroke-width="3"/>`).join('')}<circle r="7" fill="#5f646b"/></g>`;
  // silhouette en combinaison rouge avec masque
  s += `<g filter="url(#${p}drop)"><g filter="url(#${p}torn)"><path d="M30 290 Q30 214 66 200 Q58 186 58 168 Q58 136 86 134 Q114 136 114 168 Q114 186 106 200 Q142 214 142 290 Z" fill="#d7262f"/></g>
    <path d="M66 166 Q66 144 86 144 Q106 144 106 166 Q106 192 86 196 Q66 192 66 166 Z" fill="#f6efe0"/>
    <path d="M74 162 Q78 158 82 162 M90 162 Q94 158 98 162" stroke="#111" stroke-width="1.6" fill="none"/>
    <path d="M86 172 Q80 172 74 168 Q72 174 78 175 Q83 176 86 174 Q89 176 94 175 Q100 174 98 168 Q92 172 86 172 Z" fill="#111"/>
    <path d="M78 182 Q86 188 94 182" stroke="#111" stroke-width="1.4" fill="none"/><path d="M80 151 Q86 148 92 151" stroke="#c9b9a0" stroke-width="1" fill="none"/>
    <path d="M86 214 V290" stroke="#9e1820" stroke-width="2"/></g>`;
  // billets qui pleuvent
  s += Array.from({ length: 14 }, () => { const x = bt(r, 0, 190), y = bt(r, 0, 270), a = bt(r, -40, 40); return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})" filter="url(#${p}drop)"><rect x="-11" y="-6" width="22" height="12" fill="#cfd9b3"/><ellipse rx="4" ry="4" fill="#9fb07e"/><rect x="-11" y="-6" width="22" height="12" fill="none" stroke="#7f8e5e" stroke-width=".6"/></g>`; }).join('');
  s += `<g filter="url(#${p}torn)"><rect x="8" y="16" width="44" height="30" fill="#f6efe0" transform="rotate(-6 30 31)"/></g><path d="M14 26 h30 M14 32 h22 M14 38 h26" stroke="#7a6a52" stroke-width="1" transform="rotate(-6 30 31)"/>`;
  return card(p, 151, s, { paper: true, grain: 0.3 });
}

const DRAGON = 'M-30 0 Q-20 -4 -8 -2 Q10 -4 26 2 Q36 6 46 0 Q40 10 24 8 Q10 9 -8 4 Q-20 6 -30 0 Z M-30 0 L-38 -4 L-33 2 Z M-31 -2 L-30 -8 L-27 -3 Z M-8 -2 L-16 -32 L-8 -24 L-2 -38 L4 -22 L14 -34 L12 -2 Z M0 3 L4 20 L9 11 L15 18 L14 5 Z';
function layersMoon(p, r, cols, base0, step, peaky) {
  let s = '';
  cols.forEach((c, i) => {
    const base = base0 + i * step;
    const pts = [];
    if (peaky) { let x = -10; while (x <= 215) { pts.push([x, base - bt(r, 0, 22 + i * 3) * (pts.length % 2 ? 1 : 0.35)]); x += bt(r, 14, 26); } }
    else for (let x = -10; x <= 210; x += 10) pts.push([x, base + wave(x, 4 + i * 2.1, 0.8 + i * 0.1) * (10 + i)]);
    s += `<path d="M-10 290 ${pts.map(([a, b]) => `L${f(a)} ${f(b)}`).join(' ')} L215 290 Z" fill="${c}" filter="url(#${p}layer)"/>`;
  });
  return s;
}
function DW(p) {
  const r = rng(161);
  let s = `<defs><linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141a44"/><stop offset="1" stop-color="#5b4e8f"/></linearGradient></defs>`;
  s += `<rect width="200" height="280" fill="url(#${p}sky)"/>${stars(r, 40, 120)}${moon(p, 104, 86, 40)}`;
  s += layersMoon(p, r, ['#4e4783', '#3d376d'], 130, 22, true);
  // rocher + loup devant la lune
  s += `<path d="M84 126 Q100 112 124 116 L134 132 L78 134 Z" fill="#2d2858" filter="url(#${p}layer)"/><path transform="translate(108 118) scale(.8)" d="${WOLF}" fill="#2d2858"/>`;
  // village
  let vil = `<path d="M-10 290 L-10 186 Q100 176 210 188 L210 290 Z" fill="#2d2858"/>`;
  [[6, 186, 20, 14], [30, 184, 16, 18], [120, 186, 24, 14], [150, 188, 18, 18], [172, 188, 22, 12]].forEach(([x, y, w, h]) => { vil += `<rect x="${x}" y="${y - h}" width="${w}" height="${h + 4}" fill="#2d2858"/><path d="M${x - 2} ${y - h} L${x + w / 2} ${y - h - w * 0.7} L${x + w + 2} ${y - h} Z" fill="#2d2858"/>`; });
  vil += `<rect x="62" y="150" width="12" height="40" fill="#2d2858"/><path d="M60 150 L68 128 L76 150 Z" fill="#2d2858"/>`;
  s += `<g filter="url(#${p}layer)">${vil}</g>` + [[12, 180], [36, 176], [128, 180], [156, 178], [66, 158], [178, 182]].map(([x, y]) => `<rect x="${x}" y="${y}" width="3" height="4" fill="#ffcf7a" filter="url(#${p}glow)"/>`).join('');
  s += `<path d="M-10 290 ${Array.from({ length: 23 }, (_, i) => `L${i * 10 - 10} ${f(218 + wave(i * 10, 7) * 8)}`).join(' ')} L215 290 Z ${pines(r, (x) => 218 + wave(x, 7) * 8, 0, 9, 34, 52)}" fill="#1a1636" filter="url(#${p}layer)"/>`;
  s += [[40, 246], [150, 252], [100, 262]].map(([x, y]) => `<g filter="url(#${p}glow)"><ellipse cx="${x}" cy="${y}" rx="2.2" ry="1.4" fill="#ffd23f"/><ellipse cx="${x + 7}" cy="${y}" rx="2.2" ry="1.4" fill="#ffd23f"/></g>`).join('');
  return card(p, 161, s, { grain: 0.22 });
}

function DS(p) {
  const r = rng(171);
  let s = `<defs><linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f1b33"/><stop offset="1" stop-color="#5d7ea6"/></linearGradient></defs>`;
  s += `<rect width="200" height="280" fill="url(#${p}sky)"/>${stars(r, 30, 80)}${moon(p, 138, 56, 26, '#eef4ff')}`;
  s += `<path transform="translate(134 64) scale(1.35)" d="${DRAGON}" fill="#121a2e"/>`;
  // le grand mur de glace
  s += `<g filter="url(#${p}layer)"><path d="M-10 290 L-10 104 L210 112 L210 290 Z" fill="#cfe3f2"/></g>${Array.from({ length: 12 }, (_, i) => `<path d="M${8 + i * 17} ${105 + i * 0.6} l${f(bt(r, -3, 3))} ${f(bt(r, 20, 60))}" stroke="#a7c6de" stroke-width="1.2"/>`).join('')}<path d="M-10 104 L210 112" stroke="#f4fbff" stroke-width="2"/>`;
  s += `<g filter="url(#${p}layer)"><path d="M-10 290 L-10 176 Q100 166 210 180 L210 290 Z" fill="#7d9cbc"/><rect x="40" y="140" width="14" height="40" fill="#7d9cbc"/><rect x="58" y="152" width="40" height="28" fill="#7d9cbc"/><rect x="100" y="134" width="12" height="46" fill="#7d9cbc"/>
    ${[40, 46, 100, 106].map((x) => `<rect x="${x}" y="${x < 90 ? 135 : 129}" width="4" height="6" fill="#7d9cbc"/>`).join('')}</g><rect x="104" y="144" width="3" height="5" fill="#ffcf7a" filter="url(#${p}glow)"/><rect x="72" y="160" width="3" height="5" fill="#ffcf7a"/>`;
  s += `<path d="M-10 290 ${Array.from({ length: 23 }, (_, i) => `L${i * 10 - 10} ${f(212 + wave(i * 10, 2) * 7)}`).join(' ')} L215 290 Z ${pines(r, (x) => 212 + wave(x, 2) * 7, 0, 10, 30, 46)}" fill="#3c5a7a" filter="url(#${p}layer)"/>`;
  s += `<path d="M-10 290 ${Array.from({ length: 23 }, (_, i) => `L${i * 10 - 10} ${f(252 + wave(i * 10, 9) * 6)}`).join(' ')} L215 290 Z ${pines(r, (x) => 252 + wave(x, 9) * 6, 0, 6, 40, 60)}" fill="#1c2c44" filter="url(#${p}layer)"/>`;
  s += Array.from({ length: 50 }, () => `<circle cx="${f(r() * 200)}" cy="${f(r() * 280)}" r="${f(0.5 + r() * 1.2)}" fill="#fff" opacity="${f(0.4 + r() * 0.5)}"/>`).join('');
  return card(p, 171, s, { grain: 0.22 });
}


/* ═════════ 1. Le bonhomme de neige aux ballons ═════════ */
const BAL = ['#e63946', '#f4a261', '#2a9d8f', '#e9c46a', '#8e7dbe', '#ff70a6', '#4cc9f0'];
function balloonDefs(p) {
  return BAL.map((c, i) => `<radialGradient id="${p}bl${i}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="${lerpHex(c, '#ffffff', 0.55)}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${lerpHex(c, '#000000', 0.35)}"/></radialGradient>`).join('') +
    `<radialGradient id="${p}snowb" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e8f1f8"/><stop offset="1" stop-color="#b9cde0"/></radialGradient>`;
}
const balloon = (p, x, y, rr, ci) => `<g transform="translate(${f(x)} ${f(y)})"><ellipse rx="${rr}" ry="${f(rr * 1.18)}" fill="url(#${p}bl${ci})"/><path d="M-2.5 ${f(rr * 1.18)} L2.5 ${f(rr * 1.18)} L0 ${f(rr * 1.18 - 3)} Z" fill="${lerpHex(BAL[ci], '#000000', 0.3)}"/><ellipse cx="${f(-rr * 0.38)}" cy="${f(-rr * 0.45)}" rx="${f(rr * 0.18)}" ry="${f(rr * 0.3)}" fill="#fff" opacity=".55" transform="rotate(-25 ${f(-rr * 0.38)} ${f(-rr * 0.45)})"/></g>`;
/** Bonhomme de neige : (x, y) = bas de la boule du bas. melt de 0 à 1. hands en coordonnées de la carte. */
function snowman(p, x, y, k, melt, r) {
  const L = (lx, ly) => [x + lx * k, y + ly * k];
  const drips = (cy, rr, n, len) => Array.from({ length: n }, (_, i) => {
    const a = Math.PI * (0.18 + (0.64 * (i + 0.5)) / n) + bt(r, -0.08, 0.08);
    const dx = Math.cos(a) * rr, dy = cy + Math.sin(a) * rr - 2;
    const l = len * bt(r, 0.5, 1.2);
    return `<path d="M${f(dx - 4.5)} ${f(dy - 3)} C${f(dx - 4.8)} ${f(dy + l * 0.6)} ${f(dx - 3.2)} ${f(dy + l + 3)} ${f(dx)} ${f(dy + l + 3)} C${f(dx + 3.2)} ${f(dy + l + 3)} ${f(dx + 4.8)} ${f(dy + l * 0.6)} ${f(dx + 4.5)} ${f(dy - 3)} Z" fill="url(#${p}snowb)"/>`;
  }).join('');
  const sag = 1 - melt * 0.18;
  let s = `<g transform="translate(${f(x)} ${f(y)}) scale(${k})">`;
  s += drips(-26, 26, 3 + Math.round(melt * 4), 3 + melt * 9) + `<ellipse cy="-26" rx="${f(26 + melt * 2)}" ry="${f(26 * sag)}" fill="url(#${p}snowb)"/>`;
  s += drips(-64, 19, 1 + Math.round(melt * 2), 2 + melt * 5) + `<ellipse cy="-64" rx="19" ry="${f(19 * sag)}" fill="url(#${p}snowb)"/>`;
  s += [-70, -61, -52].map((yy) => `<circle cy="${yy}" r="2.4" fill="#2b2b33"/>`).join('');
  s += drips(-92, 13, Math.round(melt * 2), 2 + melt * 4) + `<ellipse cy="-92" rx="13" ry="${f(13 * (1 - melt * 0.1))}" fill="url(#${p}snowb)"/>`;
  // écharpe
  s += `<path d="M-14 -80 Q0 -74 14 -80 L15 -75 Q0 -69 -15 -75 Z" fill="#c1121f"/><path d="M8 -76 Q14 -66 10 -56 L16 -57 Q19 -66 13 -76 Z" fill="#a40e1a"/>`;
  // visage
  s += `<circle cx="-4.5" cy="-95" r="1.8" fill="#222"/><circle cx="4.5" cy="-95" r="1.8" fill="#222"/>`;
  s += [-6, -3, 0, 3, 6].map((xx) => `<circle cx="${xx}" cy="${f(-85.5 + Math.abs(xx) * -0.25 + (melt > 0.5 ? Math.abs(xx) * 0.5 : 0))}" r="1" fill="#333"/>`).join('');
  s += `<path d="M0 -92.5 Q9 ${f(-92 + melt * 6)} ${f(15 - melt * 3)} ${f(-90 + melt * 12)} L0 -89.5 Z" fill="#f08a24"/>`;
  s += `</g>`;
  return { svg: s, L };
}
function sticks(L, hands) {
  return hands.map(([hx, hy], i) => {
    const [sx, sy] = L(i ? 17 : -17, -66);
    const mx = (sx + hx) / 2 + (i ? 4 : -4), my = (sy + hy) / 2;
    return `<path d="M${f(sx)} ${f(sy)} Q${f(mx)} ${f(my)} ${f(hx)} ${f(hy)} M${f(hx)} ${f(hy)} l${i ? 4 : -4} -3 M${f(hx)} ${f(hy)} l${i ? 1 : -1} -5" stroke="#5b3a24" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  }).join('');
}
function bunch(p, hand, list) {
  const [hx, hy] = hand;
  let s = list.map(([bx, by, rr]) => `<path d="${smooth([[hx, hy], [f((hx + bx) / 2 + bt(rng(bx), -6, 6)), f((hy + by + rr * 1.2) / 2)], [bx, by + rr * 1.18]])}" stroke="#f3efe8" stroke-width=".7" fill="none" opacity=".9"/>`).join('');
  s += list.map(([bx, by, rr, ci]) => balloon(p, bx, by, rr, ci)).join('');
  return s;
}
function tinyVillage(r, y0, roof, wall) {
  let s = '';
  for (let i = 0; i < 6; i++) { const x = 10 + i * 32 + bt(r, -6, 6), w = bt(r, 12, 18), h = bt(r, 8, 12), y = y0 + bt(r, -3, 3); s += `<rect x="${f(x)}" y="${f(y - h)}" width="${f(w)}" height="${f(h)}" fill="${wall}"/><path d="M${f(x - 1.5)} ${f(y - h)} L${f(x + w / 2)} ${f(y - h - w * 0.6)} L${f(x + w + 1.5)} ${f(y - h)} Z" fill="${roof}"/><path d="M${f(x + 2)} ${f(y - h - w * 0.6)} h3 V${f(y - h - 2)}" stroke="${roof}"/><rect x="${f(x + w / 2 - 1.5)}" y="${f(y - h + 3)}" width="3" height="3" fill="#ffcf7a"/>`; }
  return s;
}

function S1(p) {
  const r = rng(201);
  let s = `<defs>${balloonDefs(p)}<linearGradient id="${p}sky" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#9fd3f0"/><stop offset=".6" stop-color="#cfe8f4"/><stop offset="1" stop-color="#ffe7a8"/></linearGradient>
  <radialGradient id="${p}sun"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#ffd86b" stop-opacity=".7"/><stop offset="1" stop-color="#ffd86b" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect width="200" height="280" fill="url(#${p}sky)"/><circle cx="160" cy="40" r="90" fill="url(#${p}sun)"/>`;
  s += `<g stroke="#fff1b8" stroke-width="2" opacity=".6" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `<path d="M${f(160 + Math.cos(a) * 34)} ${f(40 + Math.sin(a) * 34)} L${f(160 + Math.cos(a) * 46)} ${f(40 + Math.sin(a) * 46)}"/>`; }).join('')}</g>`;
  s += `<circle cx="160" cy="40" r="26" fill="#fff4cc" filter="url(#${p}glow)"/>`;
  s += `<g filter="url(#${p}b6)" fill="#fff">${[[30, 110, 30], [170, 150, 34], [60, 190, 40], [150, 210, 30]].map(([x, y, w]) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="9" opacity=".75"/>`).join('')}</g>`;
  // paysage d'hiver loin en dessous
  s += `<path d="M-10 290 L-10 246 Q50 232 100 244 Q150 254 210 238 L210 290 Z" fill="#eef4fa"/><path d="M-10 290 L-10 262 Q60 252 120 262 Q170 270 210 258 L210 290 Z" fill="#dfeaf3"/>`;
  s += tinyVillage(r, 252, '#7b4b5a', '#c9a98a');
  s += Array.from({ length: 10 }, () => { const x = bt(r, 0, 200), y = bt(r, 240, 262); return `<path d="M${f(x)} ${f(y - 9)} L${f(x - 3.5)} ${f(y)} H${f(x + 3.5)} Z" fill="#4f7a64"/>`; }).join('');
  s += `<g fill="#2e2a3a">${[[96, 262], [104, 263]].map(([x, y]) => `<circle cx="${x}" cy="${y - 6}" r="1.4"/><path d="M${x - 1.5} ${y - 4.5} h3 l.5 4.5 h-4 Z"/>`).join('')}<path d="M105 257.5 l3 -4" stroke="#2e2a3a" stroke-width=".8"/></g>`;
  // gouttes qui tombent
  s += Array.from({ length: 9 }, (_, i) => { const x = 80 + bt(r, -14, 14), y = 216 + i * 4.5 + bt(r, 0, 4); return `<path d="M${f(x)} ${f(y - 3)} Q${f(x - 1.6)} ${f(y + 1)} ${f(x)} ${f(y + 2)} Q${f(x + 1.6)} ${f(y + 1)} ${f(x)} ${f(y - 3)} Z" fill="#a9d6f5" opacity="${f(0.9 - i * 0.07)}"/>`; }).join('');
  const sm = snowman(p, 82, 210, 0.92, 0.38, r);
  const hands = [sm.L(-40, -114), sm.L(36, -120)];
  s += `<g filter="url(#${p}paint)">` + bunch(p, hands[0], [[30, 60, 13, 0], [52, 42, 12, 3], [24, 92, 11, 2]]) + bunch(p, hands[1], [[120, 50, 14, 4], [146, 82, 12, 1], [104, 30, 11, 5]]);
  s += sm.svg + sticks(sm.L, hands);
  // chapeau
  const [hx, hy] = sm.L(2, -104);
  s += `<g transform="translate(${f(hx)} ${f(hy)}) rotate(-14) scale(.92)"><rect x="-13" y="-2" width="26" height="4" rx="1" fill="#1d1d24"/><rect x="-8.5" y="-20" width="17" height="19" fill="#26262e"/><rect x="-8.5" y="-6" width="17" height="3.5" fill="#c1121f"/></g>`;
  s += `</g>`;
  s += `<g stroke="#3a3a48" stroke-width=".9" fill="none" opacity=".7">${[[176, 112], [184, 104]].map(([x, y]) => `<path d="M${x - 3} ${y} q1.5 -1.5 3 0 q1.5 -1.5 3 0"/>`).join('')}</g>`;
  return card(p, 201, s, { grain: 0.16 });
}

function S2(p) {
  const r = rng(211);
  let s = `<defs>${balloonDefs(p)}<linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1d4e"/><stop offset=".45" stop-color="#b44b6e"/><stop offset=".75" stop-color="#f08a5d"/><stop offset="1" stop-color="#ffc98a"/></linearGradient>
  <radialGradient id="${p}sun"><stop offset="0" stop-color="#fff0c0"/><stop offset=".4" stop-color="#ffb14e" stop-opacity=".8"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect width="200" height="280" fill="url(#${p}sky)"/>${stars(r, 20, 50)}<circle cx="104" cy="44" r="110" fill="url(#${p}sun)"/><circle cx="104" cy="44" r="40" fill="#fff0c4" filter="url(#${p}glow)"/>`;
  s += `<g filter="url(#${p}b6)" fill="#ffd2b8">${[[20, 160, 40], [180, 140, 40], [110, 200, 50]].map(([x, y, w]) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="8" opacity=".45"/>`).join('')}</g>`;
  // sol enneigé tout en bas avec deux petits bonshommes qui regardent en l'air
  s += `<path d="M-10 290 L-10 252 Q70 238 120 250 Q170 260 210 246 L210 290 Z" fill="#f1dfe6"/>`;
  s += tinyVillage(r, 258, '#5b3550', '#b98a8a');
  s += [[36, 266, 0.22], [52, 268, 0.18]].map(([x, y, k]) => snowman(p, x, y, k, 0, rng(1)).svg).join('');
  s += `<ellipse cx="96" cy="266" rx="16" ry="3" fill="#9ec9e6" opacity=".8"/>`;
  // pluie de gouttes jusqu'à la flaque
  s += Array.from({ length: 16 }, (_, i) => { const x = 96 + bt(r, -18, 18), y = 150 + i * 7 + bt(r, 0, 5); return `<path d="M${f(x)} ${f(y - 3.5)} Q${f(x - 1.8)} ${f(y + 1)} ${f(x)} ${f(y + 2.4)} Q${f(x + 1.8)} ${f(y + 1)} ${f(x)} ${f(y - 3.5)} Z" fill="#bfe2f7" opacity="${f(0.95 - i * 0.04)}"/>`; }).join('');
  // chapeau qui tombe
  s += `<g transform="translate(150 196) rotate(40)"><rect x="-11" y="-2" width="22" height="3.5" rx="1" fill="#1d1d24"/><rect x="-7" y="-17" width="14" height="16" fill="#26262e"/><rect x="-7" y="-5" width="14" height="3" fill="#c1121f"/></g>`;
  const sm = snowman(p, 98, 150, 0.8, 0.78, r);
  const hands = [sm.L(-42, -110), sm.L(38, -116)];
  s += `<g filter="url(#${p}paint)">` + bunch(p, hands[0], [[38, 36, 11, 6], [58, 22, 10, 0], [30, 62, 10, 3]]) + bunch(p, hands[1], [[150, 30, 11, 2], [166, 58, 10, 4], [136, 14, 9, 5]]);
  s += sm.svg + sticks(sm.L, hands) + `</g>`;
  s += `<path d="M128 100 q6 6 3 12 M66 104 q-6 6 -3 12" stroke="#fff4d8" stroke-width="1.2" fill="none" opacity=".7"/>`;
  return card(p, 211, s, { grain: 0.18 });
}

/* ═════════ 2. Les pièces de puzzle ═════════ */
const TAB = [[0, 0], [0.36, 0], ['C', 0.4, 0, 0.42, -0.04, 0.39, -0.09], ['C', 0.35, -0.16, 0.4, -0.24, 0.5, -0.24], ['C', 0.6, -0.24, 0.65, -0.16, 0.61, -0.09], ['C', 0.58, -0.04, 0.6, 0, 0.64, 0], [1, 0]];
function piecePath(s, sides) {
  // sides : [haut, droite, bas, gauche], 1 = tenon, -1 = mortaise, 0 = bord plat. Pièce centrée sur 0.
  const h = s / 2;
  const edges = [[[-h, -h], [h, -h], [0, -1]], [[h, -h], [h, h], [1, 0]], [[h, h], [-h, h], [0, 1]], [[-h, h], [-h, -h], [-1, 0]]];
  let d = `M${-h} ${-h}`;
  edges.forEach(([P, Q, n], e) => {
    const sg = sides[e];
    const pt = (u, v) => { const x = P[0] + u * (Q[0] - P[0]) + -v * sg * n[0] * s; const y = P[1] + u * (Q[1] - P[1]) + -v * sg * n[1] * s; return `${f(x)} ${f(y)}`; };
    if (!sg) { d += ` L${f(Q[0])} ${f(Q[1])}`; return; }
    for (const seg of TAB.slice(1)) {
      if (seg[0] === 'C') d += ` C${pt(seg[1], seg[2])} ${pt(seg[3], seg[4])} ${pt(seg[5], seg[6])}`;
      else d += ` L${pt(seg[0], seg[1])}`;
    }
  });
  return d + ' Z';
}
const SCENES = {
  cartes: (p) => `<rect x="-60" y="-60" width="120" height="120" fill="#1f6f4a"/><circle r="50" fill="#2a8a5c" opacity=".5"/>
    ${[-22, 0, 22].map((a, i) => `<g transform="rotate(${a} 0 26)"><rect x="-12" y="-22" width="24" height="34" rx="2.5" fill="#fbf8f1"/><text x="-8" y="-12" font-size="8" font-family="Georgia,serif" font-weight="700" fill="${i === 1 ? '#c1121f' : '#111'}">${['A', 'R', 'D'][i]}</text><text x="0" y="3" text-anchor="middle" font-size="13" fill="${i === 1 ? '#c1121f' : '#111'}">${['♠', '♥', '♣'][i]}</text></g>`).join('')}
    <g transform="translate(-20 24)"><ellipse rx="9" ry="3.5" cy="3" fill="#7a1a1a"/><ellipse rx="9" ry="3.5" fill="#c1121f"/><ellipse rx="9" ry="3.5" fill="none" stroke="#fff" stroke-dasharray="2 2"/></g><g transform="translate(22 28)"><ellipse rx="8" ry="3" cy="3" fill="#123a66"/><ellipse rx="8" ry="3" fill="#1f5fa8"/><ellipse rx="8" ry="3" fill="none" stroke="#fff" stroke-dasharray="2 2"/></g>`,
  foot: (p) => `${Array.from({ length: 8 }, (_, i) => `<rect x="${-60 + i * 15}" y="-60" width="15" height="120" fill="${i % 2 ? '#4f9d3a' : '#5fae47'}"/>`).join('')}<path d="M-60 -20 Q0 0 60 -20" stroke="#fff" stroke-width="2" fill="none" opacity=".9"/>
    <g stroke="#fff" stroke-width=".7" opacity=".8">${Array.from({ length: 6 }, (_, i) => `<path d="M${-40 + i * 6} -60 V-34 M-60 ${-58 + i * 5} H-10"/>`).join('')}</g><path d="M-44 -60 V-30 H-8 V-60" stroke="#fff" stroke-width="2.5" fill="none"/>
    <ellipse cx="6" cy="20" rx="13" ry="3.5" fill="#2e5e22" opacity=".6"/><g transform="translate(4 8)"><circle r="13" fill="#fbfbf7"/><polygon points="${poly5(0, 0, 4.5)}" fill="#1c1c22"/>${[0, 1, 2, 3, 4].map((i) => { const a = (-54 + i * 72) * Math.PI / 180; return `<polygon points="${poly5(Math.cos(a) * 10.5, Math.sin(a) * 10.5, 3)}" fill="#1c1c22"/>`; }).join('')}</g>`,
  petanque: (p) => `<rect x="-60" y="-60" width="120" height="120" fill="#d9c39c"/>${Array.from({ length: 140 }, (_, i) => { const rr = rng(i + 5); return `<circle cx="${f(rr() * 120 - 60)}" cy="${f(rr() * 120 - 60)}" r="${f(0.5 + rr() * 1.4)}" fill="${['#b9a07a', '#efe0c2', '#a68d68'][i % 3]}"/>`; }).join('')}
    <radialGradient id="${p}steel" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#c9cfd6"/><stop offset="1" stop-color="#5d6570"/></radialGradient>
    ${[[-14, -6, 12], [14, 10, 12], [-8, 24, 12]].map(([x, y, rr]) => `<ellipse cx="${x + 4}" cy="${y + rr - 1}" rx="${rr}" ry="3.5" fill="#6b5a40" opacity=".45"/><circle cx="${x}" cy="${y}" r="${rr}" fill="url(#${p}steel)"/><path d="M${x - rr + 2} ${y - 3} Q${x} ${y + 2} ${x + rr - 2} ${y - 3} M${x - rr + 2} ${y + 3} Q${x} ${y + 8} ${x + rr - 2} ${y + 3}" stroke="#5d6570" stroke-width=".8" fill="none"/>`).join('')}
    <circle cx="20" cy="-16" r="4.5" fill="#e09a3e"/><circle cx="19" cy="-17.5" r="1.5" fill="#f6c47e"/>`,
  tennis: (p) => `<rect x="-60" y="-60" width="120" height="120" fill="#c8643c"/><path d="M-60 30 H60 M-20 -60 V30" stroke="#f6efe6" stroke-width="2.5"/>
    <g transform="rotate(-30)"><ellipse cy="-12" rx="17" ry="22" fill="#f6efe6" fill-opacity=".2" stroke="#1d3557" stroke-width="4"/>${[-10, -5, 0, 5, 10].map((x) => `<path d="M${x} ${f(-12 - 22 * Math.sqrt(1 - (x / 17) ** 2))} V${f(-12 + 22 * Math.sqrt(1 - (x / 17) ** 2))}" stroke="#eee" stroke-width=".6"/>`).join('')}${[-26, -19, -12, -5, 2].map((y) => `<path d="M${f(-17 * Math.sqrt(1 - ((y + 12) / 22) ** 2))} ${y} H${f(17 * Math.sqrt(1 - ((y + 12) / 22) ** 2))}" stroke="#eee" stroke-width=".6"/>`).join('')}<rect x="-3.5" y="10" width="7" height="28" rx="2.5" fill="#1d3557"/><rect x="-3.5" y="24" width="7" height="14" rx="2" fill="#f6efe6"/></g>
    <ellipse cx="24" cy="30" rx="8" ry="2.5" fill="#7a3a22" opacity=".5"/><circle cx="22" cy="22" r="8" fill="#d8f04a"/><path d="M15 18 Q22 22 15 27 M29 17 Q22 22 29 27" stroke="#fff" stroke-width="1.3" fill="none"/>`,
  biere: (p, q = p) => `${Array.from({ length: 6 }, (_, i) => `<rect x="-60" y="${-60 + i * 20}" width="120" height="20" fill="${i % 2 ? '#6b3f22' : '#7a4a28'}"/><path d="M-60 ${-60 + i * 20} H60" stroke="#4a2a14" stroke-width=".8"/>`).join('')}<circle cx="-30" cy="-30" r="30" fill="#ffcf7a" opacity=".25" filter="url(#${q}b6)"/>
    <linearGradient id="${p}beer" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c77d12"/><stop offset=".45" stop-color="#f6b93b"/><stop offset="1" stop-color="#b86b0e"/></linearGradient>
    <ellipse cx="0" cy="32" rx="22" ry="4" fill="#2a160a" opacity=".5"/><path d="M16 -10 Q32 -10 31 6 Q30 20 16 20" stroke="#e8e2d2" stroke-width="5" fill="none" opacity=".85"/>
    <rect x="-18" y="-16" width="34" height="48" rx="3" fill="url(#${p}beer)"/><rect x="-18" y="-16" width="34" height="48" rx="3" fill="none" stroke="#f4efe2" stroke-width="2" opacity=".8"/>
    ${Array.from({ length: 10 }, (_, i) => { const rr = rng(i + 50); return `<circle cx="${f(-12 + rr() * 22)}" cy="${f(-6 + rr() * 34)}" r="${f(0.6 + rr())}" fill="#fff3c4" opacity=".8"/>`; }).join('')}
    <path d="M-20 -14 Q-22 -26 -12 -26 Q-8 -34 0 -28 Q8 -34 14 -26 Q22 -26 18 -14 Z" fill="#fbf6ea"/><path d="M-19 -14 Q-20 -6 -16 -4 Q-14 -10 -12 -14 Z" fill="#fbf6ea"/>`,
  manette: (p, q = p) => `<rect x="-60" y="-60" width="120" height="120" fill="#2a1650"/><circle r="44" fill="#7b2cbf" opacity=".45" filter="url(#${q}b6)"/>${Array.from({ length: 18 }, (_, i) => { const rr = rng(i + 90); return `<rect x="${f(rr() * 110 - 55)}" y="${f(rr() * 110 - 55)}" width="2" height="2" fill="${['#4cc9f0', '#f72585', '#ffd60a'][i % 3]}"/>`; }).join('')}
    <g transform="translate(0 6) scale(.78)"><path d="M-42 0 Q-44 -18 -25 -18 H25 Q44 -18 42 0 L38 18 Q33 30 22 22 L14 12 H-14 L-22 22 Q-33 30 -38 18 Z" fill="#e9e6f2"/><path d="M-42 0 Q-44 -18 -25 -18 H25 Q44 -18 42 0" fill="none" stroke="#fff" stroke-width="1.5"/>
    <path d="M-26 -9 h6 v6 h6 v6 h-6 v6 h-6 v-6 h-6 v-6 h6 Z" fill="#3a3550"/>${[[21, -8, '#e63946'], [29, 0, '#2a9df4'], [13, 0, '#2bb24c'], [21, 8, '#ffd23f']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.8" fill="${c}"/>`).join('')}<circle cx="-8" cy="8" r="5" fill="#3a3550"/><circle cx="8" cy="8" r="5" fill="#3a3550"/></g>`,
};
function poly5(cx, cy, rr) { return Array.from({ length: 5 }, (_, i) => { const a = (-90 + i * 72) * Math.PI / 180; return `${f(cx + Math.cos(a) * rr)},${f(cy + Math.sin(a) * rr)}`; }).join(' '); }
function piece(p, id, scene, x, y, rot, size, sides, lift = 0) {
  const d = piecePath(size, sides);
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><clipPath id="${p}pc${id}"><path d="${d}"/></clipPath>
    <path d="${d}" fill="#000" opacity="${0.28 + lift * 0.1}" transform="translate(${2 + lift * 3} ${3 + lift * 5})" filter="url(#${p}b2)"/>
    <g clip-path="url(#${p}pc${id})"><g filter="url(#${p}paint)" transform="scale(${f(size / 64)})">${SCENES[scene](p + id, p)}</g>
    <path d="${d}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2" transform="translate(-.8 -.8)"/><path d="${d}" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2" transform="translate(.8 .8)"/></g>
    <path d="${d}" fill="none" stroke="#000" stroke-opacity=".3" stroke-width=".6"/></g>`;
}
const ORDER = ['cartes', 'foot', 'petanque', 'tennis', 'biere', 'manette'];
function P1(p) {
  let s = `<rect width="200" height="280" fill="#e7dfcf"/>`;
  s += `<g opacity=".35" stroke="#c9bda6" stroke-width=".6">${Array.from({ length: 40 }, (_, i) => `<path d="M0 ${i * 7} H200"/>`).join('')}</g>`;
  const pos = [[58, 52, -12, [0, 1, -1, 0]], [146, 66, 16, [1, 0, 1, -1]], [62, 140, 8, [-1, 1, 1, 0]], [142, 154, -20, [1, -1, 0, 1]], [56, 226, 22, [-1, 0, 1, 1]], [140, 232, -6, [0, 1, -1, -1]]];
  s += pos.map(([x, y, a, sides], i) => piece(p, i, ORDER[i], x, y, a, 56, sides, i === 3 ? 1 : 0)).join('');
  return card(p, 301, s, { paper: true, grain: 0.22 });
}
function P2(p) {
  let s = `<defs><radialGradient id="${p}bg" cx="50%" cy="35%" r="80%"><stop offset="0" stop-color="#4a4d55"/><stop offset="1" stop-color="#1f2126"/></radialGradient></defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  // puzzle 2 × 3 démonté : les tenons se correspondent
  const H = [[1, -1], [-1, 1], [1, -1]]; // bord droit de la colonne 0, rangée r (seul H[r][0] sert)
  const V = [[1, -1], [-1, 1]]; // bord bas de la rangée r, colonne c
  const sz = 56;
  let k = 0;
  for (let row = 0; row < 3; row++) for (let col = 0; col < 2; col++) {
    const sides = [row ? -V[row - 1][col] : 0, col ? 0 : H[row][0], row < 2 ? V[row][col] : 0, col ? -H[row][0] : 0];
    const x = 58 + col * 84 + [-4, 6, -2, 4, 2, -6][k], y = 52 + row * 88 + [4, -6, 6, -2, -4, 6][k], a = [-8, 10, 6, -12, -5, 9][k];
    s += piece(p, k, ORDER[k], x, y, a, sz, sides, k === 4 ? 1 : 0);
    k++;
  }
  return card(p, 311, s, { grain: 0.18 });
}

/* ═════════ 3. Le visage-horloge qui vieillit ═════════ */
function face(t) {
  const skin = lerpHex('#f1c7a6', '#e2c3b3', t), shade = lerpHex('#d99f7f', '#c9a495', t);
  const hair = t < 0.55 ? lerpHex('#3a2416', '#8d8781', t / 0.55) : lerpHex('#8d8781', '#f2f0ec', (t - 0.55) / 0.45);
  const brow = t < 0.6 ? lerpHex('#2e1c10', '#8d8781', t / 0.6) : lerpHex('#8d8781', '#e6e2dc', (t - 0.6) / 0.4);
  const lip = lerpHex('#cf6b66', '#b99490', t), iris = lerpHex('#5b3a24', '#7d8894', t);
  const W = (th, d, w = 1.3) => { const o = clamp((t - th) / 0.25) * 0.85; return o > 0.02 ? `<path d="${d}" stroke="#93604a" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${f(o)}"/>` : ''; };
  const hv = 1 - t * 0.12, hl = t * 16;
  let s = '';
  s += `<ellipse cx="100" cy="${f(118 + t * 4)}" rx="${f(98 * hv)}" ry="${f(104 * hv)}" fill="${hair}"/>`;
  s += `<path d="M66 214 L64 290 H136 L134 214 Z" fill="${shade}"/><path d="M-10 290 Q10 252 66 250 Q100 262 134 250 Q190 252 210 290 Z" fill="${lerpHex('#2f4b7c', '#5a4a6a', t)}"/>`;
  s += `<ellipse cx="25" cy="150" rx="11" ry="19" fill="${skin}"/><ellipse cx="175" cy="150" rx="11" ry="19" fill="${skin}"/><path d="M22 140 Q28 150 24 160 M178 140 Q172 150 176 160" stroke="${shade}" stroke-width="1.5" fill="none"/>`;
  s += `<path d="M28 140 Q28 52 100 50 Q172 52 172 140 Q172 ${f(204 + t * 8)} ${f(140 + t * 4)} ${f(228 + t * 4)} Q100 ${f(252 + t * 4)} ${f(60 - t * 4)} ${f(228 + t * 4)} Q28 ${f(204 + t * 8)} 28 140 Z" fill="${skin}"/>`;
  s += `<ellipse cx="58" cy="182" rx="14" ry="9" fill="#f08f7e" opacity="${f(0.35 * (1 - t))}"/><ellipse cx="142" cy="182" rx="14" ry="9" fill="#f08f7e" opacity="${f(0.35 * (1 - t))}"/>`;
  // mèche / ligne des cheveux qui recule
  s += `<path d="M26 ${f(132 - hl * 0.4)} Q24 44 100 ${f(40 - hl * 0.3)} Q176 44 174 ${f(132 - hl * 0.4)} Q166 ${f(86 - hl)} 136 ${f(78 - hl)} Q112 ${f(90 - hl * 1.2)} 84 ${f(78 - hl)} Q46 ${f(84 - hl)} 26 ${f(132 - hl * 0.4)} Z" fill="${hair}"/>`;
  // yeux
  [70, 130].forEach((ex, i) => {
    const sgn = i ? 1 : -1;
    s += `<path d="M${ex - 16} 140 Q${ex} 128 ${ex + 16} 140 Q${ex} 148 ${ex - 16} 140 Z" fill="#fbf6f0"/><circle cx="${ex}" cy="139" r="6.5" fill="${iris}"/><circle cx="${ex}" cy="139" r="3" fill="#161010"/><circle cx="${ex - 2}" cy="137" r="1.3" fill="#fff"/>`;
    s += `<path d="M${ex - 17} ${f(139 - t * 2)} Q${ex} ${f(126 + t * 9)} ${ex + 17} ${f(139 - t * 2)} Q${ex} ${f(124 + t * 4)} ${ex - 17} ${f(139 - t * 2)} Z" fill="${skin}"/>`;
    s += `<path d="M${ex - 16} 140 Q${ex} ${f(128 + t * 6)} ${ex + 16} 140" stroke="#3a2418" stroke-width="1.6" fill="none"/>`;
    s += `<path d="M${ex - 18} ${f(118 + t * 3)} Q${ex} ${f(110 + t * 4)} ${ex + 18} ${f(118 + t * 6 * (i ? 1 : -0.2))}" stroke="${brow}" stroke-width="${f(4.5 - t * 1.8)}" fill="none" stroke-linecap="round"/>`;
    s += W(0.25, `M${ex - 13} 150 Q${ex} 157 ${ex + 13} 150`) + W(0.55, `M${ex - 12} 155 Q${ex} 163 ${ex + 12} 155`, 1);
    const cx0 = ex + sgn * 18;
    s += W(0.3, `M${cx0} 138 l${sgn * 9} -5 M${cx0} 141 l${sgn * 10} 0 M${cx0} 144 l${sgn * 9} 5`, 1);
    s += W(0.7, `M${cx0 - sgn * 2} 147 l${sgn * 8} 9`, 1);
  });
  // nez
  s += `<path d="M96 142 Q93 166 85 176 Q90 184 100 182 Q110 184 115 176 Q107 166 104 142" stroke="${shade}" stroke-width="1.8" fill="none"/><ellipse cx="93" cy="179" rx="3" ry="1.8" fill="#8a5a46" opacity=".6"/><ellipse cx="107" cy="179" rx="3" ry="1.8" fill="#8a5a46" opacity=".6"/>`;
  // bouche
  s += `<path d="M78 206 Q90 ${f(198 + t * 4)} 100 ${f(202 + t * 2)} Q110 ${f(198 + t * 4)} 122 206 Q100 209 78 206 Z" fill="${lip}"/><path d="M78 206 Q100 ${f(221 - t * 9)} 122 206 Q100 210 78 206 Z" fill="${lerpHex(lip, '#ffffff', 0.12)}"/><path d="M78 206 Q100 209 122 206" stroke="#7a3a36" stroke-width="1" fill="none"/>`;
  // rides
  s += W(0.35, 'M58 92 Q80 86 100 91 Q120 86 142 92') + W(0.45, 'M62 101 Q82 95 100 100 Q118 95 138 101') + W(0.6, 'M66 82 Q84 77 100 81 Q116 77 134 82', 1);
  s += W(0.5, 'M95 112 l-1 12 M105 112 l1 12', 1.1);
  s += W(0.15, 'M84 172 Q72 188 76 210', 1.4) + W(0.15, 'M116 172 Q128 188 124 210', 1.4);
  s += W(0.55, 'M78 210 Q74 222 72 234 M122 210 Q126 222 128 234', 1.2);
  s += W(0.7, 'M90 197 l1 4 M96 196 l.5 4 M104 196 l-.5 4 M110 197 l-1 4', 0.8);
  s += W(0.6, `M44 ${f(210 + t * 6)} Q52 ${f(228 + t * 6)} 66 ${f(236 + t * 4)} M156 ${f(210 + t * 6)} Q148 ${f(228 + t * 6)} 134 ${f(236 + t * 4)}`, 1.3);
  s += W(0.75, 'M46 166 Q52 180 50 194 M154 166 Q148 180 150 194', 1);
  s += W(0.45, 'M70 262 Q100 270 130 262 M74 272 Q100 280 126 272', 1);
  const sp = clamp((t - 0.62) / 0.3) * 0.5;
  if (sp > 0) s += [[56, 96, 2.6], [140, 104, 2], [150, 170, 3], [48, 160, 2.2], [120, 72, 1.8], [80, 70, 2.4]].map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="#a8744f" opacity="${f(sp)}"/>`).join('');
  return s;
}
const CX = 100, CY = 154;
const wedge = (a0, a1) => { const P = (a) => `${f(CX + Math.sin((a * Math.PI) / 180) * 400)} ${f(CY - Math.cos((a * Math.PI) / 180) * 400)}`; return `M${CX} ${CY} L${P(a0)} L${P(a1)} Z`; };
function clockFace(p, N, seam) {
  let s = '';
  for (let i = 0; i < N; i++) {
    const a0 = (i * 360) / N, a1 = ((i + 1) * 360) / N;
    s += `<clipPath id="${p}w${i}"><path d="${wedge(a0 - 0.4, a1 + (N > 12 ? 3 : 0.4))}"/></clipPath><g clip-path="url(#${p}w${i})"><g opacity=".999">${face((i + 0.5) / N)}</g></g>`;
  }
  if (seam) s += Array.from({ length: N }, (_, i) => { const a = (i * 360 / N) * Math.PI / 180; return `<path d="M${CX} ${CY} L${f(CX + Math.sin(a) * 400)} ${f(CY - Math.cos(a) * 400)}" stroke="#fff6e0" stroke-width=".6" opacity=".35"/>`; }).join('');
  return s;
}
function hands(p, h, m, col, w = 1) {
  const ah = ((h % 12) + m / 60) * 30, am = m * 6;
  return `<g filter="url(#${p}hd)"><g transform="rotate(${f(ah)} ${CX} ${CY})"><path d="M${CX - 4 * w} ${CY + 12} L${CX} ${CY - 62} L${CX + 4 * w} ${CY + 12} Z" fill="${col}"/></g>
    <g transform="rotate(${f(am)} ${CX} ${CY})"><path d="M${CX - 2.6 * w} ${CY + 16} L${CX} ${CY - 104} L${CX + 2.6 * w} ${CY + 16} Z" fill="${col}"/></g><circle cx="${CX}" cy="${CY}" r="${5 * w}" fill="${col}"/><circle cx="${CX}" cy="${CY}" r="${2 * w}" fill="#1a1a1a"/></g>`;
}
const nums = (col, size, font, stroke) => [['12', 100, 34], ['3', 186, 166], ['6', 100, 272], ['9', 14, 166]].map(([n, x, y]) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-family="${font}" font-weight="700" fill="${col}" stroke="${stroke}" stroke-width="2.5" paint-order="stroke">${n}</text>`).join('');
const HD = (p) => `<filter id="${p}hd" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="1.5" dy="2.5" stdDeviation="1.5" flood-color="#000" flood-opacity=".5"/></filter>`;
function F1(p) {
  let s = `<defs>${HD(p)}</defs><rect width="200" height="280" fill="#2b2436"/>` + clockFace(p, 12, true);
  s += `<g stroke="#f6e7c1" stroke-linecap="round">${Array.from({ length: 60 }, (_, i) => { const a = i * 6 * Math.PI / 180, R1 = i % 5 ? 120 : 112; return `<path d="M${f(CX + Math.sin(a) * R1)} ${f(CY - Math.cos(a) * R1 * 1.25)} L${f(CX + Math.sin(a) * 128)} ${f(CY - Math.cos(a) * 128 * 1.25)}" stroke-width="${i % 5 ? 0.8 : 2}" opacity=".8"/>`; }).join('')}</g>`;
  s += nums('#f6e7c1', 30, 'Georgia,serif', '#3a2a1a') + hands(p, 4, 40, '#d4a84b', 1.1);
  return card(p, 401, s, { grain: 0.16 });
}
function F2(p) {
  let s = `<defs>${HD(p)}<radialGradient id="${p}bg"><stop offset="0" stop-color="#5a4a6e"/><stop offset="1" stop-color="#1c1828"/></radialGradient></defs><rect width="200" height="280" fill="url(#${p}bg)"/>`;
  s += `${clockFace(p, 72, false)}`;
  s += nums('#fffaf0', 26, "'Palatino Linotype',Palatino,Georgia,serif", '#00000055') + hands(p, 10, 10, '#1d1a22', 0.8);
  return card(p, 411, s, { grain: 0.2 });
}
function F3(p) {
  const r = rng(421);
  let s = `<defs>${HD(p)}<clipPath id="${p}oval"><ellipse cx="100" cy="148" rx="88" ry="122"/></clipPath></defs><rect width="200" height="280" fill="#141026"/>${stars(r, 60, 280, '#fff6dd')}`;
  s += `<g clip-path="url(#${p}oval)"><g filter="url(#${p}paint)">${clockFace(p, 72, false)}</g></g>`;
  s += `<ellipse cx="100" cy="148" rx="90" ry="124" fill="none" stroke="#d4a84b" stroke-width="5"/><ellipse cx="100" cy="148" rx="95" ry="129" fill="none" stroke="#d4a84b" stroke-width="1" opacity=".7"/>`;
  s += `<g fill="#d4a84b">${Array.from({ length: 12 }, (_, i) => { const a = i * 30 * Math.PI / 180; return i % 3 ? `<circle cx="${f(100 + Math.sin(a) * 90)}" cy="${f(148 - Math.cos(a) * 124)}" r="2.6"/>` : ''; }).join('')}</g>`;
  s += [['12', 100, 32], ['3', 186, 158], ['6', 100, 280], ['9', 14, 158]].map(([n, x, y]) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="22" font-family="Georgia,serif" font-weight="700" fill="#f3d28a" stroke="#141026" stroke-width="3" paint-order="stroke">${n}</text>`).join('');
  s += hands(p, 7, 20, '#f3d28a', 0.9);
  return card(p, 421, s, { grain: 0.18 });
}


export const SIGNATURE = { A1, A2, B1, B2, C1, C2, D1, D2, AW, AS, BW, BS, CW, CS, DW, DS, balloonDefs, S1, S2, P1, P2, F1, F2, F3 };
