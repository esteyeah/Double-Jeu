import { describe, expect, it } from 'vitest';
import { seededRng, simulate, type PlayerInfo } from '@arcade/game-sdk';
import { MAPS, MAP_IDS, bestBorrow, emptyHand, rails, type RailsState } from '../src';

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
        if (r.color === 'B' && id !== 'europe' && id !== 'rap' && id !== 'pop' && id !== 'jeux' && id !== 'legendes') expect(['f', 'h']).toContain(r.kind);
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
        // Les cartes sont conservées : 110 au total, 138 à deux joueurs.
        const inHands = state.hands.reduce((x, h) => x + Object.values(h).reduce((a, b) => a + b, 0), 0);
        expect(inHands + state.deck.length + state.discard.length + state.market.filter(Boolean).length).toBe(n === 2 ? 138 : 110);
      }
    }, 120_000);
});

describe('règles', () => {
  it('à deux : plus de wagons et de cartes ; à trois : mise en place habituelle', () => {
    const at = (n: number, map: 'europe' | 'jeux') => rails.setup(seats(n), { map }, seededRng(4));
    const cards = (s: RailsState) => Object.values(s.hands[0]!).reduce((a, b) => a + b, 0);
    expect(at(2, 'europe').wagons).toEqual([50, 50]);
    expect(at(2, 'jeux').wagons).toEqual([65, 65]);
    expect(cards(at(2, 'europe'))).toBe(6);
    expect(at(3, 'jeux').wagons).toEqual([50, 50, 50]);
    expect(cards(at(3, 'europe'))).toBe(4);
  });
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
  it('gares : coût croissant, une par ville, 4 points par gare gardée, voie adverse empruntée', () => {
    let s = rails.setup(seats(2), { map: 'europe' }, seededRng(9));
    for (const p of s.players) s = rails.apply(s, p.id, { t: 'keep', keep: rails.view(s, p.id).offer!.slice(0, 2) }, seededRng(1), 0);
    const p = s.turn;
    const id = s.players[p]!.id;
    s = { ...s, hands: s.hands.map((h, i) => (i === p ? { ...emptyHand(), R: 6, L: 1 } : h)) };
    expect(rails.validate(s, id, { t: 'station', city: 'Paris', color: 'R', locos: 0 })).toBeNull();
    s = rails.apply(s, id, { t: 'station', city: 'Paris', color: 'R', locos: 0 }, seededRng(2), 0);
    expect(s.stations.Paris).toBe(p);
    expect(s.hands[p]!.R).toBe(5);
    // Tour de l'adversaire : pas de gare sur Paris.
    const other = s.players[s.turn]!.id;
    expect(rails.validate(s, other, { t: 'station', city: 'Paris', color: 'R', locos: 0 })).toMatch(/déjà une gare/);
    s = rails.apply(s, other, { t: 'drawDeck' }, seededRng(3), 0);
    s = rails.apply(s, other, { t: 'drawDeck' }, seededRng(3), 0);
    // Deuxième gare : 2 cartes.
    expect(rails.validate(s, id, { t: 'station', city: 'Lyon', color: 'R', locos: 0 })).toBeNull();
    s = rails.apply(s, id, { t: 'station', city: 'Lyon', color: 'R', locos: 1 }, seededRng(2), 0);
    expect(s.hands[p]!.R).toBe(4);
    expect(s.hands[p]!.L).toBe(0);
    expect(s.stationsLeft[p]).toBe(1);
    // Une voie adverse partant de Paris permet de réussir une mission Paris – voisin.
    const map = MAPS.europe;
    const r = map.routes.find((x) => x.a === 'Paris' || x.b === 'Paris')!;
    const owner = s.owner.slice();
    owner[r.id] = 1 - p;
    const mIdx = map.missions.length;
    const m2 = { ...map, missions: [...map.missions, { a: r.a, b: r.b, pts: 5, long: false }] };
    const b = bestBorrow({ owner, stations: s.stations }, m2, p, [mIdx]);
    expect(b.done[0]).toBe(true);
    expect(b.borrowed).toEqual([r.id]);
    expect(bestBorrow({ owner, stations: {} }, m2, p, [mIdx]).done[0]).toBe(false);
  });
});
