import { describe, expect, it } from 'vitest';
import { applyMove, applyDeadline, seededRng, type PlayerInfo } from '@arcade/game-sdk';
import { PROMPTS, doodle, type DoodleState } from '../src';

const players = (n: number): PlayerInfo[] => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `J${i}`, isBot: false }));
function play(s: DoodleState, by: string, move: unknown, now = 1000): DoodleState {
  const out = applyMove(doodle, s, by, move, seededRng(1), now);
  if (!out.ok) throw new Error(`${by} ${JSON.stringify(move)} : ${out.error}`);
  return out.state;
}
const ok = (s: DoodleState, by: string, move: unknown) => applyMove(doodle, s, by, move, seededRng(1), 1000).ok;
const drawer = (s: DoodleState) => s.players[s.order[s.turn]!]!.id;
const others = (s: DoodleState) => s.players.map((p) => p.id).filter((id) => id !== drawer(s));
const STROKE = { c: 0, w: 1, p: [10, 10, 500, 500] };

describe('Dessine-moi l’Absurde', () => {
  it('assez de sujets, sans doublon', () => {
    expect(PROMPTS.length).toBeGreaterThanOrEqual(120);
    expect(new Set(PROMPTS).size).toBe(PROMPTS.length);
  });

  it('un tour complet : choix, dessin en direct, leurres, votes, points', () => {
    let s = doodle.setup(players(4), { rounds: 1, seconds: 0 }, seededRng(2));
    const d = drawer(s);
    const [a, b, c] = others(s);
    expect(doodle.view(s, a!).choices).toBeNull();
    expect(doodle.view(s, d).choices).toHaveLength(2);
    s = play(s, d, { type: 'pick', index: 1 });
    const prompt = s.prompt;
    expect(doodle.view(s, a!).prompt).toBeNull();
    s = play(s, d, { type: 'stroke', stroke: STROKE });
    expect(doodle.view(s, a!).strokes).toHaveLength(1); // en direct
    expect(doodle.view(s, null).strokes).toHaveLength(0); // écran partagé : rien
    expect(ok(s, a!, { type: 'stroke', stroke: STROKE })).toBe(false);
    s = play(s, d, { type: 'done' });
    expect(ok(s, a!, { type: 'fake', text: prompt.toUpperCase() })).toBe(false);
    s = play(s, a!, { type: 'fake', text: 'un chien qui chante' });
    s = play(s, b!, { type: 'fake', text: 'Un chien qui chante' }); // même leurre : fusionné
    s = play(s, c!, { type: 'fake', text: 'une poule en kayak' });
    expect(s.phase).toBe('vote');
    expect(s.options).toHaveLength(3);
    const real = s.options.findIndex((o) => o.real);
    const dog = s.options.findIndex((o) => o.text.toLowerCase() === 'un chien qui chante');
    const hen = s.options.findIndex((o) => o.text === 'une poule en kayak');
    expect(ok(s, a!, { type: 'vote', option: dog })).toBe(false);
    s = play(s, a!, { type: 'vote', option: real });
    s = play(s, b!, { type: 'vote', option: hen });
    s = play(s, c!, { type: 'vote', option: dog });
    expect(s.phase).toBe('reveal');
    const sc = (id: string) => s.players.find((p) => p.id === id)!.score;
    expect(sc(a!)).toBe(3); // +2 bonne réponse, +1 vote de c sur son leurre
    expect(sc(b!)).toBe(1);
    expect(sc(c!)).toBe(1);
    expect(sc(d)).toBe(1);
    s = play(s, d, { type: 'next' });
    expect(drawer(s)).not.toBe(d);
  });

  it('le temps de dessin écoulé passe aux leurres', () => {
    let s = doodle.setup(players(3), { rounds: 1, seconds: 60 }, seededRng(3));
    s = play(s, drawer(s), { type: 'pick', index: 0 }, 1000);
    expect(s.deadline).toBe(61_000);
    expect(applyDeadline(doodle, s, seededRng(1), 30_000)).toBeNull();
    expect(applyDeadline(doodle, s, seededRng(1), 61_000)!.phase).toBe('fake');
  });

  it('la partie se termine quand chacun a dessiné', () => {
    let s = doodle.setup(players(3), { rounds: 2, seconds: 0 }, seededRng(4));
    let guard = 0;
    while (s.phase !== 'over' && guard++ < 100) {
      const d = drawer(s);
      if (s.phase === 'pick') s = play(s, d, { type: 'pick', index: 0 });
      else if (s.phase === 'draw') s = play(s, d, { type: 'done' });
      else if (s.phase === 'fake') for (const [i, id] of others(s).entries()) s = play(s, id, { type: 'fake', text: `leurre ${i}` });
      else if (s.phase === 'vote') for (const id of others(s)) s = play(s, id, { type: 'vote', option: s.options.findIndex((o) => o.real) });
      else s = play(s, d, { type: 'next' });
    }
    expect(s.phase).toBe('over');
    expect(s.order).toHaveLength(6);
    expect(doodle.result(s)!.winners.length).toBe(3);
  });
});
