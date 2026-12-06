/**
 * Paquet d'images de la variante Images : 175 illustrations originales en cinq styles
 * (conte onirique, abstrait pictural, collage surréaliste, papier découpé, illustration), dessinées dans
 * `src/art` et affichées par `DreamCard`. Le moteur n'a besoin que de leur nombre.
 */
export const CARD_COUNT = 175;
export const HAND = 6;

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
