'use client';

import { useEffect, useState } from 'react';
import type { PieceType } from '../shared';
import type { ClockView } from '../clock';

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

export function PieceSelect({ value, onChange }: { value: PieceStyle; onChange: (s: PieceStyle) => void }) {
  return (
    <label className="ch-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
      Pièces
      <select className="ch-select" value={value} onChange={(e) => onChange(e.target.value as PieceStyle)} aria-label="Style des pièces">
        {PIECE_STYLES.map((p) => (
          <option key={p.id} value={p.id}>
            {p.label}
          </option>
        ))}
      </select>
    </label>
  );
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
export function BoardSelect({ value, onChange }: { value: BoardTheme; onChange: (b: BoardTheme) => void }) {
  return (
    <label className="ch-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
      Échiquier
      <select className="ch-select" value={value} onChange={(e) => onChange(e.target.value as BoardTheme)} aria-label="Couleurs de l’échiquier">
        {BOARD_THEMES.map((b) => (
          <option key={b.id} value={b.id}>
            {b.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Temps affiché d'une pendule : mm:ss, ou s,d sous les 10 secondes. */
export function fmtClock(ms: number) {
  const v = Math.max(0, ms);
  if (v < 10_000) return `${(v / 1000).toFixed(1).replace('.', ',')} s`;
  const s = Math.ceil(v / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/**
 * Pendules. `running` = index du joueur dont le temps s'écoule. L'heure du serveur peut différer de
 * celle de l'appareil : on compte donc le temps écoulé depuis la réception de l'état.
 */
export function Clocks({ clock, running, labels }: { clock: ClockView; running: number | null; labels: { name: string; color: string }[] }) {
  const [, force] = useState(0);
  const [since, setSince] = useState(() => Date.now());
  useEffect(() => setSince(Date.now()), [clock.turnStart, running]);
  useEffect(() => {
    if (running === null || clock.turnStart === null) return;
    const id = setInterval(() => force((x) => x + 1), 200);
    return () => clearInterval(id);
  }, [running, clock.turnStart]);
  const elapsed = running !== null && clock.turnStart !== null ? Date.now() - since : 0;
  return (
    <div className="ch-clocks">
      {labels.map((l, i) => {
        const left = clock.perMove ? (i === running ? clock.perMove - elapsed : clock.perMove) : clock.left[i]! - (i === running ? elapsed : 0);
        return (
          <div key={i} className={`ch-clock${i === running ? ' on' : ''}${i === running && left < 10_000 ? ' low' : ''}`}>
            <span className="ch-clock-name">
              <i style={{ background: l.color }} />
              {l.name}
            </span>
            <b>{fmtClock(left)}</b>
          </div>
        );
      })}
      <span className="ch-clock-tc">{clock.label}</span>
    </div>
  );
}
