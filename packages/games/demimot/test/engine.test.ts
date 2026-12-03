import { describe, expect, it } from 'vitest';
import { applyMove, applyDeadline, seededRng, type PlayerInfo } from '@arcade/game-sdk';
import { BIG, SMALL, demimot, forbidden, type DmState } from '../src';

const players = (n: number): PlayerInfo[] => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `J${i}`, isBot: false }));
const CFG = { play: 'oral', deck: 'mots', perso: false, target: 10, grace: 10, limit: 90 } as const;
function play(s: DmState, by: string, move: unknown, now = 1000): DmState {
  const out = applyMove(demimot, s, by, move, seededRng(1), now);
  if (!out.ok) throw new Error(`${by} ${JSON.stringify(move)} : ${out.error}`);
  return out.state;
}
const ok = (s: DmState, by: string, move: unknown) => applyMove(demimot, s, by, move, seededRng(1), 1000).ok;
const giver = (s: DmState, t: 0 | 1) => s.teams[t].members[s.teams[t].giver]!;
const guesser = (s: DmState, t: 0 | 1) => s.teams[t].members.find((_, i) => i !== s.teams[t].giver)!;
const start = (s: DmState) => play(play(s, giver(s, 0), { type: 'ready' }), giver(s, 1), { type: 'ready' }, 1000);

describe('À Demi-Mot', () => {
  it('équipes alternées, mot visible des seuls donneurs', () => {
    const s = demimot.setup(players(5), CFG, seededRng(2));
    expect(s.teams[0].members).toEqual(['p0', 'p2', 'p4']);
    expect(s.teams[1].members).toEqual(['p1', 'p3']);
    expect(s.phase).toBe('peek');
    expect(demimot.view(s, giver(s, 0)).word).toBe(s.card.w);
    expect(demimot.view(s, giver(s, 1)).word).toBe(s.card.w);
    expect(demimot.view(s, guesser(s, 0)).word).toBeNull();
    expect(demimot.view(s, null).word).toBeNull();
    expect(demimot.hotseat!.needsPrivacy(s)).toBe(true);
  });

  it('trouvé seul : gros points après le délai de grâce', () => {
    let s = start(demimot.setup(players(4), CFG, seededRng(3)));
    expect(s.phase).toBe('race');
    s = play(s, giver(s, 0), { type: 'mark', team: 0, ok: true }, 5000);
    expect(s.graceUntil).toBe(15000);
    expect(applyDeadline(demimot, s, seededRng(1), 9000)).toBeNull();
    s = applyDeadline(demimot, s, seededRng(1), 15001)!;
    expect(s.phase).toBe('reveal');
    expect(s.teams[0].score).toBe(BIG);
    expect(s.teams[1].score).toBe(0);
  });

  it('rattrapé pendant le délai : petits points pour le premier', () => {
    let s = start(demimot.setup(players(4), CFG, seededRng(4)));
    s = play(s, giver(s, 1), { type: 'mark', team: 1, ok: true }, 2000);
    s = play(s, giver(s, 0), { type: 'mark', team: 0, ok: true }, 3000);
    expect(s.phase).toBe('reveal');
    expect(s.teams[1].score).toBe(SMALL);
    expect(s.teams[0].score).toBe(0);
  });

  it('3 essais maximum, puis l’autre équipe marque seule', () => {
    let s = start(demimot.setup(players(4), CFG, seededRng(5)));
    for (let i = 0; i < 3; i++) s = play(s, giver(s, 1), { type: 'mark', team: 0, ok: false });
    expect(ok(s, giver(s, 0), { type: 'mark', team: 0, ok: true })).toBe(false);
    s = play(s, giver(s, 1), { type: 'mark', team: 1, ok: true });
    expect(s.phase).toBe('reveal');
    expect(s.teams[1].score).toBe(BIG);
  });

  it('par écrit : indices filtrés, réponses vérifiées, essais comptés', () => {
    let s = start(demimot.setup(players(4), { ...CFG, play: 'ecrit' }, seededRng(6)));
    const w = s.card.w;
    expect(ok(s, giver(s, 0), { type: 'clue', text: w })).toBe(false);
    s = play(s, giver(s, 0), { type: 'clue', text: 'zzzindice' });
    expect(demimot.view(s, guesser(s, 0)).teams[0].clues).toEqual(['zzzindice']);
    expect(demimot.view(s, guesser(s, 1)).teams[0].clues).toBeNull();
    expect(ok(s, giver(s, 0), { type: 'guess', text: w })).toBe(false);
    s = play(s, guesser(s, 1), { type: 'guess', text: 'pas ça' });
    expect(s.teams[1].tries).toBe(1);
    s = play(s, guesser(s, 1), { type: 'guess', text: w.toUpperCase() }, 4000);
    expect(s.order).toEqual([1]);
  });

  it('expressions : les mots-clés sont interdits comme indice', () => {
    expect(forbidden('lapin', 'poser un lapin')).toBe(true);
    expect(forbidden('rendez-vous', 'poser un lapin')).toBe(false);
  });

  it('mots perso : ajoutés à la pioche, jamais devinés par leur auteur', () => {
    let s = demimot.setup(players(4), { ...CFG, perso: true }, seededRng(7));
    expect(s.phase).toBe('words');
    s = play(s, 'p0', { type: 'words', words: ['ornithorynque'] });
    s = play(s, 'p1', { type: 'words', words: [] });
    s = play(s, 'p2', { type: 'words', words: ['tartiflette'] });
    s = play(s, 'p3', { type: 'words', words: ['kangourou'] });
    expect(s.phase).toBe('peek');
    const guessers = [guesser(s, 0), guesser(s, 1)];
    expect(['ornithorynque', 'tartiflette', 'kangourou']).toContain(s.card.w);
    expect(guessers).not.toContain(s.card.by);
  });

  it('une partie complète se termine', () => {
    let s = demimot.setup(players(6), CFG, seededRng(8));
    for (let r = 0; r < 40 && s.phase !== 'over'; r++) {
      s = start(s);
      s = play(s, giver(s, r % 2 as 0 | 1), { type: 'mark', team: (r % 2) as 0 | 1, ok: true }, 2000);
      s = applyDeadline(demimot, s, seededRng(1), 99999)!;
      if (s.phase === 'reveal') s = play(s, 'p0', { type: 'next' });
    }
    expect(s.phase).toBe('over');
    expect(demimot.result(s)?.winners.length).toBe(3);
  });
});
