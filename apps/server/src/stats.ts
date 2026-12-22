import type { StatRow, Store } from './store';

/** Nombre de places au classement de chaque jeu. */
export const RANKING_TOP = 10;

export interface StatEntry {
  userId: string;
  name: string;
  outcome: 'win' | 'draw' | 'loss';
  /** Exploits de la partie (ex. mission réussie). */
  feats: string[];
}

/**
 * Statistiques des comptes et classement par jeu : gardés en mémoire (lecture instantanée)
 * et recopiés dans le stockage durable après chaque partie.
 */
export class PlayerStats {
  private readonly rows = new Map<string, StatRow>();

  private constructor(
    private readonly store: Store,
    rows: StatRow[],
  ) {
    for (const r of rows) this.rows.set(`${r.userId}|${r.game}`, r);
  }

  static async load(store: Store): Promise<PlayerStats> {
    return new PlayerStats(store, await store.listStats());
  }

  async record(game: string, entries: StatEntry[]): Promise<void> {
    for (const e of entries) {
      const key = `${e.userId}|${game}`;
      const row = this.rows.get(key) ?? { userId: e.userId, name: e.name, game, games: 0, wins: 0, draws: 0, streak: 0, best: 0, feats: {} };
      row.name = e.name;
      row.games++;
      if (e.outcome === 'win') {
        row.wins++;
        row.best = Math.max(row.best, ++row.streak);
      } else {
        row.streak = 0;
        if (e.outcome === 'draw') row.draws++;
      }
      for (const f of e.feats) row.feats[f] = (row.feats[f] ?? 0) + 1;
      this.rows.set(key, row);
      await this.store.saveStat(row);
    }
  }

  /** Classement d'un jeu : victoires, puis pourcentage de victoires, puis meilleure série. */
  top(game: string): StatRow[] {
    return [...this.rows.values()]
      .filter((r) => r.game === game && r.wins > 0)
      .sort((a, b) => b.wins - a.wins || b.wins / b.games - a.wins / a.games || b.best - a.best)
      .slice(0, RANKING_TOP);
  }

  of(userId: string): StatRow[] {
    return [...this.rows.values()].filter((r) => r.userId === userId).sort((a, b) => b.games - a.games);
  }
}
