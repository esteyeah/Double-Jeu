import { z } from 'zod';
import type { PlayerId } from '@arcade/game-sdk';

/** Couleurs des cartes wagon (L = locomotive, joker). */
export const COLORS = ['R', 'B', 'V', 'J', 'O', 'N', 'W', 'P'] as const;
export type Color = (typeof COLORS)[number];
export type Card = Color | 'L';
export const CARDS: Card[] = [...COLORS, 'L'];
/** Couleur d'une voie : une couleur de carte, ou G (grise : n'importe quelle couleur). */
export type RouteColor = Color | 'G';
/** '' voie normale, 't' tunnel, 'f' ferry (jokers imposés), 'h' coup de houle (ferry + 3 cartes retournées). */
export type RouteKind = '' | 't' | 'f' | 'h';

export const CARD_NAME: Record<Card, string> = { R: 'rouge', B: 'bleu', V: 'vert', J: 'jaune', O: 'orange', N: 'noir', W: 'blanc', P: 'rose', L: 'locomotive' };
export const CARD_HEX: Record<Card | 'G', string> = {
  R: '#C0392B',
  B: '#3E86D6',
  V: '#2E8B57',
  J: '#F2C94C',
  O: '#E07A2F',
  N: '#2B2B2B',
  W: '#F3EDE2',
  P: '#B5478F',
  L: '#8E7CC3',
  G: '#9A9A9A',
};
/** Points gagnés en posant une voie, selon sa longueur. */
export const ROUTE_POINTS: Record<number, number> = { 1: 1, 2: 2, 3: 4, 4: 7, 5: 10, 6: 15, 7: 18, 8: 21 };
export const LONGEST_BONUS = 10;
/** Gares : 3 par joueur, la n-ième coûte n cartes d'une même couleur ; chaque gare gardée vaut 4 points. */
export const STATIONS = 3;
export const STATION_POINTS = 4;

export interface RouteData {
  id: number;
  a: string;
  b: string;
  color: RouteColor;
  kind: RouteKind;
  /** Locomotives imposées (ferries). */
  locos: number;
  len: number;
  /** Emplacements des wagons : x, y, angle (degrés), longueur. */
  slots: [number, number, number, number][];
  /** Voie jumelle d'une ligne double. */
  twin: number | null;
}
export interface MissionData {
  a: string;
  b: string;
  pts: number;
  long: boolean;
  /** Petit nom de la mission (clin d'œil), facultatif. */
  label?: string;
}
export interface MapData {
  id: MapId;
  name: string;
  w: number;
  h: number;
  wagonW: number;
  cities: Record<string, [number, number]>;
  routes: RouteData[];
  missions: MissionData[];
}

export const MAP_IDS = ['europe', 'france', 'sud', 'rap', 'pop', 'jeux', 'legendes'] as const;
export type MapId = (typeof MAP_IDS)[number];

export const configSchema = z.object({ map: z.enum(MAP_IDS) });
export type RailsConfig = z.infer<typeof configSchema>;

const card = z.enum(['R', 'B', 'V', 'J', 'O', 'N', 'W', 'P', 'L']);
export const moveSchema = z.discriminatedUnion('t', [
  z.object({ t: z.literal('keep'), keep: z.array(z.number().int().min(0).max(500)).max(5) }),
  z.object({ t: z.literal('drawDeck') }),
  z.object({ t: z.literal('drawMarket'), i: z.number().int().min(0).max(4) }),
  z.object({ t: z.literal('drawMissions') }),
  z.object({ t: z.literal('claim'), route: z.number().int().min(0).max(500), color: card, locos: z.number().int().min(0).max(8) }),
  z.object({ t: z.literal('station'), city: z.string().max(80), color: card, locos: z.number().int().min(0).max(3) }),
  z.object({ t: z.literal('tunnel'), accept: z.boolean(), locos: z.number().int().min(0).max(3) }),
  z.object({ t: z.literal('pass') }),
]);
export type RailsMove = z.infer<typeof moveSchema>;

