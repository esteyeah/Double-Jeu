import type { GameMeta, GameModule, PlayerId, PlayerInfo, Rng } from '@arcade/game-sdk';
import { norm } from '@arcade/echo';
import { CARD_COUNT, HAND, PHOTO_CARDS, CUSTOM_CARDS, NEUTRE_CARDS } from './cards';
import { QUESTIONS } from './questions';
import { configSchema, moveSchema, type FsConfig, type FsMove, type FsView, type Mode, type Phase } from './shared';

interface Entry {
  id: string;
  card?: number;
  text?: string;
  owners: PlayerId[];
  truth: boolean;
}

export interface FsState {
  config: FsConfig;
  mode: Mode;
  players: { id: PlayerId; name: string }[];
  phase: Phase;
  round: number;
  total: number;
  scores: Record<PlayerId, number>;
  gains: Record<PlayerId, number>;
  // Images
  /** Taille de la main (6, ou moins avec le petit paquet « photos perso »). */
  hand?: number;
  hands: Record<PlayerId, number[]>;
  deck: number[];
  discard: number[];
  teller: number;
  clue: string;
  tellerCard: number;
  picks: Record<PlayerId, number>;
  // Questions
  qdeck: number[];
  q: number;
  fakes: Record<PlayerId, string>;
  // Commun
  entries: Entry[];
  votes: Record<PlayerId, string>;
}

/** Points de la variante Questions. */
export const FOUND = 2;
export const FOOLED = 1;

export const bluffMeta: GameMeta = {
  id: 'bluff',
  name: 'Trompe-l’Œil',
  tagline: 'Images oniriques ou questions loufoques : démêle le vrai du faux… et fais tomber les autres dans ton piège.',
  minPlayers: 3,
  maxPlayers: 8,
  durationMinutes: [20, 40],
  supportsHotseat: true,
  supportsBots: false,
  settings: [
    {
      key: 'mode',
      label: 'Variante',
      choices: [
        { value: 'images', label: 'Images', hint: 'Un conteur décrit une image en un mot ou une phrase, les autres glissent une image qui colle, puis on retrouve la sienne.' },
        { value: 'neutre', label: 'Images (sans perso)', hint: 'Comme Images, sans les cartes tirées de vos photos : pour jouer avec des gens qui ne vous connaissent pas.' },
        { value: 'perso', label: 'Photos perso', hint: 'Comme Images, mais seulement avec les cartes faites pour vous, d’après vos photos et vos idées (65 cartes, main de 6).' },
        { value: 'questions', label: 'Questions', hint: 'Une question peu connue : chacun invente une fausse réponse, puis on vote pour la vraie.' },
      ],
    },
    {
      key: 'turns',
      label: 'Images : tours de conteur',
      choices: [
        { value: 1, label: '1 fois chacun' },
        { value: 2, label: '2 fois chacun' },
      ],
    },
    {
      key: 'questions',
      label: 'Questions : longueur',
      choices: [
        { value: 5, label: '5 questions' },
        { value: 8, label: '8 questions' },
        { value: 12, label: '12 questions' },
      ],
    },
  ],
  rules: [
    'Variante Images : chacun a 6 images en main. Le conteur choisit l’une des siennes en secret et donne un indice (un mot, une phrase, un son…).',
    'Les autres choisissent dans leur main l’image qui colle le mieux à l’indice. Toutes les images sont mélangées, puis chacun vote pour celle du conteur (pas la sienne !).',
    'Si tout le monde ou personne ne trouve, le conteur marque 0 et les autres 2. Sinon, le conteur et ceux qui ont trouvé marquent 3. Chaque vote reçu par ton image te rapporte 1 point. Un indice ni trop clair, ni trop obscur !',
    `Variante Questions : une question peu connue (voire loufoque) s’affiche. Chacun invente une fausse réponse crédible, puis on vote pour la vraie parmi toutes. Trouver la vraie : +${FOUND}. Chaque joueur qui tombe dans ton mensonge : +${FOOLED}.`,
    'Le plus de points à la fin gagne.',
  ],
  hotseatDefaults: { mode: 'questions' },
};

