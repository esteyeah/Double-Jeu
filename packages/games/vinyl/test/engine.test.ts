import { describe, expect, it } from 'vitest';
import { applyMove, seededRng, type PlayerInfo } from '@arcade/game-sdk';
import { SONGS, THEMES, fits, songById, songsFor, vinyl, vinylBot, type VinylConfig, type VinylState } from '../src';

const players = (n: number): PlayerInfo[] => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `J${i}`, isBot: false }));
const CFG: VinylConfig = { themes: ['fr', 'intl'], target: 5, clue: 'audio', tokens: 2 };

function play(s: VinylState, by: string, move: unknown): VinylState {
  const out = applyMove(vinyl, s, by, move, seededRng(3), 1000);
  if (!out.ok) throw new Error(`${by} ${JSON.stringify(move)} : ${out.error}`);
  return out.state;
}
const ok = (s: VinylState, by: string, move: unknown) => applyMove(vinyl, s, by, move, seededRng(3), 1000).ok;
const act = (s: VinylState) => s.players[s.turn]!;
const year = (id: string) => songById(id)!.year;
/** Un emplacement juste et un faux pour le titre en jeu (sur la frise du joueur actif). */
function slots(s: VinylState) {
  const line = act(s).line;
  const y = year(s.current!.song);
  const all = Array.from({ length: line.length + 1 }, (_, i) => i);
  return { good: all.find((i) => fits(line, i, y))!, bad: all.find((i) => !fits(line, i, y)) };
}

describe('catalogue', () => {
  it('chaque thème a assez de titres, sans identifiant en double', () => {
    for (const t of THEMES) expect(songsFor([t]).length).toBeGreaterThanOrEqual(40);
    expect(new Set(SONGS.map((s) => s.id)).size).toBe(SONGS.length);
    for (const s of SONGS) expect(s.year).toBeGreaterThan(1940);
  });
  it('un titre présent dans deux thèmes n’apparaît qu’une fois', () => {
    const s = SONGS.filter((x) => x.title === 'Bohemian Rhapsody');
    expect(s).toHaveLength(1);
    expect(s[0]!.themes.sort()).toEqual(['intl', 'rock']);
  });
});

describe('Platine', () => {
  it('chacun démarre avec une carte, et le premier joueur doit placer', () => {
    const s = vinyl.setup(players(3), CFG, seededRng(1));
    expect(s.players.every((p) => p.line.length === 1 && p.tokens === 2)).toBe(true);
    expect(s.phase).toBe('place');
    expect(vinyl.expectedActors(s)).toEqual([act(s).id]);
    // L'année reste cachée tant qu'on n'a pas révélé.
    const v = vinyl.view(s, null);
    expect(JSON.stringify(v.current)).not.toContain(String(year(s.current!.song)) + ',');
    expect(v.current!.title).toBeUndefined();
  });

  it('une carte bien placée rejoint la frise ; une année exacte rapporte un jeton', () => {
    let s = vinyl.setup(players(3), { ...CFG, tokens: 0 }, seededRng(2));
    const me = act(s).id;
    const y = year(s.current!.song);
    s = play(s, me, { type: 'place', slot: slots(s).good, year: y });
    expect(s.phase).toBe('reveal');
    expect(s.last!.placedOk).toBe(true);
    expect(s.last!.exact).toBe(true);
    const p = s.players.find((x) => x.id === me)!;
    expect(p.line).toHaveLength(2);
    expect(p.tokens).toBe(1);
    expect(year(p.line[0]!)).toBeLessThanOrEqual(year(p.line[1]!));
    s = play(s, me, { type: 'next' });
    expect(act(s).id).not.toBe(me);
    expect(s.phase).toBe('place');
  });

  it('mal placée et contestée au bon endroit : le contestataire la remporte', () => {
    // Cherche une partie où le joueur actif peut se tromper (frise d'une carte : toujours un faux emplacement).
    let s = vinyl.setup(players(3), CFG, seededRng(5));
    const me = act(s).id;
    const { good, bad } = slots(s);
    expect(bad).toBeDefined();
    s = play(s, me, { type: 'place', slot: bad!, year: null });
    expect(s.phase).toBe('challenge');
    const others = vinyl.expectedActors(s);
    expect(others).toHaveLength(2);
    expect(ok(s, others[0]!, { type: 'challenge', slot: bad! })).toBe(false); // déjà pris
    s = play(s, others[0]!, { type: 'challenge', slot: good });
    // Frise d'une carte : deux emplacements seulement, tous pris, la révélation est immédiate.
    if (s.phase === 'challenge') s = play(s, others[1]!, { type: 'pass' });
    expect(s.phase).toBe('reveal');
    expect(s.last!.placedOk).toBe(false);
    expect(s.last!.winner).toBe(others[0]);
    const thief = s.players.find((p) => p.id === others[0])!;
    expect(thief.line).toHaveLength(2);
    expect(thief.tokens).toBe(1);
    expect(s.players.find((p) => p.id === me)!.line).toHaveLength(1);
  });

  it('changer de titre coûte un jeton', () => {
    let s = vinyl.setup(players(2), CFG, seededRng(6));
    const before = s.current!.song;
    s = play(s, act(s).id, { type: 'swap' });
    expect(s.current!.song).not.toBe(before);
    expect(act(s).tokens).toBe(1);
    s = play(s, act(s).id, { type: 'swap' });
    expect(ok(s, act(s).id, { type: 'swap' })).toBe(false);
  });

  it('le premier à atteindre l’objectif gagne', () => {
    let s = vinyl.setup(players(2), { ...CFG, tokens: 0, target: 5 }, seededRng(7));
    let guard = 0;
    while (s.phase !== 'over' && guard++ < 200) {
      const me = act(s).id;
      if (s.phase === 'reveal') s = play(s, me, { type: 'next' });
      else s = play(s, me, { type: 'place', slot: slots(s).good, year: null });
    }
    expect(s.phase).toBe('over');
    const r = vinyl.result(s)!;
    expect(r.winners).toHaveLength(1);
    expect(s.players.find((p) => p.id === r.winners[0])!.line.length).toBe(5);
  });

  it('mode « titre affiché » : le titre est visible, pas l’année', () => {
    const s = vinyl.setup(players(2), { ...CFG, clue: 'title' }, seededRng(8));
    const v = vinyl.view(s, null);
    expect(v.current!.title).toBe(songById(s.current!.song)!.title);
  });

  it('une partie entière entre bots se termine', () => {
    let s = vinyl.setup(players(4), { ...CFG, target: 8 }, seededRng(9));
    const rng = seededRng(10);
    let guard = 0;
    while (s.phase !== 'over' && guard++ < 2000) {
      const who = vinyl.expectedActors(s)[0]!;
      const move = vinylBot(vinyl.view(s, who), who, rng)!;
      s = play(s, who, move);
    }
    expect(s.phase).toBe('over');
    expect(vinyl.result(s)!.winners.length).toBeGreaterThan(0);
  });
});
