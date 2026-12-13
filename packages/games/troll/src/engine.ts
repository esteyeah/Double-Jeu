import type { GameMeta, GameModule, PlayerId, PlayerInfo, Rng } from '@arcade/game-sdk';
import { configSchema, moveSchema, type Phase, type RoundReport, type TrollConfig, type TrollMove, type TrollView } from './shared';

export interface TrollState {
  config: TrollConfig;
  players: { id: PlayerId; name: string }[];
  round: number;
  phase: Phase;
  trolls: PlayerId[];
  seen: PlayerId[];
  won: boolean | null;
  votes: Record<PlayerId, PlayerId[]>;
  scores: Record<PlayerId, number>;
  report: RoundReport | null;
  winners: PlayerId[];
}

export const trollMeta: GameMeta = {
  id: 'troll',
  name: 'Le Trolleur',
  tagline: 'Piochez une carte, lancez une vraie partie de jeu vidéo… et démasquez celui qui la sabote en douce.',
  minPlayers: 3,
  maxPlayers: 12,
  durationMinutes: [15, 60],
  supportsHotseat: true,
  supportsBots: false,
  settings: [
    {
      key: 'trolls',
      label: 'Nombre de trolleurs',
      choices: [
        { value: 1, label: '1 trolleur' },
        { value: 2, label: '2 trolleurs', hint: 'À partir de 5 joueurs.' },
        { value: 3, label: '3 trolleurs', hint: 'À partir de 7 joueurs.' },
        { value: 'random', label: 'Aléatoire', hint: 'De 0 à plusieurs trolleurs : personne ne sait combien.' },
      ],
    },
    {
      key: 'rounds',
      label: 'Nombre de parties',
      choices: [
        { value: 1, label: '1 partie' },
        { value: 3, label: '3 parties', hint: 'Les rôles changent à chaque partie.' },
        { value: 5, label: '5 parties' },
      ],
    },
    {
      key: 'allies',
      label: 'Entre trolleurs',
      choices: [
        { value: true, label: 'Ils se connaissent' },
        { value: false, label: 'Chacun pour soi', hint: 'Un trolleur ne sait pas qui sont les autres.' },
      ],
    },
  ],
  rules: [
    'Chacun pioche une carte en secret : une carte rouge « Trolleur », ou une carte « Joueur normal ».',
    'Lancez ensuite une vraie partie de jeu vidéo ensemble (n’importe lequel : foot, course, tir, battle royale…). Les joueurs normaux jouent pour gagner ; les trolleurs doivent faire perdre l’équipe sans se faire repérer.',
    'Partie finie ? Indiquez sur le site si l’équipe a gagné ou perdu, puis chacun désigne en secret le ou les joueurs qu’il soupçonne.',
    'Mode aléatoire : le nombre de trolleurs est tiré au hasard à chaque partie (il peut n’y en avoir aucun !) et reste secret. Chacun désigne autant de suspects qu’il veut, ou personne ; un mauvais suspect coûte 1 point.',
    'Un trolleur est « cramé » si au moins la moitié des autres joueurs l’ont désigné.',
    'Joueur normal : +1 par trolleur bien désigné, +1 si l’équipe a gagné. Trolleur : +3 s’il n’est pas cramé, +1 si l’équipe a perdu.',
    'Les rôles sont redistribués à chaque partie. Le plus gros score à la fin gagne.',
  ],
  hotseatDefaults: { trolls: 1, rounds: 3, allies: true },
};

/** Nombre de trolleurs réellement distribués : toujours moins de la moitié de la table. */
export const trollsFor = (players: number, wanted: number) => Math.max(1, Math.min(wanted, Math.floor((players - 1) / 2)));
/** Nombre maximum de trolleurs en mode aléatoire. */
export const maxTrolls = (players: number) => Math.max(1, Math.min(3, Math.floor((players - 1) / 2)));
const isRandom = (c: TrollConfig) => c.trolls === 'random';

function deal(s: TrollState, rng: Rng): TrollState {
  const cap = maxTrolls(s.players.length);
  const n = s.config.trolls === 'random' ? rng.int(cap + 1) : trollsFor(s.players.length, s.config.trolls);
  const trolls = rng.shuffle(s.players.map((p) => p.id)).slice(0, n);
  return { ...s, trolls, phase: 'roles', seen: [], won: null, votes: {}, report: null };
}

function score(s: TrollState): TrollState {
  const others = s.players.length - 1;
  const against = (t: PlayerId) => Object.entries(s.votes).filter(([by, v]) => by !== t && v.includes(t)).length;
  const caught = s.trolls.filter((t) => against(t) * 2 >= others);
  const gains: Record<PlayerId, number> = {};
  for (const p of s.players) {
    const id = p.id;
    if (s.trolls.includes(id)) {
      gains[id] = (caught.includes(id) ? 0 : 3) + (s.won ? 0 : 1);
    } else {
      const mine = s.votes[id] ?? [];
      const right = mine.filter((v) => s.trolls.includes(v)).length;
      // Mode aléatoire : un innocent désigné coûte 1 point ; voir juste qu'il n'y avait personne en rapporte 1.
      const guess = isRandom(s.config) ? Math.max(0, right - (mine.length - right)) + (!s.trolls.length && !mine.length ? 1 : 0) : right;
      gains[id] = guess + (s.won ? 1 : 0);
    }
  }
  const scores = { ...s.scores };
  for (const [id, g] of Object.entries(gains)) scores[id] = (scores[id] ?? 0) + g;
  return {
    ...s,
    scores,
    phase: 'reveal',
    report: { trolls: s.trolls, won: !!s.won, votes: s.votes, caught, gains },
  };
}

