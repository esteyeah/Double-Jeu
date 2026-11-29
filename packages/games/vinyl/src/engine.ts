import type { GameMeta, GameModule, PlayerId, PlayerInfo, Rng } from '@arcade/game-sdk';
import { vinylBot } from './bot';
import { THEMES, THEME_LABEL, songById, songsFor, type Song } from './songs';
import {
  TOKEN_MAX,
  configSchema,
  moveSchema,
  type Card,
  type Outcome,
  type Phase,
  type VinylConfig,
  type VinylMove,
  type VinylView,
} from './shared';

interface PlayerState {
  id: PlayerId;
  name: string;
  /** Identifiants des titres, du plus ancien au plus récent. */
  line: string[];
  tokens: number;
}

export interface VinylState {
  config: VinylConfig;
  players: PlayerState[];
  /** Index du joueur dont c'est le tour. */
  turn: number;
  /** Nombre de tours joués (pour l'affichage). */
  round: number;
  deck: string[];
  phase: Phase;
  current: {
    song: string;
    slot: number | null;
    guess: number | null;
    challenges: { by: PlayerId; slot: number }[];
    passed: PlayerId[];
  } | null;
  last: Outcome | null;
  winners: PlayerId[];
}

export const vinylMeta: GameMeta = {
  id: 'vinyl',
  name: 'Platine',
  tagline: 'Un extrait, une frise : glisse chaque tube à la bonne époque, avant les autres.',
  minPlayers: 1,
  maxPlayers: 10,
  durationMinutes: [15, 45],
  supportsHotseat: true,
  supportsBots: true,
  settings: [
    {
      key: 'themes',
      label: 'Thèmes (combinables)',
      kind: 'multi',
      min: 1,
      max: THEMES.length,
      choices: THEMES.map((t) => ({ value: t, label: THEME_LABEL[t].label, hint: THEME_LABEL[t].hint })),
    },
    {
      key: 'target',
      label: 'Cartes à réunir pour gagner',
      choices: [5, 8, 10, 12].map((n) => ({ value: n, label: `${n} cartes` })),
    },
    {
      key: 'clue',
      label: 'Ce qu’on découvre',
      choices: [
        { value: 'audio', label: 'Un extrait à écouter', hint: 'Titre et artiste cachés jusqu’à la révélation.' },
        { value: 'title', label: 'Le titre et l’artiste', hint: 'Sans le son : on ne devine que l’année.' },
      ],
    },
    {
      key: 'tokens',
      label: 'Jetons au départ',
      choices: [
        { value: 0, label: 'Aucun', hint: 'Ni contestation ni changement de titre.' },
        { value: 2, label: '2 jetons' },
        { value: 3, label: '3 jetons' },
        { value: 5, label: '5 jetons' },
      ],
    },
  ],
  rules: [
    'Chacun commence avec une carte retournée sur sa frise : un titre et son année de sortie.',
    'À ton tour, un extrait est joué (ou son titre affiché, selon le réglage). Place-le sur ta frise, avant, entre ou après tes cartes, là où son année devrait se trouver. Les années égales passent d’un côté comme de l’autre.',
    'Bien placé : la carte rejoint ta frise. Mal placé : elle est défaussée… sauf si quelqu’un l’a contestée au bon endroit.',
    'Contester : quand un joueur a placé sa carte, chacun des autres peut dépenser 1 jeton pour désigner un autre emplacement de SA frise. Si le poseur se trompe, le premier contestataire qui a vu juste remporte la carte et la glisse dans sa propre frise.',
    'Gagner des jetons : en plaçant ta carte, annonce aussi son année. Année exacte : +1 jeton (5 au plus).',
    'Changer de titre : avant de placer, tu peux dépenser 1 jeton pour passer l’extrait et en tirer un autre.',
    'Pour les musiques de films, l’année à trouver est celle du film. Pour les chansons, celle de leur sortie.',
    'Le premier à réunir le nombre de cartes fixé gagne. Si la pioche s’épuise, la frise la plus longue l’emporte.',
  ],
  hotseatDefaults: { themes: ['fr', 'intl'], target: 8, clue: 'audio', tokens: 2 },
};

