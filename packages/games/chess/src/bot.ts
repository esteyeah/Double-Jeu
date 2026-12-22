import type { PlayerId, Rng } from '@arcade/game-sdk';
import { checkCard, newCore, type CardMove, type Core } from './core';
import { WORTH, cellIndex, chooseBest, isAttacked, toPosition, type Candidate, type Position } from './search';
import { VANISH_AT, has, other, type CardKind, type ChessMove, type ChessView, type Color, type LegalMove, type Legal } from './shared';

const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 } as const;
const LEVELS = {
  normal: { depth: 2, budget: 5_000, noise: 35 },
  hard: { depth: 5, budget: 60_000, noise: 6 },
} as const;

/**
 * Bot des Échecs Sournois. Facile : captures et coups au hasard. Moyen et difficile : recherche sur
 * plusieurs coups (voir `search.ts`), y compris pour les traîtres, les échanges et les cartes.
 * Il ne voit que ce que voit un joueur, et remplace aussi un joueur déconnecté.
 */
export function chessBot(view: ChessView, me: PlayerId, rng: Rng): ChessMove | null {
  const c = view.me;
  if (!c || view.phase === 'over') return null;
  if (view.undoRequest && view.undoRequest !== c) return { t: 'undo-accept' };
  if (view.drawOffer && view.drawOffer !== c) return { t: balance(view, c) <= -3 ? 'draw-accept' : 'draw-decline' };
  if (view.phase === 'pick') {
    if (view.mine?.options) return { t: 'mission', i: rng.int(view.mine.options.length) };
    if (!view.needTraitors) return null;
    const pawns: number[] = [];
    const others: number[] = [];
    for (const row of view.board)
      for (const p of row) {
        if (!p || p.color === c || p.type === 'k') continue;
        (p.type === 'p' ? pawns : others).push(p.id);
      }
    if (!pawns.length || !others.length) return null;
    return { t: 'pick', pawn: rng.pick(pawns), piece: rng.pick(others) };
  }
  const legal = view.legal;
  if (!legal || view.turn !== c || view.current[c] !== me) return null;
  if (view.phase === 'place') {
    const sq = legal.place.length ? rng.pick(legal.place) : null;
    return sq ? { t: 'place', r: sq[0], c: sq[1] } : null;
  }
  return view.config.bot === 'easy' ? simple(view, legal, rng) : think(view, legal, c, LEVELS[view.config.bot], rng);
}

/** Avance matérielle du camp `c`, en pions. */
const balance = (view: ChessView, c: Color) =>
  view.board.flat().reduce((sum, p) => sum + (p ? VAL[p.type] * (p.color === c ? 1 : -1) : 0), 0);

const toMove = (m: LegalMove): ChessMove => ({ t: 'move', fr: m.fr, fc: m.fc, tr: m.tr, tc: m.tc, ...(m.needPromo ? { promo: 'q' as const } : {}) });

function simple(view: ChessView, legal: Legal, rng: Rng): ChessMove | null {
  if (legal.moves.length) {
    let best = -1;
    let picks = legal.moves;
    for (const m of legal.moves) {
      const t = m.capture ? view.board[m.tr]?.[m.tc]?.type : undefined;
      const v = t ? VAL[t] : m.capture ? 1 : 0;
      if (v > best) {
        best = v;
        picks = [m];
      } else if (v === best) picks.push(m);
    }
    return toMove(best > 0 && rng.int(4) > 0 ? rng.pick(picks) : rng.pick(legal.moves));
  }
  if (legal.swaps.length) {
    const a = rng.pick(legal.swaps);
    return { t: 'swap', fr: a.fr, fc: a.fc, tr: a.tr, tc: a.tc };
  }
  if (legal.flips.length) return { t: 'flip', id: rng.pick(legal.flips).id };
  return null;
}

