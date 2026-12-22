import { describe, expect, it } from 'vitest';
import { applyMove, seededRng, simulate, type PlayerInfo } from '@arcade/game-sdk';
import { chess, type ChessConfig, type ChessState } from '../src';
import { MDEF, legalMoves, newCore, simMove, type Core } from '../src/core';

const players: PlayerInfo[] = [
  { id: 'a', name: 'Alice', isBot: false },
  { id: 'b', name: 'Bob', isBot: false },
];
const base: ChessConfig = { modes: [], constraints: 2, reward: 'win', walled: true, missionPick: 'random', guess: true, bot: 'easy', teams: 'balanced', time: 'none' };

function perft(s: Core, d: number): number {
  if (!d) return 1;
  let n = 0;
  for (const m of legalMoves(s, s.turn)) {
    const t = simMove(s, m);
    t.turn = s.turn === 'w' ? 'b' : 'w';
    n += perft(t, d - 1);
  }
  return n;
}

describe('échecs classiques', () => {
  it('compte les coups depuis la position initiale (perft)', () => {
    expect([1, 2, 3].map((d) => perft(newCore(base), d))).toEqual([20, 400, 8902]);
  });

  it('refuse un coup hors tour et applique un coup légal', () => {
    let s = chess.setup(players, base, seededRng(1));
    const white = s.players.w[0]!.id;
    const black = s.players.b[0]!.id;
    expect(chess.validate(s, black, { t: 'move', fr: 1, fc: 4, tr: 3, tc: 4 })).toBe('Ce n’est pas ton tour.');
    const out = applyMove<ChessState>(chess, s, white, { t: 'move', fr: 6, fc: 4, tr: 4, tc: 4 }, seededRng(1));
    expect(out.ok).toBe(true);
    if (out.ok) s = out.state;
    expect(s.core.turn).toBe('b');
  });

  it('ne montre pas les secrets de l’adversaire', () => {
    const s = chess.setup(players, { ...base, modes: ['missions'] }, seededRng(3));
    const v = chess.view(s, s.players.w[0]!.id);
    expect(v.mine?.constraints.length).toBe(2);
    expect(v.reveal).toBeNull();
    expect(JSON.stringify(v)).not.toContain(s.core.secrets.b.mission!.text === s.core.secrets.w.mission!.text ? '§' : s.core.secrets.b.mission!.text);
  });
});

describe('équipes', () => {
  const many = (n: number): PlayerInfo[] => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `J${i}`, isBot: false }));
  it('répartit 2 contre 1, 4 contre 1 et 2 contre 2', () => {
    const s3 = chess.setup(many(3), base, seededRng(1));
    expect([s3.players.w.length, s3.players.b.length].sort()).toEqual([1, 2]);
    const s5 = chess.setup(many(5), { ...base, teams: 'solo' }, seededRng(2));
    expect([s5.players.w.length, s5.players.b.length].sort()).toEqual([1, 4]);
    const s4 = chess.setup(many(4), base, seededRng(3));
    expect([s4.players.w.length, s4.players.b.length]).toEqual([2, 2]);
  });
  it('les coéquipiers jouent chacun leur tour', () => {
    let s = chess.setup(many(4), base, seededRng(3));
    const [w1, w2] = s.players.w.map((p) => p.id);
    const [b1] = s.players.b.map((p) => p.id);
    expect(chess.expectedActors(s)).toEqual([w1]);
    expect(chess.validate(s, w2!, { t: 'move', fr: 6, fc: 4, tr: 4, tc: 4 })).toMatch(/équipe/);
    const go = (st: ChessState, by: string, mv: unknown) => {
      const out = applyMove<ChessState>(chess, st, by, mv, seededRng(1));
      if (!out.ok) throw new Error(out.error);
      return out.state;
    };
    s = go(s, w1!, { t: 'move', fr: 6, fc: 4, tr: 4, tc: 4 });
    s = go(s, b1!, { t: 'move', fr: 1, fc: 4, tr: 3, tc: 4 });
    expect(chess.expectedActors(s)).toEqual([w2]);
  });
  it('des parties en équipe entre bots se terminent', () => {
    for (let i = 0; i < 20; i++) simulate<ChessState>(chess, many(2 + (i % 5)), seededRng(i), { config: { ...base, teams: i % 2 ? 'solo' : 'balanced' }, maxSteps: 3000 });
  }, 60_000);
});