const toCard = (id: string): Card => {
  const s = songById(id)!;
  return { id: s.id, year: s.year, title: s.title, artist: s.artist, ...(s.film ? { film: s.film } : {}) };
};
const yearOf = (id: string) => songById(id)!.year;

/** L'emplacement `slot` (0 = tout au début) convient-il à l'année `year` ? */
export function fits(line: readonly string[], slot: number, year: number): boolean {
  if (slot < 0 || slot > line.length) return false;
  const before = slot > 0 ? yearOf(line[slot - 1]!) : -Infinity;
  const after = slot < line.length ? yearOf(line[slot]!) : Infinity;
  return before <= year && year <= after;
}

function insertSorted(line: string[], id: string): string[] {
  const y = yearOf(id);
  const i = line.findIndex((x) => yearOf(x) > y);
  return i < 0 ? [...line, id] : [...line.slice(0, i), id, ...line.slice(i)];
}

const active = (s: VinylState) => s.players[s.turn]!;

/** Joueurs qui peuvent encore contester le placement en cours. */
function challengers(s: VinylState): PlayerId[] {
  if (s.phase !== 'challenge' || !s.current) return [];
  const c = s.current;
  const len = active(s).line.length;
  const taken = new Set([c.slot, ...c.challenges.map((x) => x.slot)]);
  const free = len + 1 - taken.size;
  if (free <= 0) return [];
  return s.players
    .filter((p) => p.id !== active(s).id && p.tokens > 0)
    .filter((p) => !c.passed.includes(p.id) && !c.challenges.some((x) => x.by === p.id))
    .map((p) => p.id);
}

function draw(s: VinylState): VinylState {
  if (!s.deck.length) return finish(s, true);
  const [song, ...deck] = s.deck;
  return { ...s, deck, phase: 'place', current: { song: song!, slot: null, guess: null, challenges: [], passed: [] } };
}

function finish(s: VinylState, exhausted: boolean): VinylState {
  const best = Math.max(...s.players.map((p) => p.line.length));
  const winners = s.players.filter((p) => p.line.length === best).map((p) => p.id);
  return { ...s, phase: 'over', current: exhausted ? null : s.current, winners };
}

function resolve(s: VinylState): VinylState {
  const c = s.current!;
  const placer = active(s);
  const year = yearOf(c.song);
  const placedOk = fits(placer.line, c.slot!, year);
  const checked = c.challenges.map((x) => ({ ...x, ok: fits(placer.line, x.slot, year) }));
  const winner = placedOk ? placer.id : (checked.find((x) => x.ok)?.by ?? null);
  const exact = c.guess === year;
  const players = s.players.map((p) => {
    let { line, tokens } = p;
    if (p.id === winner) line = insertSorted(line, c.song);
    if (c.challenges.some((x) => x.by === p.id)) tokens -= 1;
    if (p.id === placer.id && exact) tokens = Math.min(TOKEN_MAX, tokens + 1);
    return { ...p, line, tokens };
  });
  const last: Outcome = {
    card: toCard(c.song),
    placer: placer.id,
    slot: c.slot!,
    placedOk,
    winner,
    challenges: checked,
    guess: c.guess,
    exact,
  };
  const next: VinylState = { ...s, players, last, phase: 'reveal' };
  if (players.some((p) => p.line.length >= s.config.target)) return finish(next, false);
  return next;
}

