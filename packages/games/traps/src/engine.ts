import type { GameMeta, GameModule, PlayerId, PlayerInfo, Rng } from '@arcade/game-sdk';
import { trapsBot } from './bot';
import { WINS, configSchema, moveSchema, type Disc, type Phase, type TrapsConfig, type TrapsMove, type TrapsView } from './shared';

interface P {
  id: PlayerId;
  name: string;
  /** Coffres possédés (pile + main). */
  discs: Disc[];
  /** Pile posée cette manche, du bas vers le haut. */
  stack: Disc[];
  /** Nombre de coffres ouverts sur la pile (depuis le haut). */
  opened: number;
  wins: number;
  passed: boolean;
}

export interface TrapsState {
  config: TrapsConfig;
  players: P[];
  phase: Phase;
  /** Index du joueur courant. */
  turn: number;
  bid: { by: number; n: number } | null;
  /** Index du joueur qui commencera la prochaine manche. */
  starter: number;
  last: TrapsView['last'];
  winners: PlayerId[];
}

export const trapsMeta: GameMeta = {
  id: 'traps',
  name: 'Coffres Piégés',
  tagline: 'Des coffres pleins d’or… et un piège caché. Bluffez, misez, ouvrez sans trembler.',
  minPlayers: 3,
  maxPlayers: 6,
  durationMinutes: [15, 30],
  supportsHotseat: true,
  supportsBots: true,
  settings: [
    {
      key: 'traps',
      label: 'Pièges par joueur',
      choices: [
        { value: 1, label: '1 piège et 3 coffres d’or', hint: 'La règle de base.' },
        { value: 2, label: '2 pièges et 2 coffres d’or', hint: 'Plus vicieux.' },
      ],
    },
  ],
  rules: [
    'Chaque pirate possède 4 coffres : 3 pleins d’or et 1 piégé (réglable). Les autres ne savent jamais lesquels il lui reste.',
    'Chaque manche, tout le monde pose d’abord en secret un coffre, face cachée, devant soi.',
    'Puis, chacun son tour : poser un coffre de plus sur sa pile, OU lancer les enchères en annonçant combien de coffres on se croit capable d’ouvrir sans tomber sur un piège.',
    'Une fois les enchères lancées, on surenchérit ou on passe. Le dernier en lice (ou celui qui annonce tous les coffres posés) doit ouvrir.',
    'L’ouvreur commence obligatoirement par TOUTE sa propre pile, puis choisit chez les autres, toujours le coffre du dessus.',
    'Que de l’or : manche gagnée. Deux manches gagnées et c’est la victoire.',
    'Un piège : l’ouvreur perd un coffre au hasard, définitivement. Sans coffre, il est éliminé. Le propriétaire du piège commence la manche suivante.',
    'Le dernier pirate encore en jeu gagne aussi.',
  ],
  hotseatDefaults: { traps: 1 },
};

const alive = (p: P) => p.discs.length > 0;
const hand = (p: P): Disc[] => {
  const h = [...p.discs];
  for (const d of p.stack) h.splice(h.indexOf(d), 1);
  return h;
};
const total = (s: TrapsState) => s.players.reduce((n, p) => n + p.stack.length, 0);

function nextAlive(s: TrapsState, from: number, skipPassed = false): number {
  const n = s.players.length;
  for (let k = 1; k <= n; k++) {
    const i = (from + k) % n;
    const p = s.players[i]!;
    if (alive(p) && !(skipPassed && p.passed)) return i;
  }
  return from;
}

function newRound(s: TrapsState): TrapsState {
  const players = s.players.map((p) => ({ ...p, stack: [], opened: 0, passed: false }));
  let starter = s.starter;
  if (!alive(players[starter]!)) starter = nextAlive({ ...s, players }, starter);
  return { ...s, players, phase: 'place', turn: starter, bid: null, last: null };
}

