import type { GameMeta, GameModule, PlayerId, PlayerInfo } from '@arcade/game-sdk';
import { clockDeadline, clockView, newClock, passTurn, timeSetting, timeoutReason, type Clock } from './clock';
import { chessBot } from './bot';
import {
  MDEF,
  MISSION_LIST,
  allActions,
  checkCard,
  dealCards,
  dealSecrets,
  findPiece,
  foggyText,
  inCheck,
  legalMoves,
  simMove,
  newCore,
  placeQueen,
  placeSquares,
  play,
  playFreeCard,
  secretView,
  vision,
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
  /** Devinettes : une tentative par camp. Hors de `core`, car un retour en arrière ne les efface pas. */
  guesses: Record<Color, { text: string; ok: boolean } | null>;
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
  cards: { label: 'Cartes pouvoir', hint: 'Trois cartes à usage unique : bouclier, gel, téléportation…' },
  fog: { label: 'Brouillard', hint: 'Tu ne vois que les cases que tes pièces atteignent.' },
  blind: { label: 'À l’aveugle', hint: 'Les pièces sont invisibles : on joue de mémoire.' },
};

const DEFAULTS: ChessConfig = {
  modes: [],
  constraints: 2,
  reward: 'win',
  walled: true,
  missionPick: 'choose',
  guess: true,
  bot: 'normal',
  teams: 'balanced',
  time: 'none',
};
const withMode = (m: (typeof MODES)[number]) => (config: Record<string, unknown>) => Array.isArray(config.modes) && config.modes.includes(m);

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
      key: 'bot',
      label: 'Niveau des bots',
      choices: [
        { value: 'easy', label: 'Facile', hint: 'Joue presque au hasard.' },
        { value: 'normal', label: 'Moyen', hint: 'Ne laisse pas traîner ses pièces.' },
        { value: 'hard', label: 'Difficile', hint: 'Réfléchit plusieurs coups à l’avance.' },
      ],
    },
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
      showIf: withMode('missions'),
      choices: [0, 1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) })),
    },
    {
      key: 'reward',
      label: 'Mission réussie',
      showIf: withMode('missions'),
      choices: [
        { value: 'win', label: 'Victoire immédiate' },
        { value: 'queen', label: 'Une dame en renfort', hint: 'À poser sur une case vide, sans donner échec.' },
      ],
    },
    {
      key: 'missionPick',
      label: 'Choix de la mission',
      showIf: withMode('missions'),
      choices: [
        { value: 'choose', label: 'À choisir parmi trois', hint: 'Chacun choisit en secret, toujours dans le même niveau.' },
        { value: 'random', label: 'Tirée au hasard' },
      ],
    },
    {
      key: 'guess',
      label: 'Deviner la mission adverse',
      showIf: withMode('missions'),
      choices: [
        { value: true, label: 'Une tentative par camp', hint: 'Juste : sa mission est annulée. Faux : il découvre la tienne.' },
        { value: false, label: 'Non' },
      ],
    },
    {
      key: 'walled',
      label: 'Roi enfermé (Cases effondrées)',
      showIf: withMode('vanish'),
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
    'Cartes pouvoir : les deux camps reçoivent les mêmes trois cartes, à usage unique. Une seule carte par tour. Bouclier, Gel et Double coup se jouent avant ton coup ; Téléportation et Résurrection le remplacent.',
    'Brouillard : tu ne vois que tes pièces et les cases qu’elles peuvent atteindre. Les coups adverses restent secrets, sauf les prises. Tu es toujours prévenu si ton roi est en échec.',
    'Deviner la mission : une fois par partie, à ton tour, tu peux désigner la mission adverse. Si tu as raison, elle est annulée. Si tu te trompes, l’adversaire découvre la tienne.',
    'À l’aveugle : les pièces sont invisibles. Tape tes coups (e2e4, O-O, e7e8=D) ou touche les cases.',
    'Équipes : à 3 joueurs ou plus, les joueurs d’un même camp jouent un coup chacun, à tour de rôle (2 contre 1, 2 contre 2, 4 contre 1…). L’équipe partage les mêmes secrets.',
    'En ligne : prémove (touche une pièce puis sa case pendant le tour adverse) et flèches au clic droit, comme sur les sites d’échecs.',
  ],
  hotseatDefaults: DEFAULTS,
};

