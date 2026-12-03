import { describe, expect, it } from 'vitest';
import { applyMove, seededRng, type PlayerInfo } from '@arcade/game-sdk';
import { cancelled, echo, tooClose, type EchoState } from '../src';

const players = (n: number): PlayerInfo[] => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `J${i}`, isBot: false }));
function play(s: EchoState, by: string, move: unknown): EchoState {
  const out = applyMove(echo, s, by, move, seededRng(1), 1000);
  if (!out.ok) throw new Error(`${by} ${JSON.stringify(move)} : ${out.error}`);
  return out.state;
}
const ok = (s: EchoState, by: string, move: unknown) => applyMove(echo, s, by, move, seededRng(1), 1000).ok;
const g = (s: EchoState) => s.players[s.guesser]!.id;
const givers = (s: EchoState) => s.players.map((p) => p.id).filter((id) => id !== g(s));

describe('Écho', () => {
  it('les indices identiques s’annulent, accents et pluriels compris', () => {
    const out = cancelled({ a: 'Éléphant', b: 'elephants', c: 'trompe', d: 'savane' }, 'girafe');
    expect(out).toEqual({ a: 'double', b: 'double' });
    expect(tooClose('girafes', 'girafe')).toBe(true);
    expect(tooClose('girafon', 'girafe')).toBe(true);
    expect(tooClose('cou', 'girafe')).toBe(false);
  });

  it('le devineur ne voit ni le mot ni les indices annulés', () => {
    let s = echo.setup(players(4), { cards: 8 }, seededRng(2));
    expect(echo.view(s, g(s)).word).toBeNull();
    expect(echo.view(s, givers(s)[0]!).word).toBe(s.word);
    const [a, b, c] = givers(s);
    expect(ok(s, a!, { type: 'clue', text: 'deux mots' })).toBe(false);
    expect(ok(s, a!, { type: 'clue', text: s.word })).toBe(false);
    s = play(s, a!, { type: 'clue', text: 'zzzunique' });
    // Les autres ne voient pas encore l'indice de a.
    expect(echo.view(s, b!).clues.find((x) => x.by === a)!.text).toBeNull();
    s = play(s, b!, { type: 'clue', text: 'doublon' });
    s = play(s, c!, { type: 'clue', text: 'Doublons' });
    expect(s.phase).toBe('guess');
    const v = echo.view(s, g(s));
    expect(v.clues.filter((x) => x.text !== null).map((x) => x.text)).toEqual(['zzzunique']);
    expect(echo.view(s, a!).clues.filter((x) => x.out)).toHaveLength(2);
  });

  it('trouver, passer, se tromper', () => {
    let s = echo.setup(players(3), { cards: 8 }, seededRng(3));
    const clueAll = (st: EchoState) => givers(st).reduce((acc, id, i) => play(acc, id, { type: 'clue', text: `indice${i}x` }), st);
    s = clueAll(s);
    s = play(s, g(s), { type: 'guess', text: s.word.toUpperCase() });
    expect(s.score).toBe(1);
    s = play(s, g(s), { type: 'next' });
    s = clueAll(s);
    s = play(s, g(s), { type: 'pass' });
    expect(s.lost).toBe(1);
    s = play(s, g(s), { type: 'next' });
    const left = s.deck.length;
    s = clueAll(s);
    s = play(s, g(s), { type: 'guess', text: 'nimportequoi' });
    expect(s.lost).toBe(3);
    expect(s.deck.length).toBe(left - 1);
  });

  it('la partie se termine quand les cartes sont épuisées', () => {
    let s = echo.setup(players(3), { cards: 8 }, seededRng(4));
    let guard = 0;
    while (s.phase !== 'over' && guard++ < 50) {
      if (s.phase === 'clues') for (const [i, id] of givers(s).entries()) s = play(s, id, { type: 'clue', text: `w${i}abc` });
      else if (s.phase === 'guess') s = play(s, g(s), { type: 'guess', text: s.word });
      else s = play(s, g(s), { type: 'next' });
    }
    expect(echo.result(s)!.detail).toBe('8 cartes trouvées sur 8.');
  });
});
