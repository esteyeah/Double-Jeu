import type { GameMeta, GameModule, PlayerId, PlayerInfo, Rng } from '@arcade/game-sdk';
import { wordPool } from '@arcade/compass';
import { BASE_WORDS } from '@arcade/compass';
import { configSchema, moveSchema, type EchoConfig, type EchoMove, type EchoView, type Phase } from './shared';
import { norm, tooClose } from './text';

export interface EchoState {
  config: EchoConfig;
  players: { id: PlayerId; name: string }[];
  /** Index du devineur dans `players`. */
  guesser: number;
  deck: string[];
  word: string;
  /** Numéro de la carte en cours (1…). */
  card: number;
  phase: Phase;
  clues: Record<PlayerId, string>;
  out: Record<PlayerId, 'double' | 'proche'>;
  score: number;
  lost: number;
  last: EchoView['last'];
}

export const echoMeta: GameMeta = {
  id: 'echo',
  name: 'Écho',
  tagline: 'Un mot chacun pour faire deviner le mystère… mais les indices en double s’annulent.',
  minPlayers: 3,
  maxPlayers: 8,
  durationMinutes: [15, 25],
  supportsHotseat: true,
  supportsBots: false,
  settings: [
    {
      key: 'cards',
      label: 'Longueur de la partie',
      choices: [
        { value: 8, label: '8 cartes', hint: 'Partie courte.' },
        { value: 13, label: '13 cartes', hint: 'Partie classique.' },
        { value: 20, label: '20 cartes', hint: 'Longue soirée.' },
      ],
    },
  ],
  rules: [
    'Jeu coopératif : toute la table joue ensemble pour faire deviner un maximum de mots.',
    'À chaque carte, un joueur devient le devineur (chacun son tour). Tous les autres voient le mot mystère.',
    'Chacun écrit en secret UN seul mot pour l’aider, sans se concerter.',
    'Avant que le devineur ne les voie, les indices identiques s’annulent tous (pluriels et accents comptent pour pareil), ainsi que ceux trop proches du mot mystère.',
    'Le devineur lit les indices restants et propose UNE réponse, ou passe.',
    'Trouvé : la carte est gagnée. Passer : la carte est perdue. Se tromper : la carte est perdue et la suivante aussi.',
    'Score final sur le nombre de cartes : visez le sans-faute !',
  ],
  hotseatDefaults: { cards: 13 },
};

const others = (s: EchoState) => s.players.filter((_, i) => i !== s.guesser).map((p) => p.id);
const guesserId = (s: EchoState) => s.players[s.guesser]!.id;

/** Indices annulés : en double (tous les exemplaires) ou trop proches du mot. */
export function cancelled(clues: Record<PlayerId, string>, word: string): Record<PlayerId, 'double' | 'proche'> {
  const out: Record<PlayerId, 'double' | 'proche'> = {};
  const count = new Map<string, number>();
  for (const t of Object.values(clues)) count.set(norm(t), (count.get(norm(t)) ?? 0) + 1);
  for (const [id, t] of Object.entries(clues)) {
    if (tooClose(t, word)) out[id] = 'proche';
    else if ((count.get(norm(t)) ?? 0) > 1) out[id] = 'double';
  }
  return out;
}

function nextCard(s: EchoState): EchoState {
  if (!s.deck.length) return { ...s, phase: 'over' };
  const [word, ...deck] = s.deck;
  return {
    ...s,
    deck,
    word: word!,
    card: s.card + 1,
    guesser: (s.guesser + 1) % s.players.length,
    phase: 'clues',
    clues: {},
    out: {},
  };
}

