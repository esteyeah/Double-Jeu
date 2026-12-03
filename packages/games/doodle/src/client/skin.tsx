import type { CSSProperties } from 'react';
import type { StageSkin } from '@arcade/tabletop';
import { DOODLE_CSS } from './theme';

const PANEL = 'rounded-3xl border border-[rgba(40,32,20,.16)] bg-[#fffdf8] text-[#26201a] shadow-[0_30px_70px_rgba(0,0,0,.45)] p-6';
const TITLE = "text-3xl font-bold text-[#26201a] [font-family:'Gochi_Hand',system-ui,sans-serif]";

function Glyph({ size }: { size: number }) {
  return (
    <span aria-hidden="true" style={{ fontSize: size * 0.8, lineHeight: 1, display: 'inline-block', filter: 'drop-shadow(0 6px 14px rgba(0,0,0,.35))' }}>
      🖍️
    </span>
  );
}

export const skin: StageSkin = {
  css: { href: 'arcade-dd-v1', text: DOODLE_CSS },
  backdrop: '#fbf5e9',
  scenery: <div className="dd" style={{ position: 'fixed', inset: 0, minHeight: 0 }} aria-hidden="true" />,
  vars: {
    '--color-fg': '#26201a',
    '--color-muted': '#7a6d5d',
    '--color-accent': '#ff5a5f',
    '--color-bg': '#fbf5e9',
    '--color-surface': '#fffdf8',
    '--color-surface-2': '#f3ecdc',
    '--color-line': 'rgba(40,32,20,.16)',
    '--color-key': '#2f7de1',
  } as CSSProperties,
  cls: {
    panel: PANEL,
    kicker: 'text-xs font-bold uppercase tracking-[.25em] text-[#ff5a5f]',
    title: TITLE,
    text: 'text-[#7a6d5d]',
    primary: 'rounded-2xl bg-[#ff5a5f] px-5 py-3 font-bold text-[#ffffff]',
    secondary: 'rounded-2xl border border-[rgba(40,32,20,.16)] bg-[#f3ecdc] px-4 py-2.5 font-semibold text-[#26201a]',
    hud: 'rounded-full border border-[rgba(40,32,20,.16)] bg-[#fffdf8] text-[#26201a] shadow-lg',
    drawer: 'border-l border-[rgba(40,32,20,.16)] bg-[#fffdf8] text-[#26201a]',
    drawerTitle: TITLE.replace('text-3xl', 'text-2xl'),
    pill: 'rounded-full border border-[rgba(40,32,20,.16)] bg-[#fffdf8] px-3 py-1 text-sm text-[#26201a]',
    toast: 'rounded-full border border-[rgba(40,32,20,.16)] bg-[#fffdf8] px-4 py-2 text-sm text-[#26201a] shadow-lg',
  },
  icons: { win: <Glyph size={84} />, lose: <Glyph size={70} />, handoff: <Glyph size={64} /> },
  words: {
    handoffKicker: 'Dessine-moi l’Absurde',
    handoffLead: 'Passe le téléphone à',
    handoffWarning: 'Les autres, pas de triche !',
    win: 'Chef-d’œuvre !',
    lose: 'Rideau !',
  },
};
