import type { GameMeta, GameModule, PlayerId, PlayerInfo, Rng } from '@arcade/game-sdk';
import { PROMPTS } from './prompts';
import { configSchema, moveSchema, type DoodleConfig, type DoodleMove, type DoodleView, type Option, type Phase, type Stroke } from './shared';
import { norm } from './text';

export interface DoodleState {
  config: DoodleConfig;
  players: { id: PlayerId; name: string; score: number }[];
  /** Ordre des dessinateurs (index dans `players`), répété `rounds` fois. */
  order: number[];
  turn: number;
  phase: Phase;
  prompts: string[];
  choices: string[];
  prompt: string;
  strokes: Stroke[];
  deadline: number | null;
  fakes: Record<PlayerId, string>;
  /** Propositions mélangées : la vraie et les leurres (fusionnés s'ils sont identiques). */
  options: { text: string; real: boolean; authors: PlayerId[] }[];
  votes: Record<PlayerId, number>;
  gains: Record<PlayerId, number>;
  winners: PlayerId[];
}

const MAX_STROKES = 600;

export const doodleMeta: GameMeta = {
  id: 'doodle',
  name: 'Dessine-moi l’Absurde',
  tagline: 'Un dessin absurde, des fausses réponses à foison… saurez-vous retrouver la vraie ?',
  minPlayers: 3,
  maxPlayers: 10,
  durationMinutes: [15, 40],
  supportsHotseat: true,
  supportsBots: false,
  settings: [
    {
      key: 'rounds',
      label: 'Dessins par joueur',
      choices: [1, 2, 3].map((n) => ({ value: n, label: `${n} dessin${n > 1 ? 's' : ''}` })),
    },
    {
      key: 'seconds',
      label: 'Temps pour dessiner',
      choices: [
        { value: 60, label: '60 secondes' },
        { value: 90, label: '90 secondes' },
        { value: 120, label: '2 minutes' },
        { value: 0, label: 'Sans limite' },
      ],
    },
  ],
  rules: [
    'Chacun son tour, un joueur reçoit deux sujets absurdes (« un chat qui fait du ski »…), en choisit un en secret et le dessine.',
    'En ligne, les autres voient le dessin se faire en direct.',
    'Puis chacun invente en secret une fausse réponse crédible pour ce dessin.',
    'Toutes les propositions (la vraie et les leurres) sont mélangées : chacun vote pour celle qu’il croit être la bonne (pas pour la sienne).',
    'Trouver la bonne réponse : +2 points, et +1 point au dessinateur pour chaque joueur qui l’a trouvée.',
    'Chaque vote pour ton leurre : +1 point pour toi.',
    'Quand tout le monde a dessiné, le plus de points l’emporte.',
  ],
  hotseatDefaults: { rounds: 1, seconds: 0 },
};

const drawerIdx = (s: DoodleState) => s.order[s.turn]!;
const drawerId = (s: DoodleState) => s.players[drawerIdx(s)]!.id;
const guessers = (s: DoodleState) => s.players.map((p) => p.id).filter((id) => id !== drawerId(s));

function startTurn(s: DoodleState): DoodleState {
  if (s.turn >= s.order.length) {
    const best = Math.max(...s.players.map((p) => p.score));
    return { ...s, phase: 'over', winners: s.players.filter((p) => p.score === best).map((p) => p.id) };
  }
  const prompts = [...s.prompts];
  const choices = [prompts.shift()!, prompts.shift()!];
  return { ...s, prompts, choices, prompt: '', strokes: [], deadline: null, fakes: {}, options: [], votes: {}, phase: 'pick' };
}

function toFake(s: DoodleState): DoodleState {
  return { ...s, phase: 'fake', deadline: null };
}

function toVote(s: DoodleState, rng: Rng): DoodleState {
  const opts: DoodleState['options'] = [{ text: s.prompt, real: true, authors: [] }];
  for (const [by, text] of Object.entries(s.fakes)) {
    const same = opts.find((o) => !o.real && norm(o.text) === norm(text));
    if (same) same.authors.push(by);
    else opts.push({ text, real: false, authors: [by] });
  }
  return { ...s, phase: 'vote', options: rng.shuffle(opts) };
}

function score(s: DoodleState): DoodleState {
  const gains: Record<PlayerId, number> = {};
  const add = (id: PlayerId, n: number) => (gains[id] = (gains[id] ?? 0) + n);
  for (const [by, i] of Object.entries(s.votes)) {
    const o = s.options[i]!;
    if (o.real) {
      add(by, 2);
      add(drawerId(s), 1);
    } else for (const a of o.authors) add(a, 1);
  }
  const players = s.players.map((p) => ({ ...p, score: p.score + (gains[p.id] ?? 0) }));
  return { ...s, players, gains, phase: 'reveal' };
}

