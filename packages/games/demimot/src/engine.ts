import type { GameMeta, GameModule, PlayerId, PlayerInfo, Rng } from '@arcade/game-sdk';
import { BASE_WORDS, wordPool } from '@arcade/compass';
import { norm, tooClose } from '@arcade/echo';
import { EXPRESSIONS } from './expressions';
import { BIG, MY_WORDS, SMALL, TRIES, configSchema, moveSchema, type DmConfig, type DmMove, type DmView, type Phase, type TeamIx } from './shared';

interface Card {
  w: string;
  /** Joueur qui a glissé ce mot dans la pioche. */
  by?: PlayerId;
}

interface Team {
  name: string;
  members: PlayerId[];
  score: number;
  /** Index du donneur dans `members`. */
  giver: number;
  tries: number;
  /** Instant où l'équipe a trouvé (ms), sinon null. */
  found: number | null;
  clues: string[];
  guesses: { text: string; ok: boolean }[];
}

export interface DmState {
  config: DmConfig;
  players: { id: PlayerId; name: string }[];
  teams: [Team, Team];
  phase: Phase;
  deck: Card[];
  card: Card;
  round: number;
  ready: PlayerId[];
  mine: Record<PlayerId, string[]>;
  wordsDone: PlayerId[];
  startedAt: number;
  graceUntil: number | null;
  /** Ordre d'arrivée sur le mot en cours. */
  order: TeamIx[];
  last: DmView['last'];
}

export const demimotMeta: GameMeta = {
  id: 'demimot',
  name: 'À Demi-Mot',
  tagline: 'Deux équipes, un même mot : fais-le deviner à ton complice avant les autres.',
  minPlayers: 4,
  maxPlayers: 12,
  durationMinutes: [15, 30],
  supportsHotseat: true,
  supportsBots: false,
  settings: [
    {
      key: 'play',
      label: 'Façon de jouer',
      choices: [
        { value: 'oral', label: 'À voix haute', hint: 'On parle ! Le donneur valide les réponses de son équipe.' },
        { value: 'ecrit', label: 'Par écrit', hint: 'Indices et réponses tapés : idéal à distance.' },
      ],
    },
    {
      key: 'deck',
      label: 'À faire deviner',
      choices: [
        { value: 'mots', label: 'Des mots' },
        { value: 'expressions', label: 'Des expressions', hint: '« Poser un lapin », « avoir le cafard »…' },
        { value: 'mix', label: 'Un peu des deux' },
      ],
    },
    {
      key: 'perso',
      label: 'Mots personnalisés',
      choices: [
        { value: false, label: 'Non' },
        { value: true, label: 'Oui', hint: `Au début, chacun glisse jusqu’à ${MY_WORDS} mots ou expressions à lui dans la pioche.` },
      ],
    },
    {
      key: 'target',
      label: 'Points pour gagner',
      choices: [
        { value: 10, label: '10 points' },
        { value: 15, label: '15 points' },
        { value: 20, label: '20 points' },
      ],
    },
    {
      key: 'grace',
      label: 'Délai de rattrapage',
      choices: [
        { value: 5, label: '5 s' },
        { value: 10, label: '10 s' },
        { value: 15, label: '15 s' },
      ],
    },
    {
      key: 'limit',
      label: 'Temps par mot',
      choices: [
        { value: 0, label: 'Illimité' },
        { value: 60, label: '1 min' },
        { value: 90, label: '1 min 30' },
        { value: 120, label: '2 min' },
      ],
    },
  ],
  rules: [
    'Deux équipes s’affrontent (joueurs 1, 3, 5… contre 2, 4, 6…). À chaque mot, un donneur par équipe : les deux donneurs voient le MÊME mot secret.',
    'C’est la course : chaque donneur fait deviner le mot à son équipe, en même temps que l’autre. Interdit de dire le mot, un morceau du mot, ou de le mimer lettre par lettre.',
    `Chaque équipe a ${TRIES} essais par mot. À voix haute, le donneur valide « Trouvé » ou « Raté » ; par écrit, l’application vérifie toute seule.`,
    'Dès qu’une équipe trouve, l’autre a quelques secondes de rattrapage pour trouver aussi.',
    `Trouvé seul : +${BIG} points. Rattrapé par l’autre équipe pendant le délai : le premier ne marque que +${SMALL}. Si l’autre équipe trouve en premier, c’est elle qui marque.`,
    'Les donneurs changent à chaque mot. Première équipe à atteindre l’objectif de points gagne. Les mots ajoutés depuis le site et vos mots personnalisés rejoignent la pioche.',
  ],
  hotseatDefaults: { play: 'oral' },
};

