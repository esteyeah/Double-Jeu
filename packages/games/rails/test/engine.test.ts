import { describe, expect, it } from 'vitest';
import { seededRng, simulate, type PlayerInfo } from '@arcade/game-sdk';
import { MAPS, MAP_IDS, rails, type RailsState } from '../src';

const seats = (n: number): PlayerInfo[] => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `J${i + 1}`, isBot: true }));

describe('cartes', () => {
  it('chaque voie relie deux villes connues, ses jumelles se répondent, chaque mission est atteignable', () => {
    for (const id of MAP_IDS) {
      const m = MAPS[id];
      for (const r of m.routes) {
        expect(m.cities[r.a], `${id} ${r.a}`).toBeTruthy();
        expect(m.cities[r.b], `${id} ${r.b}`).toBeTruthy();
        expect(r.slots.length).toBe(r.len);
        if (r.twin !== null) expect(m.routes[r.twin]!.twin).toBe(r.id);
        if (r.color === 'B' && id !== 'europe') expect(['f', 'h']).toContain(r.kind);
      }
      for (const ms of m.missions) {
        expect(m.cities[ms.a]).toBeTruthy();
        expect(m.cities[ms.b]).toBeTruthy();
      }
      expect(m.missions.filter((x) => x.long).length).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('parties entre bots', () => {
  for (const map of MAP_IDS)
    it(`se terminent sur la carte ${map}, de 2 à 5 joueurs`, () => {
      for (let i = 0; i < 24; i++) {
        const n = 2 + (i % 4);
        const { state } = simulate<RailsState>(rails, seats(n), seededRng(i * 7 + map.length), { maxSteps: 4000, config: { map } });
        expect(state.phase).toBe('over');
        expect(state.final!.length).toBe(n);
        // Les cartes sont conservées : 110 au total.
        const inHands = state.hands.reduce((x, h) => x + Object.values(h).reduce((a, b) => a + b, 0), 0);
        expect(inHands + state.deck.length + state.discard.length + state.market.filter(Boolean).length).toBe(110);
      }
    }, 120_000);
});

describe('règles', () => {
  it('refuse une locomotive visible en seconde carte et un coup hors tour', () => {
    const s0 = rails.setup(seats(2), { map: 'europe' }, seededRng(3));
    let s = s0;
    for (const p of s.players) {
      const o = rails.view(s, p.id).offer!;
      s = rails.apply(s, p.id, { t: 'keep', keep: o.slice(0, 2) }, seededRng(1), 0);
    }
    expect(s.phase).toBe('play');
    const cur = s.players[s.turn]!.id;
    const other = s.players[1 - s.turn]!.id;
    expect(rails.validate(s, other, { t: 'drawDeck' })).toMatch(/tour/);
    s = rails.apply(s, cur, { t: 'drawDeck' }, seededRng(2), 0);
    s = { ...s, market: ['L', 'R', 'R', 'R', 'R'] };
    expect(rails.validate(s, cur, { t: 'drawMarket', i: 0 })).toMatch(/locomotive/);
    expect(rails.validate(s, cur, { t: 'drawMarket', i: 1 })).toBeNull();
  });
  it('cache les mains et les missions des autres', () => {
    const s = rails.setup(seats(3), { map: 'sud' }, seededRng(5));
    const v = rails.view(s, s.players[0]!.id);
    expect(v.hand).not.toBeNull();
    expect(v.offer!.length).toBe(4);
    expect(JSON.stringify(rails.view(s, null))).not.toContain('"hands"');
    expect(rails.view(s, null).hand).toBeNull();
  });
});