describe('pendules', () => {
  const play = (st: ChessState, by: string, mv: unknown, now: number) => {
    const out = applyMove<ChessState>(chess, st, by, mv, seededRng(1), now);
    if (!out.ok) throw new Error(out.error);
    return out.state;
  };
  it('temps total : débite le joueur, ajoute l’incrément, perd au temps', () => {
    let s = chess.setup(players, { ...base, time: 'blitz3' }, seededRng(1));
    const w = s.players.w[0]!.id,
      b = s.players.b[0]!.id;
    expect(chess.deadline!(s)).toBeNull(); // premier coup libre
    s = play(s, w, { t: 'move', fr: 6, fc: 4, tr: 4, tc: 4 }, 1_000);
    expect(chess.deadline!(s)).toBe(1_000 + 180_000);
    s = play(s, b, { t: 'move', fr: 1, fc: 4, tr: 3, tc: 4 }, 11_000);
    expect(s.clock.left[1]).toBe(180_000 - 10_000 + 2_000);
    const lost = chess.onDeadline!(s, seededRng(1), 999_999);
    expect(lost.core.over?.winner).toBe('b');
  });
  it('temps par coup : le délai repart à chaque coup', () => {
    let s = chess.setup(players, { ...base, time: 'move15' }, seededRng(1));
    const w = s.players.w[0]!.id,
      b = s.players.b[0]!.id;
    s = play(s, w, { t: 'move', fr: 6, fc: 4, tr: 4, tc: 4 }, 0);
    s = play(s, b, { t: 'move', fr: 1, fc: 4, tr: 3, tc: 4 }, 14_000);
    expect(chess.deadline!(s)).toBe(14_000 + 15_000);
  });
});

describe('missions', () => {
  it('les deux camps ont toujours des missions différentes', () => {
    for (let i = 0; i < 300; i++) {
      const s = chess.setup(players, { ...base, modes: ['missions'] }, seededRng(i));
      expect(s.core.secrets.w.mission!.key).not.toBe(s.core.secrets.b.mission!.key);
      expect(s.core.secrets.w.mission!.text).not.toContain('{sq}');
      expect(MDEF[s.core.secrets.w.mission!.key]!.tier).toBe(MDEF[s.core.secrets.b.mission!.key]!.tier);
    }
  });
});

describe('revanche', () => {
  it('échange les couleurs quand les camps sont les mêmes', () => {
    for (let i = 0; i < 20; i++) {
      const s = chess.setup(players, base, seededRng(i));
      const again = chess.setup(players, base, seededRng(i + 100), { previousSeating: chess.seating!(s) });
      expect(again.players.w[0]!.id).toBe(s.players.b[0]!.id);
      expect(again.players.b[0]!.id).toBe(s.players.w[0]!.id);
    }
  });
});

const step = (st: ChessState, by: string, mv: unknown) => {
  const out = applyMove<ChessState>(chess, st, by, mv, seededRng(1), 0);
  if (!out.ok) throw new Error(out.error);
  return out.state;
};
const mv = (a: string, b: string) => ({ t: 'move', fr: 8 - Number(a[1]), fc: a.charCodeAt(0) - 97, tr: 8 - Number(b[1]), tc: b.charCodeAt(0) - 97 });
/** Partie dont on impose les cartes et la position. */
const game = (modes: ChessConfig['modes'], extra: Partial<ChessConfig> = {}) => {
  const s = chess.setup(players, { ...base, modes, ...extra }, seededRng(4));
  return { s, w: s.players.w[0]!.id, b: s.players.b[0]!.id };
};

