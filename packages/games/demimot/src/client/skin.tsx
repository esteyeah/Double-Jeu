import type { CSSProperties } from 'react';
import type { StageSkin } from '@arcade/tabletop';
import { DM_CSS } from './theme';

const PANEL = 'rounded-3xl border border-[rgba(255,220,200,.15)] bg-[#261d38] text-[#fbf3ff] shadow-[0_30px_70px_rgba(0,0,0,.45)] p-6';
const TITLE = "text-3xl font-bold text-[#fbf3ff] [font-family:'Baloo_2',system-ui,sans-serif]";

function Glyph({ size }: { size: number }) {
  return (
    <span aria-hidden="true" style={{ fontSize: size * 0.8, lineHeight: 1, display: 'inline-block', filter: 'drop-shadow(0 6px 14px rgba(0,0,0,.35))' }}>
      💬
    </span>
  );
}

export const skin: StageSkin = {
  css: { href: 'arcade-dm-v1', text: DM_CSS },
  backdrop: '#1a1426',
  scenery: <div className="dm" style={{ position: 'fixed', inset: 0, minHeight: 0 }} aria-hidden="true" />,
  vars: {
    '--color-fg': '#fbf3ff',
    '--color-muted': '#bfb0d6',
    '--color-accent': '#fb7185',
    '--color-bg': '#1a1426',
    '--color-surface': '#261d38',
    '--color-surface-2': '#34284c',
    '--color-line': 'rgba(255,220,200,.15)',
    '--color-key': '#fde68a',
  } as CSSProperties,
  cls: {
    panel: PANEL,
    kicker: 'text-xs font-bold uppercase tracking-[.25em] text-[#fb7185]',
    title: TITLE,
    text: 'text-[#bfb0d6]',
    primary: 'rounded-2xl bg-[#fb7185] px-5 py-3 font-bold text-[#2a0712]',
    secondary: 'rounded-2xl border border-[rgba(255,220,200,.15)] bg-[#34284c] px-4 py-2.5 font-semibold text-[#fbf3ff]',
    hud: 'rounded-full border border-[rgba(255,220,200,.15)] bg-[#261d38] text-[#fbf3ff] shadow-lg',
    drawer: 'border-l border-[rgba(255,220,200,.15)] bg-[#261d38] text-[#fbf3ff]',
    drawerTitle: TITLE.replace('text-3xl', 'text-2xl'),
    pill: 'rounded-full border border-[rgba(255,220,200,.15)] bg-[#261d38] px-3 py-1 text-sm text-[#fbf3ff]',
    toast: 'rounded-full border border-[rgba(255,220,200,.15)] bg-[#261d38] px-4 py-2 text-sm text-[#fbf3ff] shadow-lg',
  },
  icons: { win: <Glyph size={84} />, lose: <Glyph size={70} />, handoff: <Glyph size={64} /> },
  words: {
    handoffKicker: 'À Demi-Mot',
    handoffLead: 'Passe le téléphone à',
    handoffWarning: 'Seul le donneur doit voir le mot !',
    win: 'Complices jusqu’au bout !',
    lose: 'L’autre équipe vous a coiffés au poteau.',
  },
};
