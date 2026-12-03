import { z } from 'zod';
import type { PlayerId } from '@arcade/game-sdk';

export type Phase = 'words' | 'peek' | 'race' | 'reveal' | 'over';
export type TeamIx = 0 | 1;

/** Essais par équipe et par mot. */
export const TRIES = 3;
/** Points : trouvé seul / trouvé en premier mais rejoint pendant le délai de grâce. */
export const BIG = 3;
export const SMALL = 1;
/** Mots qu'un joueur peut glisser dans la pioche au début. */
export const MY_WORDS = 5;

export const configSchema = z.object({
  /** Oral : on parle, le donneur valide. Écrit : indices et réponses tapés (idéal à distance). */
  play: z.enum(['oral', 'ecrit']),
  deck: z.enum(['mots', 'expressions', 'mix']),
  /** Chacun ajoute ses propres mots en secret au début de la partie. */
  perso: z.boolean(),
  target: z.union([z.literal(10), z.literal(15), z.literal(20)]),
  /** Secondes laissées à l'autre équipe une fois le mot trouvé. */
  grace: z.union([z.literal(5), z.literal(10), z.literal(15)]),
  /** Temps maximum par mot (0 = illimité). */
  limit: z.union([z.literal(0), z.literal(60), z.literal(90), z.literal(120)]),
});
export type DmConfig = z.infer<typeof configSchema>;

export const moveSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('words'), words: z.array(z.string().trim().min(2).max(40)).max(MY_WORDS) }),
  z.object({ type: z.literal('ready') }),
  z.object({ type: z.literal('clue'), text: z.string().trim().min(1).max(30) }),
  z.object({ type: z.literal('guess'), text: z.string().trim().min(1).max(60) }),
  z.object({ type: z.literal('mark'), team: z.union([z.literal(0), z.literal(1)]), ok: z.boolean() }),
  z.object({ type: z.literal('skip') }),
  z.object({ type: z.literal('next') }),
]);
export type DmMove = z.infer<typeof moveSchema>;

export interface ViewTeam {
  name: string;
  members: PlayerId[];
  score: number;
  giver: PlayerId;
  tries: number;
  /** Rang d'arrivée sur ce mot : 1 = premier, 2 = second, null = pas (encore) trouvé. */
  found: 1 | 2 | null;
  /** Indices écrits (visibles par l'équipe, ou par tous à la révélation). */
  clues: string[] | null;
  guesses: { text: string; ok: boolean }[] | null;
}

export interface DmView {
  config: DmConfig;
  phase: Phase;
  players: { id: PlayerId; name: string }[];
  teams: [ViewTeam, ViewTeam];
  myTeam: TeamIx | null;
  /** Le mot, pour les donneurs (et pour tous à la révélation). */
  word: string | null;
  round: number;
  ready: PlayerId[];
  wordsDone: PlayerId[];
  graceUntil: number | null;
  limitAt: number | null;
  last: { word: string; gains: [number, number]; order: TeamIx[]; skipped: boolean; timeout: boolean } | null;
  winner: TeamIx | null;
}
