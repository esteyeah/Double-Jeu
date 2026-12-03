import type { CSSProperties } from 'react';
import type { StageSkin } from '@arcade/tabletop';
import { GM_CSS } from './theme';

const PANEL = 'rounded-3xl border border-[rgba(190,255,220,.15)] bg-[#132b23] text-[#effff6] shadow-[0_30px_70px_rgba(0,0,0,.45)] p-6';
const TITLE = "text-3xl font-bold text-[#effff6] [font-family:'Lilita_One',system-ui,sans-serif]";

function Glyph({ size }: { size: number }) {
  return (
    <span aria-hidden="true" style={{ fontSize: size * 0.8, lineHeight: 1, display: 'inline-block', filter: 'drop-shadow(0 6px 14px rgba(0,0,0,.35))' }}>
      🐸
    </span>
  );
}

export const skin: StageSkin = {
  css: { href: 'arcade-gm-v1', text: GM_CSS },
  backdrop: '#0c1d17',
  scenery: <div className="gm" style={{ position: 'fixed', inset: 0, minHeight: 0 }} aria-hidden="true" />,
  vars: {
    '--color-fg': '#effff6',
    '--color-muted': '#a7c9b8',
    '--color-accent': '#bef264',
    '--color-bg': '#0c1d17',
    '--color-surface': '#132b23',
    '--color-surface-2': '#1a3a2f',
    '--color-line': 'rgba(190,255,220,.15)',
    '--color-key': '#fde047',
  } as CSSProperties,
  cls: {
    panel: PANEL,
    kicker: 'text-xs font-bold uppercase tracking-[.25em] text-[#bef264]',
    title: TITLE,
    text: 'text-[#a7c9b8]',
    primary: 'rounded-2xl bg-[#bef264] px-5 py-3 font-bold text-[#14270a]',
    secondary: 'rounded-2xl border border-[rgba(190,255,220,.15)] bg-[#1a3a2f] px-4 py-2.5 font-semibold text-[#effff6]',
    hud: 'rounded-full border border-[rgba(190,255,220,.15)] bg-[#132b23] text-[#effff6] shadow-lg',
    drawer: 'border-l border-[rgba(190,255,220,.15)] bg-[#132b23] text-[#effff6]',
    drawerTitle: TITLE.replace('text-3xl', 'text-2xl'),
    pill: 'rounded-full border border-[rgba(190,255,220,.15)] bg-[#132b23] px-3 py-1 text-sm text-[#effff6]',
    toast: 'rounded-full border border-[rgba(190,255,220,.15)] bg-[#132b23] px-4 py-2 text-sm text-[#effff6] shadow-lg',
  },
  icons: { win: <Glyph size={84} />, lose: <Glyph size={70} />, handoff: <Glyph size={64} /> },
  words: {
    handoffKicker: 'Mise en Boîte',
    handoffLead: 'Passe le téléphone à',
    handoffWarning: 'L’autre équipe ne doit pas voir la réponse !',
    win: 'Personne ne vous la fait !',
    lose: 'Vous vous êtes fait mettre en boîte…',
  },
};
