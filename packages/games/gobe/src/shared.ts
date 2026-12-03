import { z } from 'zod';
import type { PlayerId } from '@arcade/game-sdk';

export type Phase = 'bluff' | 'guess' | 'reveal' | 'over';
export type TeamIx = 0 | 1;
/** Fausses réponses à inventer par l'équipe qui bluffe. */
export const FAKES = 2;

export const configSchema = z.object({
  /** Mouches avalées avant de perdre. */
  flies: z.union([z.literal(3), z.literal(5), z.literal(7)]),
});
export type GmConfig = z.infer<typeof configSchema>;

export const moveSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('fake'), text: z.string().trim().min(1).max(80) }),
  z.object({ type: z.literal('choose'), option: z.number().int().min(0).max(FAKES) }),
  z.object({ type: z.literal('next') }),
]);
export type GmMove = z.infer<typeof moveSchema>;

export interface ViewTeam {
  name: string;
  members: PlayerId[];
  flies: number;
}

export interface GmView {
  config: GmConfig;
  phase: Phase;
  players: { id: PlayerId; name: string }[];
  teams: [ViewTeam, ViewTeam];
  myTeam: TeamIx | null;
  /** Équipe qui connaît la réponse et bluffe ce tour-ci. */
  bluffer: TeamIx;
  round: number;
  question: string;
  /** Visible par l'équipe qui bluffe, puis par tous à la révélation. */
  answer: string | null;
  /** Mensonges déjà écrits (visibles par l'équipe qui bluffe). */
  fakes: { by: PlayerId; text: string }[] | null;
  fakesCount: number;
  /** Les 3 réponses mélangées, pendant le choix et la révélation. */
  options: { text: string; truth?: boolean; by?: PlayerId }[];
  chosen: number | null;
  chosenBy: PlayerId | null;
  /** Équipe qui a avalé une mouche ce tour-ci. */
  loser: TeamIx | null;
}
