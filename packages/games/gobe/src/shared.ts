import { z } from 'zod';
import type { PlayerId } from '@arcade/game-sdk';

export type Phase = 'bluff' | 'guess' | 'reveal' | 'over';
export type TeamIx = 0 | 1;
/** Fausses réponses à inventer par l'équipe qui bluffe. */
export const FAKES = 2;
export const OPTIONS = FAKES + 1;

export const configSchema = z.object({
  /** Jetons de départ de chaque équipe. */
  tokens: z.union([z.literal(10), z.literal(15), z.literal(20)]),
  /** Nombre de questions maximum (0 = jusqu'à ce qu'une équipe n'ait plus de jetons). */
  rounds: z.union([z.literal(0), z.literal(8), z.literal(12)]),
});
export type GmConfig = z.infer<typeof configSchema>;

export const moveSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('fake'), text: z.string().trim().min(1).max(80) }),
  /** Répartition de TOUS les jetons de l'équipe sur les 3 réponses (dans l'ordre affiché). */
  z.object({ type: z.literal('bet'), stakes: z.array(z.number().int().min(0).max(100)).length(OPTIONS) }),
  z.object({ type: z.literal('next') }),
]);
export type GmMove = z.infer<typeof moveSchema>;

export interface ViewTeam {
  name: string;
  members: PlayerId[];
  tokens: number;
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
  /** Les 3 réponses mélangées, pendant la mise et la révélation. */
  options: { text: string; truth?: boolean; by?: PlayerId }[];
  /** Mise de l'équipe qui devine (après validation). */
  stakes: number[] | null;
  betBy: PlayerId | null;
  /** Jetons passés aux bluffeurs ce tour-ci. */
  lost: number;
  winner: TeamIx | null;
}
