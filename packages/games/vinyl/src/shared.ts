import { z } from 'zod';
import type { PlayerId } from '@arcade/game-sdk';
import { THEMES, type Theme } from './songs';

export type Phase = 'place' | 'challenge' | 'reveal' | 'over';

export const TARGETS = [5, 8, 10, 12] as const;
export const TOKENS = [0, 2, 3, 5] as const;
/** Jetons qu'on peut avoir au plus. */
export const TOKEN_MAX = 5;

export const configSchema = z.object({
  themes: z.array(z.enum(THEMES)).min(1).max(THEMES.length),
  /** Nombre de cartes à réunir sur sa frise pour gagner. */
  target: z.union([z.literal(5), z.literal(8), z.literal(10), z.literal(12)]),
  /** `audio` : on écoute un extrait ; `title` : titre et artiste affichés, on ne devine que l'époque. */
  clue: z.enum(['audio', 'title']),
  /** Jetons au départ (0 = ni contestations ni changements de titre). */
  tokens: z.union([z.literal(0), z.literal(2), z.literal(3), z.literal(5)]),
});
export type VinylConfig = z.infer<typeof configSchema>;

export const moveSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('place'), slot: z.number().int().min(0).max(200), year: z.number().int().min(1900).max(2100).nullable() }),
  z.object({ type: z.literal('swap') }),
  z.object({ type: z.literal('challenge'), slot: z.number().int().min(0).max(200) }),
  z.object({ type: z.literal('pass') }),
  z.object({ type: z.literal('next') }),
]);
export type VinylMove = z.infer<typeof moveSchema>;

export interface Card {
  id: string;
  year: number;
  title: string;
  artist: string;
  film?: string;
}

export interface ViewPlayer {
  id: PlayerId;
  name: string;
  line: Card[];
  tokens: number;
}

export interface Outcome {
  card: Card;
  placer: PlayerId;
  slot: number;
  placedOk: boolean;
  /** Joueur qui récupère la carte (le poseur, un contestataire, ou personne). */
  winner: PlayerId | null;
  challenges: { by: PlayerId; slot: number; ok: boolean }[];
  /** Année annoncée par le poseur, et si elle était exacte (+1 jeton). */
  guess: number | null;
  exact: boolean;
}

export interface VinylView {
  config: VinylConfig;
  phase: Phase;
  players: ViewPlayer[];
  active: PlayerId;
  turn: number;
  deckLeft: number;
  /** Titre en jeu (masqué jusqu'à la révélation). */
  current: {
    clip: string;
    /** Seulement en mode « titre affiché ». */
    title?: string;
    artist?: string;
    film?: string;
    slot: number | null;
    challenges: { by: PlayerId; slot: number }[];
    /** Joueurs qui peuvent encore contester. */
    waiting: PlayerId[];
  } | null;
  last: Outcome | null;
  winners: PlayerId[];
}

