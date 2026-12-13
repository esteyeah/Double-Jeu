import type { CSSProperties } from 'react';
import type { StageSkin } from '@arcade/tabletop';
import { TROLL_CSS } from './theme';

const PANEL = 'rounded-3xl border border-[rgba(246,239,223,.16)] bg-[#1d2336] text-[#f6efdf] shadow-[0_30px_70px_rgba(0,0,0,.45)] p-6';
const TITLE = "text-3xl font-bold text-[#f6efdf] ";

function Glyph({ size }: { size: number }) {
  return (
    <span aria-hidden="true" style={{ fontSize: size * 0.8, lineHeight: 1, display: 'inline-block', filter: 'drop-shadow(0 6px 14px rgba(0,0,0,.35))' }}>
      😈
    </span>
  );
}

export const skin: StageSkin = {
  css: { href: 'arcade-tr-v1', text: TROLL_CSS },
  backdrop: '#151a28',
  scenery: <div className="tr" style={{ position: 'fixed', inset: 0, minHeight: 0 }} aria-hidden="true" />,
  vars: {
    '--color-fg': '#f6efdf',
    '--color-muted': '#a9b0c6',
    '--color-accent': '#7cf0c8',
    '--color-bg': '#151a28',
    '--color-surface': '#1d2336',
    '--color-surface-2': '#262e46',
    '--color-line': 'rgba(246,239,223,.16)',
    '--color-key': '#9fb7ff',
  } as CSSProperties,
  cls: {
    panel: PANEL,
    kicker: 'text-xs font-bold uppercase tracking-[.25em] text-[#7cf0c8]',
    title: TITLE,
    text: 'text-[#a9b0c6]',
    primary: 'rounded-2xl bg-[#7cf0c8] px-5 py-3 font-bold text-[#241500]',
    secondary: 'rounded-2xl border border-[rgba(246,239,223,.16)] bg-[#262e46] px-4 py-2.5 font-semibold text-[#f6efdf]',
    hud: 'rounded-full border border-[rgba(246,239,223,.16)] bg-[#1d2336] text-[#f6efdf] shadow-lg',
    drawer: 'border-l border-[rgba(246,239,223,.16)] bg-[#1d2336] text-[#f6efdf]',
    drawerTitle: TITLE.replace('text-3xl', 'text-2xl'),
    pill: 'rounded-full border border-[rgba(246,239,223,.16)] bg-[#1d2336] px-3 py-1 text-sm text-[#f6efdf]',
    toast: 'rounded-full border border-[rgba(246,239,223,.16)] bg-[#1d2336] px-4 py-2 text-sm text-[#f6efdf] shadow-lg',
  },
  icons: { win: <Glyph size={84} />, lose: <Glyph size={70} />, handoff: <Glyph size={64} /> },
  words: {
    handoffKicker: 'Le Trolleur',
    handoffLead: 'Passe le téléphone à',
    handoffWarning: 'Les autres ne lisent pas par-dessus l’épaule !',
    win: 'Victoire !',
    lose: 'Fin de la partie',
  },
};
