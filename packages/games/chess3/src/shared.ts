import { z } from 'zod';
import type { PlayerId } from '@arcade/game-sdk';
import { timeSchema, type ClockView } from '@arcade/chess';
import { GEO, type P } from './geometry';

export type PieceType = 'k' | 'q' | 'r' | 'b' | 'n' | 'p';
export interface Piece {
  id: number;
  type: PieceType;
  owner: P;
  moved: boolean;
}

export const configSchema = z.object({ time: timeSchema });
export type Y3Config = z.infer<typeof configSchema>;

export const moveSchema = z.discriminatedUnion('t', [
  z.object({ t: z.literal('move'), from: z.number().int().min(0).max(95), to: z.number().int().min(0).max(95), promo: z.enum(['q', 'r', 'b', 'n']).optional() }),
  z.object({ t: z.literal('resign') }),
]);
export type Y3Move = z.infer<typeof moveSchema>;

export interface Y3Legal {
  from: number;
  to: number;
  capture: boolean;
  needPromo?: boolean;
  castle?: boolean;
}

export interface Y3View {
  players: { id: PlayerId; name: string }[];
  me: P | null;
  board: (Piece | null)[];
  turn: P;
  alive: boolean[];
  check: boolean[];
  lastMove: { from: number; to: number } | null;
  history: { p: P; t: string }[];
  taken: { t: PieceType; owner: P }[][];
  over: { winner: P | null; reason: string } | null;
  /** Pendule (null = sans pendule), un temps par joueur. */
  clock: ClockView | null;
  /** Coups légaux du joueur au trait (pour lui seul, ou pour l'écran partagé). */
  legal: Y3Legal[] | null;
}

export const SIDE_NAME = ['Blancs', 'Rouges', 'Noirs'] as const;
export const SIDE_INITIAL = ['B', 'R', 'N'] as const;
export const PNAME: Record<PieceType, string> = { k: 'roi', q: 'dame', r: 'tour', b: 'fou', n: 'cavalier', p: 'pion' };
export const FR: Record<PieceType, string> = { k: 'R', q: 'D', r: 'T', b: 'F', n: 'C', p: '' };
export const GLYPH: Record<PieceType, string> = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
/** Nom d'une case : colonne, rangée et initiale du camp où elle se trouve (ex. « e2R »). */
export const cellName = (id: number) => {
  const c = GEO.cells[id]!;
  return `${'abcdefgh'[c.file]}${c.rank}${SIDE_INITIAL[c.home]}`;
};
