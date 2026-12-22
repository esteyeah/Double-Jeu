'use client';

import { useEffect, useState } from 'react';
import type { PieceType } from '../shared';

/** Styles de pièces au choix (retenu sur l'appareil, commun aux deux jeux d'échecs). */
export type PieceStyle = 'standard' | 'classic' | 'diagram' | 'tokens' | 'neon';
export const PIECE_STYLES: { id: PieceStyle; label: string }[] = [
  { id: 'standard', label: 'Standard' },
  { id: 'classic', label: 'Classiques' },
  { id: 'diagram', label: 'Diagramme' },
  { id: 'tokens', label: 'Jetons' },
  { id: 'neon', label: 'Néon' },
];
const KEY = 'arcade-chess-pieces';

export function usePieceStyle(): [PieceStyle, (s: PieceStyle) => void] {
  const [style, setStyle] = useState<PieceStyle>('standard');
  useEffect(() => {
    try {
      const v = localStorage.getItem(KEY);
      if (v && PIECE_STYLES.some((p) => p.id === v)) setStyle(v as PieceStyle);
    } catch {}
  }, []);
  const set = (s: PieceStyle) => {
    setStyle(s);
    try {
      localStorage.setItem(KEY, s);
    } catch {}
  };
  return [style, set];
}

export const FILLED: Record<PieceType, string> = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
export const HOLLOW: Record<PieceType, string> = { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' };
/** Lettres françaises : Roi, Dame, Tour, Fou, Cavalier, Pion. */
export const LETTER: Record<PieceType, string> = { k: 'R', q: 'D', r: 'T', b: 'F', n: 'C', p: 'P' };

/** Une pièce sur l'échiquier classique (HTML). */
/** Pièces dessinées « Standard » : jeu de Colin M. L. Burnett (licence BSD / GPL / CC BY-SA). */
export const pieceUrl = (t: PieceType, c: 'w' | 'b') => `/themes/chess/cburnett/${c}${t.toUpperCase()}.svg`;

export function PieceGlyph({ t, c, style }: { t: PieceType; c: 'w' | 'b'; style: PieceStyle }) {
  if (style === 'standard') return <img className="ch-img" src={pieceUrl(t, c)} alt="" draggable={false} />;
  if (style === 'tokens') return <span className={`ch-tok ${c}`}>{LETTER[t]}</span>;
  const g = (style === 'diagram' && c === 'w' ? HOLLOW[t] : FILLED[t]) + '︎';
  return <span className={`ch-pc ${c} ps-${style}`}>{g}</span>;
}

/** Couleurs d'échiquier au choix (retenues sur l'appareil). */
export type BoardTheme = 'green' | 'slate' | 'wood';
export const BOARD_THEMES: { id: BoardTheme; label: string }[] = [
  { id: 'green', label: 'Vert' },
  { id: 'slate', label: 'Ardoise' },
  { id: 'wood', label: 'Bois' },
];
export function useBoardTheme(): [BoardTheme, (b: BoardTheme) => void] {
  const [theme, setTheme] = useState<BoardTheme>('green');
  useEffect(() => {
    try {
      const v = localStorage.getItem('arcade-chess-board');
      if (v && BOARD_THEMES.some((b) => b.id === v)) setTheme(v as BoardTheme);
    } catch {}
  }, []);
  const set = (b: BoardTheme) => {
    setTheme(b);
    try {
      localStorage.setItem('arcade-chess-board', b);
    } catch {}
  };
  return [theme, set];
}
/** Temps affiché d'une pendule : mm:ss, ou s,d sous les 10 secondes. */
export function fmtClock(ms: number) {
  const v = Math.max(0, ms);
  if (v < 10_000) return `${(v / 1000).toFixed(1).replace('.', ',')} s`;
  const s = Math.ceil(v / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
