import type { ComponentType } from 'react';
import type { AnyGameModule, BoardProps } from '@arcade/game-sdk';
import type { AvatarLook, StageSkin } from '@arcade/tabletop';
import { cauldron } from '@arcade/cauldron';
import CauldronBoard, { skin as cauldronSkin } from '@arcade/cauldron/client';
import CauldronClassic from '@arcade/cauldron/classic';
import { chess } from '@arcade/chess';
import ChessBoard, { skin as chessSkin } from '@arcade/chess/client';
import ChessClassic from '@arcade/chess/classic';
import { chess3 } from '@arcade/chess3';
import Chess3Board, { skin as chess3Skin } from '@arcade/chess3/client';
import Chess3Classic from '@arcade/chess3/classic';
import { compass } from '@arcade/compass';
import CompassBoard, { skin as compassSkin } from '@arcade/compass/client';
import CompassClassic from '@arcade/compass/classic';
import { rails } from '@arcade/rails';
import RailsBoard, { skin as railsSkin } from '@arcade/rails/client';
import RailsClassic from '@arcade/rails/classic';
import { court } from '@arcade/court';
import CourtBoard, { skin as courtSkin } from '@arcade/court/client';
import CourtClassic from '@arcade/court/classic';
import { cups } from '@arcade/cups';
import CupsBoard, { skin as cupsSkin } from '@arcade/cups/client';
import CupsClassic from '@arcade/cups/classic';
import { expedition } from '@arcade/expedition';
import ExpeditionBoard, { skin as expeditionSkin } from '@arcade/expedition/client';
import ExpeditionClassic from '@arcade/expedition/classic';
import { interrogation } from '@arcade/interrogation';
import InterrogationBoard, { skin as interrogationSkin } from '@arcade/interrogation/client';
import InterrogationClassic from '@arcade/interrogation/classic';
import { plunder } from '@arcade/plunder';
import PlunderBoard, { skin as plunderSkin } from '@arcade/plunder/client';
import PlunderClassic from '@arcade/plunder/classic';
import { reactor } from '@arcade/reactor';
import ReactorBoard, { skin as reactorSkin } from '@arcade/reactor/client';
import ReactorClassic from '@arcade/reactor/classic';
import { throne } from '@arcade/throne';
import ThroneBoard, { skin as throneSkin } from '@arcade/throne/client';
import ThroneClassic from '@arcade/throne/classic';

import { echo } from '@arcade/echo';
import EchoBoard, { skin as echoSkin } from '@arcade/echo/client';
import EchoClassic from '@arcade/echo/classic';
import { traps } from '@arcade/traps';
import TrapsBoard, { skin as trapsSkin } from '@arcade/traps/client';
import TrapsClassic from '@arcade/traps/classic';
import { doodle } from '@arcade/doodle';
import DoodleBoard, { skin as doodleSkin } from '@arcade/doodle/client';
import DoodleClassic from '@arcade/doodle/classic';
import { chain } from '@arcade/chain';
import ChainBoard, { skin as chainSkin } from '@arcade/chain/client';
import ChainClassic from '@arcade/chain/classic';
import { troll } from '@arcade/troll';
import TrollBoard, { skin as trollSkin } from '@arcade/troll/client';
import TrollClassic from '@arcade/troll/classic';
import { demimot } from '@arcade/demimot';
import DemiMotBoard, { skin as demimotSkin } from '@arcade/demimot/client';
import DemiMotClassic from '@arcade/demimot/classic';
import { bluff } from '@arcade/bluff';
import BluffBoard, { skin as bluffSkin } from '@arcade/bluff/client';
import BluffClassic from '@arcade/bluff/classic';
import { gobe } from '@arcade/gobe';
import GobeBoard, { skin as gobeSkin } from '@arcade/gobe/client';
import GobeClassic from '@arcade/gobe/classic';
import { vinyl } from '@arcade/vinyl';
import VinylBoard, { skin as vinylSkin } from '@arcade/vinyl/client';
import VinylClassic from '@arcade/vinyl/classic';
export interface ClientGame {
  /** Le moteur sert au mode local (un seul téléphone) : en ligne, c'est le serveur qui l'exécute. */
  module: AnyGameModule;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Board: ComponentType<BoardProps<any, any>>;
  /** Plateau d'origine, simple et sans thème (quand le joueur coupe l'ambiance). */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Classic: ComponentType<BoardProps<any, any>>;
  /**
   * Plateau immersif : le jeu occupe tout l'écran avec son propre décor (le site s'efface),
   * et les écrans communs (passage du téléphone, fin de partie, menus) prennent son habillage.
   */
  immersive?: StageSkin;
  /** La table de ce jeu est dessinée en 3D (réglage proposé dans le menu). */
  table3d?: boolean;
  /** Style des personnages des joueurs (aperçu au salon et à la préparation). */
  look?: AvatarLook;
  /** Le plateau affiche lui-même les réactions, à côté des joueurs. */
  showsReactions?: boolean;
}

