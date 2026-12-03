import { describe, expect, it } from 'vitest';
import { applyMove, seededRng, type PlayerInfo } from '@arcade/game-sdk';
import { traps, trapsBot, type TrapsState } from '../src';

const players = (n: number): PlayerInfo[] => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `J${i}`, isBot: false }));
function play(s: TrapsState, by: string, move: unknown): TrapsState {
  const out = applyMove(traps, s, by, move, seededRng(1), 1000);
  if (!out.ok) throw new Error(`${by} ${JSON.stringify(move)} : ${out.error}`);
  return out.state;
}
const ok = (s: TrapsState, by: string, move: unknown) => applyMove(traps, s, by, move, seededRng(1), 1000).ok;
const cur = (s: TrapsState) => s.players[s.turn]!.id;

describe('Coffres Piégés', () => {
  it('pose secrète, puis enchères et ouverture réussie', () => {
    let s = traps.setup(players(3), { traps: 1 }, seededRng(2));
    for (const p of s.players) s = play(s, p.id, { type: 'place', disc: 'gold' });
    expect(s.phase).toBe('turn');
    // Les autres ne voient pas le contenu des piles.
    expect(traps.view(s, 'p0').players.every((p) => p.opened.length === 0)).toBe(true);
    expect(ok(s, cur(s), { type: 'bid', n: 4 })).toBe(false);
    const opener = cur(s);
    s = play(s, opener, { type: 'bid', n: 2 });
    expect(s.phase).toBe('bid');
    s = play(s, cur(s), { type: 'pass' });
    s = play(s, cur(s), { type: 'pass' });
    expect(s.phase).toBe('reveal');
    expect(cur(s)).toBe(opener);
    const other = s.players.find((p) => p.id !== opener)!.id;
    expect(ok(s, opener, { type: 'flip', player: opener })).toBe(false);
    s = play(s, opener, { type: 'flip', player: other });
    expect(s.phase).toBe('result');
    expect(s.last!.success).toBe(true);
    expect(s.players.find((p) => p.id === opener)!.wins).toBe(1);
  });

  it('tomber sur un piège coûte un coffre, et le propriétaire du piège commence', () => {
    let s = traps.setup(players(3), { traps: 1 }, seededRng(3));
    const [a, b, c] = s.players.map((p) => p.id);
    s = play(s, a!, { type: 'place', disc: 'gold' });
    s = play(s, b!, { type: 'place', disc: 'trap' });
    s = play(s, c!, { type: 'place', disc: 'gold' });
    const opener = cur(s);
    s = play(s, opener, { type: 'bid', n: 3 }); // tout : ouverture immédiate
    expect(s.phase).toBe('reveal');
    if (opener === b) {
      // Son propre piège, ouvert d'office.
      expect(s.phase).toBe('reveal');
    }
    while (s.phase === 'reveal') {
      const target = s.players.find((p) => p.id !== cur(s) && p.opened < p.stack.length && p.stack.includes('trap')) ?? s.players.find((p) => p.id !== cur(s) && p.opened < p.stack.length)!;
      s = play(s, cur(s), { type: 'flip', player: target.id });
    }
    expect(s.last!.success).toBe(false);
    expect(s.last!.trapOf).toBe(b);
    expect(s.players.find((p) => p.id === opener)!.discs).toHaveLength(3);
    expect(s.players[s.starter]!.id).toBe(b);
    s = play(s, b!, { type: 'next' });
    expect(s.phase).toBe('place');
  });

  it('une partie entre bots se termine par un vainqueur', () => {
    for (const seed of [4, 5, 6]) {
      let s = traps.setup(players(4), { traps: 1 }, seededRng(seed));
      const rng = seededRng(seed + 10);
      let guard = 0;
      while (s.phase !== 'over' && guard++ < 3000) {
        const who = traps.expectedActors(s)[0]!;
        s = play(s, who, trapsBot(traps.view(s, who), who, rng)!);
      }
      expect(s.phase).toBe('over');
      expect(s.winners).toHaveLength(1);
    }
  });
});
