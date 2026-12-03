import { z } from 'zod';
import type { PlayerId } from '@arcade/game-sdk';

export type Phase = 'write' | 'vote' | 'over';
export const LINE_MAX = 220;

export const configSchema = z.object({
  /** Phrases par histoire : 0 = autant que de joueurs (chacun écrit dans chaque histoire). */
  length: z.union([z.literal(0), z.literal(6), z.literal(10)]),
  /** Un thème de départ tiré au sort pour lancer chaque histoire. */
  themes: z.boolean(),
});
export type ChainConfig = z.infer<typeof configSchema>;

export const moveSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('write'), text: z.string().trim().min(2).max(LINE_MAX) }),
  z.object({ type: z.literal('vote'), story: z.number().int().min(0).max(20), line: z.number().int().min(0).max(40) }),
]);
export type ChainMove = z.infer<typeof moveSchema>;

export interface Line {
  by: PlayerId;
  text: string;
  votes?: number;
}

export interface ChainView {
  config: ChainConfig;
  phase: Phase;
  players: { id: PlayerId; name: string }[];
  round: number;
  rounds: number;
  /** Ce que je dois continuer (phase d'écriture). */
  task: {
    story: number;
    /** Thème de départ (première phrase). */
    theme: string | null;
    /** La seule phrase visible : la précédente. */
    previous: string | null;
    previousBy: PlayerId | null;
  } | null;
  /** Ma phrase de ce tour, si elle est écrite. */
  written: string | null;
  done: PlayerId[];
  /** Les histoires complètes (révélées une fois finies). */
  stories: { theme: string | null; lines: Line[] }[] | null;
  myVote: { story: number; line: number } | null;
  winners: PlayerId[];
}
