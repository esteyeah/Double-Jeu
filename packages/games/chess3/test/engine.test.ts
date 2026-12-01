import { describe, expect, it } from 'vitest';
import { seededRng, simulate, type PlayerInfo } from '@arcade/game-sdk';
import { GEO, SEATS, chess3, legalMoves, type Y3State } from '../src';

const players: PlayerInfo[] = [
  { id: 'a', name: 'A', isBot: false },
  { id: 'b', name: 'B', isBot: false },
  { id: 'c', name: 'C', isBot: false },
];

describe('plateau en Y', () => {
  it('a 96 cases, 8 cases de rangée arrière par joueur et des colonnes de 8 cases', () => {
    expect(GEO.cells.length).toBe(96);
    for (const p of SEATS) {
      expect(GEO.backRank[p]!.length).toBe(8);
      expect(GEO.lineIndex[p]!.size).toBe(64);
      // Chaque colonne finit sur la rangée arrière d'un autre joueur.
      for (const [cell, i] of GEO.lineIndex[p]!) if (i === 7) expect(GEO.cells[cell]!.rank).toBe(1);
    }
  });
  it('donne un damier cohérent : deux voisins en ligne n’ont jamais la même couleur', () => {
    GEO.ortho.forEach((ns, a) => ns.forEach((b) => expect(GEO.cells[a]!.dark).not.toBe(GEO.cells[b]!.dark)));
  });
  it('propose 20 coups à chaque camp au départ', () => {
    const s = chess3.setup(players, { time: 'none' }, seededRng(1));
    for (const p of SEATS) expect(legalMoves({ ...s, turn: p }, p).length).toBe(20);
  });
  it('des centaines de parties à trois entre bots se terminent sans erreur', () => {
    for (let i = 0; i < 150; i++) {
      const { state } = simulate<Y3State>(chess3, players, seededRng(i), { maxSteps: 5000, config: { time: i % 3 ? 'none' : 'move30' } });
      expect(state.over).not.toBeNull();
    }
  }, 300_000);
});
