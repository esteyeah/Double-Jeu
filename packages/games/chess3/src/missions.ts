import type { Rng } from '@arcade/game-sdk';
import { GEO, SEATS, type P } from './geometry';
import { SIDE_NAME, type Piece, type PieceType } from './shared';

/** Missions secrètes des Échecs en Y : pensées pour trois, elles visent un adversaire précis ou les deux. */
export interface Mission {
  key: string;
  text: string;
  /** Adversaire visé, s'il y en a un. */
  target?: P;
}

/** Ce qu'il faut retenir de la partie pour suivre les missions. */
export interface Y3Stats {
  /** Prises : caps[joueur][victime] = types pris. */
  caps: PieceType[][][];
  /** Échecs donnés : checks[joueur][adversaire]. */
  checks: number[][];
  promos: number[];
  moves: number[];
  /** Tours d'affilée où la condition d'une mission « pendant N tours » est tenue. */
  hold: number[];
}
export const newStats = (): Y3Stats => ({
  caps: SEATS.map(() => SEATS.map(() => [])),
  checks: SEATS.map(() => [0, 0, 0]),
  promos: [0, 0, 0],
  moves: [0, 0, 0],
  hold: [0, 0, 0],
});

interface Game {
  board: (Piece | null)[];
  alive: boolean[];
}
interface Def {
  text: string;
  /** Vise un adversaire tiré au sort (`{x}` dans le texte). */
  aims?: boolean;
  hold?: number;
  /** Condition à tenir (missions « pendant N tours »). */
  cond?: (g: Game, p: P, target: P) => boolean;
  /** Avancement : [fait, à faire]. */
  count?: (g: Game, s: Y3Stats, p: P, target: P) => [number, number];
}

const foes = (p: P) => SEATS.filter((x) => x !== p);
const mine = (g: Game, p: P) => g.board.flatMap((x, i) => (x && x.owner === p ? [{ x, cell: GEO.cells[i]! }] : []));
const heart = (rank: number, file: number) => rank === 4 && (file === 3 || file === 4);

const DEFS: Record<string, Def> = {
  huntQueen: { text: 'Capture la dame des {x}', aims: true, count: (_g, s, p, t) => [s.caps[p]![t]!.includes('q') ? 1 : 0, 1] },
  tribute: {
    text: 'Capture au moins 3 pièces ou pions à chacun de tes deux adversaires',
    count: (g, s, p) => [foes(p).reduce<number>((n, f) => n + (g.alive[f] ? Math.min(3, s.caps[p]![f]!.length) : 3), 0), 6],
  },
  rooks: { text: 'Capture 2 tours, peu importe à qui', count: (_g, s, p) => [foes(p).reduce<number>((n, f) => n + s.caps[p]![f]!.filter((t) => t === 'r').length, 0), 2] },
  pawns: { text: 'Capture 7 pions', count: (_g, s, p) => [foes(p).reduce<number>((n, f) => n + s.caps[p]![f]!.filter((t) => t === 'p').length, 0), 7] },
  heart: { text: 'Garde une pièce sur l’une des six cases du centre pendant 5 de tes tours', hold: 5, cond: (g, p) => mine(g, p).some(({ cell }) => heart(cell.rank, cell.file)) },
  promote: { text: 'Fais promouvoir un pion', count: (_g, s, p) => [s.promos[p]!, 1] },
  bothChecks: {
    text: 'Mets en échec chacun de tes deux adversaires au moins 2 fois',
    count: (g, s, p) => [foes(p).reduce<number>((n, f) => n + (g.alive[f] ? Math.min(2, s.checks[p]![f]!) : 2), 0), 4],
  },
  kingTravel: { text: 'Amène ton roi dans le camp d’un adversaire', count: (g, _s, p) => [mine(g, p).some(({ x, cell }) => x.type === 'k' && cell.home !== p) ? 1 : 0, 1] },
  invade: {
    text: 'Aie 3 pièces (sans compter les pions) dans le camp des {x} pendant 2 de tes tours',
    aims: true,
    hold: 2,
    cond: (g, p, t) => mine(g, p).filter(({ x, cell }) => x.type !== 'p' && cell.home === t).length >= 3,
  },
  backRank: {
    text: 'Garde une pièce sur la rangée arrière des {x} pendant 3 de tes tours',
    aims: true,
    hold: 3,
    cond: (g, p, t) => mine(g, p).some(({ cell }) => cell.home === t && cell.rank === 1),
  },
  queenSafe: {
    text: 'Joue 30 coups en gardant ta dame',
    count: (g, s, p) => [mine(g, p).some(({ x }) => x.type === 'q') ? Math.min(30, s.moves[p]!) : 0, 30],
  },
};

export function dealMissions(rng: Rng): Mission[] {
  const keys = rng.shuffle(Object.keys(DEFS));
  return SEATS.map((p) => {
    const key = keys[p]!;
    const d = DEFS[key]!;
    if (!d.aims) return { key, text: d.text };
    const target = rng.pick(foes(p));
    return { key, text: d.text.replace('{x}', SIDE_NAME[target]), target };
  });
}

/** Adversaire visé ; s'il a été éliminé, la mission se reporte sur le dernier en jeu. */
const aim = (g: Game, m: Mission, p: P): P =>
  m.target !== undefined && g.alive[m.target] ? m.target : (foes(p).find((f) => g.alive[f]) ?? foes(p)[0]!);

/** Statistiques après un coup de `p`. */
export function noteMove(
  g: Game,
  prev: Y3Stats,
  missions: Mission[] | null,
  p: P,
  e: { captured: Piece | null; promo: boolean; checked: P[] },
): Y3Stats {
  const s = structuredClone(prev);
  if (e.captured) s.caps[p]![e.captured.owner]!.push(e.captured.type);
  if (e.promo) s.promos[p]!++;
  for (const f of e.checked) s.checks[p]![f]!++;
  s.moves[p]!++;
  for (const x of SEATS) {
    const m = missions?.[x];
    const d = m && DEFS[m.key];
    if (!m || !d?.hold || !g.alive[x]) continue;
    const ok = d.cond!(g, x, aim(g, m, x));
    // Le compteur avance à la fin de ses propres tours, et repart à zéro dès que la condition est rompue.
    s.hold[x] = !ok ? 0 : x === p ? s.hold[x]! + 1 : s.hold[x]!;
  }
  return s;
}

const state = (g: Game, s: Y3Stats, m: Mission, p: P): [number, number] => {
  const d = DEFS[m.key]!;
  return d.hold ? [s.hold[p]!, d.hold] : d.count!(g, s, p, aim(g, m, p));
};
export const missionDone = (g: Game, s: Y3Stats, m: Mission, p: P) => {
  const [n, goal] = state(g, s, m, p);
  return n >= goal;
};
export function missionProgress(g: Game, s: Y3Stats, m: Mission, p: P): string {
  const [n, goal] = state(g, s, m, p);
  const moved = m.target !== undefined && !g.alive[m.target] ? `, reportée sur les ${SIDE_NAME[aim(g, m, p)]}` : '';
  return goal === 1 && !moved ? '' : `${Math.min(n, goal)}/${goal}${DEFS[m.key]!.hold ? ' tours' : ''}${moved}`;
}