describe('choix et devinette de mission', () => {
  it('propose des missions différentes, de même niveau, puis lance la partie', () => {
    for (let i = 0; i < 100; i++) {
      let s = chess.setup(players, { ...base, modes: ['missions'], missionPick: 'choose', constraints: i % 6 }, seededRng(i));
      const [ow, ob] = [s.core.secrets.w.options!, s.core.secrets.b.options!];
      expect(s.phase).toBe('pick');
      expect(ow.length).toBe(ob.length);
      expect(ow.length).toBeGreaterThan(1);
      expect(new Set([...ow, ...ob].map((m) => m.key)).size).toBe(ow.length + ob.length);
      expect(new Set([...ow, ...ob].map((m) => MDEF[m.key]!.tier)).size).toBe(1);
      expect(JSON.stringify(chess.view(s, s.players.w[0]!.id))).not.toContain(ob[0]!.text);
      s = step(s, s.players.w[0]!.id, { t: 'mission', i: 1 });
      expect(s.phase).toBe('pick');
      s = step(s, s.players.b[0]!.id, { t: 'mission', i: 0 });
      expect(s.phase).toBe('play');
      expect(s.core.secrets.w.mission!.key).toBe(ow[1]!.key);
    }
  });
  it('deviner juste annule la mission, même après un retour en arrière ; se tromper dévoile la sienne', () => {
    const { s: s0, w, b } = game(['missions'], { constraints: 0 });
    const key = s0.core.secrets.b.mission!.key;
    let s = step(s0, w, { t: 'guess', key });
    expect(s.core.secrets.b.cancelled).toBe(true);
    expect(chess.validate(s, w, { t: 'guess', key })).toMatch(/déjà/);
    s = step(s, w, mv('e2', 'e4'));
    s = step(s, w, { t: 'undo-request' });
    s = step(s, b, { t: 'undo-accept' });
    expect(s.core.secrets.b.cancelled).toBe(true);

    const wrong = step(s0, w, { t: 'guess', key: s0.core.secrets.w.mission!.key });
    expect(chess.view(wrong, b).exposed).toBe(s0.core.secrets.w.mission!.text);
    expect(chess.view(wrong, w).exposed).toBeNull();
  });
});

describe('brouillard', () => {
  it('ne transmet que les pièces visibles', () => {
    const { s: s0, w, b } = game(['fog']);
    const count = (v: ReturnType<typeof chess.view>, c: string) => v.board.flat().filter((p) => p?.color === c).length;
    expect(count(chess.view(s0, w), 'b')).toBe(0);
    let s = step(s0, w, mv('e2', 'e4'));
    const v = chess.view(s, b);
    expect(count(v, 'w')).toBe(0);
    expect(v.history[0]!.t).toBe('?');
    expect(v.lastMove).toEqual({ from: undefined, to: undefined });
    s = step(s, b, mv('d7', 'd5'));
    expect(count(chess.view(s, w), 'b')).toBe(1);
    // Un spectateur (ou un second onglet) n'en voit pas plus que les joueurs réunis.
    expect(count(chess.view(s, null), 'b')).toBe(1);
  });
});

