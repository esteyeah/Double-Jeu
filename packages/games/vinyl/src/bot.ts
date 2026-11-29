import type { PlayerId, Rng } from '@arcade/game-sdk';
import { songById } from './songs';
import type { Card, VinylMove, VinylView } from './shared';

/**
 * Le bot a une « culture musicale » imparfaite : il reconnaît le titre une fois sur deux
 * environ et situe alors son année à quelques ans près ; sinon il tente sa chance.
 */
function estimate(clip: string, rng: Rng): { year: number; sure: boolean } {
  const real = songById(clip)?.year ?? 1990;
  if (rng.int(100) < 55) return { year: real + rng.int(5) - 2, sure: true };
  return { year: 1960 + rng.int(64), sure: false };
}

const slotFor = (line: Card[], year: number) => {
  const i = line.findIndex((c) => c.year > year);
  return i < 0 ? line.length : i;
};

export function vinylBot(view: VinylView, me: PlayerId, rng: Rng): VinylMove | null {
  const cur = view.current;
  if (view.phase === 'reveal') return view.active === me ? { type: 'next' } : null;
  if (!cur) return null;
  const self = view.players.find((p) => p.id === me);
  if (!self) return null;

  if (view.phase === 'place' && view.active === me) {
    const { year, sure } = estimate(cur.clip, rng);
    return { type: 'place', slot: slotFor(self.line, year), year: sure ? year : null };
  }
  if (view.phase === 'challenge' && cur.waiting.includes(me)) {
    const target = view.players.find((p) => p.id === view.active)!;
    const { year, sure } = estimate(cur.clip, rng);
    const slot = slotFor(target.line, year);
    const free = slot !== cur.slot && !cur.challenges.some((c) => c.slot === slot);
    if (sure && free && self.tokens > 0 && rng.int(100) < 60) return { type: 'challenge', slot };
    return { type: 'pass' };
  }
  return null;
}