/** Ouvre un coffre en haut de la pile de `owner` ; renvoie l'état (révélation finie ou non). */
function open(s: TrapsState, owner: number, rng: Rng): TrapsState {
  const players = s.players.map((p) => ({ ...p }));
  const o = players[owner]!;
  const disc = o.stack[o.stack.length - 1 - o.opened]!;
  o.opened += 1;
  const opened = players.reduce((n, p) => n + p.opened, 0);
  const bid = s.bid!;
  const me = players[bid.by]!;
  if (disc === 'trap') {
    const lost = me.discs.splice(rng.int(me.discs.length), 1)[0]!;
    const eliminated = me.discs.length === 0;
    const starter = owner !== bid.by ? owner : eliminated ? nextAlive({ ...s, players }, bid.by) : bid.by;
    const left = players.filter(alive);
    const next: TrapsState = {
      ...s,
      players,
      phase: 'result',
      starter,
      last: { by: me.id, n: bid.n, success: false, trapOf: players[owner]!.id, lostDisc: lost, eliminated },
    };
    if (left.length === 1) return { ...next, phase: 'over', winners: [left[0]!.id] };
    return next;
  }
  if (opened >= bid.n) {
    me.wins += 1;
    const next: TrapsState = {
      ...s,
      players,
      phase: 'result',
      starter: bid.by,
      last: { by: me.id, n: bid.n, success: true, trapOf: null, lostDisc: null, eliminated: false },
    };
    if (me.wins >= WINS) return { ...next, phase: 'over', winners: [me.id] };
    return next;
  }
  return { ...s, players };
}

/** L'ouvreur retourne d'abord toute sa pile. */
function startReveal(s: TrapsState, rng: Rng): TrapsState {
  let st: TrapsState = { ...s, phase: 'reveal', turn: s.bid!.by };
  const me = () => st.players[st.bid!.by]!;
  while (st.phase === 'reveal' && me().opened < me().stack.length) st = open(st, st.bid!.by, rng);
  return st;
}

