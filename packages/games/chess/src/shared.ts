import { z } from 'zod';
import type { PlayerId } from '@arcade/game-sdk';
import { timeSchema, type ClockView } from './clock';

export type Color = 'w' | 'b';
export type PieceType = 'k' | 'q' | 'r' | 'b' | 'n' | 'p';
export type Sq = [number, number];

export interface Piece {
  id: number;
  type: PieceType;
  color: Color;
  moved: boolean;
}

/** Ligne 0 = rangée 8 (en haut côté Blancs), colonne 0 = colonne a. */
export type BoardGrid = (Piece | null)[][];

export const MODES = ['freestyle', 'missions', 'vanish', 'imposter', 'swap', 'cards', 'fog', 'blind'] as const;

/** Cartes pouvoir (mode « Cartes ») : chaque camp reçoit les mêmes, à usage unique. */
export const CARDS = {
  double: { name: 'Double coup', icon: '⏩', text: 'Joue deux coups de suite. Le premier ne peut pas donner échec.' },
  shield: { name: 'Bouclier', icon: '🛡', text: 'Une de tes pièces (pas le roi) ne peut pas être prise au prochain tour adverse. Tu joues ensuite normalement.' },
  freeze: { name: 'Gel', icon: '❄', text: 'Une pièce adverse (pas le roi) ne peut pas bouger au prochain tour. Tu joues ensuite normalement.' },
  teleport: { name: 'Téléportation', icon: '🌀', text: 'À la place de ton coup, déplace un cavalier, un fou, une tour ou ta dame sur n’importe quelle case vide, sans donner échec.' },
  revive: { name: 'Résurrection', icon: '✨', text: 'À la place de ton coup, ramène ta meilleure pièce perdue (tour, fou ou cavalier) sur tes deux premières rangées, sans donner échec.' },
} as const;
export type CardKind = keyof typeof CARDS;
export const CARD_KINDS = Object.keys(CARDS) as CardKind[];
export type Mode = (typeof MODES)[number];

export const configSchema = z.object({
  modes: z.array(z.enum(MODES)).max(MODES.length),
  constraints: z.number().int().min(0).max(5),
  reward: z.enum(['win', 'queen']),
  walled: z.boolean(),
  /** Mission tirée au hasard, ou choisie parmi trois. */
  missionPick: z.enum(['random', 'choose']),
  /** Chaque camp peut tenter une fois de deviner la mission adverse. */
  guess: z.boolean(),
  /** Niveau des bots. */
  bot: z.enum(['easy', 'normal', 'hard']),
  /** Répartition des joueurs : équipes équilibrées, ou un joueur seul contre tous les autres. */
  teams: z.enum(['balanced', 'solo']),
  time: timeSchema,
});
export type ChessConfig = z.infer<typeof configSchema>;

const n8 = z.number().int().min(0).max(7);
export const moveSchema = z.discriminatedUnion('t', [
  z.object({ t: z.literal('move'), fr: n8, fc: n8, tr: n8, tc: n8, promo: z.enum(['q', 'r', 'b', 'n']).optional() }),
  z.object({ t: z.literal('flip'), id: z.number().int() }),
  z.object({ t: z.literal('swap'), fr: n8, fc: n8, tr: n8, tc: n8 }),
  z.object({ t: z.literal('place'), r: n8, c: n8 }),
  z.object({ t: z.literal('pick'), pawn: z.number().int(), piece: z.number().int() }),
  z.object({ t: z.literal('mission'), i: z.number().int().min(0).max(5) }),
  z.object({ t: z.literal('guess'), key: z.string().max(40) }),
  z.object({ t: z.literal('card'), k: z.enum(CARD_KINDS as [CardKind, ...CardKind[]]), fr: n8.optional(), fc: n8.optional(), tr: n8.optional(), tc: n8.optional() }),
  z.object({ t: z.literal('resign') }),
  z.object({ t: z.literal('draw-offer') }),
  z.object({ t: z.literal('draw-accept') }),
  z.object({ t: z.literal('draw-decline') }),
  z.object({ t: z.literal('undo-request') }),
  z.object({ t: z.literal('undo-accept') }),
  z.object({ t: z.literal('undo-decline') }),
]);
export type ChessMove = z.infer<typeof moveSchema>;

/** Un coup légal tel que le moteur le décrit. */
export interface LegalMove {
  fr: number;
  fc: number;
  tr: number;
  tc: number;
  type: PieceType;
  capture: boolean;
  needPromo?: boolean;
  castle?: 'K' | 'Q';
}
export interface FlipAction {
  id: number;
  r: number;
  c: number;
  type: PieceType;
}
export interface SwapAction {
  fr: number;
  fc: number;
  tr: number;
  tc: number;
  type: PieceType;
}

