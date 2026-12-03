import type { CSSProperties } from 'react';
import type { StageSkin } from '@arcade/tabletop';
import { FS_CSS } from './theme';

const PANEL = 'rounded-3xl border border-[rgba(216,190,255,.16)] bg-[#1e1638] text-[#f6f0ff] shadow-[0_30px_70px_rgba(0,0,0,.45)] p-6';
const TITLE = "text-3xl font-bold text-[#f6f0ff] [font-family:'Playfair_Display',system-ui,sans-serif]";

function Glyph({ size }: { size: number }) {
  return (
    <span aria-hidden="true" style={{ fontSize: size * 0.8, lineHeight: 1, display: 'inline-block', filter: 'drop-shadow(0 6px 14px rgba(0,0,0,.35))' }}>
      🎭
    </span>
  );
}

export const skin: StageSkin = {
  css: { href: 'arcade-fs-v1', text: FS_CSS },
  backdrop: '#120d24',
  scenery: <div className="fs" style={{ position: 'fixed', inset: 0, minHeight: 0 }} aria-hidden="true" />,
  vars: {
    '--color-fg': '#f6f0ff',
    '--color-muted': '#b9acd9',
    '--color-accent': '#c4b5fd',
    '--color-bg': '#120d24',
    '--color-surface': '#1e1638',
    '--color-surface-2': '#2a1f4a',
    '--color-line': 'rgba(216,190,255,.16)',
    '--color-key': '#f9a8d4',
  } as CSSProperties,
  cls: {
    panel: PANEL,
    kicker: 'text-xs font-bold uppercase tracking-[.25em] text-[#c4b5fd]',
    title: TITLE,
    text: 'text-[#b9acd9]',
    primary: 'rounded-2xl bg-[#c4b5fd] px-5 py-3 font-bold text-[#1d0b3a]',
    secondary: 'rounded-2xl border border-[rgba(216,190,255,.16)] bg-[#2a1f4a] px-4 py-2.5 font-semibold text-[#f6f0ff]',
    hud: 'rounded-full border border-[rgba(216,190,255,.16)] bg-[#1e1638] text-[#f6f0ff] shadow-lg',
    drawer: 'border-l border-[rgba(216,190,255,.16)] bg-[#1e1638] text-[#f6f0ff]',
    drawerTitle: TITLE.replace('text-3xl', 'text-2xl'),
    pill: 'rounded-full border border-[rgba(216,190,255,.16)] bg-[#1e1638] px-3 py-1 text-sm text-[#f6f0ff]',
    toast: 'rounded-full border border-[rgba(216,190,255,.16)] bg-[#1e1638] px-4 py-2 text-sm text-[#f6f0ff] shadow-lg',
  },
  icons: { win: <Glyph size={84} />, lose: <Glyph size={70} />, handoff: <Glyph size={64} /> },
  words: {
    handoffKicker: 'Faux-Semblants',
    handoffLead: 'Passe le téléphone à',
    handoffWarning: 'Les autres, fermez les yeux !',
    win: 'Maître des apparences !',
    lose: 'Les apparences t’ont trompé…',
  },
};
