import type { GameMeta, GameModule, PlayerId, PlayerInfo } from '@arcade/game-sdk';
import { clockDeadline, clockView, newClock, passTurn, timeSetting, timeoutReason, type Clock } from './clock';
import { chessBot } from './bot';
import {
  allActions,
  dealSecrets,
  findPiece,
  inCheck,
  newCore,
  placeQueen,
  placeSquares,
  play,
  secretView,
  type Core,
  type MoveFull,
} from './core';
import {
  MODES,
  NAMES,
  configSchema,
  has,
  moveSchema,
  other,
  type ChessConfig,
  type ChessMove,
  type ChessView,
  type Color,
  type HistoryEntry,
  type Legal,
} from './shared';

export interface ChessState {
  /** Équipes : les joueurs d'un camp jouent un coup chacun, à tour de rôle. */
  players: Record<Color, { id: PlayerId; name: string }[]>;
  core: Core;
  phase: 'pick' | 'play' | 'place' | 'over';
  picked: Record<Color, boolean>;
  pending: { text: string; cls: HistoryEntry['cls'] } | null;
  drawOffer: Color | null;
  undoRequest: Color | null;
  clock: Clock;
  /** États avant chaque action, pour revenir en arrière et revoir la partie. */
  stack: Core[];
}

const MODE_LABEL: Record<(typeof MODES)[number], { label: string; hint: string }> = {
  freestyle: { label: 'Freestyle (Chess960)', hint: 'Pièces de la rangée arrière placées au hasard (une des 960 positions).' },
  missions: { label: 'Missions secrètes', hint: 'Contraintes cachées et une mission à réussir.' },
  vanish: { label: 'Cases effondrées', hint: 'Une case se fissure à chaque passage et s’effondre au 3e.' },
  imposter: { label: 'Imposteur', hint: 'Un pion et une pièce adverses peuvent passer dans ton camp.' },
  swap: { label: 'Échange', hint: '3 fois : échange une pièce avec une pièce adverse du même type.' },
  blind: { label: 'À l’aveugle', hint: 'Les pièces sont invisibles : on joue de mémoire.' },
};

