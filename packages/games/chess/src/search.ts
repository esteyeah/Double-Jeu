/**
 * Réflexion du bot : recherche alpha-bêta sur un échiquier compact (tableau de 120 cases, bordé).
 * Volontairement indépendante du moteur de règles, qui clone tout l'état à chaque coup : ici on joue
 * et on déjoue en place, pour examiner des dizaines de milliers de positions en quelques dizaines de ms.
 * Les règles spéciales (contraintes, cartes, roque…) ne sont prises en compte qu'au premier coup,
 * fourni par le moteur ; la suite est jouée comme aux échecs, trous compris.
 */
import type { BoardGrid, Color, PieceType } from './shared';

const WALL = 99;
const CODE: Record<PieceType, number> = { p: 1, n: 2, b: 3, r: 4, q: 5, k: 6 };
export const WORTH = [0, 100, 320, 330, 500, 900, 20_000];
const MATE = 100_000;
const KNIGHT = [-21, -19, -12, -8, 8, 12, 19, 21];
const LINES = [-10, 10, -1, 1];
const DIAGS = [-11, -9, 9, 11];
const ALL = [...LINES, ...DIAGS];

const at = (r: number, c: number) => (r + 2) * 10 + c + 1;

/** Petit bonus de position (point de vue des Blancs, en centièmes de pion). */
const PLACE: Int16Array[] = Array.from({ length: 7 }, () => new Int16Array(120));
for (let r = 0; r < 8; r++)
  for (let c = 0; c < 8; c++) {
    const i = at(r, c);
    const center = 3.5 - Math.max(Math.abs(r - 3.5), Math.abs(c - 3.5)); // 0 au bord, 3 au centre
    const rank = 7 - r; // rangées parcourues par un pion blanc
    PLACE[1]![i] = [0, 0, 4, 10, 20, 45, 90, 0][rank]! + (rank >= 2 && c > 1 && c < 6 ? center * 5 : 0);
    PLACE[2]![i] = center * 14 - 18;
    PLACE[3]![i] = center * 7 - (r === 7 ? 10 : 0);
    PLACE[4]![i] = rank === 6 ? 18 : c > 2 && c < 5 ? 5 : 0;
    PLACE[5]![i] = center * 3;
    PLACE[6]![i] = r === 7 ? (c === 6 || c === 2 ? 28 : c === 0 || c === 7 ? 18 : 0) : -14 * rank;
  }
const MIRROR = new Int16Array(120);
for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) MIRROR[at(r, c)] = at(7 - r, c);

/** Valeur d'une pièce sur une case, du point de vue des Blancs. */
const value = (p: number, i: number) => (p > 0 ? WORTH[p]! + PLACE[p]![i]! : -(WORTH[-p]! + PLACE[-p]![MIRROR[i]!]!));

export type Position = Int8Array;
export function toPosition(board: BoardGrid, holes: boolean[][]): Position {
  const b = new Int8Array(120).fill(WALL);
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const p = board[r]![c];
      b[at(r, c)] = holes[r]![c] ? WALL : p ? CODE[p.type] * (p.color === 'w' ? 1 : -1) : 0;
    }
  return b;
}
export const cellIndex = at;

function evaluate(b: Position): number {
  let s = 0;
  for (let i = 21; i < 99; i++) {
    const p = b[i]!;
    if (p !== 0 && p !== WALL) s += value(p, i);
  }
  return s;
}

/** La case `i` est-elle attaquée par le camp `side` (1 = Blancs, -1 = Noirs) ? */
export function isAttacked(b: Position, i: number, side: number): boolean {
  if (b[i + 9 * side] === side || b[i + 11 * side] === side) return true;
  for (const d of KNIGHT) if (b[i + d] === 2 * side) return true;
  for (const d of ALL) if (b[i + d] === 6 * side) return true;
  for (let k = 0; k < 8; k++) {
    const d = ALL[k]!;
    let j = i + d;
    while (b[j] === 0) j += d;
    const p = b[j]! * side;
    if (b[j] !== WALL && (p === 5 || p === (k < 4 ? 4 : 3))) return true;
  }
  return false;
}

/** Coups possibles sans vérifier les échecs, codés `départ × 128 + arrivée`. */
function generate(b: Position, side: number, capturesOnly: boolean, out: number[]): void {
  for (let i = 21; i < 99; i++) {
    const raw = b[i]!;
    if (raw === 0 || raw === WALL || raw * side < 0) continue;
    const t = raw * side;
    if (t === 1) {
      const f = -10 * side;
      if (b[i + f] === 0) {
        const last = side > 0 ? i < 40 : i > 80;
        if (!capturesOnly || last) out.push(i * 128 + i + f);
        const home = side > 0 ? i > 80 && i < 90 : i > 30 && i < 40;
        if (!capturesOnly && home && b[i + 2 * f] === 0) out.push(i * 128 + i + 2 * f);
      }
      for (const d of [f - 1, f + 1]) {
        const v = b[i + d]!;
        if (v !== WALL && v * side < 0) out.push(i * 128 + i + d);
      }
      continue;
    }
    const dirs = t === 2 ? KNIGHT : t === 3 ? DIAGS : t === 4 ? LINES : ALL;
    const slide = t === 3 || t === 4 || t === 5;
    for (const d of dirs) {
      let j = i + d;
      for (;;) {
        const v = b[j]!;
        if (v === WALL || v * side > 0) break;
        if (v !== 0) {
          out.push(i * 128 + j);
          break;
        }
        if (!capturesOnly) out.push(i * 128 + j);
        if (!slide) break;
        j += d;
      }
    }
  }
}

