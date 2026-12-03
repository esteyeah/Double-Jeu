import { z } from 'zod';
import type { PlayerId } from '@arcade/game-sdk';

export type Disc = 'gold' | 'trap';
export type Phase = 'place' | 'turn' | 'bid' | 'reveal' | 'result' | 'over';
/** Victoires nécessaires. */
export const WINS = 2;

export const configSchema = z.object({
  /** Ce qu'on perd en tombant sur un piège : un coffre au hasard. */
  traps: z.union([z.literal(1), z.literal(2)]),
});
export type TrapsConfig = z.infer<typeof configSchema>;

export const discSchema = z.enum(['gold', 'trap']);
export const moveSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('place'), disc: discSchema }),
  z.object({ type: z.literal('add'), disc: discSchema }),
  z.object({ type: z.literal('bid'), n: z.number().int().min(1).max(60) }),
  z.object({ type: z.literal('pass') }),
  z.object({ type: z.literal('flip'), player: z.string().min(1).max(64) }),
  z.object({ type: z.literal('next') }),
]);
export type TrapsMove = z.infer<typeof moveSchema>;

export interface ViewPlayer {
  id: PlayerId;
  name: string;
  /** Coffres encore possédés. */
  owned: number;
  /** Coffres posés devant soi cette manche. */
  stack: number;
  /** Coffres déjà ouverts sur sa pile (en partant du haut). */
  opened: Disc[];
  wins: number;
  alive: boolean;
  passed: boolean;
}

export interface TrapsView {
  config: TrapsConfig;
  phase: Phase;
  players: ViewPlayer[];
  /** Joueur dont c'est le tour (pose, enchère, ouverture). */
  current: PlayerId | null;
  /** Ce qui reste à ouvrir et qui ouvre. */
  bid: { by: PlayerId; n: number } | null;
  totalPlaced: number;
  /** Mes coffres (main et pile), pour moi seul. */
  me: { hand: Disc[]; stack: Disc[] } | null;
  /** Joueurs ayant déjà posé leur premier coffre (phase de pose). */
  ready: PlayerId[];
  last: {
    by: PlayerId;
    n: number;
    success: boolean;
    /** Propriétaire du piège trouvé. */
    trapOf: PlayerId | null;
    /** Le perdant a perdu un coffre de ce type (révélé à tous). */
    lostDisc: Disc | null;
    eliminated: boolean;
  } | null;
  winners: PlayerId[];
}