export const chessMeta: GameMeta = {
  id: 'chess',
  name: 'Échecs Sournois',
  tagline: 'Les échecs, avec des secrets, des traîtres, des échanges et un plateau qui s’effondre.',
  minPlayers: 2,
  maxPlayers: 8,
  durationMinutes: [10, 40],
  supportsHotseat: true,
  supportsBots: true,
  settings: [
    timeSetting,
    {
      key: 'teams',
      label: 'Équipes (à 3 joueurs ou plus)',
      choices: [
        { value: 'balanced', label: 'Équilibrées', hint: '2 contre 2, 3 contre 2… Chaque camp joue un coup par joueur, à tour de rôle.' },
        { value: 'solo', label: 'Un contre tous', hint: '2 contre 1, 4 contre 1… Un joueur seul face à une équipe.' },
      ],
    },
    {
      key: 'modes',
      label: 'Modes (combinables)',
      kind: 'multi',
      min: 0,
      max: MODES.length,
      choices: MODES.map((m) => ({ value: m, label: MODE_LABEL[m].label, hint: MODE_LABEL[m].hint })),
    },
    {
      key: 'constraints',
      label: 'Contraintes par joueur (Missions secrètes)',
      choices: [0, 1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) })),
    },
    {
      key: 'reward',
      label: 'Mission réussie',
      choices: [
        { value: 'win', label: 'Victoire immédiate' },
        { value: 'queen', label: 'Une dame en renfort', hint: 'À poser sur une case vide, sans donner échec.' },
      ],
    },
    {
      key: 'walled',
      label: 'Roi enfermé (Cases effondrées)',
      choices: [
        { value: true, label: 'Défaite', hint: 'Roi entouré de trous, ou plus aucun coup : défaite.' },
        { value: false, label: 'Pat classique (nulle)' },
      ],
    },
  ],
  rules: [
    'Les règles des échecs classiques s’appliquent : roque, prise en passant, promotion, échec et mat, pat.',
    'Freestyle (Chess960) : la rangée arrière est tirée au hasard parmi 960 positions (fous de couleurs différentes, roi entre les tours), la même pour les deux camps. Pour roquer, touche le roi puis la tour : le roi finit en g ou c, la tour en f ou d, comme au roque classique.',
    'Missions secrètes : chacun reçoit en secret des contraintes (ex. « interdit de jouer dans la colonne E ») et une mission. Si aucun coup ne respecte tes contraintes, elles sont levées pour ce coup. Une mission réussie fait gagner, ou donne une dame à poser, selon le réglage.',
    'Cases effondrées : chaque arrivée d’une pièce fissure la case ; au 3e passage elle s’effondre avec la pièce posée dessus. Les trous bloquent tours, fous, dames et pions ; seuls les cavaliers les sautent.',
    'Imposteur : au début, chacun désigne en secret un pion et une pièce adverses (pas le roi). À ton tour, au lieu de jouer, tu peux faire passer un traître dans ton camp. Chaque traître ne sert qu’une fois.',
    'Échange : trois fois par partie, au lieu de jouer, échange la place d’une de tes pièces avec une pièce adverse du même type (pas le roi), si ton roi n’est pas en échec ensuite.',
    'À l’aveugle : les pièces sont invisibles. Tape tes coups (e2e4, O-O, e7e8=D) ou touche les cases.',
    'Équipes : à 3 joueurs ou plus, les joueurs d’un même camp jouent un coup chacun, à tour de rôle (2 contre 1, 2 contre 2, 4 contre 1…). L’équipe partage les mêmes secrets.',
    'En ligne : prémove (touche une pièce puis sa case pendant le tour adverse) et flèches au clic droit, comme sur les sites d’échecs.',
  ],
  hotseatDefaults: { modes: [], constraints: 2, reward: 'win', walled: true, teams: 'balanced', time: 'none' },
};

const colorOf = (s: ChessState, id: PlayerId): Color | null =>
  s.players.w.some((p) => p.id === id) ? 'w' : s.players.b.some((p) => p.id === id) ? 'b' : null;
/** Joueur de l'équipe qui doit jouer le prochain coup de ce camp. */
const current = (s: ChessState, c: Color) => s.players[c][s.core.rot[c] % s.players[c].length]!;
const teamNames = (s: ChessState, c: Color) => s.players[c].map((p) => p.name).join(', ');
const secretsOn = (cfg: ChessConfig) => has(cfg, 'missions') || has(cfg, 'imposter');

function legalFor(s: ChessState, c: Color): Legal | null {
  if (s.phase === 'place' && s.core.turn === c) return { moves: [], flips: [], swaps: [], lifted: false, place: placeSquares(s.core, c) };
  if (s.phase !== 'play' || s.core.turn !== c) return null;
  const a = allActions(s.core, c);
  return {
    moves: a.moves.map(({ fr, fc, tr, tc, type, capture, needPromo, castle }) => ({ fr, fc, tr, tc, type, capture, needPromo, castle })),
    flips: a.flips,
    swaps: a.swaps,
    lifted: a.lifted,
    place: [],
  };
}

/** Coups à annuler : le sien, plus la réponse adverse si elle a déjà été jouée. */
const undoDepth = (s: ChessState, c: Color) => (s.core.turn === c ? 2 : 1);

function end(s: ChessState, over: { winner: Color | null; reason: string }): ChessState {
  return { ...s, phase: 'over', drawOffer: null, core: { ...s.core, over } };
}