/** Jeux jouables. Ajouter un jeu = une entrée ici + une dans le registre du serveur. */
const games: Record<string, ClientGame> = {
  reactor: {
    module: reactor,
    Board: ReactorBoard,
    Classic: ReactorClassic,
    immersive: reactorSkin,
    look: 'crew',
  },
  interrogation: { module: interrogation, Board: InterrogationBoard, Classic: InterrogationClassic, immersive: interrogationSkin, look: 'suspect' },
  throne: { module: throne, Board: ThroneBoard, Classic: ThroneClassic, immersive: throneSkin, look: 'council', table3d: true },
  plunder: {
    module: plunder,
    Board: PlunderBoard,
    Classic: PlunderClassic,
    immersive: plunderSkin,
    table3d: true,
    look: 'pirate',
  },
  expedition: { module: expedition, Board: ExpeditionBoard, Classic: ExpeditionClassic, immersive: expeditionSkin, look: 'polar' },
  court: { module: court, Board: CourtBoard, Classic: CourtClassic, immersive: courtSkin, look: 'masked' },
  cauldron: { module: cauldron, Board: CauldronBoard, Classic: CauldronClassic, immersive: cauldronSkin, look: 'alchemist', table3d: true },
  cups: { module: cups, Board: CupsBoard, Classic: CupsClassic, immersive: cupsSkin, look: 'tavern', table3d: true },
  chess3: { module: chess3, Board: Chess3Board, Classic: Chess3Classic, immersive: chess3Skin, look: 'council', showsReactions: true },
  chess: { module: chess, Board: ChessBoard, Classic: ChessClassic, immersive: chessSkin, look: 'council', showsReactions: true },
  echo: { module: echo, Board: EchoBoard, Classic: EchoClassic, immersive: echoSkin, look: 'explorer' },
  traps: { module: traps, Board: TrapsBoard, Classic: TrapsClassic, immersive: trapsSkin, look: 'pirate' },
  doodle: { module: doodle, Board: DoodleBoard, Classic: DoodleClassic, immersive: doodleSkin, look: 'tavern' },
  chain: { module: chain, Board: ChainBoard, Classic: ChainClassic, immersive: chainSkin, look: 'council' },
  troll: { module: troll, Board: TrollBoard, Classic: TrollClassic, immersive: trollSkin, look: 'masked' },
  demimot: { module: demimot, Board: DemiMotBoard, Classic: DemiMotClassic, immersive: demimotSkin, look: 'crew' },
  bluff: { module: bluff, Board: BluffBoard, Classic: BluffClassic, immersive: bluffSkin, look: 'masked' },
  gobe: { module: gobe, Board: GobeBoard, Classic: GobeClassic, immersive: gobeSkin, look: 'tavern' },
  vinyl: { module: vinyl, Board: VinylBoard, Classic: VinylClassic, immersive: vinylSkin, look: 'tavern' },
  compass: { module: compass, Board: CompassBoard, Classic: CompassClassic, immersive: compassSkin, look: 'explorer' },
  rails: { module: rails, Board: RailsBoard, Classic: RailsClassic, immersive: railsSkin, look: 'explorer' },
};

export function getClientGame(id: string): ClientGame | undefined {
  return Object.hasOwn(games, id) ? games[id] : undefined;
}

/** Le jeu tel qu'il s'affiche : sans ambiance, on retrouve le plateau simple d'origine. */
export function withAmbiance(game: ClientGame, ambiance: boolean): ClientGame {
  if (ambiance) return game;
  return { ...game, Board: game.Classic, immersive: undefined, table3d: false };
}

export interface CatalogEntry {
  id: string;
  name: string;
  tagline: string;
  players: string;
  ready: boolean;
  /** Classe Tailwind de la couleur d'accent du jeu. */
  accent: string;
}

