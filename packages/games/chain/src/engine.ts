import type { GameMeta, GameModule, PlayerId, PlayerInfo, Rng } from '@arcade/game-sdk';
import { THEMES } from './themes';
import { configSchema, moveSchema, type ChainConfig, type ChainMove, type ChainView, type Line, type Phase } from './shared';

export interface ChainState {
  config: ChainConfig;
  players: { id: PlayerId; name: string }[];
  stories: { theme: string | null; lines: Line[] }[];
  round: number;
  rounds: number;
  phase: Phase;
  /** Phrases du tour en cours, par joueur. */
  pending: Record<PlayerId, string>;
  votes: Record<PlayerId, { story: number; line: number }>;
  winners: PlayerId[];
}

export const chainMeta: GameMeta = {
  id: 'chain',
  name: 'Histoires en Chaîne',
  tagline: 'Chacun écrit une phrase en ne voyant que la précédente. À la fin, on lit tout… et on rit.',
  minPlayers: 2,
  maxPlayers: 12,
  durationMinutes: [10, 25],
  supportsHotseat: true,
  supportsBots: false,
  settings: [
    {
      key: 'length',
      label: 'Longueur des histoires',
      choices: [
        { value: 0, label: 'Un tour de table', hint: 'Une phrase de chacun dans chaque histoire.' },
        { value: 6, label: '6 phrases' },
        { value: 10, label: '10 phrases' },
      ],
    },
    {
      key: 'themes',
      label: 'Point de départ',
      choices: [
        { value: true, label: 'Un thème tiré au sort', hint: 'Ex. « Le jour où le facteur a disparu ».' },
        { value: false, label: 'Page blanche' },
      ],
    },
  ],
  rules: [
    'Il y a autant d’histoires que de joueurs, écrites toutes en même temps.',
    'À chaque tour, chacun reçoit une histoire différente et n’en voit QUE la dernière phrase (ou le thème, au début). Il écrit la suite en une phrase.',
    'Les histoires tournent de joueur en joueur jusqu’à la longueur choisie.',
    'À la fin, toutes les histoires sont révélées en entier, avec le nom de chaque auteur.',
    'Chacun vote pour sa phrase préférée (pas la sienne) : la plus applaudie fait gagner son auteur.',
  ],
  hotseatDefaults: { length: 0, themes: true },
};

/** Histoire que le joueur `i` écrit au tour `round` (0…). */
const storyOf = (s: ChainState, i: number, round: number) => (i + round) % s.players.length;

export const chain: GameModule<ChainState, ChainMove, ChainView, ChainConfig> = {
  meta: chainMeta,
  configSchema,
  defaultConfig: { length: 0, themes: true },
  moveSchema,

  setup(players: PlayerInfo[], config, rng: Rng) {
    const ps = rng.shuffle(players).map((p) => ({ id: p.id, name: p.name }));
    const themes = rng.shuffle(THEMES);
    return {
      config,
      players: ps,
      stories: ps.map((_, i) => ({ theme: config.themes ? themes[i % themes.length]! : null, lines: [] })),
      round: 0,
      rounds: config.length || ps.length,
      phase: 'write',
      pending: {},
      votes: {},
      winners: [],
    };
  },

  expectedActors(s) {
    if (s.phase === 'write') return s.players.map((p) => p.id).filter((id) => !(id in s.pending));
    if (s.phase === 'vote') return s.players.map((p) => p.id).filter((id) => !(id in s.votes));
    return [];
  },

  validate(s, by, move) {
    if (!s.players.some((p) => p.id === by)) return 'Tu ne joues pas dans cette partie.';
    if (move.type === 'write') {
      if (s.phase !== 'write') return 'L’écriture est terminée.';
      return by in s.pending ? 'Tu as déjà écrit ta phrase pour ce tour.' : null;
    }
    if (s.phase !== 'vote') return 'Ce n’est pas le moment de voter.';
    if (by in s.votes) return 'Tu as déjà voté.';
    const line = s.stories[move.story]?.lines[move.line];
    if (!line) return 'Phrase inconnue.';
    return line.by === by ? 'Vote pour la phrase de quelqu’un d’autre.' : null;
  },

  apply(s, by, move) {
    if (move.type === 'write') {
      const pending = { ...s.pending, [by]: move.text.trim().replace(/\s+/g, ' ') };
      if (Object.keys(pending).length < s.players.length) return { ...s, pending };
      const stories = s.stories.map((st) => ({ ...st, lines: [...st.lines] }));
      s.players.forEach((p, i) => stories[storyOf(s, i, s.round)]!.lines.push({ by: p.id, text: pending[p.id]! }));
      const round = s.round + 1;
      return { ...s, stories, pending: {}, round, phase: round >= s.rounds ? 'vote' : 'write' };
    }
    const votes = { ...s.votes, [by]: { story: move.story, line: move.line } };
    if (Object.keys(votes).length < s.players.length) return { ...s, votes };
    const tally = new Map<PlayerId, number>();
    for (const v of Object.values(votes)) {
      const a = s.stories[v.story]!.lines[v.line]!.by;
      tally.set(a, (tally.get(a) ?? 0) + 1);
    }
    const best = Math.max(...tally.values());
    return { ...s, votes, phase: 'over', winners: [...tally].filter(([, n]) => n === best).map(([id]) => id) };
  },

  view(s, viewer): ChainView {
    const i = s.players.findIndex((p) => p.id === viewer);
    let task: ChainView['task'] = null;
    if (s.phase === 'write' && i >= 0) {
      const k = storyOf(s, i, s.round);
      const st = s.stories[k]!;
      const prev = st.lines[st.lines.length - 1];
      task = { story: k, theme: st.lines.length ? null : st.theme, previous: prev?.text ?? null, previousBy: prev?.by ?? null };
    }
    const count = (story: number, line: number) => Object.values(s.votes).filter((v) => v.story === story && v.line === line).length;
    return {
      config: s.config,
      phase: s.phase,
      players: s.players,
      round: Math.min(s.round + 1, s.rounds),
      rounds: s.rounds,
      task,
      written: viewer ? (s.pending[viewer] ?? null) : null,
      done: s.phase === 'write' ? Object.keys(s.pending) : Object.keys(s.votes),
      stories:
        s.phase === 'write'
          ? null
          : s.stories.map((st, k) => ({
              theme: st.theme,
              lines: st.lines.map((l, j) => (s.phase === 'over' ? { ...l, votes: count(k, j) } : l)),
            })),
      myVote: viewer ? (s.votes[viewer] ?? null) : null,
      winners: s.winners,
    };
  },

  result(s) {
    if (s.phase !== 'over') return null;
    const names = s.winners.map((id) => s.players.find((p) => p.id === id)!.name);
    return {
      winners: s.winners,
      title: names.length === 1 ? `La phrase de ${names[0]} a fait l’unanimité !` : `Plume d’or partagée : ${names.join(', ')}`,
      detail: `${s.stories.length} histoires de ${s.rounds} phrases.`,
    };
  },

  hotseat: { needsPrivacy: (s) => s.phase === 'write' || s.phase === 'vote' },
};
