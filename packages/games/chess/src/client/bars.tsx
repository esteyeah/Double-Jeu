'use client';

import { useEffect, useRef, useState } from 'react';
import { Avatar, sfx, useSalon, useSoundSetting } from '@arcade/tabletop';
import type { ClockView } from '../clock';
import type { PieceType } from '../shared';
import {
  BOARD_THEMES,
  PIECE_STYLES,
  PieceGlyph,
  fmtClock,
  pieceUrl,
  type BoardTheme,
  type PieceStyle,
} from './pieces';

/* Habillage commun aux deux jeux d'échecs : bandeaux des joueurs, bruitages, menu d'apparence. */

const VALUE: Record<PieceType, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const ORDER: PieceType[] = ['p', 'n', 'b', 'r', 'q', 'k'];

/** Valeur des pièces d'un camp (pion 1, cavalier et fou 3, tour 5, dame 9). */
export const material = (pieces: { type: PieceType }[]) =>
  pieces.reduce((sum, p) => sum + VALUE[p.type], 0);

export interface CapturedPiece {
  t: PieceType;
  /** Dessin à utiliser ; `red` : pièce blanche teintée (armée rouge des Échecs en Y). */
  c: 'w' | 'b';
  red?: boolean;
}

/** Pièces prises, regroupées par type et légèrement superposées. */
export function Captured({ list }: { list: CapturedPiece[] }) {
  const groups = new Map<string, CapturedPiece[]>();
  for (const x of [...list].sort((a, b) => ORDER.indexOf(a.t) - ORDER.indexOf(b.t))) {
    const key = `${x.t}${x.c}${x.red ? 'r' : ''}`;
    groups.set(key, [...(groups.get(key) ?? []), x]);
  }
  return (
    <span
      className="ch-captured"
      role="img"
      aria-label={`${list.length} pièce${list.length > 1 ? 's' : ''} prise${list.length > 1 ? 's' : ''}`}
    >
      {[...groups].map(([key, xs]) => (
        <span key={key}>
          {xs.map((x, i) => (
            <img
              key={i}
              className={`${x.c}${x.red ? ' red' : ''}`}
              src={pieceUrl(x.t, x.c)}
              alt=""
              draggable={false}
            />
          ))}
        </span>
      ))}
    </span>
  );
}

/** Pendule d'un joueur, à l'heure du serveur (juste aussi après un rechargement de la page). */
function ClockFace({
  clock,
  seat,
  running,
  mine,
}: {
  clock: ClockView;
  seat: number;
  running: boolean;
  mine: boolean;
}) {
  const { offset } = useSalon();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    setNow(Date.now());
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [clock.turnStart, running]);
  const left = Math.max(0, (clock.perMove ?? clock.left[seat] ?? 0) - (running && clock.turnStart !== null ? Math.max(0, now + offset - clock.turnStart) : 0));
  const low = running && left < 10_000;
  // Dernières secondes : un tic par seconde, seulement pour le joueur concerné.
  const second = low && mine && left > 0 ? Math.ceil(left / 1000) : null;
  useEffect(() => {
    if (second !== null) sfx.click(0, second <= 3 ? 0.35 : 0.16);
  }, [second]);
  return (
    <span
      className={`ch-time${running ? ' on' : ''}${low ? ' low' : ''}`}
      role="timer"
      title={clock.label}
    >
      {fmtClock(left)}
    </span>
  );
}

export interface BarPlayer {
  id: string;
  name: string;
}

/** Bandeau d'un camp : portraits, pseudos, pièces prises, avance matérielle et pendule. */
export function PlayerBar({
  players,
  current,
  side,
  color,
  active,
  me,
  check,
  winner,
  out,
  captured,
  lead,
  clock,
  seat,
  running,
}: {
  players: BarPlayer[];
  /** Joueur qui jouera le prochain coup de ce camp. */
  current?: string;
  side: string;
  color: string;
  active: boolean;
  me: string | null;
  check: boolean;
  winner: boolean;
  /** Éliminé (Échecs en Y). */
  out?: boolean;
  captured: CapturedPiece[];
  /** Avance matérielle, affichée si elle est positive. */
  lead: number;
  clock: ClockView | null;
  seat: number;
  running: boolean;
}) {
  const mine = players.some((p) => p.id === me);
  const { reactions, wins } = useSalon();
  const score = Math.max(0, ...players.map((p) => wins[p.id] ?? 0));
  const scored = Object.values(wins).some((n) => n > 0);
  return (
    <div className={`ch-bar${active ? ' on' : ''}${out ? ' out' : ''}${winner ? ' won' : ''}`}>
      <span className="ch-faces">
        {players.map((p) => (
          <span
            key={p.id}
            className={players.length > 1 && active && p.id === current ? 'cur' : undefined}
            title={p.name}
          >
            <Avatar
              id={p.id}
              name={p.name}
              look="council"
              size={players.length > 2 ? 34 : 42}
              round
            />
            {reactions[p.id] && (
              <span key={reactions[p.id]!.key} className="ch-react" role="status">
                {reactions[p.id]!.emoji}
              </span>
            )}
          </span>
        ))}
      </span>
      <span className="ch-who">
        <span className="ch-names">
          <i className="ch-side-dot" style={{ background: color }} title={side} />
          {players.map((p, i) => (
            <span
              key={p.id}
              className={players.length === 1 || p.id === current ? 'cur' : undefined}
            >
              {p.name}
              {i < players.length - 1 ? ',' : ''}
            </span>
          ))}
          {mine && <em>toi</em>}
          {scored && (
            <span className="ch-score" title="Parties gagnées dans ce salon">
              {score}
            </span>
          )}
          {winner && <span aria-label="Vainqueur">👑</span>}
          {check && <span className="ch-badge">Échec</span>}
          {out && <span className="ch-badge off">Éliminé</span>}
        </span>
        <span className="ch-spoils">
          {captured.length > 0 ? (
            <Captured list={captured} />
          ) : (
            <span className="ch-side-name">{side}</span>
          )}
          {lead > 0 && <b title="Avance matérielle">+{lead}</b>}
        </span>
      </span>
      {clock && (
        <ClockFace clock={clock} seat={seat} running={running} mine={mine || me === null} />
      )}
    </div>
  );
}