export const troll: GameModule<TrollState, TrollMove, TrollView, TrollConfig> = {
  meta: trollMeta,
  configSchema,
  defaultConfig: { trolls: 1, rounds: 3, allies: true },
  moveSchema,

  canStart(players, config) {
    if (config.trolls !== 'random' && config.trolls > 1 && trollsFor(players, config.trolls) < config.trolls)
      return `Il faut au moins ${config.trolls * 2 + 1} joueurs pour ${config.trolls} trolleurs (sinon ils seraient trop nombreux).`;
    return null;
  },

  setup(players: PlayerInfo[], config, rng: Rng) {
    const ps = players.map((p) => ({ id: p.id, name: p.name }));
    const base: TrollState = {
      config,
      players: ps,
      round: 1,
      phase: 'roles',
      trolls: [],
      seen: [],
      won: null,
      votes: {},
      scores: Object.fromEntries(ps.map((p) => [p.id, 0])),
      report: null,
      winners: [],
    };
    return deal(base, rng);
  },

  expectedActors(s) {
    const ids = s.players.map((p) => p.id);
    if (s.phase === 'roles') return ids.filter((id) => !s.seen.includes(id));
    if (s.phase === 'play') return ids;
    if (s.phase === 'vote') return ids.filter((id) => !(id in s.votes));
    if (s.phase === 'reveal') return ids;
    return [];
  },

  validate(s, by, move) {
    if (!s.players.some((p) => p.id === by)) return 'Tu ne joues pas dans cette partie.';
    switch (move.type) {
      case 'seen':
        if (s.phase !== 'roles') return 'Les rôles sont déjà distribués.';
        return s.seen.includes(by) ? 'Tu as déjà vu ton rôle.' : null;
      case 'end':
        return s.phase === 'play' ? null : 'Aucune partie en cours.';
      case 'vote': {
        if (s.phase !== 'vote') return 'Ce n’est pas le moment de voter.';
        if (by in s.votes) return 'Tu as déjà voté.';
        const n = s.trolls.length;
        if (isRandom(s.config)) {
          if (move.targets.length > maxTrolls(s.players.length)) return `Désigne au plus ${maxTrolls(s.players.length)} suspects.`;
        } else if (move.targets.length !== n) return n === 1 ? 'Désigne un seul suspect.' : `Désigne ${n} suspects.`;
        if (new Set(move.targets).size !== move.targets.length) return 'Désigne des joueurs différents.';
        if (move.targets.includes(by)) return 'Tu ne peux pas te désigner toi-même.';
        if (!move.targets.every((t) => s.players.some((p) => p.id === t))) return 'Joueur inconnu.';
        return null;
      }
      case 'next':
        return s.phase === 'reveal' ? null : 'Pas encore.';
    }
  },

  apply(s, by, move, rng) {
    switch (move.type) {
      case 'seen': {
        const seen = [...s.seen, by];
        return { ...s, seen, phase: seen.length >= s.players.length ? 'play' : 'roles' };
      }
      case 'end':
        return { ...s, won: move.won, phase: 'vote' };
      case 'vote': {
        const votes = { ...s.votes, [by]: move.targets };
        const next = { ...s, votes };
        return Object.keys(votes).length >= s.players.length ? score(next) : next;
      }
      case 'next': {
        if (s.round >= s.config.rounds) {
          const best = Math.max(...Object.values(s.scores));
          return { ...s, phase: 'over', winners: s.players.map((p) => p.id).filter((id) => s.scores[id] === best) };
        }
        return deal({ ...s, round: s.round + 1 }, rng);
      }
    }
  },

  view(s, viewer): TrollView {
    const isTroll = !!viewer && s.trolls.includes(viewer);
    const open = s.phase === 'reveal' || s.phase === 'over';
    return {
      config: s.config,
      phase: s.phase,
      players: s.players,
      round: s.round,
      rounds: s.config.rounds,
      trollCount: isRandom(s.config) && !open ? null : s.trolls.length,
      maxTrolls: isRandom(s.config) ? maxTrolls(s.players.length) : s.trolls.length,
      me:
        viewer && s.players.some((p) => p.id === viewer)
          ? {
              troll: isTroll,
              allies: isTroll && s.config.allies ? s.trolls.filter((t) => t !== viewer) : [],
            }
          : null,
      done: s.phase === 'roles' ? s.seen : s.phase === 'vote' ? Object.keys(s.votes) : [],
      myVote: viewer ? (s.votes[viewer] ?? null) : null,
      scores: s.scores,
      report: open ? s.report : null,
      winners: s.winners,
    };
  },

  result(s) {
    if (s.phase !== 'over') return null;
    const names = s.winners.map((id) => s.players.find((p) => p.id === id)!.name);
    const best = s.scores[s.winners[0]!] ?? 0;
    return {
      winners: s.winners,
      title: names.length === 1 ? `${names[0]} remporte la partie !` : `Égalité : ${names.join(', ')}`,
      detail: `${best} point${best > 1 ? 's' : ''} en ${s.config.rounds} partie${s.config.rounds > 1 ? 's' : ''}.`,
    };
  },

  hotseat: { needsPrivacy: (s) => s.phase === 'roles' || s.phase === 'vote' },
};
