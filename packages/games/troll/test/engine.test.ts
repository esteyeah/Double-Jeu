import { describe, expect, it } from 'vitest';
import { applyMove, seededRng, type PlayerInfo } from '@arcade/game-sdk';
import { troll, trollsFor, type TrollState } from '../src';

const players = (n: number): PlayerInfo[] => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `J${i}`, isBot: false }));
function play(s: TrollState, by: string, move: unknown): TrollState {
  const out = applyMove(troll, s, by, move, seededRng(1), 1000);
  if (!out.ok) throw new Error(`${by} ${JSON.stringify(move)} : ${out.error}`);
  return out.state;
}
const ok = (s: TrollState, by: string, move: unknown) => applyMove(troll, s, by, move, seededRng(1), 1000).ok;

describe('Le Trolleur', () => {
  it('distribue les cartes, cache les rôles et compte les points', () => {
    let s = troll.setup(players(5), { trolls: 1, rounds: 1, allies: true }, seededRng(3));
    const ids = s.players.map((p) => p.id);
    expect(s.trolls).toHaveLength(1);
    const t = s.trolls[0]!;
    const normals = ids.filter((id) => id !== t);
    expect(troll.view(s, t).me!.troll).toBe(true);
    expect(troll.view(s, normals[0]!).me!.troll).toBe(false);
    expect(troll.view(s, normals[0]!).report).toBeNull();
    for (const id of ids) s = play(s, id, { type: 'seen' });
    expect(s.phase).toBe('play');
    s = play(s, ids[0]!, { type: 'end', won: false });
    expect(s.phase).toBe('vote');
    expect(ok(s, t, { type: 'vote', targets: [t] })).toBe(false);
    expect(ok(s, t, { type: 'vote', targets: [normals[0], normals[1]] })).toBe(false);
    // Trois normaux sur quatre désignent le trolleur : il est cramé.
    for (const id of normals.slice(0, 3)) s = play(s, id, { type: 'vote', targets: [t] });
    s = play(s, normals[3]!, { type: 'vote', targets: [normals[0]] });
    s = play(s, t, { type: 'vote', targets: [normals[1]] });
    expect(s.phase).toBe('reveal');
    expect(s.report!.caught).toEqual([t]);
    expect(s.scores[t]).toBe(1);
    expect(s.scores[normals[0]!]).toBe(1);
    expect(s.scores[normals[3]!]).toBe(0);
    s = play(s, ids[0]!, { type: 'next' });
    expect(s.phase).toBe('over');
    expect(troll.result(s)).not.toBeNull();
  });

  it('mode aléatoire : nombre secret, de 0 à plusieurs, vote libre', () => {
    const counts = new Set<number>();
    for (let seed = 1; seed <= 40; seed++) counts.add(troll.setup(players(7), { trolls: 'random', rounds: 1, allies: false }, seededRng(seed)).trolls.length);
    expect([...counts].sort()).toEqual([0, 1, 2, 3]);
    let s = troll.setup(players(5), { trolls: 'random', rounds: 1, allies: false }, seededRng(1));
    const ids = s.players.map((p) => p.id);
    expect(troll.view(s, ids[0]!).trollCount).toBeNull();
    for (const id of ids) s = play(s, id, { type: 'seen' });
    s = play(s, ids[0]!, { type: 'end', won: true });
    expect(ok(s, ids[0]!, { type: 'vote', targets: [ids[1], ids[2], ids[3]] })).toBe(false);
    for (const id of ids) s = play(s, id, { type: 'vote', targets: [] });
    expect(s.phase).toBe('reveal');
    expect(troll.view(s, ids[0]!).trollCount).toBe(s.trolls.length);
    const normal = ids.find((id) => !s.trolls.includes(id))!;
    expect(s.scores[normal]).toBe(s.trolls.length ? 1 : 2);
  });

  it('limite le nombre de trolleurs à moins de la moitié de la table', () => {
    expect(trollsFor(4, 2)).toBe(1);
    expect(trollsFor(5, 2)).toBe(2);
    expect(troll.canStart!(4, { trolls: 2, rounds: 1, allies: true })).toBeTruthy();
    expect(troll.canStart!(7, { trolls: 3, rounds: 1, allies: true })).toBeNull();
  });
});
