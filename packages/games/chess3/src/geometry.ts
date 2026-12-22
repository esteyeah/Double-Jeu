/**
 * Plateau des échecs en Y : un hexagone découpé en 6 quadrants de 4 × 4 cases (96 cases).
 * Chaque joueur possède deux quadrants le long d'un côté de l'hexagone (sa rangée arrière).
 *
 * Tout est déduit de la géométrie : deux cases qui partagent un côté sont voisines « en ligne »,
 * deux cases qui ne partagent qu'un coin sont voisines « en diagonale ». Une ligne droite continue
 * par le côté opposé de chaque case ; une diagonale par le coin opposé. Au centre, six cases se
 * touchent par un coin : une diagonale qui y passe peut repartir dans plusieurs directions.
 */
export type P = 0 | 1 | 2;
export const SEATS: P[] = [0, 1, 2];

export interface Cell {
  id: number;
  /** Quadrant (0 à 5) : les quadrants 2p et 2p+1 forment le camp du joueur p. */
  quad: number;
  /** Coins du polygone, dans l'ordre. */
  pts: [number, number][];
  center: [number, number];
  /** Couleur de la case (damier). */
  dark: boolean;
  /** Nom : colonne a–h et rangée 1–4 dans le camp qui la possède (ex. « e2 »), plus le camp. */
  file: number;
  rank: number;
  home: P;
}

export interface Geometry {
  cells: Cell[];
  /** Voisins par un côté. */
  ortho: number[][];
  /** Voisins par un coin seulement. */
  diag: number[][];
  /** Suite d'une ligne droite : straight(a, b) = case après b quand on vient de a (ou -1). */
  straight: (a: number, b: number) => number;
  /** Suites d'une diagonale (plusieurs au centre). */
  diagNext: (a: number, b: number) => number[];
  knight: number[][];
  /** Rangée arrière de chaque joueur, de la colonne a à h. */
  backRank: number[][];
  /** Pour chaque joueur : case → case suivante sur sa colonne (vers l'avant), et rang sur la colonne (0 = rangée arrière). */
  forward: Map<number, number>[];
  lineIndex: Map<number, number>[];
}

const R = 10;
const vertex = (i: number): [number, number] => {
  // Le côté du joueur 0 (entre les sommets 0 et 1) est en bas.
  const a = Math.PI / 2 + Math.PI / 6 + ((i % 6) * Math.PI) / 3 - Math.PI / 3;
  return [R * Math.cos(a), R * Math.sin(a)];
};
const mid = (a: [number, number], b: [number, number]): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const key = (p: [number, number]) => `${p[0].toFixed(4)},${p[1].toFixed(4)}`;

