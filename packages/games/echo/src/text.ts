/** Forme simplifiée d'un mot pour les comparaisons : minuscules, sans accents, sans pluriel. */
export function norm(s: string): string {
  const base = s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .replace(/[^a-z0-9]+/g, '');
  return base.length > 3 ? base.replace(/(s|x)$/, '') : base;
}

/** L'indice est-il trop proche du mot à faire deviner (même mot, ou l'un contient l'autre) ? */
export function tooClose(clue: string, word: string): boolean {
  const a = norm(clue);
  const b = norm(word);
  if (!a) return true;
  if (a === b) return true;
  const root = b.slice(0, Math.max(4, Math.ceil(b.length * 0.7)));
  return (b.length >= 4 && a.includes(root)) || (a.length >= 4 && b.includes(a));
}
