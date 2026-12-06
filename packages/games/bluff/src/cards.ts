/**
 * Paquet d'images de la variante Images : 202 illustrations originales en cinq styles
 * (conte onirique, abstrait pictural, collage surréaliste, papier découpé, illustration), dessinées dans
 * `src/art` et affichées par `DreamCard`. Le moteur n'a besoin que de leur nombre.
 */
export const CARD_COUNT = 202;
export const HAND = 6;
/** Les cartes du style « illustration », faites sur mesure, sont les dernières du paquet. */
export const CUSTOM_FROM = 159;
/** Cartes tirées des photos de la bande, retirées de la variante « Images (sans perso) ». */
export const PRIVE_CARDS = [182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 193, 195, 196, 197, 198, 200, 201];
export const NEUTRE_CARDS = Array.from({ length: CARD_COUNT }, (_, i) => i).filter((i) => !PRIVE_CARDS.includes(i));
export const CUSTOM_CARDS = Array.from({ length: CARD_COUNT - CUSTOM_FROM }, (_, i) => CUSTOM_FROM + i);
/**
 * Paquet « Photos perso » : toutes les cartes faites sur demande ou d'après vos photos et descriptions
 * (sapin en cubes, Là-haut, l'évolution, le puzzle, l'horloge… et les cartes photo). Vérifié par les tests
 * contre `PERSO_IDS` de `src/art`.
 */
export const PHOTO_CARDS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 89, 90, 91, 92, 119, 120, 121, 122, 123, 151, 152, 153, ...Array.from({ length: CARD_COUNT - CUSTOM_FROM }, (_, i) => CUSTOM_FROM + i)];

/** Petit générateur pseudo-aléatoire déterministe (mulberry32). */
export function prng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