const colorOf = (s: ChessState, id: PlayerId): Color | null =>
  s.players.w.some((p) => p.id === id) ? 'w' : s.players.b.some((p) => p.id === id) ? 'b' : null;
/** Joueur de l'équipe qui doit jouer le prochain coup de ce camp. */
const current = (s: ChessState, c: Color) => s.players[c][s.core.rot[c] % s.players[c].length]!;
const teamNames = (s: ChessState, c: Color) => s.players[c].map((p) => p.name).join(', ');
const secretsOn = (cfg: ChessConfig) => has(cfg, 'missions') || has(cfg, 'imposter');
/** L'écran ne doit être vu que par un camp. */
const privateOn = (cfg: ChessConfig) => secretsOn(cfg) || has(cfg, 'fog');

/** Préparatifs terminés pour ce camp : mission choisie, traîtres désignés. */
const ready = (core: Core, c: Color) => !core.secrets[c].options && (!has(core.cfg, 'imposter') || core.secrets[c].traitors.length > 0);
/** Passe à la partie quand les deux camps sont prêts. */
function prepared(s: ChessState, core: Core): ChessState {
  const picked = { w: ready(core, 'w'), b: ready(core, 'b') };
  return { ...s, core, picked, phase: picked.w && picked.b ? 'play' : 'pick' };
}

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

/** Brouillard : on ne propose pas d'échange avec une pièce invisible… sauf s'il ne reste aucun autre coup. */
function foggyLegal(legal: Legal, hides: (r: number, c: number) => boolean): Legal {
  const swaps = legal.swaps.filter((a) => !hides(a.tr, a.tc));
  return legal.moves.length || legal.flips.length || legal.place.length || swaps.length ? { ...legal, swaps } : legal;
}

/** Position à laquelle revenir : juste avant le dernier coup de ce camp (-1 s'il n'a pas encore joué). */
const undoTo = (s: ChessState, c: Color) => s.stack.map((k) => k.turn).lastIndexOf(c);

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
    const i = undoTo(s, other(c));
    const core = structuredClone(s.stack[i]!);
    // Une mission devinée le reste.
    for (const k of ['w', 'b'] as const) if (s.guesses[k]?.ok) core.secrets[other(k)].cancelled = true;
    return { ...s, core, stack: s.stack.slice(0, i), undoRequest: null, drawOffer: null, pending: null, phase: 'play' };
  }
  if (mv.t === 'pick') {
    const core = structuredClone(s.core);
    core.secrets[c].traitors = [mv.pawn, mv.piece];
    return prepared(s, core);
  }
  if (mv.t === 'mission') {
    const core = structuredClone(s.core);
    core.secrets[c].mission = core.secrets[c].options![mv.i]!;
    core.secrets[c].options = null;
    return prepared(s, core);
  }
  if (mv.t === 'guess') {
    const right = s.core.secrets[other(c)].mission?.key === mv.key;
    const text = MISSION_LIST.find((m) => m.key === mv.key)!.text;
    const core = structuredClone(s.core);
    if (right) core.secrets[other(c)].cancelled = true;
    return { ...s, core, guesses: { ...s.guesses, [c]: { text, ok: right } } };
  }
  if (mv.t === 'card' && mv.k !== 'teleport' && mv.k !== 'revive') return { ...s, core: playFreeCard(s.core, c, mv) };
  let core: Core;
  let pending: ChessState['pending'] = null;
  const stack = mv.t === 'place' ? s.stack : [...s.stack, s.core];
  if (mv.t === 'place') core = placeQueen(s.core, mv.r, mv.c, s.pending!);
  else if (mv.t === 'card') {
    const to = { tr: mv.tr!, tc: mv.tc! };
    const out = play(s.core, mv.k === 'teleport' ? { t: 'teleport', fr: mv.fr!, fc: mv.fc!, ...to } : { t: 'revive', ...to });
    core = out.s;
    pending = out.pending;
  }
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
  if (next.clock.turnStart === null) return prev.phase === 'pick' || next.core.history.length === 0 ? next : { ...next, clock: { ...next.clock, turnStart: now } };
  if (next.core.turn !== prev.core.turn) return { ...next, clock: passTurn(next.clock, seat(prev.core.turn), now) };
  return next;
}

