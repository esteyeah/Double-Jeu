/**
 * Paquet d'illustrations de Trompe-l'Œil : 203 cartes en cinq styles.
 * - A « conte onirique » (89) : les cartes signature + 78 scènes générées, chaque sujet une seule fois ;
 * - B « abstrait pictural » (32) ;
 * - C « collage surréaliste » (30) ;
 * - D « papier découpé » (8) ;
 * - « illustration » (44) : un style plus figuratif, dont des cartes tirées de photos.
 * Chaque carte est un SVG en texte, entièrement original, calculé à la demande puis mis en cache.
 */
import { SIGNATURE } from './signature';
import { NOUVELLES } from './nouvelles';
import { conteCard, CONTE_COUNT } from './conte';
import { abstraitCard, ABSTRAIT_COUNT } from './abstrait';
import { collageCard, COLLAGE_COUNT } from './collage';
import { papierCard, PAPIER_COUNT, FARWEST } from './papier';
import { SPECIALES } from './speciales';
import { ILLUSTRATIONS } from './illustrations';
import { REALISTES } from './realistes';
import { PHOTOS } from './photos';
import { DEMANDES } from './demandes';

export type CardStyle = 'conte' | 'abstrait' | 'collage' | 'papier' | 'illustration';
type Draw = (prefix: string) => string;
interface Entry { style: CardStyle; name: string; draw: Draw }

const S = SIGNATURE as unknown as Record<string, Draw>;
const N = NOUVELLES as unknown as Record<string, Draw>;
const X = { ...SPECIALES, ...ILLUSTRATIONS, ...REALISTES, ...PHOTOS, ...DEMANDES, FARWEST } as unknown as Record<string, Draw>;
const gen = (style: CardStyle, count: number, fn: (i: number, p: string) => string, tag: string): Entry[] =>
  Array.from({ length: count }, (_, i) => ({ style, name: `${tag}${i + 1}`, draw: (p: string) => fn(i, p) }));
const sig = (style: CardStyle, names: string[], from: Record<string, Draw>): Entry[] => names.map((name) => ({ style, name, draw: from[name]! }));

const DECK: Entry[] = [
  ...sig('conte', ['A1', 'A2', 'AW', 'AS', 'S1', 'P1', 'F1'], S),
  ...sig('conte', ['EVOLUTION', 'ARBRE_CUBE', 'LA_HAUT', 'BOUGIE'], N),
  ...gen('conte', CONTE_COUNT, conteCard, 'conte-'),
  ...sig('abstrait', ['B1', 'B2', 'BW', 'BS'], S),
  ...gen('abstrait', ABSTRAIT_COUNT, abstraitCard, 'abstrait-'),
  ...sig('abstrait', ['CHIFOUMI', 'TETE'], X),
  ...sig('collage', ['C1', 'C2', 'CW'], S),
  ...gen('collage', COLLAGE_COUNT, collageCard, 'collage-'),
  ...sig('papier', ['FARWEST'], X),
  ...sig('papier', ['D2', 'DS'], S),
  ...gen('papier', PAPIER_COUNT, papierCard, 'papier-'),
  ...sig('illustration', ['ECHECS', 'VALISE', 'MIRAGE', 'CANAPE', 'CITE', 'OMBRE_CHAT', 'OMBRE_HEROS', 'BOXE',
    'COEUR_MAIN', 'TROIS_POMMES', 'PIEDS_PLAT', 'PETANQUE', 'HALLOWEEN', 'BILLES', 'ARENE', 'EVASION', 'DESERT_LABO', 'CADRES', 'SQUELETTE', 'SINGE_BAR', 'BILLARD', 'CATCH', 'TROIS_MASQUES', 'IMMEUBLE',
    // à partir d'ici : les cartes tirées de vos photos (variante « Photos perso »)
    'CONDOR', 'BONNET', 'EQUIPE_BLANCHE', 'SALON', 'EQUIPE_VIOLETTE', 'NUIT', 'TOURNOI', 'MELANGE',
    'COSTUME', 'MUR_JAUNE', 'POSTE', 'VILLAGE', 'MAIRIE',
    'SOIREE', 'JONGLE', 'SNACK', 'PARESSEUX', 'TIFO', 'PORT', 'BOL'], X),
];

export const CARD_TOTAL = DECK.length;

const cache = new Map<number, string>();
const norm = (id: number) => ((id % CARD_TOTAL) + CARD_TOTAL) % CARD_TOTAL;

/** Contenu SVG (sans la balise <svg>, viewBox 0 0 200 280) de la carte `id`. */
export function cardSvg(id: number): string {
  const n = norm(id);
  let svg = cache.get(n);
  if (svg === undefined) {
    svg = DECK[n]!.draw(`t${n}-`);
    cache.set(n, svg);
  }
  return svg;
}

/** Style et nom interne de la carte (utile pour les tests et l'album). */
export function cardInfo(id: number): { id: number; style: CardStyle; name: string } {
  const n = norm(id);
  return { id: n, style: DECK[n]!.style, name: DECK[n]!.name };
}

/** Cartes faites sur demande ou d'après vos photos (toutes celles qui ne sont pas générées). */
export const PERSO_IDS = DECK.map((e, i) => (e.name.includes('-') ? -1 : i)).filter((i) => i >= 0);

/**
 * Cartes trop personnelles pour la variante « Images (sans perso) » : celles tirées des photos de
 * la bande. Les cartes perso assez neutres (cadres, sapin en cubes, mairie, poste de jeu…) restent.
 */
const PRIVE = ['CONDOR', 'BONNET', 'EQUIPE_BLANCHE', 'SALON', 'EQUIPE_VIOLETTE', 'NUIT', 'TOURNOI', 'MELANGE',
  'COSTUME', 'MUR_JAUNE', 'SOIREE', 'JONGLE', 'SNACK', 'PARESSEUX', 'PORT', 'VILLAGE', 'BOL'];
export const NEUTRE_IDS = DECK.map((e, i) => (PRIVE.includes(e.name) ? -1 : i)).filter((i) => i >= 0);
