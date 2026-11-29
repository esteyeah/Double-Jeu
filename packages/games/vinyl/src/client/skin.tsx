import type { CSSProperties } from 'react';
import type { StageSkin } from '@arcade/tabletop';
import { VINYL_CSS } from './theme';

const PANEL = 'rounded-3xl border border-[rgba(255,226,190,.16)] bg-[#1a1426]/90 text-[#f6efe6] shadow-[0_30px_70px_rgba(0,0,0,.6)] p-6 backdrop-blur';

function Disc({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true">
      <defs>
        <linearGradient id="vy-skin-g" x1="0" x2="1">
          <stop offset="0" stopColor="#ffb547" />
          <stop offset="1" stopColor="#ff4f9a" />
        </linearGradient>
      </defs>
      <circle cx="15" cy="15" r="14" fill="#141218" stroke="rgba(255,255,255,.18)" />
      <circle cx="15" cy="15" r="11" fill="none" stroke="rgba(255,255,255,.07)" />
      <circle cx="15" cy="15" r="8" fill="none" stroke="rgba(255,255,255,.07)" />
      <circle cx="15" cy="15" r="5.5" fill="url(#vy-skin-g)" />
      <circle cx="15" cy="15" r="1.3" fill="#141218" />
    </svg>
  );
}

/** Habillage des écrans communs de Platine : salon d'écoute de nuit. */
export const skin: StageSkin = {
  css: { href: 'arcade-vinyl-v1', text: VINYL_CSS },
  backdrop: '#0e0b16',
  scenery: <div className="vy" style={{ position: 'fixed', inset: 0, minHeight: 0 }} aria-hidden="true" />,
  vars: {
    '--color-fg': '#f6efe6',
    '--color-muted': '#b3a6b8',
    '--color-accent': '#ffb547',
    '--color-bg': '#0e0b16',
    '--color-surface': '#1a1426',
    '--color-surface-2': '#261e36',
    '--color-line': 'rgba(255,226,190,.16)',
    '--color-key': '#ff4f9a',
  } as CSSProperties,
  cls: {
    panel: PANEL,
    kicker: 'text-xs font-bold uppercase tracking-[.25em] text-[#ffb547]',
    title: "text-3xl font-extrabold text-[#f6efe6] [font-family:'Unbounded',system-ui,sans-serif]",
    text: 'text-[#b3a6b8]',
    primary: 'rounded-2xl bg-gradient-to-r from-[#ffb547] to-[#ffd28a] px-5 py-3 font-bold text-[#1a1006]',
    secondary: 'rounded-2xl border border-[rgba(255,226,190,.2)] bg-[#261e36] px-4 py-2.5 font-semibold text-[#f6efe6]',
    hud: 'rounded-full border border-[rgba(255,226,190,.2)] bg-[#1a1426]/85 text-[#f6efe6] shadow-lg backdrop-blur',
    drawer: 'border-l border-[rgba(255,226,190,.16)] bg-[#1a1426] text-[#f6efe6]',
    drawerTitle: "text-2xl font-extrabold text-[#f6efe6] [font-family:'Unbounded',system-ui,sans-serif]",
    pill: 'rounded-full border border-[rgba(255,226,190,.2)] bg-[#1a1426] px-3 py-1 text-sm text-[#f6efe6]',
    toast: 'rounded-full border border-[rgba(255,181,71,.4)] bg-[#1a1426] px-4 py-2 text-sm text-[#f6efe6] shadow-lg',
  },
  icons: {
    win: <Disc size={84} />,
    lose: <Disc size={72} />,
    handoff: <Disc size={64} />,
  },
  words: {
    handoffKicker: 'Platine',
    handoffLead: 'Passe le téléphone à',
    handoffWarning: 'Les autres, pas de coup d’œil.',
    win: 'Disque d’or !',
    lose: 'Pas cette fois…',
  },
};