export const traps: GameModule<TrapsState, TrapsMove, TrapsView, TrapsConfig> = {
  meta: trapsMeta,
  configSchema,
  defaultConfig: { traps: 1 },
  moveSchema,

  setup(players: PlayerInfo[], config, rng: Rng) {
    const discs = (): Disc[] => [...Array(4 - config.traps).fill('gold'), ...Array(config.traps).fill('trap')];
    const ps: P[] = rng.shuffle(players).map((p) => ({ id: p.id, name: p.name, discs: discs(), stack: [], opened: 0, wins: 0, passed: false }));
    return newRound({ config, players: ps, phase: 'place', turn: 0, bid: null, starter: 0, last: null, winners: [] });
  },

  expectedActors(s) {
    if (s.phase === 'place') return s.players.filter((p) => alive(p) && !p.stack.length).map((p) => p.id);
    if (s.phase === 'turn' || s.phase === 'bid' || s.phase === 'reveal') return [s.players[s.turn]!.id];
    if (s.phase === 'result') return [s.players[s.starter]!.id];
    return [];
  },

  validate(s, by, move) {
    const i = s.players.findIndex((p) => p.id === by);
    const p = s.players[i];
    if (!p) return 'Tu ne joues pas dans cette partie.';
    if (!alive(p)) return 'Tu as perdu tous tes coffres.';
    const mine = s.turn === i;
    switch (move.type) {
      case 'place':
        if (s.phase !== 'place' || p.stack.length) return 'Ce n’est pas le moment.';
        return hand(p).includes(move.disc) ? null : 'Tu n’as plus ce coffre.';
      case 'add':
        if (s.phase !== 'turn' || !mine) return 'Ce n’est pas ton tour.';
        return hand(p).includes(move.disc) ? null : 'Tu n’as plus ce coffre en main.';
      case 'bid': {
        if (!mine || (s.phase !== 'turn' && s.phase !== 'bid')) return 'Ce n’est pas ton tour.';
        const min = s.bid ? s.bid.n + 1 : 1;
        if (move.n < min) return `Annonce au moins ${min}.`;
        if (move.n > total(s)) return `Il n’y a que ${total(s)} coffres posés.`;
        return null;
      }
      case 'pass':
        return s.phase === 'bid' && mine ? null : 'Tu ne peux pas passer maintenant.';
      case 'flip': {
        if (s.phase !== 'reveal' || !mine) return 'Ce n’est pas à toi d’ouvrir.';
        const o = s.players.find((x) => x.id === move.player);
        if (!o || o.id === by) return 'Choisis la pile d’un autre pirate.';
        return o.opened < o.stack.length ? null : 'Cette pile est déjà entièrement ouverte.';
      }
      case 'next':
        return s.phase === 'result' && s.starter === i ? null : 'Ce n’est pas à toi de continuer.';
    }
  },

  apply(s, by, move, rng) {
    const i = s.players.findIndex((p) => p.id === by);
    switch (move.type) {
      case 'place': {
        const players = s.players.map((p, k) => (k === i ? { ...p, stack: [move.disc] } : p));
        const st = { ...s, players };
        return players.every((p) => !alive(p) || p.stack.length) ? { ...st, phase: 'turn' } : st;
      }
      case 'add': {
        const players = s.players.map((p, k) => (k === i ? { ...p, stack: [...p.stack, move.disc] } : p));
        return { ...s, players, turn: nextAlive({ ...s, players }, i) };
      }
      case 'bid': {
        const st: TrapsState = { ...s, phase: 'bid', bid: { by: i, n: move.n } };
        if (move.n === total(s)) return startReveal(st, rng);
        const nxt = nextAlive(st, i, true);
        return nxt === i ? startReveal(st, rng) : { ...st, turn: nxt };
      }
      case 'pass': {
        const players = s.players.map((p, k) => (k === i ? { ...p, passed: true } : p));
        const st = { ...s, players };
        const still = players.filter((p) => alive(p) && !p.passed);
        if (still.length === 1) return startReveal(st, rng);
        return { ...st, turn: nextAlive(st, i, true) };
      }
      case 'flip':
        return open(s, s.players.findIndex((p) => p.id === move.player), rng);
      case 'next':
        return newRound(s);
    }
  },

  view(s, viewer): TrapsView {
    const me = s.players.find((p) => p.id === viewer);
    const showAll = s.phase === 'over';
    return {
      config: s.config,
      phase: s.phase,
      players: s.players.map((p) => ({
        id: p.id,
        name: p.name,
        owned: p.discs.length,
        stack: p.stack.length,
        opened: p.stack.slice(showAll ? 0 : p.stack.length - p.opened).reverse(),
        wins: p.wins,
        alive: alive(p),
        passed: p.passed,
      })),
      current: s.phase === 'result' ? s.players[s.starter]!.id : s.phase === 'over' || s.phase === 'place' ? null : s.players[s.turn]!.id,
      bid: s.bid ? { by: s.players[s.bid.by]!.id, n: s.bid.n } : null,
      totalPlaced: total(s),
      me: me && alive(me) ? { hand: hand(me), stack: me.stack } : me ? { hand: [], stack: [] } : null,
      ready: s.players.filter((p) => p.stack.length).map((p) => p.id),
      last: s.last,
      winners: s.winners,
    };
  },

  result(s) {
    if (s.phase !== 'over') return null;
    const w = s.players.find((p) => p.id === s.winners[0])!;
    return {
      winners: s.winners,
      title: `${w.name} remporte le butin !`,
      detail: w.wins >= WINS ? 'Deux manches gagnées sans tomber dans un piège.' : 'Dernier pirate encore en jeu.',
    };
  },

  bot: trapsBot,
  hotseat: { needsPrivacy: (s) => s.phase === 'place' || s.phase === 'turn' },
};