const ids = (s: FsState) => s.players.map((p) => p.id);
const tellerId = (s: FsState) => s.players[s.teller]!.id;
/** Variante à images (tout le paquet ou photos perso) ? */
const img = (m: FsState['mode']) => m !== 'questions';
const voters = (s: FsState) => (img(s.mode) ? ids(s).filter((id) => id !== tellerId(s)) : ids(s));
const zero = (s: FsState) => Object.fromEntries(ids(s).map((id) => [id, 0]));

/** Le faux est-il en fait la vraie réponse ? */
export function isTruth(fake: string, answer: string): boolean {
  const a = norm(answer.replace(/^(le|la|les|l’|l'|un|une|des|du)\s*/i, ''));
  const f = norm(fake.replace(/^(le|la|les|l’|l'|un|une|des|du)\s*/i, ''));
  return f === a || (a.length >= 4 && f.includes(a));
}

function drawCard(s: { deck: number[]; discard: number[] }, rng: Rng): number {
  if (!s.deck.length) {
    s.deck = rng.shuffle(s.discard);
    s.discard = [];
  }
  return s.deck.pop()!;
}

/**
 * Paquet et taille de main. Variante « photos perso » : uniquement les cartes faites sur demande et d'après les photos
 * (main normale s'il y a de quoi, sinon 4 ou 3) ; s'il n'y en a pas assez pour tout le monde, on complète avec les autres
 * cartes faites sur mesure. Il faut au moins `joueurs × main` cartes pour que le paquet tourne.
 */
export function buildDeck(mode: FsState['mode'], players: number, rng: Rng): { deck: number[]; hand: number } {
  if (mode === 'neutre') return { deck: rng.shuffle([...NEUTRE_CARDS]), hand: HAND };
  if (mode !== 'perso') return { deck: rng.shuffle(Array.from({ length: CARD_COUNT }, (_, i) => i)), hand: HAND };
  const hand = PHOTO_CARDS.length >= players * HAND * 1.25 ? HAND : PHOTO_CARDS.length >= players * 4 ? 4 : 3;
  let deck = rng.shuffle([...PHOTO_CARDS]);
  if (deck.length < players * hand) {
    const extra = rng.shuffle(CUSTOM_CARDS.filter((c) => !PHOTO_CARDS.includes(c)));
    deck = rng.shuffle([...deck, ...extra.slice(0, players * hand - deck.length + players)]);
  }
  return { deck, hand };
}

function startRound(s: FsState): FsState {
  const base = { ...s, round: s.round + 1, picks: {}, fakes: {}, votes: {}, entries: [], clue: '', tellerCard: -1 };
  if (img(s.mode)) return { ...base, phase: 'tell', teller: s.round === 0 ? s.teller : (s.teller + 1) % s.players.length };
  const [q, ...qdeck] = s.qdeck;
  return { ...base, phase: 'write', q: q!, qdeck };
}

function toVote(s: FsState, rng: Rng): FsState {
  let entries: Entry[];
  if (img(s.mode)) {
    entries = [{ card: s.tellerCard, owners: [tellerId(s)], truth: true }, ...Object.entries(s.picks).map(([id, card]) => ({ card, owners: [id], truth: false }))].map((e) => ({ ...e, id: '' }));
  } else {
    // Les mensonges identiques sont fusionnés : leurs auteurs se partagent les votes.
    const merged = new Map<string, Entry>();
    for (const [id, text] of Object.entries(s.fakes)) {
      const k = norm(text);
      const e = merged.get(k);
      if (e) e.owners.push(id);
      else merged.set(k, { id: '', text, owners: [id], truth: false });
    }
    entries = [{ id: '', text: QUESTIONS[s.q]!.a, owners: [], truth: true }, ...merged.values()];
  }
  entries = rng.shuffle(entries).map((e, i) => ({ ...e, id: `e${i}` }));
  return { ...s, entries, phase: 'vote' };
}

function score(s: FsState): FsState {
  const gains: Record<PlayerId, number> = zero(s);
  const truth = s.entries.find((e) => e.truth)!;
  const finders = Object.entries(s.votes)
    .filter(([, e]) => e === truth.id)
    .map(([id]) => id);
  if (img(s.mode)) {
    const n = voters(s).length;
    const t = tellerId(s);
    if (finders.length === 0 || finders.length === n) for (const id of voters(s)) gains[id]! += 2;
    else {
      gains[t]! += 3;
      for (const id of finders) gains[id]! += 3;
    }
  } else for (const id of finders) gains[id]! += FOUND;
  for (const [, eid] of Object.entries(s.votes)) {
    const e = s.entries.find((x) => x.id === eid)!;
    if (!e.truth) for (const o of e.owners) gains[o]! += img(s.mode) ? 1 : FOOLED;
  }
  const scores = Object.fromEntries(ids(s).map((id) => [id, (s.scores[id] ?? 0) + gains[id]!]));
  return { ...s, gains, scores, phase: 'reveal' };
}

function refill(s: FsState, rng: Rng): FsState {
  const pool = { deck: [...s.deck], discard: [...s.discard, ...s.entries.map((e) => e.card!)] };
  const hands = { ...s.hands };
  for (const id of ids(s)) {
    const used = id === tellerId(s) ? s.tellerCard : s.picks[id];
    hands[id] = hands[id]!.filter((c) => c !== used);
    while (hands[id]!.length < (s.hand ?? HAND)) hands[id] = [...hands[id]!, drawCard(pool, rng)];
  }
  return { ...s, hands, deck: pool.deck, discard: pool.discard };
}

export const bluff: GameModule<FsState, FsMove, FsView, FsConfig> = {
  meta: bluffMeta,
  configSchema,
  defaultConfig: { mode: 'images', turns: 1, questions: 8 },
  moveSchema,

  setup(players: PlayerInfo[], config, rng: Rng) {
    const ps = rng.shuffle(players).map((p) => ({ id: p.id, name: p.name }));
    const { deck, hand } = buildDeck(config.mode, ps.length, rng);
    const hands = Object.fromEntries(ps.map((p) => [p.id, deck.splice(0, hand)]));
    const s: FsState = {
      config,
      mode: config.mode,
      players: ps,
      phase: 'tell',
      round: 0,
      total: img(config.mode) ? ps.length * config.turns : config.questions,
      scores: Object.fromEntries(ps.map((p) => [p.id, 0])),
      gains: {},
      hand,
      hands: img(config.mode) ? hands : {},
      deck,
      discard: [],
      teller: 0,
      clue: '',
      tellerCard: -1,
      picks: {},
      qdeck: rng.shuffle(QUESTIONS.map((_, i) => i)),
      q: -1,
      fakes: {},
      entries: [],
      votes: {},
    };
    return startRound(s);
  },

  expectedActors(s) {
    switch (s.phase) {
      case 'tell':
        return [tellerId(s)];
      case 'pick':
        return voters(s).filter((id) => !(id in s.picks));
      case 'write':
        return ids(s).filter((id) => !(id in s.fakes));
      case 'vote':
        return voters(s).filter((id) => !(id in s.votes));
      case 'reveal':
        return img(s.mode) ? [tellerId(s)] : ids(s);
      default:
        return [];
    }
  },

  validate(s, by, move) {
    if (!ids(s).includes(by)) return 'Tu ne joues pas dans cette partie.';
    switch (move.type) {
      case 'tell':
        if (s.phase !== 'tell' || by !== tellerId(s)) return 'Ce n’est pas à toi de conter.';
        return s.hands[by]!.includes(move.card) ? null : 'Cette image n’est pas dans ta main.';
      case 'pick':
        if (s.phase !== 'pick' || by === tellerId(s)) return 'Ce n’est pas le moment.';
        if (by in s.picks) return 'Tu as déjà joué ton image.';
        return s.hands[by]!.includes(move.card) ? null : 'Cette image n’est pas dans ta main.';
      case 'write':
        if (s.phase !== 'write') return 'Ce n’est pas le moment d’écrire.';
        if (by in s.fakes) return 'Tu as déjà écrit ta réponse.';
        if (isTruth(move.text, QUESTIONS[s.q]!.a)) return 'Bien vu… c’est la vraie réponse ! Invente plutôt un mensonge.';
        return null;
      case 'vote': {
        if (s.phase !== 'vote' || !voters(s).includes(by)) return 'Ce n’est pas le moment de voter.';
        if (by in s.votes) return 'Tu as déjà voté.';
        const e = s.entries.find((x) => x.id === move.entry);
        if (!e) return 'Choix inconnu.';
        return e.owners.includes(by) ? 'Tu ne peux pas voter pour ta propre réponse.' : null;
      }
      case 'next':
        return s.phase === 'reveal' ? null : 'Pas maintenant.';
    }
  },

  apply(s, by, move, rng) {
    switch (move.type) {
      case 'tell':
        return { ...s, clue: move.clue.trim(), tellerCard: move.card, phase: 'pick' };
      case 'pick': {
        const picks = { ...s.picks, [by]: move.card };
        const next = { ...s, picks };
        return voters(s).every((id) => id in picks) ? toVote(next, rng) : next;
      }
      case 'write': {
        const fakes = { ...s.fakes, [by]: move.text.trim() };
        const next = { ...s, fakes };
        return ids(s).every((id) => id in fakes) ? toVote(next, rng) : next;
      }
      case 'vote': {
        const votes = { ...s.votes, [by]: move.entry };
        const next = { ...s, votes };
        return voters(s).every((id) => id in votes) ? score(next) : next;
      }
      case 'next': {
        const done = img(s.mode) ? refill(s, rng) : s;
        if (s.round >= s.total || (s.mode === 'questions' && !s.qdeck.length)) return { ...done, phase: 'over' };
        return startRound(done);
      }
    }
  },

  view(s, viewer): FsView {
    const open = s.phase === 'reveal' || s.phase === 'over';
    const me = viewer;
    const mine = me ? (s.entries.find((e) => e.owners.includes(me))?.id ?? null) : null;
    const done =
      s.phase === 'pick' ? Object.keys(s.picks) : s.phase === 'write' ? Object.keys(s.fakes) : s.phase === 'vote' ? Object.keys(s.votes) : [];
    return {
      config: s.config,
      mode: s.mode,
      phase: s.phase,
      players: s.players,
      scores: s.scores,
      gains: open ? s.gains : {},
      round: s.round,
      total: s.total,
      teller: img(s.mode) ? tellerId(s) : null,
      clue: img(s.mode) && s.phase !== 'tell' ? s.clue : null,
      question: s.mode === 'questions' && s.q >= 0 ? QUESTIONS[s.q]!.q : null,
      answer: s.mode === 'questions' && open ? QUESTIONS[s.q]!.a : null,
      hand: img(s.mode) && me ? (s.hands[me] ?? null) : null,
      myCard: me ? (me === tellerId(s) && img(s.mode) ? (s.tellerCard >= 0 ? s.tellerCard : null) : (s.picks[me] ?? null)) : null,
      myText: me ? (s.fakes[me] ?? null) : null,
      myVote: me ? (s.votes[me] ?? null) : null,
      done,
      entries: s.entries.map((e) => ({
        id: e.id,
        ...(e.card !== undefined ? { card: e.card } : {}),
        ...(e.text !== undefined ? { text: e.text } : {}),
        ...(open
          ? {
              owners: e.owners,
              truth: e.truth,
              votes: Object.entries(s.votes)
                .filter(([, v]) => v === e.id)
                .map(([id]) => id),
            }
          : {}),
      })),
      mine,
    };
  },

  result(s) {
    if (s.phase !== 'over') return null;
    const best = Math.max(...Object.values(s.scores));
    const winners = ids(s).filter((id) => s.scores[id] === best);
    const names = winners.map((id) => s.players.find((p) => p.id === id)!.name).join(' et ');
    return { winners, title: `${names} ${winners.length > 1 ? 'gagnent' : 'gagne'} avec ${best} points !`, detail: 'Les apparences étaient trompeuses…' };
  },

  hotseat: { needsPrivacy: (s) => s.phase === 'tell' || s.phase === 'pick' || s.phase === 'write' || s.phase === 'vote' },
};