export const echo: GameModule<EchoState, EchoMove, EchoView, EchoConfig> = {
  meta: echoMeta,
  configSchema,
  defaultConfig: { cards: 13 },
  moveSchema,
  wordBank: { base: BASE_WORDS },

  setup(players: PlayerInfo[], config, rng: Rng, extras) {
    const words = rng.shuffle(wordPool(extras?.words)).slice(0, config.cards);
    const ps = rng.shuffle(players).map((p) => ({ id: p.id, name: p.name }));
    const base: EchoState = {
      config,
      players: ps,
      guesser: ps.length - 1,
      deck: words,
      word: '',
      card: 0,
      phase: 'clues',
      clues: {},
      out: {},
      score: 0,
      lost: 0,
      last: null,
    };
    return nextCard(base);
  },

  expectedActors(s) {
    if (s.phase === 'clues') return others(s).filter((id) => !(id in s.clues));
    if (s.phase === 'guess' || s.phase === 'reveal') return [guesserId(s)];
    return [];
  },

  validate(s, by, move) {
    if (!s.players.some((p) => p.id === by)) return 'Tu ne joues pas dans cette partie.';
    switch (move.type) {
      case 'clue':
        if (s.phase !== 'clues' || by === guesserId(s)) return 'Ce n’est pas le moment de donner un indice.';
        if (by in s.clues) return 'Tu as déjà donné ton indice.';
        if (/\s/.test(move.text)) return 'Un seul mot, sans espace.';
        if (tooClose(move.text, s.word)) return 'Trop proche du mot mystère : il serait annulé. Trouve autre chose.';
        return null;
      case 'guess':
      case 'pass':
        return s.phase === 'guess' && by === guesserId(s) ? null : 'Ce n’est pas à toi de deviner.';
      case 'next':
        return s.phase === 'reveal' && by === guesserId(s) ? null : 'Ce n’est pas à toi de continuer.';
    }
  },

  apply(s, by, move) {
    switch (move.type) {
      case 'clue': {
        const clues = { ...s.clues, [by]: move.text.trim() };
        const next = { ...s, clues };
        if (others(s).every((id) => id in clues)) return { ...next, phase: 'guess', out: cancelled(clues, s.word) };
        return next;
      }
      case 'pass':
        return { ...s, phase: 'reveal', lost: s.lost + 1, last: { word: s.word, guess: null, outcome: 'pass' } };
      case 'guess': {
        if (norm(move.text) === norm(s.word))
          return { ...s, phase: 'reveal', score: s.score + 1, last: { word: s.word, guess: move.text.trim(), outcome: 'ok' } };
        // Mauvaise réponse : la carte suivante est perdue aussi.
        const burn = s.deck.length ? 1 : 0;
        return {
          ...s,
          phase: 'reveal',
          deck: s.deck.slice(burn),
          lost: s.lost + 1 + burn,
          last: { word: s.word, guess: move.text.trim(), outcome: 'wrong' },
        };
      }
      case 'next':
        return nextCard(s);
    }
  },

  view(s, viewer): EchoView {
    const g = guesserId(s);
    const hide = (s.phase === 'clues' || s.phase === 'guess') && (viewer === g || viewer === null);
    const reveal = s.phase === 'reveal' || s.phase === 'over';
    const clues = others(s).map((by) => {
      const t = s.clues[by];
      const out = !!s.out[by];
      let text: string | null = null;
      if (t !== undefined) {
        if (s.phase === 'clues') text = by === viewer ? t : null;
        else if (s.phase === 'guess') text = hide && out ? null : t;
        else text = t;
      }
      return { by, text, out, ...(s.out[by] ? { why: s.out[by] } : {}) };
    });
    return {
      config: s.config,
      phase: s.phase,
      players: s.players,
      guesser: g,
      word: hide && !reveal ? null : s.word,
      card: s.card,
      total: s.config.cards,
      score: s.score,
      lost: s.lost,
      clues,
      done: Object.keys(s.clues),
      last: s.last,
    };
  },

  result(s) {
    if (s.phase !== 'over') return null;
    const n = s.config.cards;
    const r = s.score / n;
    const title = r === 1 ? 'Sans-faute ! Télépathie totale.' : r >= 0.75 ? 'Superbe, vous êtes sur la même longueur d’onde.' : r >= 0.5 ? 'Pas mal du tout !' : 'Il y a de la friture sur la ligne…';
    return { winners: s.players.map((p) => p.id), title, detail: `${s.score} carte${s.score > 1 ? 's' : ''} trouvée${s.score > 1 ? 's' : ''} sur ${n}.` };
  },

  hotseat: { needsPrivacy: (s) => s.phase === 'clues' },
};
