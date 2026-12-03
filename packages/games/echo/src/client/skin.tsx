import type { CSSProperties } from 'react';
import type { StageSkin } from '@arcade/tabletop';
import { ECHO_CSS } from './theme';

const PANEL = 'rounded-3xl border border-[rgba(160,240,230,.16)] bg-[#0f2a31] text-[#e9fbf8] shadow-[0_30px_70px_rgba(0,0,0,.45)] p-6';
const TITLE = "text-3xl font-bold text-[#e9fbf8] [font-family:'Outfit',system-ui,sans-serif]";

function Glyph({ size }: { size: number }) {
  return (
    <span aria-hidden="true" style={{ fontSize: size * 0.8, lineHeight: 1, display: 'inline-block', filter: 'drop-shadow(0 6px 14px rgba(0,0,0,.35))' }}>
      〰️
    </span>
  );
}

export const skin: StageSkin = {
  css: { href: 'arcade-ec-v1', text: ECHO_CSS },
  backdrop: '#081a1f',
  scenery: <div className="ec" style={{ position: 'fixed', inset: 0, minHeight: 0 }} aria-hidden="true" />,
  vars: {
    '--color-fg': '#e9fbf8',
    '--color-muted': '#9cc3c0',
    '--color-accent': '#5eead4',
    '--color-bg': '#081a1f',
    '--color-surface': '#0f2a31',
    '--color-surface-2': '#163842',
    '--color-line': 'rgba(160,240,230,.16)',
    '--color-key': '#f0abfc',
  } as CSSProperties,
  cls: {
    panel: PANEL,
    kicker: 'text-xs font-bold uppercase tracking-[.25em] text-[#5eead4]',
    title: TITLE,
    text: 'text-[#9cc3c0]',
    primary: 'rounded-2xl bg-[#5eead4] px-5 py-3 font-bold text-[#03201c]',
    secondary: 'rounded-2xl border border-[rgba(160,240,230,.16)] bg-[#163842] px-4 py-2.5 font-semibold text-[#e9fbf8]',
    hud: 'rounded-full border border-[rgba(160,240,230,.16)] bg-[#0f2a31] text-[#e9fbf8] shadow-lg',
    drawer: 'border-l border-[rgba(160,240,230,.16)] bg-[#0f2a31] text-[#e9fbf8]',
    drawerTitle: TITLE.replace('text-3xl', 'text-2xl'),
    pill: 'rounded-full border border-[rgba(160,240,230,.16)] bg-[#0f2a31] px-3 py-1 text-sm text-[#e9fbf8]',
    toast: 'rounded-full border border-[rgba(160,240,230,.16)] bg-[#0f2a31] px-4 py-2 text-sm text-[#e9fbf8] shadow-lg',
  },
  icons: { win: <Glyph size={84} />, lose: <Glyph size={70} />, handoff: <Glyph size={64} /> },
  words: {
    handoffKicker: 'Écho',
    handoffLead: 'Passe le téléphone à',
    handoffWarning: 'Le devineur ne regarde pas !',
    win: 'Bien joué, l’équipe !',
    lose: 'Partie terminée',
  },
};
