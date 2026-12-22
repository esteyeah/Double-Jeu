import { describe, expect, it } from 'vitest';
import { applyMove, seededRng, simulate, type PlayerInfo } from '@arcade/game-sdk';
import { GEO, SEATS, chess3, legalMoves, type Y3Config, type Y3State } from '../src';

const base: Y3Config = { time: 'none', missions: false, bot: 'easy' };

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
    const s = chess3.setup(players, base, seededRng(1));
    for (const p of SEATS) expect(legalMoves({ ...s, turn: p }, p).length).toBe(20);
  });
  it.each([
    ['sans mission', { ...base }],
    ['30 s par coup', { ...base, time: 'move30' as const }],
    ['missions secrètes', { ...base, missions: true }],
  ])('les parties entre bots se terminent (%s)', (_name, config) => {
    for (let i = 0; i < 40; i++) {
      const { state } = simulate<Y3State>(chess3, players, seededRng(i), { maxSteps: 5000, config });
      expect(state.over).not.toBeNull();
      // Une position par ligne d'historique, plus la position finale.
      expect(chess3.view(state, 'a').frames!.length).toBe(state.history.length + 1);
    }
  }, 120_000);
});

const go = (s: Y3State, by: string, mv: unknown) => {
  const out = applyMove<Y3State>(chess3, s, by, mv, seededRng(1), 0);
  if (!out.ok) throw new Error(out.error);
  return out.state;
};
/** Joue le premier coup légal du joueur au trait. */
const any = (s: Y3State) => {
  const m = legalMoves(s, s.turn)[0]!;
  return go(s, s.players[s.turn]!.id, { t: 'move', from: m.from, to: m.to });
};

describe('demandes à trois', () => {
  it('revenir en arrière ou faire nulle demande l’accord des deux autres', () => {
    let s = any(any(chess3.setup(players, base, seededRng(3))));
    const [a, b, c] = s.players.map((p) => p.id) as [string, string, string];
    s = go(s, a, { t: 'ask', kind: 'undo' });
    expect(chess3.expectedActors(s).sort()).toEqual([b, c].sort());
    expect(go(s, b, { t: 'answer', ok: false }).history.length).toBe(2);
    s = go(go(s, b, { t: 'answer', ok: true }), c, { t: 'answer', ok: true });
    expect(s.history.length).toBe(0);
    expect(s.turn).toBe(0);
    s = go(any(s), b, { t: 'ask', kind: 'draw' });
    s = go(go(s, a, { t: 'answer', ok: true }), c, { t: 'answer', ok: true });
    expect(s.over).toEqual({ winner: null, reason: 'Nulle d’un commun accord' });
  });
  it('après un abandon, on ne revient pas en arrière et deux joueurs suffisent pour la nulle', () => {
    let s = any(chess3.setup(players, base, seededRng(3)));
    const [a, b, c] = s.players.map((p) => p.id) as [string, string, string];
    s = go(s, b, { t: 'resign' });
    expect(chess3.validate(s, a, { t: 'ask', kind: 'undo' })).toMatch(/Aucun/);
    s = go(go(s, a, { t: 'ask', kind: 'draw' }), c, { t: 'answer', ok: true });
    expect(s.over?.winner).toBeNull();
  });
});

describe('missions à trois', () => {
  it('donne trois missions différentes et ne montre à chacun que la sienne', () => {
    for (let i = 0; i < 100; i++) {
      const s = chess3.setup(players, { ...base, missions: true }, seededRng(i));
      expect(new Set(s.missions!.map((m) => m.key)).size).toBe(3);
      const v = JSON.stringify(chess3.view(s, s.players[0]!.id));
      expect(v).toContain(s.missions![0]!.text);
      expect(v).not.toContain(s.missions![1]!.text);
    }
  });
});

describe('bot', () => {
  it('le niveau difficile bat deux bots faciles, en temps raisonnable', () => {
    let wins = 0;
    let worst = 0;
    for (let g = 0; g < 4; g++) {
      const rng = seededRng(g + 9);
      let s = chess3.setup(players, { ...base, bot: 'hard' }, rng);
      const strong = s.players[g % 3]!.id;
      for (let i = 0; i < 400 && !s.over; i++) {
        const by = chess3.expectedActors(s)[0]!;
        const v = chess3.view(s, by);
        const t = performance.now();
        const m = chess3.bot!(by === strong ? v : { ...v, config: { ...v.config, bot: 'easy' } }, by, rng);
        if (by === strong) worst = Math.max(worst, performance.now() - t);
        s = go(s, by, m);
      }
      if (chess3.result(s)?.winners[0] === strong) wins++;
    }
    console.log('victoires', wins, '/ 4, coup le plus long', Math.round(worst), 'ms');
    expect(wins).toBeGreaterThanOrEqual(3);
    expect(worst).toBeLessThan(1500);
  }, 60_000);
});
