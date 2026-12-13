import type { CSSProperties } from 'react';
import { RichIcon, type StageSkin } from '@arcade/tabletop';
import { RAILS_CSS } from './theme';

/** Habillage des écrans communs de Grandes Lignes : nuit bleue et laiton des grandes gares. */
export const skin: StageSkin = {
  css: { href: 'arcade-rails-v1', text: RAILS_CSS },
  backdrop: '#0f1a33',
  vars: {
    '--color-fg': '#eef2fa',
    '--color-muted': '#a9b6cf',
    '--color-accent': '#E9A15B',
    '--color-bg': '#0f1a33',
    '--color-surface': '#16264a',
    '--color-surface-2': '#1d3160',
    '--color-line': 'rgba(201,209,224,.22)',
    '--color-key': '#E9A15B',
  } as CSSProperties,
  cls: {
    panel: 'rounded-2xl border border-[rgba(201,209,224,.25)] bg-[#16264a] p-6 text-[#eef2fa] shadow-2xl',
    kicker: "text-xs uppercase tracking-[.2em] text-[#E9A15B] [font-family:'Space_Grotesk',sans-serif]",
    title: "text-3xl font-bold text-[#eef2fa] [font-family:'Space_Grotesk',sans-serif]",
    text: 'text-[#c9d3e6]',
    primary: 'rounded-xl bg-[#E9A15B] px-5 py-3 font-bold text-[#1a1206] hover:brightness-110',
    secondary: 'rounded-xl border border-[rgba(201,209,224,.35)] px-5 py-3 font-semibold text-[#eef2fa] hover:bg-white/5',
    hud: 'rounded-full border border-[rgba(201,209,224,.3)] bg-[#16264a]/90 text-[#eef2fa] shadow-lg',
    drawer: 'border-l border-[rgba(201,209,224,.25)] bg-[#16264a] text-[#eef2fa]',
    drawerTitle: "text-lg font-bold text-[#E9A15B] [font-family:'Space_Grotesk',sans-serif]",
    pill: 'rounded-full bg-[#1d3160] px-3 py-1 text-sm text-[#eef2fa]',
    toast: 'rounded-full bg-[#1d3160] px-3 py-1 text-sm text-[#eef2fa]',
  },
  icons: {
    win: <RichIcon name="laurels-trophy" metal="gold" size={80} />,
    lose: <RichIcon name="flag-objective" metal="silver" size={76} />,
    handoff: <RichIcon name="envelope" metal="brass" size={60} />,
  },
  words: {
    handoffKicker: 'Billets confidentiels',
    handoffLead: 'Passe le téléphone à',
    handoffWarning: 'Les autres voyageurs, ne regardez pas les missions !',
    win: 'Terminus, victoire !',
    lose: 'Train manqué…',
  },
};
