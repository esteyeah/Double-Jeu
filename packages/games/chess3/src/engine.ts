import type { GameMeta, GameModule, PlayerId, PlayerInfo } from '@arcade/game-sdk';
import { clockDeadline, clockView, newClock, passTurn, timeSetting, timeoutReason, type Clock } from '@arcade/chess';
import { GEO, SEATS, type P } from './geometry';
import { chess3Bot } from './bot';
import { attacksOf } from './attacks';
import { dealMissions, missionDone, missionProgress, newStats, noteMove, type Mission, type Y3Stats } from './missions';
import {
  FR,
  SIDE_NAME,
  cellName,
  configSchema,
  moveSchema,
  type Ask,
  type Piece,
  type PieceType,
  type Y3Config,
  type Y3Legal,
  type Y3Move,
  type Y3View,
} from './shared';

export interface Y3State {
  players: { id: PlayerId; name: string }[];
  board: (Piece | null)[];
  turn: P;
  alive: boolean[];
  lastMove: { from: number; to: number } | null;
  history: { p: P; t: string }[];
  taken: { t: PieceType; owner: P }[][];
  over: { winner: P | null; reason: string } | null;
  /** Demi-coups sans prise ni coup de pion (règle des 75 coups, comptée par tour de table). */
  quiet: number;
  clock: Clock;
  config: Y3Config;
  ask: Ask | null;
  missions: Mission[] | null;
  stats: Y3Stats;
  /** États avant chaque ligne de l'historique : retour en arrière et revue de la partie. */
  stack: Snap[];
  /** On ne revient pas avant ce rang (abandon ou temps écoulé). */
  floor: number;
}
type Snap = Pick<Y3State, 'board' | 'turn' | 'alive' | 'lastMove' | 'history' | 'taken' | 'quiet' | 'stats'>;
const snap = ({ board, turn, alive, lastMove, history, taken, quiet, stats }: Y3State): Snap => ({ board, turn, alive, lastMove, history, taken, quiet, stats });
/** Position à laquelle revenir : avant le dernier coup de ce joueur (-1 si c'est impossible). */
const undoTo = (s: Y3State, p: P) => {
  const i = s.stack.map((k) => k.turn).lastIndexOf(p);
  return i >= s.floor ? i : -1;
};

interface Full extends Y3Legal {
  castleRook?: number;
  rookTo?: number;
  kingTo?: number;
}

export const chess3Meta: GameMeta = {
  id: 'chess3',
  name: 'Échecs en Y',
  tagline: 'Les échecs à trois sur un plateau hexagonal : Blancs, Rouges et Noirs.',
  minPlayers: 3,
  maxPlayers: 3,
  durationMinutes: [15, 45],
  supportsHotseat: true,
  supportsBots: true,
  settings: [
    timeSetting,
    {
      key: 'missions',
      label: 'Missions secrètes',
      choices: [
        { value: false, label: 'Sans' },
        { value: true, label: 'Une mission par joueur', hint: 'Réussir la sienne fait gagner la partie.' },
      ],
    },
    {
      key: 'bot',
      label: 'Niveau des bots',
      choices: [
        { value: 'easy', label: 'Facile', hint: 'Joue presque au hasard.' },
        { value: 'normal', label: 'Moyen', hint: 'Protège ses pièces et punit les erreurs.' },
        { value: 'hard', label: 'Difficile', hint: 'Regarde aussi ce que les deux autres peuvent répondre.' },
      ],
    },
  ],
  hotseatDefaults: { time: 'none', missions: false, bot: 'normal' },
  rules: [
    'Trois joueurs, trois armées, un plateau hexagonal de 96 cases. On joue à tour de rôle : Blancs, Rouges, puis Noirs.',
    'Les pièces se déplacent comme aux échecs. Une ligne droite continue tout droit d’une case à l’autre ; une diagonale passe par les coins. Au centre, six cases se touchent par un coin : une diagonale qui le traverse peut repartir dans plusieurs directions.',
    'Les pions avancent sur leur colonne vers le camp d’en face et sont promus en arrivant sur une rangée arrière adverse. Le roque se joue comme aux échecs classiques (pas de prise en passant).',
    'Un joueur ne peut pas laisser son roi attaqué. S’il n’a plus aucun coup à son tour, ou si son roi est pris, il est éliminé et ses pièces quittent le plateau.',
    'Missions secrètes (option) : chacun reçoit une mission, la réussir gagne la partie. Si un adversaire visé est éliminé, la mission s’adapte.',
    'Une partie nulle ou un retour au coup précédent demande l’accord de tous les joueurs encore en jeu.',
    'Le dernier joueur en jeu gagne. Après 75 tours de table sans prise ni coup de pion, la partie est nulle.',
  ],
};