// Applique un coup (sans la pendule, gérée par `tick`).
function applyInner(s: ChessState, by: PlayerId, mv: ChessMove): ChessState {
  const c = colorOf(s, by)!;
  if (mv.t === 'resign') return end(s, { winner: other(c), reason: `Les ${NAMES[c]} abandonnent` });
  if (mv.t === 'draw-offer') return { ...s, drawOffer: c };
  if (mv.t === 'draw-accept') return end(s, { winner: null, reason: 'Nulle d’un commun accord' });
  if (mv.t === 'draw-decline') return { ...s, drawOffer: null };
  if (mv.t === 'undo-request') return { ...s, undoRequest: c };
  if (mv.t === 'undo-decline') return { ...s, undoRequest: null };
  if (mv.t === 'undo-accept') {
    const n = undoDepth(s, other(c));
    const stack = s.stack.slice(0, s.stack.length - n);
    return { ...s, core: s.stack[s.stack.length - n]!, stack, undoRequest: null, drawOffer: null, pending: null, phase: 'play' };
  }
  if (mv.t === 'pick') {
    const core = structuredClone(s.core);
    core.secrets[c].traitors = [mv.pawn, mv.piece];
    const picked = { ...s.picked, [c]: true };
    return { ...s, core, picked, phase: picked.w && picked.b ? 'play' : 'pick' };
  }
  let core: Core;
  let pending: ChessState['pending'] = null;
  const stack = mv.t === 'place' ? s.stack : [...s.stack, s.core];
  if (mv.t === 'place') core = placeQueen(s.core, mv.r, mv.c, s.pending!);
  else {
    const a = allActions(s.core, c);
    let out;
    if (mv.t === 'move') {
      const m = a.moves.find((x) => x.fr === mv.fr && x.fc === mv.fc && x.tr === mv.tr && x.tc === mv.tc)!;
      const full: MoveFull = m.needPromo ? { ...m, promo: mv.promo ?? 'q' } : m;
      out = play(s.core, { t: 'move', m: full });
    } else if (mv.t === 'flip') out = play(s.core, { t: 'flip', a: a.flips.find((x) => x.id === mv.id)! });
    else out = play(s.core, { t: 'swap', a: a.swaps.find((x) => x.fr === mv.fr && x.fc === mv.fc && x.tr === mv.tr && x.tc === mv.tc)! });
    core = out.s;
    pending = out.pending;
  }
  return { ...s, core, stack, pending, drawOffer: null, undoRequest: null, phase: core.over ? 'over' : pending ? 'place' : 'play' };
}

const seat = (c: Color) => (c === 'w' ? 0 : 1);
/** Pendule : le camp qui vient de finir son tour est débité, celle de l'autre démarre. */
function tick(prev: ChessState, next: ChessState, now: number): ChessState {
  if (next.clock.tc === 'none') return next;
  if (next.phase === 'over') return { ...next, clock: passTurn(next.clock, seat(prev.core.turn), now, false) };
  if (next.phase === 'pick') return next;
  // Fin de la phase des traîtres, ou premier coup joué : la pendule démarre.
  if (next.clock.turnStart === null) return prev.phase === 'pick' ? next : { ...next, clock: { ...next.clock, turnStart: now } };
  if (next.core.turn !== prev.core.turn) return { ...next, clock: passTurn(next.clock, seat(prev.core.turn), now) };
  return next;
}

