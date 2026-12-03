/**
 * Cartes « rêves » de la variante Images : chaque carte est composée à partir de son numéro
 * (décor, couleurs, personnage, objet), donc aucune image à télécharger et 100 % originale.
 */
export const CARD_COUNT = 108;
export const HAND = 6;

const SCENES = ['lune', 'aube', 'mer', 'collines', 'escalier', 'porte', 'spirale', 'etoiles', 'nuages', 'ile', 'tour', 'cadre'] as const;
export type Scene = (typeof SCENES)[number];

const PALETTES: readonly [string, string, string][] = [
  ['#1e1b4b', '#7c3aed', '#fde68a'],
  ['#0f172a', '#0ea5e9', '#f0abfc'],
  ['#3b0764', '#db2777', '#fef3c7'],
  ['#052e16', '#16a34a', '#fde047'],
  ['#431407', '#f97316', '#e0f2fe'],
  ['#172554', '#60a5fa', '#fecaca'],
  ['#4a044e', '#c026d3', '#bbf7d0'],
  ['#1c1917', '#a16207', '#fef9c3'],
  ['#083344', '#14b8a6', '#fde68a'],
  ['#450a0a', '#e11d48', '#e9d5ff'],
  ['#1e3a8a', '#f472b6', '#fff7ed'],
  ['#14532d', '#a3e635', '#fbcfe8'],
  ['#312e81', '#fb923c', '#ecfeff'],
];

const SUBJECTS = ['🐋', '🦒', '🐘', '🦉', '🐙', '🦩', '🐌', '🦔', '🐢', '🦊', '🐇', '🐈', '🐟', '🦋', '🐝', '🦀', '🐧', '🦜', '🐉', '🦄', '🐻', '🐸', '🦥', '🦦', '🦚', '🐳', '🦭', '🐞', '🦫', '🐿️', '🧑‍🚀', '🧙', '🤖', '👻', '🧜', '🤹', '🎅', '🧚'];
const OBJECTS = ['🎈', '🗝️', '⏳', '🕰️', '🪁', '🎩', '👑', '🧭', '🔭', '🕯️', '🪞', '🚪', '🪜', '⛵', '🚲', '🏰', '🎻', '🎺', '📚', '✉️', '🧶', '🪐', '🌂', '🎭', '🛸', '🧸', '🍄', '🌵', '🌻', '🌹', '🍎', '🥚', '🧁', '☕', '🫖', '🏮', '🎠', '💡', '🔑', '🧩', '🎲', '🪴', '🛁', '🪑', '🎁', '⚓', '🧲', '🔮'];

export interface CardArt {
  id: number;
  scene: Scene;
  colors: [string, string, string];
  subject: string;
  object: string;
  /** Petites variations de mise en scène. */
  flip: boolean;
  tilt: number;
  big: 'subject' | 'object';
}

export function cardArt(id: number): CardArt {
  const n = ((id % CARD_COUNT) + CARD_COUNT) % CARD_COUNT;
  return {
    id: n,
    scene: SCENES[n % SCENES.length]!,
    colors: PALETTES[(n * 5 + Math.floor(n / SCENES.length)) % PALETTES.length]!,
    subject: SUBJECTS[(n * 7 + 3) % SUBJECTS.length]!,
    object: OBJECTS[(n * 11 + 5) % OBJECTS.length]!,
    flip: n % 3 === 1,
    tilt: ((n * 37) % 31) - 15,
    big: n % 4 === 3 ? 'object' : 'subject',
  };
}
