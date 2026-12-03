import { describe, expect, it } from 'vitest';
import { applyMove, seededRng, type PlayerInfo } from '@arcade/game-sdk';
import { chain, type ChainState } from '../src';

const players = (n: number): PlayerInfo[] => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `J${i}`, isBot: false }));
function play(s: ChainState, by: string, move: unknown): ChainState {
  const out = applyMove(chain, s, by, move, seededRng(1), 1000);
  if (!out.ok) throw new Error(`${by} ${JSON.stringify(move)} : ${out.error}`);
  return out.state;
}
const ok = (s: ChainState, by: string, move: unknown) => applyMove(chain, s, by, move, seededRng(1), 1000).ok;

describe('Histoires en Chaîne', () => {
  it('chacun ne voit que la phrase précédente, et écrit dans chaque histoire', () => {
    let s = chain.setup(players(3), { length: 0, themes: true }, seededRng(2));
    const ids = s.players.map((p) => p.id);
    expect(chain.view(s, ids[0]!).task!.theme).toBeTruthy();
    for (const id of ids) s = play(s, id, { type: 'write', text: `Début par ${id}.` });
    expect(s.round).toBe(1);
    // Le joueur 0 continue l'histoire commencée par le joueur 1, et ne voit que sa phrase.
    const t = chain.view(s, ids[0]!).task!;
    expect(t.previous).toBe(`Début par ${ids[1]}.`);
    expect(t.theme).toBeNull();
    expect(chain.view(s, ids[0]!).stories).toBeNull();
    expect(ok(s, ids[0]!, { type: 'vote', story: 0, line: 0 })).toBe(false);
    for (let r = 1; r < 3; r++) for (const id of ids) s = play(s, id, { type: 'write', text: `Tour ${r} par ${id}.` });
    expect(s.phase).toBe('vote');
    for (const st of s.stories) expect(new Set(st.lines.map((l) => l.by)).size).toBe(3);
  });

  it('vote pour la phrase préférée, pas la sienne', () => {
    let s = chain.setup(players(3), { length: 6, themes: false }, seededRng(3));
    expect(s.rounds).toBe(6);
    const ids = s.players.map((p) => p.id);
    for (let r = 0; r < 6; r++) for (const id of ids) s = play(s, id, { type: 'write', text: `Phrase ${r} de ${id}.` });
    const lineOf = (by: string) => {
      for (const [k, st] of s.stories.entries()) {
        const j = st.lines.findIndex((l) => l.by === by);
        if (j >= 0) return { story: k, line: j };
      }
      throw new Error();
    };
    expect(ok(s, ids[0]!, { type: 'vote', ...lineOf(ids[0]!) })).toBe(false);
    s = play(s, ids[0]!, { type: 'vote', ...lineOf(ids[1]!) });
    s = play(s, ids[1]!, { type: 'vote', ...lineOf(ids[2]!) });
    s = play(s, ids[2]!, { type: 'vote', ...lineOf(ids[1]!) });
    expect(s.phase).toBe('over');
    expect(chain.result(s)!.winners).toEqual([ids[1]]);
  });
});
