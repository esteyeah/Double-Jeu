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
const CFG = { tokens: 15, rounds: 0 } as const;
function bluffRound(s: GmState, tag: string): GmState {
  const b = s.teams[s.bluffer].members;
  s = play(s, b[0]!, { type: 'fake', text: `${tag} faux un` });
  return play(s, b[1]!, { type: 'fake', text: `${tag} faux deux` });
}

describe('Mise en Boîte', () => {
  it('l’équipe qui bluffe voit la réponse, pas l’autre', () => {
    const s = gobe.setup(players(5), CFG, seededRng(2));
    const [b, g] = [s.teams[s.bluffer].members, s.teams[1 - s.bluffer]!.members];
    expect(gobe.view(s, b[0]!).answer).toBe(QUESTIONS[s.q]!.a);
    expect(gobe.view(s, g[0]!).answer).toBeNull();
    expect(gobe.view(s, null).answer).toBeNull();
    expect(ok(s, g[0]!, { type: 'fake', text: 'nope' })).toBe(false);
    expect(ok(s, b[0]!, { type: 'fake', text: QUESTIONS[s.q]!.a })).toBe(false);
    expect(s.teams.every((t) => t.tokens === 15)).toBe(true);
  });

  it('les jetons misés sur les mensonges passent aux bluffeurs', () => {
    let s = bluffRound(gobe.setup(players(4), CFG, seededRng(3)), 'a');
    const bl = s.bluffer;
    const g = s.teams[1 - bl]!.members;
    expect(s.phase).toBe('guess');
    expect(gobe.view(s, g[0]!).options.every((o) => o.truth === undefined)).toBe(true);
    const t = s.order.indexOf(0);
    const stakes = [0, 0, 0];
    stakes[t] = 10;
    stakes[(t + 1) % 3] = 5;
    expect(ok(s, g[0]!, { type: 'bet', stakes: [1, 1, 1] })).toBe(false); // il faut tout miser
    expect(ok(s, s.teams[bl].members[0]!, { type: 'bet', stakes })).toBe(false);
    s = play(s, g[1]!, { type: 'bet', stakes });
    expect(s.teams[1 - bl]!.tokens).toBe(10);
    expect(s.teams[bl].tokens).toBe(20);
    expect(s.lost).toBe(5);
    s = play(s, 'p0', { type: 'next' });
    expect(s.bluffer).toBe(1 - bl);
    s = bluffRound(s, 'b');
    const all = [0, 0, 0];
    all[s.order.indexOf(0)] = 20; // tout sur la vraie : rien de perdu
    s = play(s, s.teams[1 - s.bluffer]!.members[0]!, { type: 'bet', stakes: all });
    expect(s.teams[bl].tokens).toBe(20);
  });

  it('une équipe sans jeton a perdu', () => {
    let s = bluffRound(gobe.setup(players(6), CFG, seededRng(4)), 'c');
    const stakes = [0, 0, 0];
    stakes[s.order.indexOf(1)] = 15;
    s = play(s, s.teams[1 - s.bluffer]!.members[0]!, { type: 'bet', stakes });
    expect(s.phase).toBe('over');
    expect(gobe.result(s)!.winners).toEqual(s.teams[s.bluffer].members);
  });

  it('fin au nombre de questions : l’équipe la plus riche gagne', () => {
    let s = gobe.setup(players(4), { tokens: 10, rounds: 8 }, seededRng(5));
    for (let r = 0; r < 30 && s.phase !== 'over'; r++) {
      s = bluffRound(s, `r${r}`);
      const have = s.teams[1 - s.bluffer]!.tokens;
      const stakes = [0, 0, 0];
      stakes[s.order.indexOf(0)] = have - 1;
      stakes[s.order.indexOf(1)] = 1;
      s = play(s, s.teams[1 - s.bluffer]!.members[0]!, { type: 'bet', stakes });
      if (s.phase === 'reveal') s = play(s, 'p0', { type: 'next' });
    }
    expect(s.phase).toBe('over');
    expect(s.round).toBeGreaterThanOrEqual(8);
  });
});
