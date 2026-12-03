import { z } from 'zod';
import type { PlayerId } from '@arcade/game-sdk';

export type Phase = 'pick' | 'draw' | 'fake' | 'vote' | 'reveal' | 'over';
export const COLORS = ['#1d1d22', '#e5484d', '#f5a623', '#f7d046', '#30a46c', '#2f7de1', '#8e4ec6', '#ffffff'] as const;
export const WIDTHS = [4, 9, 18] as const;
export const FAKE_MAX = 48;
/** Le dessin est dans un carré de 1000 × 1000. */
export const SIZE = 1000;

export const strokeSchema = z.object({
  c: z.number().int().min(0).max(COLORS.length - 1),
  w: z.number().int().min(0).max(WIDTHS.length - 1),
  /** Points à plat : x1, y1, x2, y2… */
  p: z.array(z.number().int().min(0).max(SIZE)).min(2).max(1200),
});
export type Stroke = z.infer<typeof strokeSchema>;

export const configSchema = z.object({
  /** Combien de fois chacun dessine. */
  rounds: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  /** Temps de dessin (0 = sans limite). */
  seconds: z.union([z.literal(0), z.literal(60), z.literal(90), z.literal(120)]),
});
export type DoodleConfig = z.infer<typeof configSchema>;

export const moveSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('pick'), index: z.number().int().min(0).max(1) }),
  z.object({ type: z.literal('stroke'), stroke: strokeSchema }),
  z.object({ type: z.literal('undo') }),
  z.object({ type: z.literal('clear') }),
  z.object({ type: z.literal('done') }),
  z.object({ type: z.literal('fake'), text: z.string().trim().min(1).max(FAKE_MAX) }),
  z.object({ type: z.literal('vote'), option: z.number().int().min(0).max(30) }),
  z.object({ type: z.literal('next') }),
]);
export type DoodleMove = z.infer<typeof moveSchema>;

export interface Option {
  text: string;
  /** Révélé à la fin : bonne réponse, ou auteurs du leurre. */
  real?: boolean;
  authors?: PlayerId[];
  voters?: PlayerId[];
}

export interface DoodleView {
  config: DoodleConfig;
  phase: Phase;
  players: { id: PlayerId; name: string; score: number }[];
  drawer: PlayerId;
  turn: number;
  turns: number;
  /** Les deux sujets proposés (au dessinateur seulement, pendant le choix). */
  choices: string[] | null;
  /** Le sujet (dessinateur pendant la partie, tout le monde à la révélation). */
  prompt: string | null;
  strokes: Stroke[];
  deadline: number | null;
  /** Mon leurre, s'il est écrit. */
  myFake: string | null;
  options: Option[];
  /** Mon vote (index), s'il est fait. */
  myVote: number | null;
  /** Joueurs qui ont fini l'étape en cours. */
  done: PlayerId[];
  /** Points gagnés au dernier dessin. */
  gains: Record<PlayerId, number>;
  winners: PlayerId[];
}
