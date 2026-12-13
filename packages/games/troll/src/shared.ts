import { z } from 'zod';
import type { PlayerId } from '@arcade/game-sdk';

/** roles : chacun découvre son rôle · play : la vraie partie de jeu vidéo · vote · reveal · over. */
export type Phase = 'roles' | 'play' | 'vote' | 'reveal' | 'over';

export const configSchema = z.object({
  /** Nombre de trolleurs cachés parmi les joueurs ('random' : de 0 à plusieurs, nombre tenu secret). */
  trolls: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal('random')]),
  /** Nombre de parties (manches) jouées ; les rôles sont redistribués à chaque manche. */
  rounds: z.union([z.literal(1), z.literal(3), z.literal(5)]),
  /** S'il y a plusieurs trolleurs, ils se connaissent. */
  allies: z.boolean(),
});
export type TrollConfig = z.infer<typeof configSchema>;

export const moveSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('seen') }),
  z.object({ type: z.literal('end'), won: z.boolean() }),
  z.object({ type: z.literal('vote'), targets: z.array(z.string()).max(6) }),
  z.object({ type: z.literal('next') }),
]);
export type TrollMove = z.infer<typeof moveSchema>;

export interface RoundReport {
  trolls: PlayerId[];
  /** La vraie partie a-t-elle été gagnée par l'équipe ? */
  won: boolean;
  /** Qui a voté contre qui. */
  votes: Record<PlayerId, PlayerId[]>;
  /** Trolleurs démasqués (désignés par au moins la moitié des autres joueurs). */
  caught: PlayerId[];
  /** Points gagnés pendant la manche. */
  gains: Record<PlayerId, number>;
}

export interface TrollView {
  config: TrollConfig;
  phase: Phase;
  players: { id: PlayerId; name: string }[];
  round: number;
  rounds: number;
  /** Nombre de trolleurs dans cette manche (null en mode aléatoire : c'est un secret). */
  trollCount: number | null;
  /** Mode aléatoire : nombre maximum de suspects qu'on peut désigner. */
  maxTrolls: number;
  /** Mon rôle (null pour un spectateur). */
  me: { troll: boolean; allies: PlayerId[] } | null;
  /** Joueurs qui ont fini l'étape en cours. */
  done: PlayerId[];
  myVote: PlayerId[] | null;
  scores: Record<PlayerId, number>;
  /** Bilan de la manche (révélé après le vote). */
  report: RoundReport | null;
  winners: PlayerId[];
}