export type Hand = Record<Card, number>;
export const emptyHand = (): Hand => ({ R: 0, B: 0, V: 0, J: 0, O: 0, N: 0, W: 0, P: 0, L: 0 });

export interface TunnelView {
  route: number;
  color: Card;
  locos: number;
  revealed: Card[];
  extra: number;
}

export interface FinalLine {
  routes: number;
  missionsDone: { m: number; pts: number }[];
  missionsFailed: { m: number; pts: number }[];
  longest: number;
  bonus: number;
  /** Points des gares non posées. */
  stations: number;
  /** Voies adverses empruntées grâce aux gares. */
  borrowed: number[];
  total: number;
}

export interface RailsView {
  map: MapId;
  players: { id: PlayerId; name: string; wagons: number; score: number; cards: number; missions: number; stations: number }[];
  /** Gares posées : ville → joueur. */
  stations: Record<string, number>;
  /** Mon siège (null = écran partagé / spectateur). */
  me: number | null;
  hand: Hand | null;
  /** Mes missions gardées (indices dans la carte) et leur état. */
  missions: { m: number; done: boolean }[] | null;
  /** Missions proposées, à trier (pour moi). */
  offer: number[] | null;
  minKeep: number;
  /** Joueurs qui doivent encore choisir leurs missions (début de partie). */
  choosing: boolean[];
  market: (Card | null)[];
  deck: number;
  discard: number;
  missionDeck: number;
  owner: (number | null)[];
  turn: number;
  phase: 'pick' | 'play' | 'over';
  /** Cartes déjà piochées ce tour (0 ou 1). */
  drew: number;
  tunnel: TunnelView | null;
  /** Tours restants avant la fin (null tant que personne n'est presque à court de wagons). */
  lastTurns: number | null;
  log: { p: number; t: string }[];
  final: FinalLine[] | null;
  /** Missions de tous, révélées en fin de partie. */
  allMissions: { m: number; done: boolean }[][] | null;
}

export const PLAYER_HEX = ['#2563EB', '#DC2626', '#16A34A', '#EAB308', '#9333EA'];
export const PLAYER_NAME = ['bleu', 'rouge', 'vert', 'jaune', 'violet'];

/** Mise en place selon la table : à deux, plus de cartes dans la pioche et en main de départ. */
export const setupFor = (players: number) => (players === 2 ? { perColor: 15, locos: 18, hand: 6 } : { perColor: 12, locos: 14, hand: 4 });

/** Nombre de wagons par joueur selon la carte et la table (à deux : 50, ou 65 sur les grandes cartes). */
export function wagonsFor(total: number, players: number): number {
  if (players === 2) return total >= 400 ? 65 : 50;
  return Math.max(14, Math.min(total >= 400 ? 50 : 40, Math.round((total * 0.8) / players)));
}

/** Façons de payer une voie avec une main donnée : couleur et nombre de locomotives. */
export function payOptions(r: RouteData, hand: Hand): { color: Card; locos: number }[] {
  const out: { color: Card; locos: number }[] = [];
  const colors: Color[] = r.color === 'G' ? [...COLORS] : [r.color];
  for (const c of colors) {
    for (let l = r.locos; l < r.len; l++) if (hand.L >= l && hand[c] >= r.len - l) out.push({ color: c, locos: l });
  }
  if (hand.L >= r.len && r.len >= r.locos) out.push({ color: 'L', locos: r.len });
  // Dédoublonne et préfère dépenser le moins de locomotives.
  return out.sort((x, y) => x.locos - y.locos);
}

/** Façons de payer une gare de `n` cartes : une couleur (complétée par des locomotives) ou que des locomotives. */
export function stationPay(n: number, hand: Hand): { color: Card; locos: number }[] {
  const out: { color: Card; locos: number }[] = [];
  for (const c of COLORS) for (let l = 0; l < n; l++) if (hand.L >= l && hand[c] >= n - l) out.push({ color: c, locos: l });
  if (hand.L >= n) out.push({ color: 'L', locos: n });
  return out.sort((x, y) => x.locos - y.locos);
}