export const doodle: GameModule<DoodleState, DoodleMove, DoodleView, DoodleConfig> = {
  meta: doodleMeta,
  configSchema,
  defaultConfig: { rounds: 1, seconds: 90 },
  moveSchema,

  setup(players: PlayerInfo[], config, rng: Rng) {
    const ps = rng.shuffle(players).map((p) => ({ id: p.id, name: p.name, score: 0 }));
    const order: number[] = [];
    for (let r = 0; r < config.rounds; r++) ps.forEach((_, i) => order.push(i));
    return startTurn({
      config,
      players: ps,
      order,
      turn: 0,
      phase: 'pick',
      prompts: rng.shuffle(PROMPTS),
      choices: [],
      prompt: '',
      strokes: [],
      deadline: null,
      fakes: {},
      options: [],
      votes: {},
      gains: {},
      winners: [],
    });
  },

  expectedActors(s) {
    switch (s.phase) {
      case 'pick':
      case 'draw':
      case 'reveal':
        return [drawerId(s)];
      case 'fake':
        return guessers(s).filter((id) => !(id in s.fakes));
      case 'vote':
        return guessers(s).filter((id) => !(id in s.votes));
      default:
        return [];
    }
  },

  validate(s, by, move) {
    if (!s.players.some((p) => p.id === by)) return 'Tu ne joues pas dans cette partie.';
    const drawer = by === drawerId(s);
    switch (move.type) {
      case 'pick':
        return s.phase === 'pick' && drawer ? null : 'Ce n’est pas à toi de choisir.';
      case 'stroke':
        if (s.phase !== 'draw' || !drawer) return 'Ce n’est pas à toi de dessiner.';
        return s.strokes.length >= MAX_STROKES ? 'Le dessin est complet !' : null;
      case 'undo':
      case 'clear':
      case 'done':
        return s.phase === 'draw' && drawer ? null : 'Ce n’est pas à toi de dessiner.';
      case 'fake':
        if (s.phase !== 'fake' || drawer) return 'Ce n’est pas le moment d’inventer.';
        if (by in s.fakes) return 'Tu as déjà proposé ton leurre.';
        if (norm(move.text) === norm(s.prompt)) return 'C’est pile la bonne réponse ! Invente plutôt un leurre.';
        return null;
      case 'vote': {
        if (s.phase !== 'vote' || drawer) return 'Ce n’est pas le moment de voter.';
        if (by in s.votes) return 'Tu as déjà voté.';
        const o = s.options[move.option];
        if (!o) return 'Proposition inconnue.';
        return o.authors.includes(by) ? 'Tu ne peux pas voter pour ton propre leurre.' : null;
      }
      case 'next':
        return s.phase === 'reveal' && drawer ? null : 'Ce n’est pas à toi de continuer.';
    }
  },

  apply(s, by, move, rng, now) {
    switch (move.type) {
      case 'pick':
        return {
          ...s,
          prompt: s.choices[move.index]!,
          phase: 'draw',
          deadline: s.config.seconds ? now + s.config.seconds * 1000 : null,
        };
      case 'stroke':
        return { ...s, strokes: [...s.strokes, move.stroke] };
      case 'undo':
        return { ...s, strokes: s.strokes.slice(0, -1) };
      case 'clear':
        return { ...s, strokes: [] };
      case 'done':
        return toFake(s);
      case 'fake': {
        const next = { ...s, fakes: { ...s.fakes, [by]: move.text.trim() } };
        return guessers(s).every((id) => id in next.fakes) ? toVote(next, rng) : next;
      }
      case 'vote': {
        const next = { ...s, votes: { ...s.votes, [by]: move.option } };
        // Chacun a au moins une proposition à choisir (la vraie) : tout le monde vote.
        return guessers(s).every((id) => id in next.votes) ? score(next) : next;
      }
      case 'next':
        return startTurn({ ...s, turn: s.turn + 1, gains: {} });
    }
  },

  deadline: (s) => (s.phase === 'draw' ? s.deadline : null),
  onDeadline: (s) => (s.phase === 'draw' ? toFake(s) : s),

  view(s, viewer): DoodleView {
    const drawer = drawerId(s);
    const isDrawer = viewer === drawer;
    const reveal = s.phase === 'reveal' || s.phase === 'over';
    const options: Option[] = s.options.map((o, i) => {
      if (!reveal) return { text: o.text };
      return { text: o.text, real: o.real, authors: o.authors, voters: Object.keys(s.votes).filter((id) => s.votes[id] === i) };
    });
    return {
      config: s.config,
      phase: s.phase,
      players: s.players,
      drawer,
      turn: Math.min(s.turn + 1, s.order.length),
      turns: s.order.length,
      choices: s.phase === 'pick' && isDrawer ? s.choices : null,
      prompt: (isDrawer && s.phase !== 'pick') || reveal ? s.prompt || null : null,
      // Pendant le dessin, l'écran partagé (un seul téléphone) ne montre rien : le sujet doit rester secret.
      strokes: s.phase === 'pick' || (s.phase === 'draw' && viewer === null) ? [] : s.strokes,
      deadline: s.phase === 'draw' ? s.deadline : null,
      myFake: viewer ? (s.fakes[viewer] ?? null) : null,
      options,
      myVote: viewer && viewer in s.votes ? s.votes[viewer]! : null,
      done: s.phase === 'fake' ? Object.keys(s.fakes) : s.phase === 'vote' ? Object.keys(s.votes) : [],
      gains: s.gains,
      winners: s.winners,
    };
  },

  result(s) {
    if (s.phase !== 'over') return null;
    const names = s.winners.map((id) => s.players.find((p) => p.id === id)!.name);
    const best = Math.max(...s.players.map((p) => p.score));
    return {
      winners: s.winners,
      title: names.length === 1 ? `${names[0]} gagne avec ${best} points !` : `Égalité : ${names.join(' et ')}`,
      detail: s.players.map((p) => `${p.name} ${p.score}`).join(' · '),
    };
  },

  hotseat: { needsPrivacy: (s) => s.phase === 'pick' || s.phase === 'draw' || s.phase === 'fake' || s.phase === 'vote' },
};