describe('cartes pouvoir', () => {
  const deal = (s: ChessState) => {
    const all = ['double', 'shield', 'freeze', 'teleport', 'revive'] as const;
    return { ...s, core: { ...s.core, cards: { w: [...all], b: [...all] } } };
  };
  it('double coup : même joueur deux fois, sans échec au premier, puis l’adversaire', () => {
    const { s: s0, w, b } = game(['cards']);
    expect(s0.core.cards.w).toEqual(s0.core.cards.b);
    expect(s0.core.cards.w.length).toBe(3);
    let s = step(deal(s0), w, { t: 'card', k: 'double' });
    expect(chess.validate(s, w, { t: 'card', k: 'shield', fr: 6, fc: 0 })).toMatch(/seule carte/);
    s = step(s, w, mv('e2', 'e4'));
    expect(chess.expectedActors(s)).toEqual([w]);
    s = step(s, w, mv('d2', 'd4'));
    expect(chess.expectedActors(s)).toEqual([b]);
    expect(s.core.history.map((h) => h.c)).toEqual(['w', 'w']);
  });
  it('bouclier et gel ne durent qu’un tour', () => {
    const { s: s0, w, b } = game(['cards']);
    let s = step(deal(s0), w, mv('e2', 'e4'));
    s = step(s, b, mv('d7', 'd5'));
    s = step(s, w, { t: 'card', k: 'shield', fr: 4, fc: 4 });
    s = step(s, w, mv('a2', 'a3'));
    expect(chess.validate(s, b, mv('d5', 'e4') as never)).toBe('Coup impossible.');
    s = step(s, b, { t: 'card', k: 'freeze', fr: 4, fc: 4 });
    s = step(s, b, mv('a7', 'a6'));
    expect(chess.validate(s, w, mv('e4', 'd5') as never)).toBe('Coup impossible.');
    s = step(s, w, mv('h2', 'h3'));
    expect(chess.validate(s, b, mv('d5', 'e4') as never)).toBeNull();
  });
  it('téléportation et résurrection remplacent le coup', () => {
    const { s: s0, w, b } = game(['cards']);
    let s = deal(s0);
    expect(chess.validate(s, w, { t: 'card', k: 'revive', tr: 5, tc: 0 })).toMatch(/Aucune/);
    s = step(s, w, { t: 'card', k: 'teleport', fr: 7, fc: 1, tr: 4, tc: 4 });
    expect(chess.expectedActors(s)).toEqual([b]);
    s = step(s, b, mv('d7', 'd5'));
    s = step(s, w, mv('a2', 'a3'));
    s = step(s, b, mv('d5', 'e4'));
    s = step(s, w, { t: 'card', k: 'revive', tr: 7, tc: 1 });
    expect(s.core.board[7][1].type).toBe('n');
    expect(s.core.taken.b.length).toBe(0);
  });
});

describe('bot', () => {
  it('niveaux moyen et difficile : prend une dame en l’air et trouve un mat en un coup', () => {
    for (const bot of ['normal', 'hard'] as const) {
      const { s: s0, w, b } = game([], { bot });
      let s = step(s0, w, mv('e2', 'e4'));
      s = step(s, b, mv('e7', 'e5'));
      s = step(s, w, mv('d1', 'h5'));
      s = step(s, b, mv('b8', 'c6'));
      s = step(s, w, mv('f1', 'c4'));
      s = step(s, b, mv('g8', 'f6'));
      expect(chess.bot!(chess.view(s, w), w, seededRng(1))).toMatchObject(mv('h5', 'f7'));
      let q = step(s0, w, mv('e2', 'e4'));
      q = step(q, b, mv('d7', 'd5'));
      q = step(q, w, mv('a2', 'a3'));
      q = step(q, b, mv('d8', 'd6'));
      q = step(q, w, mv('a3', 'a4'));
      q = step(q, b, mv('d6', 'a3'));
      expect(chess.bot!(chess.view(q, w), w, seededRng(1))).toMatchObject({ t: 'move', tr: 5, tc: 0 });
    }
  });
  it('le niveau difficile bat le facile, sans dépasser un temps raisonnable', () => {
    let wins = 0;
    let worst = 0;
    for (let g = 0; g < 4; g++) {
      const rng = seededRng(g + 50);
      let s = chess.setup(players, { ...base, bot: 'hard' }, rng);
      const strong = s.players[g % 2 ? 'w' : 'b'][0]!.id;
      for (let i = 0; i < 160 && s.phase !== 'over'; i++) {
        const by = chess.expectedActors(s)[0]!;
        const v = chess.view(s, by);
        const t = performance.now();
        const m = chess.bot!(by === strong ? v : { ...v, config: { ...v.config, bot: 'easy' } }, by, rng);
        if (by === strong) worst = Math.max(worst, performance.now() - t);
        s = step(s, by, m);
      }
      if (chess.result(s)?.winners[0] === strong) wins++;
    }
    expect(wins).toBeGreaterThanOrEqual(3);
    expect(worst).toBeLessThan(1500);
    console.log('victoires', wins, '/ 4, coup le plus long', Math.round(worst), 'ms');
  }, 60_000);
  it('tous les modes à la fois, niveau moyen : les parties se terminent', () => {
    for (let k = 0; k < 6; k++)
      simulate<ChessState>(chess, players, seededRng(k), {
        config: { ...base, bot: 'normal', missionPick: 'choose', reward: 'queen', modes: ['missions', 'vanish', 'imposter', 'swap', 'cards', ...(k % 2 ? (['fog'] as const) : [])] },
        maxSteps: 3000,
      });
  }, 60_000);
});

