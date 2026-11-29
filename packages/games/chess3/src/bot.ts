import type { PlayerId, Rng } from '@arcade/game-sdk';
import type { Y3Move, Y3View } from './shared';

const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 50 } as const;

/** Bot simple : prend la pièce la plus chère quand il peut, sinon joue au hasard. */
export function chess3Bot(view: Y3View, _me: PlayerId, rng: Rng): Y3Move | null {
  if (view.me === null || view.over || view.turn !== view.me || !view.legal?.length) return null;
  let best = 0;
  let picks = view.legal;
  for (const m of view.legal) {
    const t = view.board[m.to];
    const v = t ? VAL[t.type] : 0;
    if (v > best) {
      best = v;
      picks = [m];
    } else if (v === best && v > 0) picks.push(m);
  }
  const m = best > 0 && rng.int(4) > 0 ? rng.pick(picks) : rng.pick(view.legal);
  return { t: 'move', from: m.from, to: m.to, ...(m.needPromo ? { promo: 'q' as const } : {}) };
}