const teamOf = (s: DmState, id: PlayerId): TeamIx | null => (s.teams[0].members.includes(id) ? 0 : s.teams[1].members.includes(id) ? 1 : null);
const giverOf = (t: Team) => t.members[t.giver]!;
const givers = (s: DmState) => [giverOf(s.teams[0]), giverOf(s.teams[1])];
const alive = (t: Team) => t.found === null && t.tries < TRIES;

/** Indice interdit : le mot lui-même, un morceau, ou un mot important de l'expression. */
export function forbidden(clue: string, word: string): boolean {
  if (tooClose(clue, word)) return true;
  return word
    .split(/[\s'’-]+/)
    .filter((p) => p.length >= 4)
    .some((p) => tooClose(clue, p));
}

export const same = (a: string, b: string) => norm(a) === norm(b);

function deckFor(config: DmConfig, extra: readonly string[] | undefined): string[] {
  const words = wordPool(extra);
  if (config.deck === 'mots') return words;
  if (config.deck === 'expressions') return [...EXPRESSIONS];
  return [...words, ...EXPRESSIONS, ...EXPRESSIONS];
}

function draw(s: DmState): DmState {
  // On évite qu'un devineur tombe sur un mot qu'il a lui-même ajouté.
  const guessers = new Set(s.teams.flatMap((t) => t.members.filter((_, i) => i !== t.giver)));
  let i = s.deck.findIndex((c) => !c.by || !guessers.has(c.by));
  if (i < 0) i = 0;
  const card = s.deck[i]!;
  const deck = s.deck.filter((_, j) => j !== i);
  return { ...s, card, deck, phase: 'peek', ready: [], round: s.round + 1, graceUntil: null, order: [] };
}

function nextRound(s: DmState, rng: Rng): DmState {
  const teams = s.teams.map((t): Team => ({ ...t, giver: (t.giver + 1) % t.members.length, tries: 0, found: null, clues: [], guesses: [] })) as [Team, Team];
  let deck = s.deck;
  if (!deck.length) deck = rng.shuffle(deckFor(s.config, []).map((w) => ({ w })));
  return draw({ ...s, teams, deck });
}

/** Fin du mot : points, puis révélation ou fin de partie. */
function resolve(s: DmState, how: { skipped?: boolean; timeout?: boolean } = {}): DmState {
  const gains: [number, number] = [0, 0];
  const [first, second] = s.order;
  if (first !== undefined) gains[first] = second !== undefined ? SMALL : BIG;
  const teams = s.teams.map((t, i) => ({ ...t, score: t.score + gains[i]! })) as [Team, Team];
  const last = { word: s.card.w, gains, order: s.order, skipped: !!how.skipped, timeout: !!how.timeout };
  const [a, b] = [teams[0].score, teams[1].score];
  const over = Math.max(a, b) >= s.config.target && a !== b;
  return { ...s, teams, last, graceUntil: null, phase: over ? 'over' : 'reveal' };
}

/** Après chaque réponse : la manche est-elle finie, ou le rattrapage commence-t-il ? */
function settle(s: DmState, now: number): DmState {
  const [A, B] = s.teams;
  const found = s.order.length;
  if (found === 2) return resolve(s);
  if (found === 1 && !alive(s.teams[1 - s.order[0]!]!)) return resolve(s);
  if (found === 0 && !alive(A) && !alive(B)) return resolve(s);
  if (found === 1 && s.graceUntil === null) return { ...s, graceUntil: now + s.config.grace * 1000 };
  return s;
}

function hit(s: DmState, team: TeamIx, ok: boolean, now: number, text?: string): DmState {
  const teams = [...s.teams] as [Team, Team];
  const t = { ...teams[team] };
  if (text !== undefined) t.guesses = [...t.guesses, { text, ok }];
  if (ok) t.found = now;
  else t.tries += 1;
  teams[team] = t;
  return settle({ ...s, teams, order: ok ? [...s.order, team] : s.order }, now);
}

export const demimot: GameModule<DmState, DmMove, DmView, DmConfig> = {
  meta: demimotMeta,
  configSchema,
  defaultConfig: { play: 'oral', deck: 'mix', perso: false, target: 15, grace: 10, limit: 90 },
  moveSchema,
  wordBank: { base: BASE_WORDS },

  canStart(n) {
    return n < 4 ? 'Il faut au moins 4 joueurs (deux équipes de deux).' : null;
  },

  setup(players: PlayerInfo[], config, rng: Rng, extras) {
    const ps = players.map((p) => ({ id: p.id, name: p.name }));
    const mk = (name: string, k: number): Team => ({
      name,
      members: ps.filter((_, i) => i % 2 === k).map((p) => p.id),
      score: 0,
      giver: 0,
      tries: 0,
      found: null,
      clues: [],
      guesses: [],
    });
    const s: DmState = {
      config,
      players: ps,
      teams: [mk('Soleil', 0), mk('Lune', 1)],
      phase: 'words',
      deck: rng.shuffle(deckFor(config, extras?.words)).map((w) => ({ w })),
      card: { w: '' },
      round: 0,
      ready: [],
      mine: {},
      wordsDone: [],
      startedAt: 0,
      graceUntil: null,
      order: [],
      last: null,
    };
    return config.perso ? s : draw(s);
  },

  expectedActors(s) {
    if (s.phase === 'words') return s.players.map((p) => p.id).filter((id) => !s.wordsDone.includes(id));
    if (s.phase === 'peek') return givers(s).filter((id) => !s.ready.includes(id));
    if (s.phase === 'race') return s.teams.filter(alive).map(giverOf);
    if (s.phase === 'reveal') return s.players.map((p) => p.id);
    return [];
  },

  validate(s, by, move) {
    const team = teamOf(s, by);
    if (team === null) return 'Tu ne joues pas dans cette partie.';
    const isGiver = givers(s).includes(by);
    switch (move.type) {
      case 'words':
        if (s.phase !== 'words') return 'Ce n’est plus le moment d’ajouter des mots.';
        return s.wordsDone.includes(by) ? 'Tu as déjà donné tes mots.' : null;
      case 'ready':
        if (s.phase !== 'peek' || !isGiver) return 'Ce n’est pas à toi.';
        return s.ready.includes(by) ? 'Déjà prêt !' : null;
      case 'clue': {
        if (s.phase !== 'race' || !isGiver) return 'Seul le donneur peut écrire un indice.';
        if (s.config.play !== 'ecrit') return 'À voix haute : dis ton indice !';
        if (!alive(s.teams[team])) return 'Ton équipe a fini pour ce mot.';
        if (forbidden(move.text, s.card.w)) return 'Trop proche du mot à deviner : interdit !';
        return null;
      }
      case 'guess':
        if (s.phase !== 'race' || isGiver) return 'Ce n’est pas à toi de deviner.';
        if (s.config.play !== 'ecrit') return 'À voix haute : dis ta réponse !';
        return alive(s.teams[team]) ? null : 'Ton équipe ne peut plus répondre pour ce mot.';
      case 'mark':
        if (s.phase !== 'race' || !isGiver) return 'Seuls les donneurs valident les réponses.';
        return alive(s.teams[move.team]) ? null : 'Cette équipe a fini pour ce mot.';
      case 'skip':
        if (s.phase !== 'race' || !isGiver) return 'Seuls les donneurs peuvent passer le mot.';
        return s.order.length ? 'Trop tard : une équipe a déjà trouvé.' : null;
      case 'next':
        return s.phase === 'reveal' ? null : 'Pas maintenant.';
    }
  },

  apply(s, by, move, rng, now) {
    switch (move.type) {
      case 'words': {
        const mine = { ...s.mine, [by]: move.words.map((w) => w.trim()).filter(Boolean) };
        const wordsDone = [...s.wordsDone, by];
        const next = { ...s, mine, wordsDone };
        if (wordsDone.length < s.players.length) return next;
        // Les mots de chacun sont mélangés dans le haut de la pioche.
        const added = Object.entries(mine).flatMap(([id, ws]) => ws.map((w) => ({ w, by: id })));
        const seen = new Set(added.map((c) => norm(c.w)));
        const deck = [...rng.shuffle(added), ...s.deck.filter((c) => !seen.has(norm(c.w)))];
        return draw({ ...next, deck });
      }
      case 'ready': {
        const ready = [...s.ready, by];
        if (ready.length < 2) return { ...s, ready };
        return { ...s, ready, phase: 'race', startedAt: now };
      }
      case 'clue': {
        const t = teamOf(s, by)!;
        const teams = [...s.teams] as [Team, Team];
        teams[t] = { ...teams[t], clues: [...teams[t].clues, move.text.trim()] };
        return { ...s, teams };
      }
      case 'guess':
        return hit(s, teamOf(s, by)!, same(move.text, s.card.w), now, move.text.trim());
      case 'mark':
        return hit(s, move.team, move.ok, now);
      case 'skip':
        return resolve(s, { skipped: true });
      case 'next':
        return nextRound(s, rng);
    }
  },

  deadline(s) {
    if (s.phase !== 'race') return null;
    if (s.graceUntil !== null) return s.graceUntil;
    return s.config.limit ? s.startedAt + s.config.limit * 1000 : null;
  },

  onDeadline(s) {
    return resolve(s, { timeout: s.order.length === 0 });
  },

  view(s, viewer): DmView {
    const myTeam = viewer === null ? null : teamOf(s, viewer);
    const open = s.phase === 'reveal' || s.phase === 'over';
    const isGiver = viewer !== null && givers(s).includes(viewer);
    const teams = s.teams.map((t, i) => {
      const rank = s.order.indexOf(i as TeamIx);
      const see = open || myTeam === i;
      return {
        name: t.name,
        members: t.members,
        score: t.score,
        giver: giverOf(t),
        tries: t.tries,
        found: rank < 0 ? null : ((rank + 1) as 1 | 2),
        clues: see ? t.clues : null,
        guesses: see ? t.guesses : null,
      };
    }) as DmView['teams'];
    const [a, b] = [s.teams[0].score, s.teams[1].score];
    return {
      config: s.config,
      phase: s.phase,
      players: s.players,
      teams,
      myTeam,
      word: open ? (s.last?.word ?? s.card.w) : isGiver && (s.phase === 'peek' || s.phase === 'race') ? s.card.w : null,
      round: s.round,
      ready: s.ready,
      wordsDone: s.wordsDone,
      graceUntil: s.graceUntil,
      limitAt: s.phase === 'race' && s.config.limit ? s.startedAt + s.config.limit * 1000 : null,
      last: s.last,
      winner: s.phase === 'over' ? (a > b ? 0 : 1) : null,
    };
  },

  result(s) {
    if (s.phase !== 'over') return null;
    const w = s.teams[0].score > s.teams[1].score ? 0 : 1;
    const t = s.teams[w];
    const names = t.members.map((id) => s.players.find((p) => p.id === id)?.name ?? '?').join(', ');
    return {
      winners: t.members,
      title: `L’équipe ${t.name} gagne ! Ils se comprennent à demi-mot.`,
      detail: `${s.teams[0].name} ${s.teams[0].score} – ${s.teams[1].score} ${s.teams[1].name} · ${names}`,
    };
  },

  hotseat: { needsPrivacy: (s) => s.phase === 'words' || s.phase === 'peek' },
};