class Search {
  nodes = 0;
  stopped = false;
  constructor(
    private readonly b: Position,
    private readonly limit: number,
  ) {}

  private order(moves: number[]): void {
    const b = this.b;
    const key = (m: number) => {
      const v = b[m % 128]!;
      return v === 0 ? 0 : WORTH[Math.abs(v)]! * 10 - WORTH[Math.abs(b[Math.floor(m / 128)]!)]! / 10 + 1000;
    };
    moves.sort((x, y) => key(y) - key(x));
  }

  /** Note de la position pour le camp au trait. `score` : évaluation courante, vue des Blancs. */
  run(depth: number, alpha: number, beta: number, side: number, score: number, ply: number): number {
    if (++this.nodes > this.limit) {
      this.stopped = true;
      return score * side;
    }
    const quiet = depth <= 0;
    let best = -MATE + ply;
    if (quiet) {
      best = score * side;
      if (best >= beta || ply > 14) return best;
      if (best > alpha) alpha = best;
    }
    const b = this.b;
    const moves: number[] = [];
    generate(b, side, quiet, moves);
    this.order(moves);
    let legal = quiet;
    for (const m of moves) {
      const from = Math.floor(m / 128),
        to = m % 128;
      const p = b[from]!,
        cap = b[to]!;
      if (cap === 6 || cap === -6) return MATE - ply;
      const put = p * side === 1 && (side > 0 ? to < 30 : to > 90) ? 5 * side : p;
      const next = score - value(p, from) + value(put, to) - (cap === 0 ? 0 : value(cap, to));
      b[from] = 0;
      b[to] = put;
      const v = -this.run(depth - 1, -beta, -alpha, -side, next, ply + 1);
      b[from] = p;
      b[to] = cap;
      if (v > -MATE + ply + 2) legal = true;
      if (v > best) best = v;
      if (best > alpha) alpha = best;
      if (alpha >= beta || this.stopped) return best;
    }
    if (!legal) {
      // Tous les coups perdent le roi : mat s'il est attaqué, sinon pat.
      const king = b.indexOf(6 * side);
      if (king >= 0 && !isAttacked(b, king, -side)) return 0;
    }
    return best;
  }
}

/** Un premier coup à comparer : la position obtenue, et si le même camp rejoue ensuite. */
export interface Candidate<T> {
  move: T;
  after: Position;
  again?: boolean;
}

/**
 * Choisit le meilleur premier coup. `depth` : profondeur maximale ; `budget` : nombre de positions
 * examinées au plus (borne le temps de calcul) ; `noise` : imprécision, en centièmes de pion.
 */
export function chooseBest<T>(
  candidates: Candidate<T>[],
  color: Color,
  opts: { depth: number; budget: number; noise: number },
  random: (n: number) => number,
): { move: T; score: number } | null {
  if (!candidates.length) return null;
  const side = color === 'w' ? 1 : -1;
  const list = candidates.map((c) => {
    const base = evaluate(c.after);
    return { ...c, base, score: base * side, jitter: opts.noise ? random(opts.noise * 2 + 1) - opts.noise : 0 };
  });
  list.sort((x, y) => y.score - x.score);
  let spent = 0;
  for (let depth = 1; depth <= opts.depth && spent < opts.budget; depth++) {
    const scores: number[] = [];
    let done = true;
    let best = -Infinity;
    for (const c of list) {
      const s = new Search(c.after, opts.budget - spent);
      const next = c.again ? side : -side;
      const sign = c.again ? 1 : -1;
      // Fenêtre élargie du bruit, pour que les coups proches gardent leur vraie note.
      const floor = best === -Infinity ? -MATE * 2 : best - opts.noise * 2 - 1;
      const v = sign * (c.again ? s.run(depth - 1, floor, MATE * 2, next, c.base, 1) : s.run(depth - 1, -MATE * 2, -floor, next, c.base, 1));
      spent += s.nodes;
      if (s.stopped) {
        done = false;
        break;
      }
      scores.push(v);
      if (v > best) best = v;
    }
    if (!done) break;
    list.forEach((c, i) => (c.score = scores[i]!));
    list.sort((x, y) => y.score - x.score);
  }
  const pick = list.reduce((x, y) => (y.score + y.jitter > x.score + x.jitter ? y : x));
  return { move: pick.move, score: pick.score };
}
