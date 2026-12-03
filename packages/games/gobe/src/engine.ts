import type { GameMeta, GameModule, PlayerId, PlayerInfo, Rng } from '@arcade/game-sdk';
import { QUESTIONS, isTruth } from '@arcade/bluff';
import { norm } from '@arcade/echo';
import { FAKES, configSchema, moveSchema, type GmConfig, type GmMove, type GmView, type Phase, type TeamIx } from './shared';

export interface GmState {
  config: GmConfig;
  players: { id: PlayerId; name: string }[];
  teams: [{ name: string; members: PlayerId[]; flies: number }, { name: string; members: PlayerId[]; flies: number }];
  phase: Phase;
  round: number;
  bluffer: TeamIx;
  qdeck: number[];
  q: number;
  fakes: { by: PlayerId; text: string }[];
  /** Ordre d'affichage : index dans [vraie, mensonge 1, mensonge 2]. */
  order: number[];
  chosen: number | null;
  chosenBy: PlayerId | null;
  loser: TeamIx | null;
}

export const gobeMeta: GameMeta = {
  id: 'gobe',
  name: 'Gobe-Mouches',
  tagline: 'Deux équipes, une question insolite, trois réponses : saurez-vous ne pas gober les mensonges ?',
  minPlayers: 4,
  maxPlayers: 12,
  durationMinutes: [15, 30],
  supportsHotseat: true,
  supportsBots: false,
  settings: [
    {
      key: 'flies',
      label: 'Mouches avant de perdre',
      choices: [
        { value: 3, label: '3 mouches', hint: 'Partie express.' },
        { value: 5, label: '5 mouches' },
        { value: 7, label: '7 mouches', hint: 'Longue partie.' },
      ],
    },
  ],
  rules: [
    'Deux équipes (joueurs 1, 3, 5… contre 2, 4, 6…). À chaque tour, une équipe découvre en secret une question insolite ET sa vraie réponse.',
    `Ses membres inventent ${FAKES} fausses réponses bien crédibles.`,
    'L’autre équipe voit les 3 réponses mélangées, en discute à voix haute, puis choisit celle qu’elle croit vraie.',
    'Bernés ? Les devineurs avalent une mouche. Démasqués ? Ce sont les bluffeurs qui l’avalent.',
    'Les rôles s’inversent à chaque tour. La première équipe qui a avalé trop de mouches perd la partie !',
  ],
  hotseatDefaults: { flies: 5 },
};

const teamOf = (s: GmState, id: PlayerId): TeamIx | null => (s.teams[0].members.includes(id) ? 0 : s.teams[1].members.includes(id) ? 1 : null);
const texts = (s: GmState) => [QUESTIONS[s.q]!.a, ...s.fakes.map((f) => f.text)];

function startRound(s: GmState, rng: Rng): GmState {
  let qdeck = s.qdeck;
  if (!qdeck.length) qdeck = rng.shuffle(QUESTIONS.map((_, i) => i));
  const [q, ...rest] = qdeck;
  return {
    ...s,
    phase: 'bluff',
    round: s.round + 1,
    bluffer: s.round === 0 ? s.bluffer : ((1 - s.bluffer) as TeamIx),
    qdeck: rest,
    q: q!,
    fakes: [],
    order: [],
    chosen: null,
    chosenBy: null,
    loser: null,
  };
}

