'use client';

import { useEffect, useState } from 'react';
import type { PieceType } from '../shared';
import type { ClockView } from '../clock';

/** Styles de pièces au choix (retenu sur l'appareil, commun aux deux jeux d'échecs). */
export type PieceStyle = 'classic' | 'diagram' | 'tokens' | 'neon';
export const PIECE_STYLES: { id: PieceStyle; label: string }[] = [
  { id: 'classic', label: 'Classiques' },
  { id: 'diagram', label: 'Diagramme' },
  { id: 'tokens', label: 'Jetons' },
  { id: 'neon', label: 'Néon' },
];
const KEY = 'arcade-chess-pieces';

export function usePieceStyle(): [PieceStyle, (s: PieceStyle) => void] {
  const [style, setStyle] = useState<PieceStyle>('classic');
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
export function PieceGlyph({ t, c, style }: { t: PieceType; c: 'w' | 'b'; style: PieceStyle }) {
  if (style === 'tokens') return <span className={`ch-tok ${c}`}>{LETTER[t]}</span>;
  const g = (style === 'diagram' && c === 'w' ? HOLLOW[t] : FILLED[t]) + '︎';
  return <span className={`ch-pc ${c} ps-${style}`}>{g}</span>;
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
