import type { PlayerId, Rng } from '@arcade/game-sdk';
import type { TrapsMove, TrapsView } from './shared';

/** Bot prudent : bluffe un peu avec son piège, mise surtout sur sa propre pile quand elle est sûre. */
export function trapsBot(view: TrapsView, me: PlayerId, rng: Rng): TrapsMove | null {
  const mine = view.me;
  const self = view.players.find((p) => p.id === me);
  if (!mine || !self?.alive) return null;
  const hasTrap = mine.hand.includes('trap');
  const hasGold = mine.hand.includes('gold');
  const pick = (trapChance: number) => (hasTrap && (!hasGold || rng.int(100) < trapChance) ? 'trap' : 'gold');
  const safe = !mine.stack.includes('trap');

  if (view.phase === 'place') return view.ready.includes(me) ? null : { type: 'place', disc: pick(30) };
  if (view.current !== me) return null;

  if (view.phase === 'turn') {
    if (mine.hand.length && rng.int(100) < 55) return { type: 'add', disc: pick(25) };
    const n = Math.min(view.totalPlaced, safe ? mine.stack.length + rng.int(2) : 1);
    return { type: 'bid', n: Math.max(1, n) };
  }
  if (view.phase === 'bid') {
    const want = (view.bid?.n ?? 0) + 1;
    const comfort = safe ? mine.stack.length + 1 + rng.int(2) : 0;
    if (want <= view.totalPlaced && want <= comfort) return { type: 'bid', n: want };
    return { type: 'pass' };
  }
  if (view.phase === 'reveal') {
    const targets = view.players.filter((p) => p.id !== me && p.opened.length < p.stack);
    // Préfère les piles hautes : on y pose plus souvent de l'or.
    targets.sort((a, b) => b.stack - a.stack);
    const t = targets[rng.int(Math.min(2, targets.length))] ?? targets[0];
    return t ? { type: 'flip', player: t.id } : null;
  }
  if (view.phase === 'result') return { type: 'next' };
  return null;
}
