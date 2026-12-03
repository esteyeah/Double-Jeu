'use client';

import { cardArt } from '../cards';

/** Petit générateur pseudo-aléatoire stable (décor d'étoiles, etc.). */
const r = (n: number, k: number) => {
  const x = Math.sin(n * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function Scene({ id, scene, c }: { id: number; scene: string; c: [string, string, string] }) {
  const [dark, mid, light] = c;
  switch (scene) {
    case 'lune':
      return (
        <g>
          <circle cx="140" cy="72" r="30" fill={light} opacity=".9" />
          <circle cx="152" cy="64" r="27" fill={mid} />
          {Array.from({ length: 9 }, (_, k) => (
            <circle key={k} cx={15 + r(id, k) * 170} cy={10 + r(id, k + 20) * 110} r={0.8 + r(id, k + 40) * 1.6} fill={light} opacity=".7" />
          ))}
        </g>
      );
    case 'aube':
      return (
        <g>
          <circle cx="100" cy="250" r="78" fill={light} opacity=".55" />
          {Array.from({ length: 9 }, (_, k) => {
            const a = Math.PI + (k + 0.5) * (Math.PI / 9);
            return <line key={k} x1={100 + Math.cos(a) * 92} y1={250 + Math.sin(a) * 92} x2={100 + Math.cos(a) * 130} y2={250 + Math.sin(a) * 130} stroke={light} strokeWidth="4" strokeLinecap="round" opacity=".45" />;
          })}
        </g>
      );
    case 'mer':
      return (
        <g fill="none" strokeWidth="6" strokeLinecap="round">
          {[200, 224, 248].map((y, k) => (
            <path key={y} d={`M-10 ${y} q 25 -16 50 0 t 50 0 t 50 0 t 50 0 t 50 0`} stroke={k === 1 ? light : dark} opacity={k === 1 ? 0.6 : 0.5} />
          ))}
        </g>
      );
    case 'collines':
      return (
        <g>
          <ellipse cx="50" cy="270" rx="110" ry="70" fill={dark} opacity=".55" />
          <ellipse cx="170" cy="280" rx="100" ry="60" fill={dark} opacity=".8" />
        </g>
      );
    case 'escalier':
      return (
        <g fill={light} opacity=".35">
          {Array.from({ length: 6 }, (_, k) => (
            <rect key={k} x={20 + k * 28} y={250 - k * 26} width="40" height={30 + k * 26} rx="2" />
          ))}
        </g>
      );
    case 'porte':
      return (
        <g>
          <path d="M70 250 V120 a30 30 0 0 1 60 0 V250 Z" fill={light} opacity=".55" />
          <path d="M78 250 V124 a22 22 0 0 1 44 0 V250 Z" fill={dark} opacity=".6" />
        </g>
      );
    case 'spirale': {
      let d = 'M100 140';
      for (let k = 0; k < 60; k++) {
        const a = k * 0.35;
        d += ` L${100 + Math.cos(a) * k * 1.6} ${140 + Math.sin(a) * k * 1.6}`;
      }
      return <path d={d} fill="none" stroke={light} strokeWidth="3" opacity=".4" />;
    }
    case 'etoiles':
      return (
        <g fill={light}>
          {Array.from({ length: 26 }, (_, k) => (
            <circle key={k} cx={r(id, k) * 200} cy={r(id, k + 50) * 280} r={0.8 + r(id, k + 90) * 2.2} opacity={0.4 + r(id, k + 7) * 0.6} />
          ))}
        </g>
      );
    case 'nuages':
      return (
        <g fill={light} opacity=".35">
          {[
            [50, 70],
            [150, 110],
            [70, 220],
          ].map(([x, y], k) => (
            <g key={k}>
              <circle cx={x} cy={y} r="18" />
              <circle cx={x! + 18} cy={y! - 8} r="22" />
              <circle cx={x! + 38} cy={y} r="16" />
            </g>
          ))}
        </g>
      );
    case 'ile':
      return (
        <g>
          <ellipse cx="100" cy="246" rx="70" ry="16" fill={dark} opacity=".7" />
          <path d="M-10 262 q 30 -10 60 0 t 60 0 t 60 0 t 60 0" stroke={light} strokeWidth="4" fill="none" opacity=".5" />
        </g>
      );
    case 'tour':
      return (
        <g fill={dark} opacity=".65">
          <rect x="150" y="70" width="30" height="210" />
          <path d="M145 72 L165 36 L185 72 Z" />
          <rect x="160" y="100" width="10" height="16" fill={light} opacity=".8" />
        </g>
      );
    default:
      return <rect x="12" y="12" width="176" height="256" rx="10" fill="none" stroke={light} strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" opacity=".6" />;
  }
}

/** Une carte « rêve » dessinée à partir de son numéro. */
export function DreamCard({ id, label }: { id: number; label?: string }) {
  const a = cardArt(id);
  const [dark, mid] = a.colors;
  const big = a.big === 'subject' ? a.subject : a.object;
  const small = a.big === 'subject' ? a.object : a.subject;
  const g = `fs-g${a.id}`;
  return (
    <svg viewBox="0 0 200 280" className="fs-dream" role="img" aria-label={label ?? `Image ${a.id + 1}`}>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={dark} />
          <stop offset="1" stopColor={mid} />
        </linearGradient>
      </defs>
      <rect width="200" height="280" fill={`url(#${g})`} />
      <Scene id={a.id} scene={a.scene} c={a.colors} />
      <text x="100" y="185" fontSize="88" textAnchor="middle" transform={a.flip ? 'translate(200 0) scale(-1 1)' : undefined} style={{ filter: 'drop-shadow(0 6px 8px rgba(0,0,0,.35))' }}>
        {big}
      </text>
      <text x={a.flip ? 150 : 52} y="96" fontSize="40" textAnchor="middle" transform={`rotate(${a.tilt} ${a.flip ? 150 : 52} 82)`}>
        {small}
      </text>
    </svg>
  );
}