function think(view: ChessView, legal: Legal, c: Color, level: (typeof LEVELS)['normal' | 'hard'], rng: Rng): ChessMove | null {
  const pos = toPosition(view.board, view.holes);
  const vanish = has(view.config, 'vanish');
  /** Une pièce arrive : la case peut s'effondrer sous elle. */
  const land = (b: Position, r: number, f: number) => {
    if (vanish && (view.visits[r]?.[f] ?? 0) + 1 >= VANISH_AT) b[cellIndex(r, f)] = 99;
  };
  const list: Candidate<ChessMove>[] = [];
  for (const m of legal.moves) {
    const b = pos.slice();
    const from = cellIndex(m.fr, m.fc),
      to = cellIndex(m.tr, m.tc);
    const p = b[from]!;
    if (m.castle) {
      const kd = cellIndex(m.fr, m.castle === 'K' ? 6 : 2),
        rd = cellIndex(m.fr, m.castle === 'K' ? 5 : 3);
      const file = Array.from({ length: 8 }, (_, f) => f).find(
        (f) => (m.castle === 'K' ? f > m.fc : f < m.fc) && view.board[m.fr]?.[f]?.type === 'r' && view.board[m.fr]?.[f]?.color === c,
      );
      const rook = c === 'w' ? 4 : -4;
      b[from] = 0;
      if (file !== undefined) b[cellIndex(m.fr, file)] = 0;
      b[kd] = p;
      b[rd] = rook;
    } else {
      if (m.type === 'p' && m.capture && b[to] === 0) b[cellIndex(m.fr, m.tc)] = 0; // prise en passant
      b[from] = 0;
      b[to] = m.needPromo ? (c === 'w' ? 5 : -5) : p;
      land(b, m.tr, m.tc);
    }
    list.push({ move: toMove(m), after: b, again: view.double });
  }
  for (const a of legal.flips) {
    const b = pos.slice();
    const i = cellIndex(a.r, a.c);
    b[i] = -b[i]!;
    list.push({ move: { t: 'flip', id: a.id }, after: b });
  }
  for (const a of legal.swaps) {
    const b = pos.slice();
    const x = cellIndex(a.fr, a.fc),
      y = cellIndex(a.tr, a.tc);
    [b[x], b[y]] = [b[y]!, b[x]!];
    list.push({ move: { t: 'swap', fr: a.fr, fc: a.fc, tr: a.tr, tc: a.tc }, after: b });
  }

  // Cartes : jamais dans le brouillard, où il ne peut pas savoir si elles sont jouables.
  if (view.cards[c].length && !view.cardPlayed && !view.double && !view.fog) {
    const free = freeCard(view, pos, c, rng);
    if (free) return free;
    const core = coreOf(view);
    for (const m of placements(view, c, rng)) {
      if (checkCard(core, c, m) !== null) continue;
      const b = pos.slice();
      const to = cellIndex(m.tr!, m.tc!);
      if (m.k === 'teleport') {
        const from = cellIndex(m.fr!, m.fc!);
        b[to] = b[from]!;
        b[from] = 0;
      } else {
        const lost = (['r', 'b', 'n'] as const).find((t) => view.taken[other(c)].some((x) => x.t === t && x.c === c))!;
        b[to] = { r: 4, b: 3, n: 2 }[lost] * (c === 'w' ? 1 : -1);
      }
      land(b, m.tr!, m.tc!);
      list.push({ move: { t: 'card', ...m }, after: b });
    }
  }
  return chooseBest(list, c, level, (n) => rng.int(n))?.move ?? null;
}

/** État minimal pour vérifier qu'une carte est jouable, reconstruit depuis la vue. */
function coreOf(view: ChessView): Core {
  return { ...newCore(view.config), board: view.board, holes: view.holes, visits: view.visits, turn: view.turn, cards: view.cards, taken: view.taken };
}

/** Bouclier sur une pièce menacée, Gel sur la dame adverse quand elle menace quelque chose. */
function freeCard(view: ChessView, pos: Position, c: Color, rng: Rng): ChessMove | null {
  const side = c === 'w' ? 1 : -1;
  const holds = (k: CardKind) => view.cards[c].includes(k);
  let target: { r: number; f: number; v: number } | null = null;
  let queen: [number, number] | null = null;
  let hanging = 0;
  view.board.forEach((row, r) =>
    row.forEach((p, f) => {
      if (!p) return;
      if (p.color !== c) {
        if (p.type === 'q') queen = [r, f];
        return;
      }
      const i = cellIndex(r, f);
      if (p.type === 'k' || !isAttacked(pos, i, -side)) return;
      hanging++;
      const v = WORTH[Math.abs(pos[i]!)]!;
      if (v >= 500 && (!target || v > target.v)) target = { r, f, v };
    }),
  );
  // Deux pièces menacées à la fois : une seule peut fuir, l'autre se protège.
  const t = target as { r: number; f: number; v: number } | null;
  if (holds('shield') && t && hanging > 1) return { t: 'card', k: 'shield', fr: t.r, fc: t.f };
  const q = queen as [number, number] | null;
  if (holds('freeze') && q && hanging > 1 && rng.int(2) === 0) return { t: 'card', k: 'freeze', fr: q[0], fc: q[1] };
  return null;
}

/** Quelques arrivées possibles pour Téléportation et Résurrection (tirées au hasard, pour rester rapide). */
function placements(view: ChessView, c: Color, rng: Rng): CardMove[] {
  const empty: [number, number][] = [];
  view.board.forEach((row, r) => row.forEach((p, f) => !p && !view.holes[r]![f] && empty.push([r, f])));
  const out: CardMove[] = [];
  if (view.cards[c].includes('revive')) for (const [tr, tc] of empty) out.push({ k: 'revive', tr, tc });
  if (view.cards[c].includes('teleport')) {
    const mine: [number, number][] = [];
    view.board.forEach((row, r) => row.forEach((p, f) => p?.color === c && p.type !== 'k' && p.type !== 'p' && mine.push([r, f])));
    for (const [fr, fc] of mine) for (const [tr, tc] of rng.shuffle(empty).slice(0, 8)) out.push({ k: 'teleport', fr, fc, tr, tc });
  }
  return out;
}
