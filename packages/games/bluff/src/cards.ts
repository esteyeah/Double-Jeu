/**
 * Paquet d'images de la variante Images : 197 illustrations originales en cinq styles
 * (conte onirique, abstrait pictural, collage surréaliste, papier découpé, illustration), dessinées dans
 * `src/art` et affichées par `DreamCard`. Le moteur n'a besoin que de leur nombre.
 */
export const CARD_COUNT = 197;
export const HAND = 6;
/** Les cartes du style « illustration », faites sur mesure, sont les dernières du paquet. */
export const CUSTOM_FROM = 159;
/** Parmi elles, les dernières sont tirées des photos envoyées : c'est le paquet « photos perso ». */
export const PHOTO_FROM = 178;
export const CUSTOM_CARDS = Array.from({ length: CARD_COUNT - CUSTOM_FROM }, (_, i) => CUSTOM_FROM + i);
export const PHOTO_CARDS = Array.from({ length: CARD_COUNT - PHOTO_FROM }, (_, i) => PHOTO_FROM + i);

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