describe('freestyle', () => {
  it('tire une position de Chess960 valide et permet de roquer', () => {
    const cfg: ChessConfig = { ...base, modes: ['freestyle'] };
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const s = chess.setup(players, cfg, seededRng(i));
      const back = s.core.board[7].map((p: { type: string }) => p.type).join('');
      seen.add(back);
      expect(s.core.board[0].map((p: { type: string }) => p.type).join('')).toBe(back);
      const bs = [...back].flatMap((t, f) => (t === 'b' ? [f % 2] : []));
      expect(bs.sort()).toEqual([0, 1]);
      expect(back.replace(/[^rk]/g, '')).toBe('rkr');
    }
    expect(seen.size).toBeGreaterThan(100);
  });
  it('roque Freestyle : roi en g, tour en f', () => {
    const cfg: ChessConfig = { ...base, modes: ['freestyle'] };
    const s = chess.setup(players, cfg, seededRng(1));
    const core = s.core;
    // Vide la rangée arrière blanche sauf roi et tours.
    for (let c = 0; c < 8; c++) if (core.board[7][c] && !'kr'.includes(core.board[7][c].type)) core.board[7][c] = null;
    const moves = legalMoves(core, 'w').filter((m) => m.castle === 'K');
    expect(moves.length).toBe(1);
    const after = simMove(core, moves[0]!);
    expect(after.board[7][6].type).toBe('k');
    expect(after.board[7][5].type).toBe('r');
  });
});

describe('retour en arrière et revue', () => {
  const go = (s: ChessState, by: string, mv: unknown) => {
    const out = applyMove<ChessState>(chess, s, by, mv, seededRng(1));
    if (!out.ok) throw new Error(out.error);
    return out.state;
  };
  it('annule un coup seulement si l’adversaire accepte', () => {
    let s = chess.setup(players, base, seededRng(2));
    const w = s.players.w[0]!.id,
      b = s.players.b[0]!.id;
    s = go(s, w, { t: 'move', fr: 6, fc: 4, tr: 4, tc: 4 });
    s = go(s, w, { t: 'undo-request' });
    expect(chess.expectedActors(s)).toEqual([b]);
    expect(chess.validate(s, b, { t: 'move', fr: 1, fc: 4, tr: 3, tc: 4 })).toMatch(/demande/);
    const refused = go(s, b, { t: 'undo-decline' });
    expect(refused.core.history.length).toBe(1);
    s = go(s, b, { t: 'undo-accept' });
    expect(s.core.history.length).toBe(0);
    expect(s.core.turn).toBe('w');
    // Après la réponse adverse, annuler revient deux demi-coups en arrière.
    s = go(s, w, { t: 'move', fr: 6, fc: 4, tr: 4, tc: 4 });
    s = go(s, b, { t: 'move', fr: 1, fc: 4, tr: 3, tc: 4 });
    s = go(s, w, { t: 'undo-request' });
    s = go(s, b, { t: 'undo-accept' });
    expect(s.core.history.length).toBe(0);
    expect(s.core.turn).toBe('w');
  });
  it('donne toutes les positions en fin de partie', () => {
    let s = chess.setup(players, base, seededRng(5));
    const w = s.players.w[0]!.id;
    expect(chess.view(s, w).frames).toBeNull();
    s = go(s, w, { t: 'move', fr: 6, fc: 4, tr: 4, tc: 4 });
    s = go(s, w, { t: 'resign' });
    expect(chess.view(s, w).frames?.length).toBe(2);
  });
});
