import type { GameMeta, GameModule, PlayerId, PlayerInfo, Rng } from '@arcade/game-sdk';
import { QUESTIONS, isTruth } from '@arcade/bluff';
import { norm } from '@arcade/echo';
import { FAKES, configSchema, moveSchema, type GmConfig, type GmMove, type GmView, type Phase, type TeamIx } from './shared';

interface Team {
  name: string;
  members: PlayerId[];
  tokens: number;
}

export interface GmState {
  config: GmConfig;
  players: { id: PlayerId; name: string }[];
  teams: [Team, Team];
  phase: Phase;
  round: number;
  bluffer: TeamIx;
  qdeck: number[];
  q: number;
  fakes: { by: PlayerId; text: string }[];
  /** Ordre d'affichage : index dans [vraie, mensonge 1, mensonge 2]. */
  order: number[];
  stakes: number[] | null;
  betBy: PlayerId | null;
  lost: number;
  winner: TeamIx | null;
}

export const gobeMeta: GameMeta = {
  id: 'gobe',
  name: 'Mise en Boîte',
  tagline: 'Deux équipes, une question insolite, trois réponses : misez vos jetons sur la vraie sans vous faire mettre en boîte !',
  minPlayers: 4,
  maxPlayers: 12,
  durationMinutes: [15, 30],
  supportsHotseat: true,
  supportsBots: false,
  settings: [
    {
      key: 'tokens',
      label: 'Jetons de départ',
      choices: [
        { value: 10, label: '10 jetons', hint: 'Partie plus courte.' },
        { value: 15, label: '15 jetons' },
        { value: 20, label: '20 jetons' },
      ],
    },
    {
      key: 'rounds',
      label: 'Durée',
      choices: [
        { value: 8, label: '8 questions', hint: 'L’équipe qui a le plus de jetons à la fin gagne.' },
        { value: 12, label: '12 questions' },
        { value: 0, label: 'Jusqu’au bout', hint: 'On joue jusqu’à ce qu’une équipe n’ait plus aucun jeton.' },
      ],
    },
  ],
  rules: [
    'Deux équipes (joueurs 1, 3, 5… contre 2, 4, 6…), chacune avec un tas de jetons (15 par défaut).',
    `À chaque tour, une équipe découvre en secret une question insolite ET sa vraie réponse. Ses membres inventent ${FAKES} fausses réponses bien crédibles.`,
    'L’autre équipe voit les 3 réponses mélangées, en discute, puis répartit TOUS ses jetons sur les réponses de son choix : tout sur une seule si elle est sûre d’elle, ou réparti pour limiter les dégâts.',
    'Les jetons posés sur la vraie réponse sont gardés. Ceux posés sur un mensonge sont raflés : ils passent à l’équipe qui a bluffé.',
    'Les rôles s’inversent à chaque tour. Une équipe sans jeton a perdu ; sinon, l’équipe la plus riche gagne à la fin des questions (en cas d’égalité, on continue).',
  ],
  hotseatDefaults: { tokens: 15, rounds: 8 },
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
    stakes: null,
    betBy: null,
    lost: 0,
  };
}

export const gobe: GameModule<GmState, GmMove, GmView, GmConfig> = {
  meta: gobeMeta,
  configSchema,
  defaultConfig: { tokens: 15, rounds: 8 },
  moveSchema,

  canStart(n) {
    return n < 4 ? 'Il faut au moins 4 joueurs (deux équipes de deux).' : null;
  },

  setup(players: PlayerInfo[], config, rng: Rng) {
    const ps = players.map((p) => ({ id: p.id, name: p.name }));
    const team = (name: string, k: number): Team => ({ name, members: ps.filter((_, i) => i % 2 === k).map((p) => p.id), tokens: config.tokens });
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
        stakes: null,
        betBy: null,
        lost: 0,
        winner: null,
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
      case 'bet': {
        if (s.phase !== 'guess' || t === s.bluffer) return 'Ce n’est pas à ton équipe de miser.';
        const total = move.stakes.reduce((a, b) => a + b, 0);
        const have = s.teams[t].tokens;
        return total === have ? null : `Il faut répartir tous vos jetons (${have}), pas ${total}.`;
      }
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
      case 'bet': {
        const g = (1 - s.bluffer) as TeamIx;
        const lost = move.stakes.reduce((sum, n, i) => (s.order[i] === 0 ? sum : sum + n), 0);
        const teams = s.teams.map((t, i) => ({ ...t, tokens: t.tokens + (i === g ? -lost : lost) })) as GmState['teams'];
        const next = { ...s, teams, stakes: move.stakes, betBy: by, lost };
        const broke = teams.findIndex((t) => t.tokens <= 0);
        if (broke >= 0) return { ...next, phase: 'over', winner: (1 - broke) as TeamIx };
        if (s.config.rounds && s.round >= s.config.rounds && teams[0].tokens !== teams[1].tokens)
          return { ...next, phase: 'over', winner: (teams[0].tokens > teams[1].tokens ? 0 : 1) as TeamIx };
        return { ...next, phase: 'reveal' };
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
      stakes: s.stakes,
      betBy: s.betBy,
      lost: s.lost,
      winner: s.winner,
    };
  },

  result(s) {
    if (s.phase !== 'over' || s.winner === null) return null;
    const w = s.teams[s.winner];
    const l = s.teams[1 - s.winner]!;
    return {
      winners: w.members,
      title: `Les ${w.name} gagnent !`,
      detail: l.tokens <= 0 ? `Les ${l.name} se sont fait rafler tous leurs jetons.` : `${w.tokens} jetons contre ${l.tokens}.`,
    };
  },

  hotseat: { needsPrivacy: (s) => s.phase === 'bluff' },
};