/** Vitrine du hub : les jeux disponibles et ceux à venir. */
export const catalog: CatalogEntry[] = [
  {
    id: 'rails',
    name: 'Grandes Lignes',
    tagline: 'Posez vos wagons et reliez vos destinations secrètes : Europe, France des stades ou Pays du Sud.',
    players: '2–5',
    ready: true,
    accent: 'from-key/25 via-good/10',
  },
  {
    id: 'reactor',
    name: 'Réacteur',
    tagline: 'Ouvrez les bonnes trappes avant la fusion du cœur. Bluff et coupes à l’aveugle.',
    players: '4–8',
    ready: true,
    accent: 'from-tech/30',
  },
  {
    id: 'throne',
    name: 'Le Trône Vide',
    tagline: 'Le roi est mort. Élections, édits votés en secret et un usurpateur caché qui convoite le trône.',
    players: '5–10',
    ready: true,
    accent: 'from-sabo/30',
  },
  {
    id: 'expedition',
    name: 'Expédition',
    tagline: 'Des Mutins sabotent l’expédition polaire. Composez la bonne cordée.',
    players: '5–10',
    ready: true,
    accent: 'from-accent/30',
  },
  {
    id: 'court',
    name: 'La Cité',
    tagline: 'Deux influences cachées, des écus et beaucoup de mensonges à la cour de la Cité.',
    players: '2–6',
    ready: true,
    accent: 'from-key/30',
  },
  {
    id: 'cauldron',
    name: 'Le Chaudron',
    tagline: 'La guilde prépare une potion… et des Empoisonneurs y versent de la ciguë en mentant.',
    players: '3–8',
    ready: true,
    accent: 'from-good/20 via-sabo/10',
  },
  {
    id: 'cups',
    name: 'Gobelets',
    tagline: 'Des dés cachés sous les gobelets et des enchères de plus en plus folles. Menteur !',
    players: '2–8',
    ready: true,
    accent: 'from-key/20 via-tech/10',
  },
  {
    id: 'compass',
    name: 'Boussole',
    tagline: 'Un mot pour en relier deux : retrouvez ensemble la boussole de chacun. Jeu coopératif.',
    players: '2–6',
    ready: true,
    accent: 'from-tech/20 via-good/10',
  },
  {
    id: 'plunder',
    name: 'Butin',
    tagline: 'Pistolet chargé ou balle à blanc : les pirates se partagent le trésor, arme au poing.',
    players: '3–8',
    ready: true,
    accent: 'from-good/30',
  },
  {
    id: 'interrogation',
    name: 'Garde à vue',
    tagline: 'Glissez vos mots secrets dans vos réponses sous le nez de l’enquêteur.',
    players: '4–8',
    ready: true,
    accent: 'from-muted/30',
  },
  {
    id: 'chess',
    name: 'Échecs Sournois',
    tagline: 'Les échecs en duel ou en équipes (2 contre 1, 2 contre 2…), avec missions secrètes, traîtres, échanges, Freestyle ou partie à l’aveugle.',
    players: '2–8',
    ready: true,
    accent: 'from-key/25 via-tech/10',
  },
  {
    id: 'chess3',
    name: 'Échecs en Y',
    tagline: 'Les échecs à trois sur un plateau hexagonal : Blancs, Rouges et Noirs, le dernier debout gagne.',
    players: '3',
    ready: true,
    accent: 'from-sabo/25 via-key/10',
  },
  {
    id: 'vinyl',
    name: 'Platine',
    tagline: 'Écoutez l’extrait et glissez-le à la bonne année sur votre frise. Chanson française, rap, films, rock…',
    players: '1–10',
    ready: true,
    accent: 'from-key/30 via-accent/10',
  },
  {
    id: 'echo',
    name: 'Écho',
    tagline: 'Un mot chacun pour faire deviner le mystère… mais les indices en double s’annulent. Coopératif.',
    players: '3–8',
    ready: true,
    accent: 'from-good/25 via-tech/10',
  },
  {
    id: 'traps',
    name: 'Coffres Piégés',
    tagline: 'De l’or et un piège caché : posez, misez, ouvrez les coffres des autres sans trembler. Bluff.',
    players: '3–6',
    ready: true,
    accent: 'from-key/30',
  },
  {
    id: 'doodle',
    name: 'Dessine-moi l’Absurde',
    tagline: 'Un dessin absurde, des fausses réponses à foison : retrouvez la vraie et piégez les autres.',
    players: '3–10',
    ready: true,
    accent: 'from-sabo/25 via-key/10',
  },
  {
    id: 'chain',
    name: 'Histoires en Chaîne',
    tagline: 'Chacun écrit une phrase en ne voyant que la précédente. La lecture finale est un régal.',
    players: '2–12',
    ready: true,
    accent: 'from-accent/25 via-muted/10',
  },
  {
    id: 'troll',
    name: 'Le Trolleur',
    tagline: 'Piochez une carte : joueur normal ou trolleur. Lancez une vraie partie de jeu vidéo et démasquez qui la sabote.',
    players: '3–12',
    ready: true,
    accent: 'from-red-500/25 via-sabo/10',
  },
  {
    id: 'demimot',
    name: 'À Demi-Mot',
    tagline: 'Deux équipes, un même mot : fais-le deviner à ton complice avant les autres. Mots perso possibles !',
    players: '4–12',
    ready: true,
    accent: 'from-key/25 via-accent/10',
  },
  {
    id: 'bluff',
    name: 'Trompe-l’Œil',
    tagline: 'Images oniriques ou questions loufoques : trouve le vrai, et fais gober tes mensonges.',
    players: '3–8',
    ready: true,
    accent: 'from-accent/25 via-key/10',
  },
  {
    id: 'gobe',
    name: 'Mise en Boîte',
    tagline: 'Deux équipes, une question insolite, trois réponses : misez vos jetons sur la vraie !',
    players: '4–12',
    ready: true,
    accent: 'from-good/25 via-accent/10',
  },
];
