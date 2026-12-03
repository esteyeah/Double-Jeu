/**
 * Paquet d'illustrations de Trompe-l'Œil : 158 cartes en quatre styles.
 * - A « conte onirique » (90) : les cartes signature + 79 scènes générées ;
 * - B « abstrait pictural » (30) ;
 * - C « collage surréaliste » (30) ;
 * - D « papier découpé » (8).
 * Chaque carte est un SVG en texte, entièrement original, calculé à la demande puis mis en cache.
 */
import { SIGNATURE } from './signature';
import { NOUVELLES } from './nouvelles';
import { conteCard, CONTE_COUNT } from './conte';
import { abstraitCard, ABSTRAIT_COUNT } from './abstrait';
import { collageCard, COLLAGE_COUNT } from './collage';
import { papierCard, PAPIER_COUNT } from './papier';

export type CardStyle = 'conte' | 'abstrait' | 'collage' | 'papier';
type Draw = (prefix: string) => string;
interface Entry { style: CardStyle; name: string; draw: Draw }

const S = SIGNATURE as unknown as Record<string, Draw>;
const N = NOUVELLES as unknown as Record<string, Draw>;
const gen = (style: CardStyle, count: number, fn: (i: number, p: string) => string, tag: string): Entry[] =>
  Array.from({ length: count }, (_, i) => ({ style, name: `${tag}${i + 1}`, draw: (p: string) => fn(i, p) }));
const sig = (style: CardStyle, names: string[], from: Record<string, Draw>): Entry[] => names.map((name) => ({ style, name, draw: from[name]! }));

const DECK: Entry[] = [
  ...sig('conte', ['A1', 'A2', 'AW', 'AS', 'S1', 'P1', 'F1'], S),
  ...sig('conte', ['EVOLUTION', 'ARBRE_CUBE', 'LA_HAUT', 'BOUGIE'], N),
  ...gen('conte', CONTE_COUNT, conteCard, 'conte-'),
  ...sig('abstrait', ['B1', 'B2', 'BW', 'BS'], S),
  ...gen('abstrait', ABSTRAIT_COUNT, abstraitCard, 'abstrait-'),
  ...sig('collage', ['C1', 'C2', 'CW'], S),
  ...gen('collage', COLLAGE_COUNT, collageCard, 'collage-'),
  ...sig('papier', ['D1', 'D2', 'DS'], S),
  ...gen('papier', PAPIER_COUNT, papierCard, 'papier-'),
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
