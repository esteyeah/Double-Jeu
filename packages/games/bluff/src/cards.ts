/**
 * Cartes « rêves » de la variante Images : chaque carte est une composition surréaliste
 * générée à partir de son numéro (décor, palette, sujet mis en scène, petit motif, graine).
 * Aucune image à télécharger, et 100 % originale.
 */
export const CARD_COUNT = 108;
export const HAND = 6;

export const STYLES = ['dunes', 'flux', 'nebuleuse', 'orbites', 'arcades', 'arbre', 'ondes', 'vitrail', 'escalier', 'marbre', 'abysses', 'cristaux'] as const;
export type Style = (typeof STYLES)[number];

/** Palettes : [fond profond, fond clair, couleur 1, couleur 2, lumière]. */
export const PALETTES: readonly (readonly [string, string, string, string, string])[] = [
  ['#0b1026', '#2b1b54', '#7b2cbf', '#f72585', '#ffd6a5'],
  ['#03045e', '#0077b6', '#00b4d8', '#90e0ef', '#fff3b0'],
  ['#1a0b0b', '#6a040f', '#d00000', '#f48c06', '#ffe8a3'],
  ['#081c15', '#1b4332', '#40916c', '#95d5b2', '#fefae0'],
  ['#22223b', '#4a4e69', '#9a8c98', '#c9ada7', '#f2e9e4'],
  ['#10002b', '#3c096c', '#7b2cbf', '#c77dff', '#e0aaff'],
  ['#2b2118', '#6f1d1b', '#bb9457', '#ffe6a7', '#fff8e7'],
  ['#0d1b2a', '#1b263b', '#415a77', '#e07a5f', '#f4f1de'],
  ['#14213d', '#264653', '#2a9d8f', '#e9c46a', '#f4a261'],
  ['#1f0a2e', '#5f0f40', '#9a031e', '#fb8b24', '#e36414'],
  ['#011627', '#2ec4b6', '#ff9f1c', '#e71d36', '#fdfffc'],
  ['#0f0e17', '#2e2a4f', '#ff8906', '#f25f4c', '#fffffe'],
];

export const MOTIFS = ['cle', 'porte', 'oeil', 'echelle', 'ballon', 'bateau', 'maison', 'silhouette', 'oiseau', 'poisson', 'sablier', 'parapluie', 'phare', 'serrure', 'lune', 'main', 'plume', 'cage'] as const;
export type Motif = (typeof MOTIFS)[number];

/**
 * Sujets : objets qui évoquent la culture générale (foot, séries, télé, rap, contes,
 * sport, cuisine…). Chaque carte en met un en vedette ; certains reviennent sur deux cartes,
 * mais jamais dans le même décor ni la même mise en scène.
 */
export const SUBJECTS = [
  'foot', 'maillot', 'chevre', 'barreaux', 'torche', 'totem', 'ile', 'capuches', 'couronne', 'trone',
  'dragon', 'eiffel', 'beret', 'croissant', 'coq', 'escargot', 'pizza', 'dino', 'requin', 'licorne',
  'fusee', 'astronaute', 'manette', 'champignon', 'lunettes', 'sorcier', 'sabre', 'masque', 'trophee', 'micro',
  'vinyle', 'pyramide', 'pingouin', 'panda', 'chat', 'bocal', 'crane', 'ampoule', 'montre', 'melon',
  'banane', 'ananas', 'de', 'pique', 'pomme', 'escarpin', 'citrouille', 'lampe', 'tasse', 'tele',
  'coeur', 'velo', 'gants', 'cactus', 'petanque', 'horloge', 'tennis', 'ordi', 'guitare', 'photo',
] as const;
export type Subject = (typeof SUBJECTS)[number];

/** Mises en scène du sujet : géant, dans une bulle, sur un socle, dans une fenêtre, en ombre chinoise, en lévitation. */
export const STAGES = ['geant', 'bulle', 'socle', 'fenetre', 'eclipse', 'vol'] as const;
export type Stage = (typeof STAGES)[number];

export interface CardArt {
  id: number;
  style: Style;
  palette: readonly [string, string, string, string, string];
  motif: Motif;
  subject: Subject;
  stage: Stage;
  seed: number;
}

export function cardArt(id: number): CardArt {
  const n = ((id % CARD_COUNT) + CARD_COUNT) % CARD_COUNT;
  return {
    id: n,
    style: STYLES[(n + Math.floor(n / SUBJECTS.length) * 5) % STYLES.length]!,
    palette: PALETTES[(Math.floor(n / STYLES.length) * 5 + n) % PALETTES.length]!,
    motif: MOTIFS[(n * 7 + 3) % MOTIFS.length]!,
    subject: SUBJECTS[n % SUBJECTS.length]!,
    stage: STAGES[(Math.floor(n / 12) + n) % STAGES.length]!,
    seed: (n * 9973 + 17) >>> 0,
  };
}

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
