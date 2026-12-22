import { expect, it } from 'vitest';
import { seededRng, simulate, type PlayerInfo } from '@arcade/game-sdk';
import { chess, type ChessConfig, type ChessState } from '../src';

/* Parties complètes entre bots. Réparties en plusieurs fichiers pour s'exécuter en parallèle. */
const players: PlayerInfo[] = [
  { id: 'a', name: 'Alice', isBot: false },
  { id: 'b', name: 'Bob', isBot: false },
];
const base: ChessConfig = { modes: [], constraints: 2, reward: 'win', walled: true, missionPick: 'random', guess: true, bot: 'easy', teams: 'balanced', time: 'none' };
const combos: ChessConfig[] = [
  { ...base, modes: ['vanish'], walled: false },
  { ...base, modes: ['imposter', 'swap'] },
  { ...base, modes: ['freestyle'] },
  { ...base, modes: ['cards'] },
];

it.each(combos.map((config) => [config.modes.join(' + ') || 'classique', config] as const))('%s : les parties entre bots se terminent', (_name, config) => {
  for (let k = 0; k < 30; k++) {
    const { state } = simulate<ChessState>(chess, players, seededRng(k + 1), { config, maxSteps: 3000 });
    expect(state.phase).toBe('over');
  }
}, 120_000);
