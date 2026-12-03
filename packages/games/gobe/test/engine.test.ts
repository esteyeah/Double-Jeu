import { describe, expect, it } from 'vitest';
import { applyMove, seededRng, type PlayerInfo } from '@arcade/game-sdk';
import { QUESTIONS } from '@arcade/bluff';
import { gobe, type GmState } from '../src';

const players = (n: number): PlayerInfo[] => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `J${i}`, isBot: false }));
function play(s: GmState, by: string, move: unknown): GmState {
  const out = applyMove(gobe, s, by, move, seededRng(1), 1000);
  if (!out.ok) throw new Error(`${by} ${JSON.stringify(move)} : ${out.error}`);
  return out.state;
}
const ok = (s: GmState, by: string, move: unknown) => applyMove(gobe, s, by, move, seededRng(1), 1000).ok;

describe('Gobe-Mouches', () => {
  it('l’équipe qui bluffe voit la réponse, pas l’autre', () => {
    const s = gobe.setup(players(5), { flies: 3 }, seededRng(2));
    const [b, g] = [s.teams[s.bluffer].members, s.teams[1 - s.bluffer]!.members];
    expect(gobe.view(s, b[0]!).answer).toBe(QUESTIONS[s.q]!.a);
    expect(gobe.view(s, g[0]!).answer).toBeNull();
    expect(gobe.view(s, null).answer).toBeNull();
    expect(ok(s, g[0]!, { type: 'fake', text: 'nope' })).toBe(false);
    expect(ok(s, b[0]!, { type: 'fake', text: QUESTIONS[s.q]!.a })).toBe(false);
  });

  it('bernés → les devineurs avalent une mouche ; démasqués → les bluffeurs', () => {
    let s = gobe.setup(players(4), { flies: 3 }, seededRng(3));
    const bl = s.bluffer;
    const [b, g] = [s.teams[bl].members, s.teams[1 - bl]!.members];
    s = play(s, b[0]!, { type: 'fake', text: 'mensonge un' });
    expect(ok(s, b[0]!, { type: 'fake', text: 'encore' })).toBe(false);
    expect(ok(s, b[1]!, { type: 'fake', text: 'Mensonge un' })).toBe(false);
    s = play(s, b[1]!, { type: 'fake', text: 'mensonge deux' });
    expect(s.phase).toBe('guess');
    const v = gobe.view(s, g[0]!);
    expect(v.options).toHaveLength(3);
    expect(v.options.every((o) => o.truth === undefined)).toBe(true);
    const lie = s.order.findIndex((k) => k !== 0);
    s = play(s, g[1]!, { type: 'choose', option: lie });
    expect(s.teams[1 - bl]!.flies).toBe(1);
    s = play(s, 'p0', { type: 'next' });
    expect(s.bluffer).toBe(1 - bl);
    const [b2, g2] = [s.teams[s.bluffer].members, s.teams[1 - s.bluffer]!.members];
    s = play(s, b2[0]!, { type: 'fake', text: 'aaa faux' });
    s = play(s, b2[1]!, { type: 'fake', text: 'bbb faux' });
    s = play(s, g2[0]!, { type: 'choose', option: s.order.indexOf(0) });
    expect(s.teams[s.bluffer].flies).toBe(2); // déjà une mouche au tour précédent
  });

  it('la partie se termine à la dernière mouche', () => {
    let s = gobe.setup(players(6), { flies: 3 }, seededRng(4));
    for (let r = 0; r < 20 && s.phase !== 'over'; r++) {
      const b = s.teams[s.bluffer].members;
      s = play(s, b[0]!, { type: 'fake', text: `x${r} faux un` });
      s = play(s, b[1]!, { type: 'fake', text: `x${r} faux deux` });
      s = play(s, s.teams[1 - s.bluffer]!.members[0]!, { type: 'choose', option: s.order.indexOf(1) });
      if (s.phase === 'reveal') s = play(s, 'p0', { type: 'next' });
    }
    expect(s.phase).toBe('over');
    expect(gobe.result(s)!.winners).toHaveLength(3);
  });
});