const others = (s: { alive: boolean[] }, p: P) => SEATS.filter((x) => x !== p && s.alive[x]);
const nextAlive = (s: { alive: boolean[] }, p: P): P => {
  for (let i = 1; i <= 3; i++) {
    const q = ((p + i) % 3) as P;
    if (s.alive[q]) return q;
  }
  return p;
};

function attackedBy(board: (Piece | null)[], cell: number, by: P[]): boolean {
  for (let i = 0; i < board.length; i++) {
    const p = board[i];
    if (p && by.includes(p.owner) && attacksOf(board, i).includes(cell)) return true;
  }
  return false;
}
const kingOf = (board: (Piece | null)[], p: P) => board.findIndex((x) => x && x.owner === p && x.type === 'k');
export const inCheck = (s: { board: (Piece | null)[]; alive: boolean[] }, p: P) => {
  const k = kingOf(s.board, p);
  return k >= 0 && attackedBy(s.board, k, others(s, p));
};

function pseudo(s: Y3State, p: P): Full[] {
  const B = s.board;
  const out: Full[] = [];
  for (let from = 0; from < B.length; from++) {
    const pc = B[from];
    if (!pc || pc.owner !== p) continue;
    if (pc.type === 'p') {
      const f = GEO.forward[p]!.get(from);
      const idx = GEO.lineIndex[p]!.get(from);
      const promo = (to: number) => GEO.lineIndex[p]!.get(to) === 7;
      if (f !== undefined && !B[f]) {
        out.push({ from, to: f, capture: false, needPromo: promo(f) });
        const f2 = GEO.forward[p]!.get(f);
        if (idx === 1 && f2 !== undefined && !B[f2]) out.push({ from, to: f2, capture: false });
      }
      if (f !== undefined)
        for (const d of GEO.diag[from]!)
          if (GEO.ortho[f]!.includes(d) && B[d] && B[d]!.owner !== p)
            out.push({ from, to: d, capture: true, needPromo: GEO.lineIndex[p]!.get(d) === 7 });
      continue;
    }
    for (const to of attacksOf(B, from)) {
      const t = B[to];
      if (t && t.owner === p) continue;
      out.push({ from, to, capture: !!t });
    }
    // Roque : roi et tour jamais déplacés, sur la rangée arrière, cases libres, roi jamais attaqué en chemin.
    if (pc.type === 'k' && !pc.moved) {
      const row = GEO.backRank[p]!;
      const kf = row.indexOf(from);
      if (kf < 0) continue;
      for (const rf of [0, 7]) {
        const rook = B[row[rf]!];
        if (!rook || rook.type !== 'r' || rook.owner !== p || rook.moved) continue;
        const kd = rf === 7 ? 6 : 2,
          rd = rf === 7 ? 5 : 3;
        let ok = true;
        for (let x = Math.min(kf, kd, rf, rd); x <= Math.max(kf, kd, rf, rd); x++) if (B[row[x]!] && x !== kf && x !== rf) ok = false;
        for (let x = Math.min(kf, kd); x <= Math.max(kf, kd); x++) if (attackedBy(B, row[x]!, others(s, p))) ok = false;
        if (ok) out.push({ from, to: row[kd]!, capture: false, castle: true, castleRook: row[rf]!, rookTo: row[rd]! });
      }
    }
  }
  return out;
}

