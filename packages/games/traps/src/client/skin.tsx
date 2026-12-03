import type { CSSProperties } from 'react';
import type { StageSkin } from '@arcade/tabletop';
import { TRAPS_CSS } from './theme';

const PANEL = 'rounded-3xl border border-[rgba(242,193,78,.2)] bg-[#22170f] text-[#f7ecd9] shadow-[0_30px_70px_rgba(0,0,0,.45)] p-6';
const TITLE = "text-3xl font-bold text-[#f7ecd9] [font-family:'Cinzel',system-ui,sans-serif]";

function Glyph({ size }: { size: number }) {
  return (
    <span aria-hidden="true" style={{ fontSize: size * 0.8, lineHeight: 1, display: 'inline-block', filter: 'drop-shadow(0 6px 14px rgba(0,0,0,.35))' }}>
      🗝️
    </span>
  );
}

export const skin: StageSkin = {
  css: { href: 'arcade-tp-v1', text: TRAPS_CSS },
  backdrop: '#140d08',
  scenery: <div className="tp" style={{ position: 'fixed', inset: 0, minHeight: 0 }} aria-hidden="true" />,
  vars: {
    '--color-fg': '#f7ecd9',
    '--color-muted': '#c3ad8c',
    '--color-accent': '#f2c14e',
    '--color-bg': '#140d08',
    '--color-surface': '#22170f',
    '--color-surface-2': '#2e2015',
    '--color-line': 'rgba(242,193,78,.2)',
    '--color-key': '#e5484d',
  } as CSSProperties,
  cls: {
    panel: PANEL,
    kicker: 'text-xs font-bold uppercase tracking-[.25em] text-[#f2c14e]',
    title: TITLE,
    text: 'text-[#c3ad8c]',
    primary: 'rounded-2xl bg-[#f2c14e] px-5 py-3 font-bold text-[#2a1a04]',
    secondary: 'rounded-2xl border border-[rgba(242,193,78,.2)] bg-[#2e2015] px-4 py-2.5 font-semibold text-[#f7ecd9]',
    hud: 'rounded-full border border-[rgba(242,193,78,.2)] bg-[#22170f] text-[#f7ecd9] shadow-lg',
    drawer: 'border-l border-[rgba(242,193,78,.2)] bg-[#22170f] text-[#f7ecd9]',
    drawerTitle: TITLE.replace('text-3xl', 'text-2xl'),
    pill: 'rounded-full border border-[rgba(242,193,78,.2)] bg-[#22170f] px-3 py-1 text-sm text-[#f7ecd9]',
    toast: 'rounded-full border border-[rgba(242,193,78,.2)] bg-[#22170f] px-4 py-2 text-sm text-[#f7ecd9] shadow-lg',
  },
  icons: { win: <Glyph size={84} />, lose: <Glyph size={70} />, handoff: <Glyph size={64} /> },
  words: {
    handoffKicker: 'Coffres Piégés',
    handoffLead: 'Passe le téléphone à',
    handoffWarning: 'Les autres, détournez les yeux.',
    win: 'Le butin est à toi !',
    lose: 'Le piège s’est refermé…',
  },
};