export const gobe: GameModule<GmState, GmMove, GmView, GmConfig> = {
  meta: gobeMeta,
  configSchema,
  defaultConfig: { flies: 5 },
  moveSchema,

  canStart(n) {
    return n < 4 ? 'Il faut au moins 4 joueurs (deux équipes de deux).' : null;
  },

  setup(players: PlayerInfo[], config, rng: Rng) {
    const ps = players.map((p) => ({ id: p.id, name: p.name }));
    const team = (name: string, k: number) => ({ name, members: ps.filter((_, i) => i % 2 === k).map((p) => p.id), flies: 0 });
    return startRound(
      {
        config,
        players: ps,
        teams: [team('Grenouilles', 0), team('Caméléons', 1)],
        phase: 'bluff',
        round: 0,
        bluffer: rng.int(2) as TeamIx,
        qdeck: rng.shuffle(QUESTIONS.map((_, i) => i)),
        q: -1,
        fakes: [],
        order: [],
        chosen: null,
        chosenBy: null,
        loser: null,
      },
      rng,
    );
  },

  expectedActors(s) {
    const bl = s.teams[s.bluffer].members;
    if (s.phase === 'bluff') return bl.filter((id) => !s.fakes.some((f) => f.by === id));
    if (s.phase === 'guess') return s.teams[1 - s.bluffer]!.members;
    if (s.phase === 'reveal') return s.players.map((p) => p.id);
    return [];
  },

  validate(s, by, move) {
    const t = teamOf(s, by);
    if (t === null) return 'Tu ne joues pas dans cette partie.';
    switch (move.type) {
      case 'fake': {
        if (s.phase !== 'bluff' || t !== s.bluffer) return 'Ce n’est pas à ton équipe d’inventer.';
        const team = s.teams[t].members;
        const mineCount = s.fakes.filter((f) => f.by === by).length;
        // En équipe de deux, chacun écrit un mensonge ; seul, on en écrit deux.
        if (mineCount >= Math.ceil(FAKES / Math.min(team.length, FAKES))) return 'Tu as déjà écrit ton mensonge.';
        if (isTruth(move.text, QUESTIONS[s.q]!.a)) return 'C’est la vraie réponse ! Invente un mensonge.';
        if (s.fakes.some((f) => norm(f.text) === norm(move.text))) return 'Ton équipe a déjà proposé ça.';
        return null;
      }
      case 'choose':
        if (s.phase !== 'guess' || t === s.bluffer) return 'Ce n’est pas à ton équipe de choisir.';
        return null;
      case 'next':
        return s.phase === 'reveal' ? null : 'Pas maintenant.';
    }
  },

  apply(s, by, move, rng) {
    switch (move.type) {
      case 'fake': {
        const fakes = [...s.fakes, { by, text: move.text.trim() }];
        if (fakes.length < FAKES) return { ...s, fakes };
        return { ...s, fakes, phase: 'guess', order: rng.shuffle([0, 1, 2]) };
      }
      case 'choose': {
        const picked = s.order[move.option]!;
        const loser = (picked === 0 ? s.bluffer : 1 - s.bluffer) as TeamIx;
        const teams = s.teams.map((t, i) => (i === loser ? { ...t, flies: t.flies + 1 } : t)) as GmState['teams'];
        const over = teams[loser].flies >= s.config.flies;
        return { ...s, teams, chosen: move.option, chosenBy: by, loser, phase: over ? 'over' : 'reveal' };
      }
      case 'next':
        return startRound(s, rng);
    }
  },

  view(s, viewer): GmView {
    const myTeam = viewer === null ? null : teamOf(s, viewer);
    const open = s.phase === 'reveal' || s.phase === 'over';
    const insider = myTeam === s.bluffer || open;
    const all = texts(s);
    return {
      config: s.config,
      phase: s.phase,
      players: s.players,
      teams: s.teams,
      myTeam,
      bluffer: s.bluffer,
      round: s.round,
      question: QUESTIONS[s.q]!.q,
      answer: insider ? QUESTIONS[s.q]!.a : null,
      fakes: insider ? s.fakes : null,
      fakesCount: s.fakes.length,
      options: s.phase === 'bluff' ? [] : s.order.map((k) => ({ text: all[k]!, ...(insider ? { truth: k === 0, ...(k > 0 ? { by: s.fakes[k - 1]!.by } : {}) } : {}) })),
      chosen: s.chosen,
      chosenBy: s.chosenBy,
      loser: s.loser,
    };
  },

  result(s) {
    if (s.phase !== 'over' || s.loser === null) return null;
    const w = s.teams[1 - s.loser]!;
    return {
      winners: w.members,
      title: `Les ${w.name} gagnent !`,
      detail: `Les ${s.teams[s.loser].name} ont avalé leur ${s.config.flies}e mouche.`,
    };
  },

  hotseat: { needsPrivacy: (s) => s.phase === 'bluff' },
};
