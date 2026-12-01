/**
 * Pendules partagées par les jeux d'échecs. Deux familles :
 * - temps total par joueur (avec ou sans incrément), comme d'habitude ;
 * - temps par coup : chaque coup doit être joué avant la fin du délai, qui repart à zéro au coup suivant.
 * Le premier coup de la partie n'est pas chronométré. Le moteur reste pur : l'heure vient du runtime.
 */
import { z } from 'zod';

export const TIME_CONTROLS = {
  none: { label: 'Sans pendule' },
  bullet: { label: 'Bullet 1 min', base: 60_000 },
  blitz3: { label: 'Blitz 3 + 2', base: 180_000, inc: 2_000, hint: '3 minutes, +2 s par coup joué.' },
  blitz5: { label: 'Blitz 5 min', base: 300_000 },
  rapid: { label: 'Rapide 10 min', base: 600_000 },
  normal: { label: 'Normal 30 min', base: 1_800_000 },
  move15: { label: '15 s par coup', perMove: 15_000, hint: 'Chaque coup doit être joué en 15 secondes, sinon c’est perdu.' },
  move30: { label: '30 s par coup', perMove: 30_000, hint: 'Chaque coup doit être joué en 30 secondes, sinon c’est perdu.' },
  move60: { label: '1 min par coup', perMove: 60_000, hint: 'Chaque coup doit être joué en 1 minute, sinon c’est perdu.' },
} as const satisfies Record<string, { label: string; base?: number; inc?: number; perMove?: number; hint?: string }>;

export type TimeControl = keyof typeof TIME_CONTROLS;
export const timeSchema = z.enum(Object.keys(TIME_CONTROLS) as [TimeControl, ...TimeControl[]]);

export interface Clock {
  tc: TimeControl;
  /** Temps restant de chaque joueur (temps total), en ms. */
  left: number[];
  /** Début du tour en cours (ms), ou null quand la pendule est arrêtée. */
  turnStart: number | null;
}

const spec = (tc: TimeControl) => TIME_CONTROLS[tc] as { base?: number; inc?: number; perMove?: number };

export const timeSetting = {
  key: 'time',
  label: 'Pendule',
  choices: (Object.keys(TIME_CONTROLS) as TimeControl[]).map((k) => ({
    value: k,
    label: TIME_CONTROLS[k].label,
    ...('hint' in TIME_CONTROLS[k] ? { hint: (TIME_CONTROLS[k] as { hint: string }).hint } : {}),
  })),
};

export function newClock(tc: TimeControl, seats: number): Clock {
  return { tc, left: Array(seats).fill(spec(tc).base ?? 0), turnStart: null };
}

/**
 * Un tour se termine : le joueur `seat` est débité du temps passé (temps total), reçoit son incrément,
 * et la pendule repart pour le suivant. `run` = faux arrête la pendule (fin de partie).
 */
export function passTurn(c: Clock, seat: number, now: number, run = true): Clock {
  if (c.tc === 'none') return c;
  const sp = spec(c.tc);
  const left = c.left.slice();
  if (c.turnStart !== null && sp.base) left[seat] = Math.max(0, left[seat]! - (now - c.turnStart)) + (sp.inc ?? 0);
  return { ...c, left, turnStart: run ? now : null };
}

/** Heure à laquelle le joueur au trait perd au temps, ou null. */
export function clockDeadline(c: Clock, seat: number): number | null {
  if (c.tc === 'none' || c.turnStart === null) return null;
  const sp = spec(c.tc);
  return c.turnStart + (sp.perMove ?? c.left[seat]!);
}

export const timeoutReason = (c: Clock, who: string) =>
  spec(c.tc).perMove ? `${who} n’ont pas joué à temps (${TIME_CONTROLS[c.tc].label})` : `Temps écoulé pour les ${who}`;

export interface ClockView {
  tc: TimeControl;
  label: string;
  perMove: number | null;
  left: number[];
  turnStart: number | null;
}
export const clockView = (c: Clock): ClockView | null =>
  c.tc === 'none' ? null : { tc: c.tc, label: TIME_CONTROLS[c.tc].label, perMove: spec(c.tc).perMove ?? null, left: c.left, turnStart: c.turnStart };