export const chess: GameModule<ChessState, ChessMove, ChessView, ChessConfig> = {
  meta: chessMeta,
  configSchema,
  defaultConfig: { modes: [], constraints: 2, reward: 'win', walled: true, teams: 'balanced', time: 'none' },
  moveSchema,

  setup(players: PlayerInfo[], config, rng, extras) {
    const order = rng.shuffle(players).map((p) => ({ id: p.id, name: p.name }));
    // Équipes équilibrées (2 contre 2, 3 contre 2…) ou un seul joueur contre tous les autres.
    const cut = config.teams === 'solo' ? 1 : Math.ceil(order.length / 2);
    const [first, second] = rng.pick([true, false]) ? [order.slice(0, cut), order.slice(cut)] : [order.slice(cut), order.slice(0, cut)];
    // Revanche avec les mêmes camps : on échange simplement les couleurs.
    const prev = extras?.previousSeating;
    const seatOf = (id: PlayerId) => order.find((p) => p.id === id);
    const swapped = prev?.length === 2 ? ([prev[1]!.map(seatOf), prev[0]!.map(seatOf)] as const) : null;
    const [white, black] =
      swapped &&
      swapped[0].length + swapped[1].length === order.length &&
      Math.min(swapped[0].length, swapped[1].length) === Math.min(cut, order.length - cut) &&
      swapped.every((team) => team.every((p) => p !== undefined))
        ? (swapped as unknown as [typeof first, typeof second])
        : [first, second];
    const core = newCore(config, rng);
    if (has(config, 'missions')) dealSecrets(core, rng);
    return {
      players: { w: white, b: black },
      core,
      phase: has(config, 'imposter') ? 'pick' : 'play',
      picked: { w: false, b: false },
      pending: null,
      drawOffer: null,
      undoRequest: null,
      stack: [],
      clock: newClock(config.time, 2),
    };
  },

  expectedActors(s) {
    if (s.phase === 'over') return [];
    if (s.undoRequest) return [current(s, other(s.undoRequest)).id];
    if (s.drawOffer) return [current(s, other(s.drawOffer)).id];
    if (s.phase === 'pick') return (['w', 'b'] as const).filter((c) => !s.picked[c]).map((c) => current(s, c).id);
    return [current(s, s.core.turn).id];
  },

  validate(s, by, mv) {
    const c = colorOf(s, by);
    if (!c) return 'Tu ne joues pas dans cette partie.';
    if (s.phase === 'over') return 'La partie est terminée.';
    if (mv.t === 'resign') return null;
    if (mv.t === 'undo-request') {
      if (s.phase !== 'play') return 'Pas maintenant.';
      if (s.undoRequest || s.drawOffer) return 'Une demande est déjà en attente.';
      return s.stack.length >= undoDepth(s, c) ? null : 'Aucun de tes coups à annuler.';
    }
    if (mv.t === 'undo-accept' || mv.t === 'undo-decline') return s.undoRequest === other(c) ? null : 'Aucune demande d’annulation.';
    if (mv.t === 'draw-decline') return s.drawOffer === other(c) ? null : 'Aucune nulle proposée.';
    if (mv.t === 'draw-accept') return s.drawOffer === other(c) ? null : 'Aucune nulle proposée.';
    if (s.undoRequest || s.drawOffer) return 'Une demande attend la réponse de l’adversaire.';
    if (mv.t === 'draw-offer') return s.phase !== 'play' ? 'La partie n’a pas commencé.' : s.drawOffer === c ? 'Nulle déjà proposée.' : null;
    if (mv.t === 'pick') {
      if (s.phase !== 'pick' || s.picked[c]) return 'Pas de traître à choisir maintenant.';
      const pawn = findPiece(s.core, mv.pawn),
        piece = findPiece(s.core, mv.piece);
      const pp = pawn && s.core.board[pawn[0]][pawn[1]],
        pc = piece && s.core.board[piece[0]][piece[1]];
      if (!pp || pp.color === c || pp.type !== 'p') return 'Choisis un pion adverse.';
      if (!pc || pc.color === c || pc.type === 'p' || pc.type === 'k') return 'Choisis une pièce adverse (pas le roi).';
      return null;
    }
    if (s.core.turn !== c) return 'Ce n’est pas ton tour.';
    if (current(s, c).id !== by) return `C’est à ${current(s, c).name} de jouer ce coup pour ton équipe.`;
    if (mv.t === 'place') {
      if (s.phase !== 'place') return 'Pas de dame à poser.';
      return placeSquares(s.core, c).some(([r, cc]) => r === mv.r && cc === mv.c) ? null : 'Pose la dame sur une case vide, sans donner échec.';
    }
    if (s.phase !== 'play') return 'Pas maintenant.';
    const a = allActions(s.core, c);
    if (mv.t === 'move') {
      const m = a.moves.find((x) => x.fr === mv.fr && x.fc === mv.fc && x.tr === mv.tr && x.tc === mv.tc);
      if (m) return null;
      const anyLegal = allActions({ ...s.core, cfg: { ...s.core.cfg, modes: s.core.cfg.modes.filter((x) => x !== 'missions') } }, c).moves.some(
        (x) => x.fr === mv.fr && x.fc === mv.fc && x.tr === mv.tr && x.tc === mv.tc,
      );
      return anyLegal ? 'Coup interdit par une de tes contraintes.' : 'Coup impossible.';
    }
    if (mv.t === 'flip') return a.flips.some((x) => x.id === mv.id) ? null : 'Ce traître ne peut pas changer de camp maintenant.';
    if (mv.t === 'swap')
      return a.swaps.some((x) => x.fr === mv.fr && x.fc === mv.fc && x.tr === mv.tr && x.tc === mv.tc) ? null : 'Échange impossible.';
    return 'Coup inconnu.';
  },

  apply(s, by, mv, _rng, now) {
    return tick(s, applyInner(s, by, mv), now);
  },

  deadline(s) {
    if (s.phase === 'over' || s.phase === 'pick') return null;
    return clockDeadline(s.clock, seat(s.core.turn));
  },

  onDeadline(s, _rng, now) {
    const t = s.core.turn;
    return { ...end(s, { winner: other(t), reason: timeoutReason(s.clock, NAMES[t]) }), clock: passTurn(s.clock, seat(t), now, false) };
  },

  view(s, viewer) {
    const me = viewer ? colorOf(s, viewer) : null;
    const core = s.core;
    // Sans information secrète, l'écran partagé peut proposer les coups du joueur au trait.
    const legalColor = me ? (current(s, me).id === viewer ? me : null) : secretsOn(core.cfg) ? null : core.turn;
    return {
      phase: s.phase,
      players: s.players,
      current: { w: current(s, 'w').id, b: current(s, 'b').id },
      me,
      config: core.cfg,
      board: core.board,
      turn: core.turn,
      holes: core.holes,
      visits: core.visits,
      lastMove: core.lastMove,
      history: core.history,
      taken: core.taken,
      swapsLeft: core.swaps,
      check: s.phase !== 'over' && inCheck(core, core.turn),
      drawOffer: s.drawOffer,
      undoRequest: s.undoRequest,
      clock: clockView(s.clock),
      canUndo: { w: s.phase === 'play' && s.stack.length >= undoDepth(s, 'w'), b: s.phase === 'play' && s.stack.length >= undoDepth(s, 'b') },
      frames: s.phase === 'over' ? [...s.stack, core].map((k) => ({ board: k.board, holes: k.holes, visits: k.visits, lastMove: k.lastMove, taken: k.taken })) : null,
      picked: s.picked,
      over: core.over,
      mine: me && secretsOn(core.cfg) ? secretView(core, me) : null,
      legal: legalColor ? legalFor(s, legalColor) : null,
      reveal: s.phase === 'over' && secretsOn(core.cfg) ? { w: secretView(core, 'w'), b: secretView(core, 'b') } : null,
      placing: s.phase === 'place' && s.core.secrets[core.turn].mission ? s.core.secrets[core.turn].mission!.text : null,
    };
  },

  result(s) {
    if (s.phase !== 'over' || !s.core.over) return null;
    const o = s.core.over;
    return {
      winners: o.winner ? s.players[o.winner].map((p) => p.id) : [],
      title: o.winner ? `Victoire des ${NAMES[o.winner]} (${teamNames(s, o.winner)})` : 'Partie nulle',
      detail: o.reason,
    };
  },

  seating: (s) => [s.players.w.map((p) => p.id), s.players.b.map((p) => p.id)],

  bot: chessBot,

  hotseat: {
    needsPrivacy: (s) => secretsOn(s.core.cfg),
  },
};
