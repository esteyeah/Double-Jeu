import { describe, expect, it } from 'vitest';
import { applyMove, seededRng, type PlayerInfo } from '@arcade/game-sdk';
import { CARD_COUNT, CUSTOM_CARDS, NEUTRE_CARDS, PHOTO_CARDS, QUESTIONS, bluff, isTruth, type FsState } from '../src';
import { CARD_TOTAL, NEUTRE_IDS, PERSO_IDS, cardInfo, cardSvg } from '../src/art';
import { CONTE_COUNT, CONTE_PLAN } from '../src/art/conte';

const players = (n: number): PlayerInfo[] => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `J${i}`, isBot: false }));
function play(s: FsState, by: string, move: unknown): FsState {
  const out = applyMove(bluff, s, by, move, seededRng(1), 1000);
  if (!out.ok) throw new Error(`${by} ${JSON.stringify(move)} : ${out.error}`);
  return out.state;
}
const ok = (s: FsState, by: string, move: unknown) => applyMove(bluff, s, by, move, seededRng(1), 1000).ok;
const teller = (s: FsState) => s.players[s.teller]!.id;

describe('Trompe-l’Œil', () => {
  it('banque de questions et cartes', () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(100);
    expect(new Set(QUESTIONS.map((q) => q.q)).size).toBe(QUESTIONS.length);
  });

  it('203 illustrations, toutes différentes, dans les cinq styles', () => {
    expect(CARD_TOTAL).toBe(CARD_COUNT);
    expect(CARD_COUNT).toBe(203);
    const count: Record<string, number> = {};
    const svgs = new Set<string>();
    for (let i = 0; i < CARD_COUNT; i++) {
      const { style } = cardInfo(i);
      count[style] = (count[style] ?? 0) + 1;
      const svg = cardSvg(i);
      expect(svg.length).toBeGreaterThan(2000);
      expect(svg).not.toMatch(/NaN|undefined/);
      // les identifiants internes sont propres à la carte (plusieurs cartes cohabitent dans la page)
      for (const m of svg.matchAll(/id="([^"]+)"/g)) expect(m[1]!.startsWith(`t${i}-`)).toBe(true);
      svgs.add(svg.replace(new RegExp(`t${i}-`, 'g'), ''));
    }
    expect(count).toEqual({ conte: 89, abstrait: 32, collage: 30, papier: 8, illustration: 44 });
    // dans le style conte, chaque sujet généré n'apparaît qu'une seule fois
    expect(new Set(Array.from({ length: CONTE_COUNT }, (_, i) => CONTE_PLAN[i]!.hero)).size).toBe(CONTE_COUNT);
    expect(svgs.size).toBe(CARD_COUNT);
  });

  it('Photos perso : petit paquet, main réduite, le paquet tourne', () => {
    for (const style of CUSTOM_CARDS.map((c) => cardInfo(c).style)) expect(style).toBe('illustration');
    expect(PHOTO_CARDS).toEqual(PERSO_IDS);
    for (const n of [3, 4, 8]) {
      let s = bluff.setup(players(n), { mode: 'perso', turns: 2, questions: 5 }, seededRng(10 + n));
      const allowed = PHOTO_CARDS;
      const all = [...s.deck, ...Object.values(s.hands).flat()];
      expect(new Set(all).size).toBe(all.length);
      for (const c of all) expect(allowed).toContain(c);
      if (n === 3) expect(s.hand).toBe(6);
      if (n === 8) expect(s.hand).toBe(6);
      // trois tours complets : les mains se remplissent toujours, sans doublon sur la table
      for (let t = 0; t < 3; t++) {
        const tt = teller(s);
        s = play(s, tt, { type: 'tell', card: s.hands[tt]![0]!, clue: 'souvenir' });
        const others = s.players.map((p) => p.id).filter((id) => id !== tt);
        for (const id of others) s = play(s, id, { type: 'pick', card: s.hands[id]![0]! });
        expect(new Set(s.entries.map((e) => e.card)).size).toBe(n);
        const truth = s.entries.find((e) => e.truth)!.id;
        for (const id of others) s = play(s, id, { type: 'vote', entry: s.entries.find((e) => !e.owners.includes(id))!.id });
        s = play(s, tt, { type: 'next' });
        expect(Object.values(s.hands).every((h) => h.length === s.hand)).toBe(true);
        void truth;
      }
    }
  });

  it('Images (sans perso) : pas de cartes tirées des photos de la bande', () => {
    expect(NEUTRE_CARDS).toEqual(NEUTRE_IDS);
    const s = bluff.setup(players(5), { mode: 'neutre', turns: 1, questions: 5 }, seededRng(7));
    const all = [...s.deck, ...Object.values(s.hands).flat()];
    expect(all.length).toBe(NEUTRE_CARDS.length);
    for (const c of all) expect(NEUTRE_CARDS).toContain(c);
    expect(all).toContain(PHOTO_CARDS[0]);
  });

  it('isTruth reconnaît la vraie réponse sous d’autres formes', () => {
    expect(isTruth('Koala', 'le koala')).toBe(true);
    expect(isTruth('un koala', 'le koala')).toBe(true);
    expect(isTruth('le paresseux', 'le koala')).toBe(false);
  });

  it('Images : un tour complet, points du conteur et des leurres', () => {
    let s = bluff.setup(players(4), { mode: 'images', turns: 1, questions: 5 }, seededRng(3));
    const t = teller(s);
    const others = s.players.map((p) => p.id).filter((id) => id !== t);
    expect(bluff.view(s, others[0]!).hand).toHaveLength(6);
    expect(ok(s, others[0]!, { type: 'tell', card: s.hands[others[0]!]![0], clue: 'x' })).toBe(false);
    s = play(s, t, { type: 'tell', card: s.hands[t]![0]!, clue: 'Un rêve étrange' });
    expect(bluff.view(s, others[0]!).clue).toBe('Un rêve étrange');
    for (const id of others) s = play(s, id, { type: 'pick', card: s.hands[id]![0]! });
    expect(s.phase).toBe('vote');
    expect(bluff.view(s, others[0]!).entries[0]!.owners).toBeUndefined();
    const truth = s.entries.find((e) => e.truth)!.id;
    const ofP2 = s.entries.find((e) => e.owners.includes(others[2]!))!.id;
    const mine = s.entries.find((e) => e.owners.includes(others[0]!))!.id;
    expect(ok(s, others[0]!, { type: 'vote', entry: mine })).toBe(false);
    expect(ok(s, t, { type: 'vote', entry: truth })).toBe(false);
    s = play(s, others[0]!, { type: 'vote', entry: truth });
    s = play(s, others[1]!, { type: 'vote', entry: ofP2 });
    s = play(s, others[2]!, { type: 'vote', entry: truth });
    expect(s.phase).toBe('reveal');
    expect(s.scores[t]).toBe(3);
    expect(s.scores[others[0]!]).toBe(3);
    expect(s.scores[others[1]!]).toBe(0);
    expect(s.scores[others[2]!]).toBe(4);
    s = play(s, t, { type: 'next' });
    expect(Object.values(s.hands).every((h) => h.length === 6)).toBe(true);
    expect(teller(s)).not.toBe(t);
  });

  it('Images : tout le monde trouve → conteur 0, autres 2', () => {
    let s = bluff.setup(players(3), { mode: 'images', turns: 1, questions: 5 }, seededRng(4));
    const t = teller(s);
    s = play(s, t, { type: 'tell', card: s.hands[t]![2]!, clue: 'évident' });
    const others = s.players.map((p) => p.id).filter((id) => id !== t);
    for (const id of others) s = play(s, id, { type: 'pick', card: s.hands[id]![0]! });
    const truth = s.entries.find((e) => e.truth)!.id;
    for (const id of others) s = play(s, id, { type: 'vote', entry: truth });
    expect(s.scores[t]).toBe(0);
    for (const id of others) expect(s.scores[id]).toBe(2);
  });

  it('Questions : mensonges fusionnés, vraie réponse refusée, points', () => {
    let s = bluff.setup(players(4), { mode: 'questions', turns: 1, questions: 5 }, seededRng(5));
    const a = QUESTIONS[s.q]!.a;
    expect(bluff.view(s, null).question).toBe(QUESTIONS[s.q]!.q);
    expect(bluff.view(s, 'p0').answer).toBeNull();
    expect(ok(s, 'p0', { type: 'write', text: a.toUpperCase() })).toBe(false);
    s = play(s, 'p0', { type: 'write', text: 'zzz mensonge' });
    s = play(s, 'p1', { type: 'write', text: 'ZZZ mensonge' });
    s = play(s, 'p2', { type: 'write', text: 'autre bobard' });
    s = play(s, 'p3', { type: 'write', text: 'troisième bobard' });
    expect(s.entries).toHaveLength(4);
    const truth = s.entries.find((e) => e.truth)!.id;
    const shared = s.entries.find((e) => e.owners.length === 2)!.id;
    s = play(s, 'p0', { type: 'vote', entry: truth });
    s = play(s, 'p2', { type: 'vote', entry: shared });
    s = play(s, 'p3', { type: 'vote', entry: shared });
    s = play(s, 'p1', { type: 'vote', entry: truth });
    expect(s.scores).toEqual({ p0: 4, p1: 4, p2: 0, p3: 0 });
    for (let i = 0; i < 4; i++) {
      s = play(s, 'p0', { type: 'next' });
      for (const p of ['p0', 'p1', 'p2', 'p3']) s = play(s, p, { type: 'write', text: `faux ${p} ${i} qqq` });
      for (const p of ['p0', 'p1', 'p2', 'p3']) s = play(s, p, { type: 'vote', entry: s.entries.find((e) => !e.owners.includes(p))!.id });
    }
    s = play(s, 'p0', { type: 'next' });
    expect(s.phase).toBe('over');
    expect(bluff.result(s)).not.toBeNull();
  });
});