export const vinyl: GameModule<VinylState, VinylMove, VinylView, VinylConfig> = {
  meta: vinylMeta,
  configSchema,
  defaultConfig: { themes: ['fr', 'intl'], target: 8, clue: 'audio', tokens: 2 },
  moveSchema,

  canStart(players, config) {
    const n = songsFor(config.themes).length;
    if (n < players * 2 + 6) return `Pas assez de titres dans ces thèmes pour ${players} joueurs : ajoutes-en un.`;
    return null;
  },

  setup(players: PlayerInfo[], config, rng: Rng) {
    const deck = rng.shuffle(songsFor(config.themes)).map((x: Song) => x.id);
    const order = rng.shuffle(players);
    const ps: PlayerState[] = order.map((p) => ({ id: p.id, name: p.name, line: [deck.shift()!], tokens: config.tokens }));
    return draw({ config, players: ps, turn: 0, round: 1, deck, phase: 'place', current: null, last: null, winners: [] });
  },

  expectedActors(s) {
    if (s.phase === 'place' || s.phase === 'reveal') return [active(s).id];
    if (s.phase === 'challenge') return challengers(s);
    return [];
  },

  validate(s, by, move) {
    const me = s.players.find((p) => p.id === by);
    if (!me) return 'Tu ne joues pas dans cette partie.';
    const c = s.current;
    switch (move.type) {
      case 'place':
        if (s.phase !== 'place' || by !== active(s).id) return 'Ce n’est pas à toi de placer.';
        if (move.slot > me.line.length) return 'Emplacement inconnu.';
        return null;
      case 'swap':
        if (s.phase !== 'place' || by !== active(s).id) return 'Ce n’est pas à toi.';
        if (me.tokens < 1) return 'Il te faut un jeton.';
        if (!s.deck.length) return 'La pioche est vide.';
        return null;
      case 'challenge':
        if (!challengers(s).includes(by)) return 'Tu ne peux pas contester maintenant.';
        if (move.slot > active(s).line.length) return 'Emplacement inconnu.';
        if (move.slot === c!.slot || c!.challenges.some((x) => x.slot === move.slot)) return 'Cet emplacement est déjà pris.';
        return null;
      case 'pass':
        return challengers(s).includes(by) ? null : 'Rien à passer.';
      case 'next':
        return s.phase === 'reveal' && by === active(s).id ? null : 'Ce n’est pas à toi de continuer.';
    }
  },

  apply(s, by, move) {
    const c = s.current!;
    switch (move.type) {
      case 'place': {
        const next: VinylState = { ...s, phase: 'challenge', current: { ...c, slot: move.slot, guess: move.year } };
        return challengers(next).length ? next : resolve(next);
      }
      case 'swap': {
        const players = s.players.map((p) => (p.id === by ? { ...p, tokens: p.tokens - 1 } : p));
        // Le titre écarté repart sous la pioche.
        return draw({ ...s, players, deck: [...s.deck, c.song] });
      }
      case 'challenge':
      case 'pass': {
        const cur =
          move.type === 'challenge'
            ? { ...c, challenges: [...c.challenges, { by, slot: move.slot }] }
            : { ...c, passed: [...c.passed, by] };
        const next = { ...s, current: cur };
        return challengers(next).length ? next : resolve(next);
      }
      case 'next':
        return draw({ ...s, turn: (s.turn + 1) % s.players.length, round: s.round + 1, last: null });
    }
  },

  view(s): VinylView {
    const c = s.current;
    const song = c && songById(c.song);
    const hidden = s.phase === 'place' || s.phase === 'challenge';
    return {
      config: s.config,
      phase: s.phase,
      players: s.players.map((p) => ({ id: p.id, name: p.name, line: p.line.map(toCard), tokens: p.tokens })),
      active: active(s).id,
      turn: s.round,
      deckLeft: s.deck.length,
      current:
        c && song && hidden
          ? {
              clip: song.id,
              ...(s.config.clue === 'title' ? { title: song.title, artist: song.artist, ...(song.film ? { film: song.film } : {}) } : {}),
              slot: c.slot,
              challenges: c.challenges,
              waiting: challengers(s),
            }
          : null,
      last: s.last,
      winners: s.winners,
    };
  },

  result(s) {
    if (s.phase !== 'over') return null;
    const names = s.winners.map((id) => s.players.find((p) => p.id === id)!.name);
    const best = s.players.find((p) => p.id === s.winners[0])!.line.length;
    return {
      winners: s.winners,
      title: names.length === 1 ? `${names[0]} remporte la partie !` : `Égalité : ${names.join(' et ')}`,
      detail: `${best} carte${best > 1 ? 's' : ''} sur la frise.`,
    };
  },

  bot: vinylBot,
  hotseat: { needsPrivacy: () => false },
};
