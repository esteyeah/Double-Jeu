import { z } from 'zod';
import type { PlayerId } from '@arcade/game-sdk';

/** images : tout le paquet ; perso : seulement les cartes tirées de vos photos ; questions : bluff écrit. */
export type Mode = 'images' | 'neutre' | 'perso' | 'questions';
/** images : tell → pick → vote → reveal ; questions : write → vote → reveal. */
export type Phase = 'tell' | 'pick' | 'write' | 'vote' | 'reveal' | 'over';

export const configSchema = z.object({
  mode: z.enum(['images', 'neutre', 'perso', 'questions']),
  /** Images : nombre de fois où chacun sera conteur. */
  turns: z.union([z.literal(1), z.literal(2)]),
  /** Questions : nombre de questions de la partie. */
  questions: z.union([z.literal(5), z.literal(8), z.literal(12)]),
});
export type FsConfig = z.infer<typeof configSchema>;

export const moveSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('tell'), card: z.number().int().min(0), clue: z.string().trim().min(1).max(80) }),
  z.object({ type: z.literal('pick'), card: z.number().int().min(0) }),
  z.object({ type: z.literal('write'), text: z.string().trim().min(1).max(80) }),
  z.object({ type: z.literal('vote'), entry: z.string().min(1).max(8) }),
  z.object({ type: z.literal('next') }),
]);
export type FsMove = z.infer<typeof moveSchema>;

export interface ViewEntry {
  id: string;
  card?: number;
  text?: string;
  /** Révélés à la fin du tour. */
  owners?: PlayerId[];
  truth?: boolean;
  votes?: PlayerId[];
}

export interface FsView {
  config: FsConfig;
  mode: Mode;
  phase: Phase;
  players: { id: PlayerId; name: string }[];
  scores: Record<PlayerId, number>;
  /** Points gagnés au dernier tour (affichés à la révélation). */
  gains: Record<PlayerId, number>;
  round: number;
  total: number;
  /** Images : le conteur du tour. */
  teller: PlayerId | null;
  clue: string | null;
  /** Questions : la question du tour, et sa réponse une fois révélée. */
  question: string | null;
  answer: string | null;
  /** Ma main (images), ma carte jouée, mon mensonge. */
  hand: number[] | null;
  myCard: number | null;
  myText: string | null;
  myVote: string | null;
  /** Qui a déjà agi dans la phase en cours. */
  done: PlayerId[];
  entries: ViewEntry[];
  /** Entrée qui m'appartient (pour ne pas voter pour moi). */
  mine: string | null;
}
