import { GEO } from './geometry';
import type { Piece } from './shared';

/** Cases attaquées par une pièce (pour les pions : leurs diagonales avant). */
export function attacksOf(board: (Piece | null)[], from: number): number[] {
  const p = board[from]!;
  const out: number[] = [];
  const ray = (step: (a: number, b: number) => number[], starts: number[]) => {
    const go = (a: number, b: number) => {
      out.push(b);
      if (board[b]) return;
      for (const c of step(a, b)) go(b, c);
    };
    for (const b of starts) go(from, b);
  };
  const line = (a: number, b: number) => {
    const c = GEO.straight(a, b);
    return c < 0 ? [] : [c];
  };
  switch (p.type) {
    case 'p': {
      const f = GEO.forward[p.owner]!.get(from);
      if (f !== undefined) for (const d of GEO.diag[from]!) if (GEO.ortho[f]!.includes(d)) out.push(d);
      break;
    }
    case 'n':
      out.push(...GEO.knight[from]!);
      break;
    case 'k':
      out.push(...GEO.ortho[from]!, ...GEO.diag[from]!);
      break;
    case 'r':
      ray(line, GEO.ortho[from]!);
      break;
    case 'b':
      ray(GEO.diagNext, GEO.diag[from]!);
      break;
    case 'q':
      ray(line, GEO.ortho[from]!);
      ray(GEO.diagNext, GEO.diag[from]!);
      break;
  }
  return out;
}

/** Cases visées par une pièce sans tenir compte des autres (prémoves). */
export function premoveTargets(board: (Piece | null)[], from: number): number[] {
  const p = board[from];
  if (!p) return [];
  const alone: (Piece | null)[] = Array(board.length).fill(null);
  alone[from] = p;
  const out = new Set(attacksOf(alone, from));
  if (p.type === 'p') {
    const f = GEO.forward[p.owner]!.get(from);
    if (f !== undefined) {
      out.add(f);
      const f2 = GEO.forward[p.owner]!.get(f);
      if (GEO.lineIndex[p.owner]!.get(from) === 1 && f2 !== undefined) out.add(f2);
    }
  }
  if (p.type === 'k' && !p.moved) {
    const row = GEO.backRank[p.owner]!;
    if (row.includes(from)) [row[2]!, row[6]!].forEach((x) => out.add(x));
  }
  out.delete(from);
  return [...out];
}
