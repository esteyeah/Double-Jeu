import { z } from 'zod';
import type { PlayerId } from '@arcade/game-sdk';

export type Phase = 'clues' | 'guess' | 'reveal' | 'over';
export const CLUE_MAX = 24;

export const configSchema = z.object({
  /** Nombre de cartes de la partie. */
  cards: z.union([z.literal(8), z.literal(13), z.literal(20)]),
});
export type EchoConfig = z.infer<typeof configSchema>;

export const moveSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('clue'), text: z.string().trim().min(1).max(CLUE_MAX) }),
  z.object({ type: z.literal('guess'), text: z.string().trim().min(1).max(40) }),
  z.object({ type: z.literal('pass') }),
  z.object({ type: z.literal('next') }),
]);
export type EchoMove = z.infer<typeof moveSchema>;

export interface ViewClue {
  by: PlayerId;
  /** `null` : indice encore secret. */
  text: string | null;
  /** Annulé (en double, ou trop proche du mot). */
  out: boolean;
  why?: 'double' | 'proche';
}

export interface EchoView {
  config: EchoConfig;
  phase: Phase;
  players: { id: PlayerId; name: string }[];
  guesser: PlayerId;
  /** Le mot, pour ceux qui ont le droit de le voir. */
  word: string | null;
  card: number;
  total: number;
  score: number;
  lost: number;
  clues: ViewClue[];
  /** Ceux qui ont déjà donné leur indice. */
  done: PlayerId[];
  last: { word: string; guess: string | null; outcome: 'ok' | 'pass' | 'wrong' } | null;
}