function build(): Geometry {
  const V = Array.from({ length: 6 }, (_, i) => vertex(i));
  const M = Array.from({ length: 6 }, (_, i) => mid(V[i]!, V[(i + 1) % 6]!));
  const O: [number, number] = [0, 0];
  const cells: Cell[] = [];
  const corners: string[][] = [];
  for (let q = 0; q < 6; q++) {
    // Coins du quadrant : O (0,0), M[q-1] (1,0), V[q] (1,1), M[q] (0,1).
    const A = M[(q + 5) % 6]!,
      B = V[q]!,
      C = M[q]!;
    const at = (s: number, t: number): [number, number] => [
      O[0] * (1 - s) * (1 - t) + A[0] * s * (1 - t) + B[0] * s * t + C[0] * (1 - s) * t,
      O[1] * (1 - s) * (1 - t) + A[1] * s * (1 - t) + B[1] * s * t + C[1] * (1 - s) * t,
    ];
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 4; k++) {
        const pts: [number, number][] = [at(j / 4, k / 4), at((j + 1) / 4, k / 4), at((j + 1) / 4, (k + 1) / 4), at(j / 4, (k + 1) / 4)];
        const center: [number, number] = [pts.reduce((x, p) => x + p[0], 0) / 4, pts.reduce((y, p) => y + p[1], 0) / 4];
        // Camp et nom : vu depuis son camp, la colonne a est à gauche. Quadrant pair = colonnes e–h
        // (h au sommet), impair = a–d (a au sommet, d au milieu du côté).
        const home = (q >> 1) as P;
        const even = q % 2 === 0;
        const file = even ? 4 + j : 3 - k;
        const rank = even ? 4 - k : 4 - j;
        cells.push({ id: cells.length, quad: q, pts, center, dark: false, file, rank, home });
        corners.push(pts.map(key));
      }
  }
  const n = cells.length;
  const ortho: number[][] = Array.from({ length: n }, () => []);
  const diag: number[][] = Array.from({ length: n }, () => []);
  const shared = (a: number, b: number) => corners[a]!.filter((x) => corners[b]!.includes(x));
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++) {
      const sh = shared(a, b).length;
      if (sh === 2) ortho[a]!.push(b), ortho[b]!.push(a);
      else if (sh === 1) diag[a]!.push(b), diag[b]!.push(a);
    }
  // Damier : coloration en deux couleurs par les voisins en ligne.
  const color: (boolean | null)[] = Array(n).fill(null);
  color[0] = false;
  const queue = [0];
  while (queue.length) {
    const a = queue.shift()!;
    for (const b of ortho[a]!)
      if (color[b] === null) {
        color[b] = !color[a];
        queue.push(b);
      }
  }
  cells.forEach((c, i) => (c.dark = !!color[i]));

  // Les suites de lignes servent des milliers de fois par coup : on les calcule une seule fois.
  const memo = <T,>(fn: (a: number, b: number) => T) => {
    const known = new Map<number, T>();
    return (a: number, b: number): T => {
      const k = a * 96 + b;
      let v = known.get(k);
      if (v === undefined) known.set(k, (v = fn(a, b)));
      return v;
    };
  };
  const straight = memo((a, b) => {
    const e = shared(a, b);
    const opp = corners[b]!.filter((x) => !e.includes(x));
    for (const c of ortho[b]!) if (c !== a && opp.every((x) => corners[c]!.includes(x))) return c;
    return -1;
  });
  const diagNext = memo((a, b) => {
    const v = shared(a, b)[0]!;
    const idx = corners[b]!.indexOf(v);
    const w = corners[b]![(idx + 2) % 4]!;
    return diag[b]!.filter((c) => c !== a && corners[c]!.includes(w) && !ortho[b]!.includes(c));
  });
  const knight = cells.map((_, a) => {
    const near = new Set([a, ...ortho[a]!, ...diag[a]!]);
    const out = new Set<number>();
    for (const d of diag[a]!) for (const o of ortho[d]!) if (!near.has(o)) out.add(o);
    return [...out];
  });

  // Rangées arrière : cases du camp au rang 1, triées de a à h.
  const backRank = SEATS.map((p) =>
    cells
      .filter((c) => c.home === p && c.rank === 1)
      .sort((x, y) => x.file - y.file)
      .map((c) => c.id),
  );
  const forward: Map<number, number>[] = SEATS.map(() => new Map());
  const lineIndex: Map<number, number>[] = SEATS.map(() => new Map());
  for (const p of SEATS)
    for (const start of backRank[p]!) {
      const c = cells[start]!;
      const next = ortho[start]!.find((o) => cells[o]!.home === p && cells[o]!.rank === 2 && cells[o]!.file === c.file)!;
      const line = [start, next];
      while (line.length < 8) {
        const z = straight(line[line.length - 2]!, line[line.length - 1]!);
        if (z < 0) break;
        line.push(z);
      }
      line.forEach((x, i) => {
        lineIndex[p]!.set(x, i);
        if (i + 1 < line.length) forward[p]!.set(x, line[i + 1]!);
      });
    }
  return { cells, ortho, diag, straight, diagNext, knight, backRank, forward, lineIndex };
}

export const GEO: Geometry = build();