export const chess: GameModule<ChessState, ChessMove, ChessView, ChessConfig> = {
  meta: chessMeta,
  configSchema,
  defaultConfig: DEFAULTS,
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
    if (has(config, 'cards')) dealCards(core, rng);
    const picked = { w: ready(core, 'w'), b: ready(core, 'b') };
    return {
      players: { w: white, b: black },
      core,
      phase: picked.w && picked.b ? 'play' : 'pick',
      picked,
      guesses: { w: null, b: null },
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
      return undoTo(s, c) >= 0 ? null : 'Aucun de tes coups à annuler.';
    }
    if (mv.t === 'undo-accept' || mv.t === 'undo-decline') return s.undoRequest === other(c) ? null : 'Aucune demande d’annulation.';
    if (mv.t === 'draw-decline') return s.drawOffer === other(c) ? null : 'Aucune nulle proposée.';
    if (mv.t === 'draw-accept') return s.drawOffer === other(c) ? null : 'Aucune nulle proposée.';
    if (s.undoRequest || s.drawOffer) return 'Une demande attend la réponse de l’adversaire.';
    if (mv.t === 'draw-offer') return s.phase !== 'play' ? 'La partie n’a pas commencé.' : s.drawOffer === c ? 'Nulle déjà proposée.' : null;
    if (mv.t === 'pick') {
      if (s.phase !== 'pick' || !has(s.core.cfg, 'imposter') || s.core.secrets[c].traitors.length) return 'Pas de traître à choisir maintenant.';
      const pawn = findPiece(s.core, mv.pawn),
        piece = findPiece(s.core, mv.piece);
      const pp = pawn && s.core.board[pawn[0]][pawn[1]],
        pc = piece && s.core.board[piece[0]][piece[1]];
      if (!pp || pp.color === c || pp.type !== 'p') return 'Choisis un pion adverse.';
      if (!pc || pc.color === c || pc.type === 'p' || pc.type === 'k') return 'Choisis une pièce adverse (pas le roi).';
      return null;
    }
    if (mv.t === 'mission') return s.phase === 'pick' && s.core.secrets[c].options?.[mv.i] ? null : 'Pas de mission à choisir.';
    if (s.core.turn !== c) return 'Ce n’est pas ton tour.';
    if (current(s, c).id !== by) return `C’est à ${current(s, c).name} de jouer ce coup pour ton équipe.`;
    if (mv.t === 'place') {
      if (s.phase !== 'place') return 'Pas de dame à poser.';
      return placeSquares(s.core, c).some(([r, cc]) => r === mv.r && cc === mv.c) ? null : 'Pose la dame sur une case vide, sans donner échec.';
    }
    if (s.phase !== 'play') return 'Pas maintenant.';
    if (mv.t === 'guess') {
      const op = s.core.secrets[other(c)];
      if (!has(s.core.cfg, 'missions') || !s.core.cfg.guess) return 'On ne devine pas les missions dans cette partie.';
      if (s.guesses[c]) return 'Tu as déjà tenté ta chance.';
      if (op.done || !op.mission) return 'Trop tard : sa mission est déjà réussie.';
      return Object.hasOwn(MDEF, mv.key) ? null : 'Mission inconnue.';
    }
    if (mv.t === 'card') {
      if (mv.k === 'freeze' && has(s.core.cfg, 'fog') && !vision(s.core, c)[mv.fr ?? 0]?.[mv.fc ?? 0]) return 'Tu ne vois pas cette case.';
      return checkCard(s.core, c, mv);
    }
    const a = allActions(s.core, c);
    if (mv.t === 'move') {
      const m = a.moves.find((x) => x.fr === mv.fr && x.fc === mv.fc && x.tr === mv.tr && x.tc === mv.tc);
      if (m) return null;
      if (s.core.double && legalMoves(s.core, c).some((x) => x.fr === mv.fr && x.fc === mv.fc && x.tr === mv.tr && x.tc === mv.tc && inCheck(simMove(s.core, x), other(c))))
        return 'Le premier coup d’un Double coup ne peut pas donner échec.';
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
    const legalColor = me ? (current(s, me).id === viewer ? me : null) : privateOn(core.cfg) ? null : core.turn;
    // Brouillard : chacun ne reçoit que ce que ses pièces voient. Sans camp (spectateur), on ne montre
    // que les pièces repérées par l'adversaire, sinon un second onglet suffirait pour tricher.
    const foggy = has(core.cfg, 'fog') && s.phase !== 'over' && s.phase !== 'pick';
    const seen = foggy ? { w: vision(core, 'w'), b: vision(core, 'b') } : null;
    const hides = (r: number, c: number) => (seen ? (me ? !seen[me][r]![c] : !(seen.w[r]![c] && seen.b[r]![c])) : false);
    const fog = seen ? Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, c) => hides(r, c))) : null;
    const board = seen ? core.board.map((row: ({ color: Color } | null)[], r: number) => row.map((p, c) => (p && (me === p.color || seen[other(p.color)][r]![c]) && (me === null || me === p.color || !hides(r, c)) ? p : null))) : core.board;
    const visible = (q?: [number, number]) => (q && !hides(q[0], q[1]) ? q : undefined);
    const legal = legalColor ? legalFor(s, legalColor) : null;
    const spots = (ids: (number | null)[]) =>
      ids.flatMap((id) => {
        const pos = id === null ? null : findPiece(core, id);
        return pos && !hides(pos[0], pos[1]) ? [pos] : [];
      });
    return {
      phase: s.phase,
      players: s.players,
      current: { w: current(s, 'w').id, b: current(s, 'b').id },
      me,
      config: core.cfg,
      board,
      fog,
      cards: core.cards,
      cardPlayed: core.cardPlayed,
      double: core.double,
      shielded: spots([core.shield.w, core.shield.b]),
      frozen: spots([core.frozen.w, core.frozen.b]),
      guesses: s.guesses,
      exposed: me && s.guesses[other(me)]?.ok === false ? (core.secrets[other(me)].mission?.text ?? null) : null,
      needTraitors: !!me && s.phase === 'pick' && has(core.cfg, 'imposter') && !core.secrets[me].traitors.length,
      turn: core.turn,
      holes: core.holes,
      visits: seen ? core.visits.map((row: number[], r: number) => row.map((v, c) => (hides(r, c) ? 0 : v))) : core.visits,
      lastMove: seen ? (core.lastMove ? { from: visible(core.lastMove.from), to: visible(core.lastMove.to) } : null) : core.lastMove,
      history: seen ? core.history.map((h) => (h.c === me ? h : foggyText(h))) : core.history,
      taken: core.taken,
      swapsLeft: core.swaps,
      check: s.phase !== 'over' && inCheck(core, core.turn),
      drawOffer: s.drawOffer,
      undoRequest: s.undoRequest,
      clock: clockView(s.clock),
      canUndo: { w: s.phase === 'play' && undoTo(s, 'w') >= 0, b: s.phase === 'play' && undoTo(s, 'b') >= 0 },
      frames: s.phase === 'over' ? [...s.stack, core].map((k) => ({ board: k.board, holes: k.holes, visits: k.visits, lastMove: k.lastMove, taken: k.taken })) : null,
      picked: s.picked,
      over: core.over,
      mine: me && secretsOn(core.cfg) ? secretView(core, me, fog ?? undefined) : null,
      legal: legal && seen ? foggyLegal(legal, hides) : legal,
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

  feats: (s) =>
    (['w', 'b'] as const).flatMap((c) => {
      const sec = s.core.secrets[c];
      const label = MISSION_LIST.find((m) => m.key === sec.mission?.key)?.text;
      return sec.done && label ? s.players[c].map((p) => ({ player: p.id, label })) : [];
    }),

  bot: chessBot,

  hotseat: {
    needsPrivacy: (s) => privateOn(s.core.cfg),
  },
};