export interface Legal {
  moves: LegalMove[];
  flips: FlipAction[];
  swaps: SwapAction[];
  /** Aucun coup ne respectait les contraintes : elles sont levées pour ce coup. */
  lifted: boolean;
  /** Cases où poser la dame gagnée (mission réussie). */
  place: Sq[];
}

export interface SecretView {
  constraints: string[];
  mission: string | null;
  progress: string;
  done: boolean;
  /** Difficulté de la mission : 1 facile, 2 moyenne, 3 difficile. */
  tier: number | null;
  /** Mission devinée par l'adversaire : elle ne compte plus. */
  cancelled: boolean;
  /** Missions proposées, tant que le choix n'est pas fait. */
  options: { text: string; tier: number }[] | null;
  traitors: { id: number; label: string; used: boolean; alive: boolean }[];
}

export interface HistoryEntry {
  c: Color;
  t: string;
  cls: '' | 'flip' | 'swap' | 'queen' | 'card';
}

export interface Frame {
  board: BoardGrid;
  holes: boolean[][];
  visits: number[][];
  lastMove: { from?: Sq; to?: Sq } | null;
  taken: ChessView['taken'];
}

export interface ChessView {
  phase: 'pick' | 'play' | 'place' | 'over';
  /** Les équipes (un seul joueur par camp en partie classique). */
  players: Record<Color, { id: PlayerId; name: string }[]>;
  /** Joueur qui jouera le prochain coup de chaque camp. */
  current: Record<Color, PlayerId>;
  /** Ma couleur (null = spectateur ou écran partagé). */
  me: Color | null;
  config: ChessConfig;
  board: BoardGrid;
  turn: Color;
  holes: boolean[][];
  visits: number[][];
  lastMove: { from?: Sq; to?: Sq } | null;
  history: HistoryEntry[];
  taken: { w: { t: PieceType; c: Color }[]; b: { t: PieceType; c: Color }[]; void: { t: PieceType; c: Color }[] };
  swapsLeft: Record<Color, number>;
  check: boolean;
  drawOffer: Color | null;
  /** Demande de retour au coup précédent, en attente de l'adversaire. */
  undoRequest: Color | null;
  /** Pendule (null = sans pendule). Index 0 = Blancs, 1 = Noirs. */
  clock: ClockView | null;
  /** Le demandeur peut-il revenir en arrière maintenant ? */
  canUndo: Record<Color, boolean>;
  /** Fin de partie : toutes les positions, pour revoir la partie. */
  frames: Frame[] | null;
  picked: Record<Color, boolean>;
  /** Mes traîtres restent à désigner (mode Imposteur). */
  needTraitors: boolean;
  /** Brouillard : cases que je ne vois pas (null = tout est visible). */
  fog: boolean[][] | null;
  /** Cartes encore en main (publiques : les deux camps reçoivent les mêmes). */
  cards: Record<Color, CardKind[]>;
  /** Une carte a déjà été jouée pendant ce tour. */
  cardPlayed: boolean;
  /** Premier coup d'un « Double coup ». */
  double: boolean;
  /** Pièces protégées et pièces gelées. */
  shielded: Sq[];
  frozen: Sq[];
  /** Tentatives de devinette (publiques). */
  guesses: Record<Color, { text: string; ok: boolean } | null>;
  /** Mission adverse dévoilée parce que l'adversaire s'est trompé. */
  exposed: string | null;
  over: { winner: Color | null; reason: string } | null;
  /** Mes secrets (contraintes, mission, traîtres). */
  mine: SecretView | null;
  /** Mes actions possibles quand c'est à moi de jouer. */
  legal: Legal | null;
  /** Fin de partie : les secrets des deux camps. */
  reveal: Record<Color, SecretView> | null;
  /** Mission réussie, dame à poser : texte de la mission (public). */
  placing: string | null;
}

export const NAMES: Record<Color, string> = { w: 'Blancs', b: 'Noirs' };
export const PNAME: Record<PieceType, string> = { k: 'roi', q: 'dame', r: 'tour', b: 'fou', n: 'cavalier', p: 'pion' };
export const FR: Record<PieceType, string> = { k: 'R', q: 'D', r: 'T', b: 'F', n: 'C', p: '' };
export const GLYPH: Record<PieceType, string> = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
export const FILES = 'abcdefgh';
export const SWAPS = 3;
export const VANISH_AT = 3;
export const other = (c: Color): Color => (c === 'w' ? 'b' : 'w');
export const sq = (r: number, c: number) => FILES[c]! + (8 - r);
export const has = (cfg: ChessConfig, m: Mode) => cfg.modes.includes(m);