function doMove(s: Y3State, m: Full, promo: PieceType = 'q'): { s: Y3State; captured: Piece | null } {
  const board = s.board.map((x) => (x ? { ...x } : null));
  const pc = board[m.from]!;
  const captured = board[m.to];
  board[m.to] = pc;
  board[m.from] = null;
  pc.moved = true;
  if (m.needPromo) pc.type = promo;
  if (m.castle) {
    const rook = board[m.castleRook!]!;
    board[m.castleRook!] = null;
    board[m.rookTo!] = rook;
    rook.moved = true;
  }
  return { s: { ...s, board }, captured: captured ?? null };
}

export function legalMoves(s: Y3State, p: P): Full[] {
  return pseudo(s, p).filter((m) => {
    const n = doMove(s, m).s;
    return !inCheck(n, p);
  });
}

/** Élimine un joueur : ses pièces quittent le plateau. */
function eliminate(s: Y3State, p: P): Y3State {
  return { ...s, alive: s.alive.map((a, i) => (i === p ? false : a)), board: s.board.map((x) => (x && x.owner === p ? null : x)) };
}

/** Passe au joueur suivant, en éliminant ceux qui n'ont plus de coup, et décide de la fin. */
function advance(s: Y3State, from: P, notes: string[]): Y3State {
  let t = nextAlive(s, from);
  for (let guard = 0; guard < 3; guard++) {
    if (s.alive.filter(Boolean).length <= 1) break;
    if (legalMoves(s, t).length) break;
    notes.push(`${SIDE_NAME[t]} ${inCheck(s, t) ? 'matés' : 'bloqués'} : éliminés`);
    s = eliminate(s, t);
    t = nextAlive(s, t);
  }
  const left = SEATS.filter((x) => s.alive[x]);
  if (left.length === 1) return { ...s, turn: left[0]!, over: { winner: left[0]!, reason: `${SIDE_NAME[left[0]!]} sont les derniers en jeu` } };
  if (s.quiet >= 225) return { ...s, turn: t, over: { winner: null, reason: 'Règle des 75 coups : aucune prise ni coup de pion depuis 75 tours de table' } };
  return { ...s, turn: t };
}

function applyInner(s: Y3State, by: PlayerId, mv: Y3Move): Y3State {
  const p = s.players.findIndex((x) => x.id === by) as P;
  const notes: string[] = [];
  if (mv.t === 'ask') return { ...s, ask: { kind: mv.kind, by: p, yes: [] } };
  if (mv.t === 'answer') {
    const ask = s.ask!;
    if (!mv.ok) return { ...s, ask: null };
    const yes = [...ask.yes, p];
    if (others(s, ask.by).some((x) => !yes.includes(x))) return { ...s, ask: { ...ask, yes } };
    if (ask.kind === 'draw') return { ...s, ask: null, over: { winner: null, reason: 'Nulle d’un commun accord' } };
    const i = undoTo(s, ask.by);
    return { ...s, ...s.stack[i]!, stack: s.stack.slice(0, i), ask: null };
  }
  if (mv.t === 'resign') {
    const stack = [...s.stack, snap(s)];
    let n = eliminate({ ...s, ask: null, stack, floor: stack.length, history: [...s.history, { p, t: 'abandonne' }] }, p);
    if (s.turn === p) {
      n = advance(n, p, notes);
      if (notes.length) n = { ...n, history: [...s.history, { p, t: `abandonne (${notes.join(', ')})` }] };
      return n;
    }
    const left = SEATS.filter((x) => n.alive[x]);
    if (left.length === 1) n = { ...n, over: { winner: left[0]!, reason: `${SIDE_NAME[left[0]!]} sont les derniers en jeu` } };
    return n;
  }
  const m = legalMoves(s, p).find((x) => x.from === mv.from && x.to === mv.to)!;
  const type = s.board[m.from]!.type;
  const out = doMove(s, m, mv.promo ?? 'q');
  let n = out.s;
  const taken = s.taken.map((x) => x.slice());
  if (out.captured) taken[p]!.push({ t: out.captured.type, owner: out.captured.owner });
  let text = m.castle ? (GEO.backRank[p]!.indexOf(m.to) === 6 ? 'O-O' : 'O-O-O') : `${FR[type]}${cellName(m.from)}${m.capture ? '×' : '–'}${cellName(m.to)}${m.needPromo ? '=' + FR[mv.promo ?? 'q'] : ''}`;
  n = { ...n, taken, lastMove: { from: m.from, to: m.to }, quiet: out.captured || type === 'p' ? 0 : s.quiet + 1 };
  // Roi pris : son camp est éliminé.
  if (out.captured?.type === 'k') {
    notes.push(`roi des ${SIDE_NAME[out.captured.owner]} pris : éliminés`);
    n = eliminate(n, out.captured.owner);
  }
  if (SEATS.some((x) => x !== p && n.alive[x] && inCheck(n, x))) text += '+';
  n = advance(n, p, notes);
  if (notes.length) text += ` (${notes.join(', ')})`;
  n = { ...n, ask: null, stack: [...s.stack, snap(s)], history: [...s.history, { p, t: text }] };
  const checked = SEATS.filter((x) => x !== p && n.alive[x] && inCheck(n, x));
  n = { ...n, stats: noteMove(n, s.stats, s.missions, p, { captured: out.captured, promo: !!m.needPromo, checked }) };
  const mission = s.missions?.[p];
  if (mission && !n.over && n.alive[p] && missionDone(n, n.stats, mission, p))
    n = { ...n, over: { winner: p, reason: `Mission secrète des ${SIDE_NAME[p]} accomplie : « ${mission.text} »` } };
  return n;
}