/**
 * Bruitages : un son par nouveau coup, choisi d'après sa notation. Le nombre de coups déjà entendus
 * est gardé hors du composant, car le plateau est démonté quand on se passe le téléphone.
 */
let heard: number | null = null;
let ended: boolean | null = null;
export function useChessSounds({
  plies,
  last,
  over,
  outcome,
}: {
  plies: number;
  last?: { t: string; cls?: string };
  over: boolean;
  outcome: 'win' | 'lose' | null;
}) {
  useEffect(() => {
    const before = heard;
    heard = plies;
    if (before === null || before === plies) return;
    if (plies < before) {
      if (plies > 0) sfx.whoosh();
      return;
    }
    if (last) playMoveSound(last.t, last.cls);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plies]);
  useEffect(() => {
    const before = ended;
    ended = over;
    if (!over || before !== false) return;
    if (outcome === 'lose') sfx.drum(0.35, 2);
    else if (outcome === 'win') sfx.fanfare(0.35);
    else sfx.bell(0.35);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);
}

export function playMoveSound(t: string, cls = '') {
  if (cls === 'flip') {
    sfx.whoosh();
    sfx.bell(0.12, 294, 0.1);
  } else if (cls === 'swap') {
    sfx.whoosh();
    sfx.pieceMove(0.16);
    sfx.pieceMove(0.27);
  } else if (cls === 'card') {
    sfx.whoosh();
    sfx.chime(0.1);
    sfx.pieceMove(0.2);
  } else if (t.includes('O-O')) {
    sfx.pieceMove();
    sfx.pieceMove(0.13);
  } else if (t.includes('×')) sfx.pieceCapture();
  else sfx.pieceMove();
  if (/[🛡❄⏩]/u.test(t)) sfx.chime(0.05);
  if (t.includes('⊘')) sfx.crack(0.12);
  if (cls === 'queen' || t.includes('=')) sfx.chime(0.15);
  if (/[+#]/.test(t)) sfx.beep(0.1, 740, 0.11);
}

/** Menu « Apparence » : échiquier, pièces, clair ou sombre, bruitages. */
export function Appearance({
  board,
  setBoard,
  pieces,
  setPieces,
  dark,
  toggleTheme,
}: {
  board: BoardTheme;
  setBoard: (b: BoardTheme) => void;
  pieces: PieceStyle;
  setPieces: (s: PieceStyle) => void;
  dark: boolean;
  toggleTheme: () => void;
}) {
  const [sound, setSound] = useSoundSetting();
  const box = useRef<HTMLDetailsElement>(null);
  // Un clic ailleurs referme le menu.
  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (box.current?.open && !box.current.contains(e.target as Node)) box.current.open = false;
    };
    window.addEventListener('pointerdown', close);
    return () => window.removeEventListener('pointerdown', close);
  }, []);
  return (
    <details className="ch-look" ref={box}>
      <summary className="ch-btn">Apparence</summary>
      <div className="ch-look-pop">
        <h4>Échiquier</h4>
        <div className="ch-look-grid">
          {BOARD_THEMES.map((b) => (
            <button
              key={b.id}
              type="button"
              aria-pressed={board === b.id}
              onClick={() => setBoard(b.id)}
            >
              <span className={`ch-swatch ${b.id}`} />
              {b.label}
            </button>
          ))}
        </div>
        <h4>Pièces</h4>
        <div className="ch-look-grid">
          {PIECE_STYLES.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={pieces === p.id}
              onClick={() => setPieces(p.id)}
            >
              <span className="ch-sample">
                <PieceGlyph t="n" c="w" style={p.id} />
                <PieceGlyph t="q" c="b" style={p.id} />
              </span>
              {p.label}
            </button>
          ))}
        </div>
        <div className="ch-row" style={{ marginTop: 14 }}>
          <button type="button" className="ch-btn" onClick={toggleTheme}>
            {dark ? '☀ Mode clair' : '☾ Mode sombre'}
          </button>
          <button
            type="button"
            className="ch-btn"
            aria-pressed={sound}
            onClick={() => {
              setSound(!sound);
              if (!sound) sfx.pieceMove(0.05);
            }}
          >
            {sound ? 'Couper les bruitages' : 'Activer les bruitages'}
          </button>
        </div>
      </div>
    </details>
  );
}
