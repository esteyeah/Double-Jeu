import type { PlayerId, Rng } from '@arcade/game-sdk';
import { attacksOf } from './attacks';
import { GEO, SEATS, type P } from './geometry';
import type { Piece, Y3Legal, Y3Move, Y3View } from './shared';

const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 50 } as const;

/**
 * Bot des Échecs en Y. Facile : captures et coups au hasard. Moyen : évalue chaque coup d'après ce
 * qu'il gagne et ce qu'il laisse en prise. Difficile : compte en plus la meilleure prise de chacun
 * des deux adversaires, et ce qu'il menace lui-même ensuite.
 */
export function chess3Bot(view: Y3View, _me: PlayerId, rng: Rng): Y3Move | null {
  const me = view.me;
  if (me === null || view.over || !view.alive[me]) return null;
  if (view.ask) {
    if (view.ask.by === me || view.ask.yes.includes(me)) return null;
    return { t: 'answer', ok: view.ask.kind === 'undo' || worth(view.board, me) < 0.6 * Math.max(...SEATS.filter((p) => p !== me).map((p) => worth(view.board, p))) };
  }
  if (view.turn !== me || !view.legal?.length) return null;
  const m = view.config.bot === 'easy' ? simple(view, view.legal, rng) : think(view, view.legal, me, view.config.bot === 'hard', rng);
  return { t: 'move', from: m.from, to: m.to, ...(m.needPromo ? { promo: 'q' as const } : {}) };
}

const worth = (board: (Piece | null)[], p: P) => board.reduce<number>((n, x) => n + (x && x.owner === p && x.type !== 'k' ? VAL[x.type] : 0), 0);

function simple(view: Y3View, legal: Y3Legal[], rng: Rng): Y3Legal {
  let best = 0;
  let picks = legal;
  for (const m of legal) {
    const t = view.board[m.to];
    const v = t ? VAL[t.type] : 0;
    if (v > best) {
      best = v;
      picks = [m];
    } else if (v === best && v > 0) picks.push(m);
  }
  return best > 0 && rng.int(4) > 0 ? rng.pick(picks) : rng.pick(legal);
}

interface Attack {
  owner: P;
  value: number;
}
/** Pour chaque case, les pièces qui l'attaquent (ou la défendent). */
function attackMap(board: (Piece | null)[]): Attack[][] {
  const map: Attack[][] = board.map(() => []);
  board.forEach((x, i) => {
    if (x) for (const c of new Set(attacksOf(board, i))) map[c]!.push({ owner: x.owner, value: VAL[x.type] });
  });
  return map;
}
/** Ce que `by` gagne au mieux en une prise, en comptant une reprise si la pièce est défendue. */
function bestGrab(board: (Piece | null)[], map: Attack[][], by: P, victim?: P): number {
  let best = 0;
  board.forEach((x, i) => {
    if (!x || x.owner === by || (victim !== undefined && x.owner !== victim)) return;
    const takers = map[i]!.filter((a) => a.owner === by);
    if (!takers.length) return;
    const defended = map[i]!.some((a) => a.owner !== by);
    const cheapest = Math.min(...takers.map((a) => a.value));
    best = Math.max(best, x.type === 'k' ? 12 : VAL[x.type] - (defended ? cheapest : 0));
  });
  return best;
}

function think(view: Y3View, legal: Y3Legal[], me: P, hard: boolean, rng: Rng): Y3Legal {
  const rivals = SEATS.filter((p) => p !== me && view.alive[p]);
  let top = -Infinity;
  let pick = legal[0]!;
  for (const m of legal) {
    const board = view.board.slice();
    const piece = board[m.from]!;
    const taken = board[m.to];
    board[m.to] = m.needPromo ? { ...piece, type: 'q' } : piece;
    board[m.from] = null;
    // Roi pris : tout son camp disparaît.
    if (taken?.type === 'k') board.forEach((x, i) => x && x.owner === taken.owner && (board[i] = null));
    const map = attackMap(board);
    let score = (taken ? VAL[taken.type] : 0) + (m.needPromo ? 8 : 0) + (m.castle ? 0.6 : 0);
    // Les deux adversaires jouent avant nous : chacun peut nous prendre quelque chose.
    const losses = rivals.map((r) => bestGrab(board, map, r, me)).sort((a, b) => b - a);
    score -= losses[0] ?? 0;
    if (hard) {
      score -= 0.6 * (losses[1] ?? 0);
      score += 0.3 * bestGrab(board, map, me);
      // Un adversaire qui a une belle prise chez l'autre s'occupera moins de nous.
      score += 0.08 * rivals.reduce<number>((n, r) => n + map.filter((as, i) => as.some((a) => a.owner === me) && board[i]?.owner === r).length, 0);
    }
    // Développement : sortir les pièces, avancer les pions, viser le centre.
    const cell = GEO.cells[m.to]!;
    if (piece.type === 'n' || piece.type === 'b') score += (piece.moved ? 0.05 : 0.45) + cell.rank * 0.08;
    if (piece.type === 'p') score += (GEO.lineIndex[me]!.get(m.to) ?? 0) * 0.07;
    if (piece.type === 'k' && !m.castle) score -= 0.5;
    if (piece.type === 'q' && !piece.moved && !taken) score -= 0.3;
    score += rng.int(100) / (hard ? 500 : 160);
    if (score > top) {
      top = score;
      pick = m;
    }
  }
  return pick;
}