/** Pendule : le joueur qui vient de jouer est débité, celle du suivant démarre (le 1er coup n'est pas compté). */
function tick(prev: Y3State, next: Y3State, now: number, timedOut = false): Y3State {
  if (next.clock.tc === 'none') return next;
  if (next.over) return { ...next, clock: passTurn(next.clock, prev.turn, now, false) };
  if (timedOut) return { ...next, clock: { ...next.clock, turnStart: now } };
  if (next.clock.turnStart === null && next.history.length === 0) return next;
  if (next.clock.turnStart === null) return { ...next, clock: { ...next.clock, turnStart: now } };
  if (next.turn !== prev.turn) return { ...next, clock: passTurn(next.clock, prev.turn, now) };
  return next;
}

export const chess3: GameModule<Y3State, Y3Move, Y3View, Y3Config> = {
  meta: chess3Meta,
  configSchema,
  defaultConfig: { time: 'none', missions: false, bot: 'normal' },
  moveSchema,

  setup(players: PlayerInfo[], config, rng, extras) {
    const drawn = rng.shuffle(players).map((p) => ({ id: p.id, name: p.name }));
    // Revanche à trois : chacun prend la couleur suivante, pour que tout le monde ait les Blancs à son tour.
    const prev = extras?.previousSeating?.flat() ?? [];
    const turned = [prev[2], prev[0], prev[1]].map((id) => drawn.find((p) => p.id === id));
    const order = turned.every((p) => p !== undefined) ? turned.map((p) => p!) : drawn;
    const board: (Piece | null)[] = Array(GEO.cells.length).fill(null);
    let id = 0;
    const back: PieceType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
    for (const p of SEATS)
      GEO.backRank[p]!.forEach((cell, f) => {
        board[cell] = { id: ++id, type: back[f]!, owner: p, moved: false };
        board[GEO.forward[p]!.get(cell)!] = { id: ++id, type: 'p', owner: p, moved: false };
      });
    return { players: order, board, turn: 0, alive: [true, true, true], lastMove: null, history: [], taken: [[], [], []], over: null, quiet: 0, clock: newClock(config.time, 3), config, ask: null, missions: config.missions ? dealMissions(rng) : null, stats: newStats(), stack: [], floor: 0 };
  },

  expectedActors(s) {
    if (s.over) return [];
    if (s.ask) return others(s, s.ask.by).filter((x) => !s.ask!.yes.includes(x)).map((x) => s.players[x]!.id);
    return [s.players[s.turn]!.id];
  },

  validate(s, by, mv) {
    const p = s.players.findIndex((x) => x.id === by) as P | -1;
    if (p < 0) return 'Tu ne joues pas dans cette partie.';
    if (s.over) return 'La partie est terminée.';
    if (!s.alive[p]) return 'Tu as été éliminé.';
    if (mv.t === 'resign') return null;
    if (mv.t === 'answer') return s.ask && s.ask.by !== p && !s.ask.yes.includes(p as P) ? null : 'Aucune demande en attente.';
    if (s.ask) return 'Une demande attend la réponse des autres joueurs.';
    if (mv.t === 'ask') return mv.kind === 'draw' || undoTo(s, p as P) >= 0 ? null : 'Aucun de tes coups à annuler.';
    if (s.turn !== p) return 'Ce n’est pas ton tour.';
    return legalMoves(s, p).some((m) => m.from === mv.from && m.to === mv.to) ? null : 'Coup impossible.';
  },

  apply(s, by, mv, _rng, now) {
    return tick(s, applyInner(s, by, mv), now);
  },

  deadline(s) {
    return s.over ? null : clockDeadline(s.clock, s.turn);
  },

  onDeadline(s, _rng, now) {
    // Temps écoulé : le joueur au trait est éliminé, la partie continue entre les autres.
    const p = s.turn;
    const notes: string[] = [];
    const stack = [...s.stack, snap(s)];
    let n = eliminate({ ...s, ask: null, stack, floor: stack.length, clock: passTurn(s.clock, p, now) }, p);
    n = advance(n, p, notes);
    const text = [timeoutReason(s.clock, SIDE_NAME[p]) + ' : éliminés', ...notes].join(', ');
    return tick(s, { ...n, history: [...s.history, { p, t: text }] }, now, true);
  },

  view(s, viewer) {
    const me = viewer ? (s.players.findIndex((x) => x.id === viewer) as P | -1) : -1;
    const legalFor = me >= 0 ? (me as P) : s.turn;
    const legal =
      !s.over && s.turn === legalFor && (me >= 0 || !s.missions)
        ? legalMoves(s, legalFor).map(({ from, to, capture, needPromo, castle }) => ({ from, to, capture, needPromo, castle }))
        : null;
    return {
      players: s.players,
      me: me >= 0 ? (me as P) : null,
      board: s.board,
      turn: s.turn,
      alive: s.alive,
      check: SEATS.map((x) => s.alive[x]! && inCheck(s, x)),
      lastMove: s.lastMove,
      history: s.history,
      taken: s.taken,
      over: s.over,
      legal,
      clock: clockView(s.clock),
      config: s.config,
      ask: s.ask,
      canUndo: SEATS.map((x) => !s.over && s.alive[x]! && undoTo(s, x) >= 0),
      frames: s.over ? [...s.stack, s].map(({ board, alive, lastMove, taken }) => ({ board, alive, lastMove, taken })) : null,
      mine: me >= 0 && s.missions ? { text: s.missions[me]!.text, progress: missionProgress(s, s.stats, s.missions[me]!, me as P) } : null,
      reveal: s.over && s.missions ? s.missions.map((m) => m.text) : null,
    };
  },

  result(s) {
    if (!s.over) return null;
    const w = s.over.winner;
    return {
      winners: w === null ? [] : [s.players[w]!.id],
      title: w === null ? 'Partie nulle' : `Victoire des ${SIDE_NAME[w]} (${s.players[w]!.name})`,
      detail: s.over.reason,
    };
  },

  seating: (s) => s.players.map((p) => [p.id]),

  feats: (s) => {
    const w = s.over?.winner;
    return w !== null && w !== undefined && s.missions && missionDone(s, s.stats, s.missions[w]!, w) ? [{ player: s.players[w]!.id, label: s.missions[w]!.text }] : [];
  },

  bot: chess3Bot,

  hotseat: { needsPrivacy: (s) => !!s.missions },
};
